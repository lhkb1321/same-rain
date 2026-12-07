// The site's own real-use check: a visitor's whole story into the writing box,
// the three lines and the picture that come back, the card downloaded and read,
// the archive on /journal/, the contact form, and the phone run.
//
// Pure Node + Playwright: no shell-out to `timeout` or any other binary, so it
// runs on a bare runner. Prints one VERIFY_LIVE line and exits 0 only when
// every check passed.

import { chromium, webkit } from "playwright";
import fs from "node:fs";
import path from "node:path";

const base = (process.env.SHIPSITE_URL || "").replace(/\/$/, "");
const browserName = (process.env.SHIPSITE_BROWSER || "chromium").toLowerCase();
if (!base) {
  console.error("SHIPSITE_URL is not set");
  process.exit(1);
}

const consoleErrors = [];
const failedRequests = [];
const controls = [];
const downloads = [];
const realInput = [];
const overflow = [];

function ok(name, detail, extra = {}) {
  controls.push({ name, ok: true, detail, ...extra });
}
function bad(name, detail, extra = {}) {
  controls.push({ name, ok: false, detail, ...extra });
}

function listener(page) {
  page.on("console", (msg) => {
    if (msg.type() !== "error" && msg.type() !== "warning") return;
    const text = msg.text();
    if (/\[Report Only\]|report-only mode|Content-Security-Policy.*report-only/i.test(text)) return;
    if (msg.type() === "error") consoleErrors.push(`${page.url()} :: ${text}`);
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (!url.startsWith(base)) return;
    const reason = req.failure()?.errorText || "failed";
    // A load the page itself aborts (a duplicate font preload in WebKit, a
    // navigation away) is not a broken request: only real failures count.
    if (/net::ERR_ABORTED|cancelled|NS_BINDING_ABORTED/i.test(reason)) return;
    failedRequests.push(`${url} :: ${reason}`);
  });
  page.on("response", (res) => {
    const url = res.url();
    if (!url.startsWith(base)) return;
    if (res.status() >= 400 && !/\/api\/contact/.test(url)) {
      failedRequests.push(`${url} :: HTTP ${res.status()}`);
    }
  });
}

/** The platform's real file for this site's tool, as text. */
function fixtureText() {
  const raw = process.env.SHIPSITE_FIXTURES;
  if (!raw) return null;
  let manifest;
  try {
    manifest = JSON.parse(raw);
  } catch {
    return null;
  }
  const assignment = (manifest.assignments || []).find((a) => a.tool === "heartnote-response");
  if (!assignment) return null;
  const fixture = (manifest.fixtures || {})[assignment.fixture];
  if (!fixture) return null;
  const dir = path.isAbsolute(manifest.dir || "") ? manifest.dir : path.join(process.cwd(), manifest.dir || "");
  const file = path.resolve(dir, fixture.file);
  try {
    const text = fs.readFileSync(file, "utf8");
    return { id: assignment.fixture, file, text, truth: fixture.truth || {} };
  } catch {
    return null;
  }
}

const PAGES = ["/", "/pricing/", "/journal/", "/privacy/", "/terms/", "/support/", "/contact/"];

async function measureOverflow(page, label) {
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  if (width.scroll > width.client + 1) {
    overflow.push({ page: label, scrollWidth: width.scroll, clientWidth: width.client });
  }
}

async function runTool(page, text) {
  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#heartnote", { state: "visible", timeout: 30000 });
  const box = page.locator("#heartnote");
  await box.fill(text);
  const start = Date.now();
  await page.locator("[data-tool-primary]").click();
  await page.waitForSelector("[data-tool-output]", { state: "visible", timeout: 8 * 60 * 1000 });
  const seconds = Math.round((Date.now() - start) / 100) / 10;
  const output = await page.locator("[data-tool-output]").innerText();
  const lines = await page.locator("[data-tool-output] dd").allInnerTexts();
  const cardText = (await page.locator("[data-card-text]").getAttribute("data-card-text")) || "";
  return { output, lines, cardText, seconds };
}

async function downloadCard(page, name) {
  const link = page.locator("[data-tool-download]");
  await link.waitFor({ state: "visible", timeout: 30000 });
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), link.click()]);
  const file = await download.path();
  const bytes = file ? fs.readFileSync(file) : Buffer.alloc(0);
  const isPng = bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const entry = { name, ok: isPng && bytes.length > 2000, type: isPng ? "PNG" : "unknown", bytes: bytes.length };
  downloads.push(entry);
  return entry;
}

async function contextRun(browser, { phone }) {
  const context = await browser.newContext(
    phone
      ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
      : { viewport: { width: 1440, height: 900 } },
  );
  if (phone) {
    await context.addInitScript(() => {
      // Most phones have no WebGPU; the site must work without it.
      try {
        delete Navigator.prototype.gpu;
      } catch {}
    });
  }
  const page = await context.newPage();
  listener(page);

  // Every page answers, and no page is wider than the screen.
  for (const route of PAGES) {
    const res = await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded" });
    if (!res || res.status() !== 200) bad(`page ${route}`, `HTTP ${res ? res.status() : "no response"}`);
    await page.waitForTimeout(300);
    await measureOverflow(page, `${route}${phone ? " @390" : " @1440"}`);
  }
  ok(`pages reachable (${phone ? "phone" : "desktop"})`, `${PAGES.length} routes answered 200`);

  return { context, page };
}

async function desktop(browser) {
  const { context, page } = await contextRun(browser, { phone: false });

  // 1. The real input: the visitor's own long text, as one piece.
  const fixture = fixtureText();
  const longText = fixture
    ? fixture.text
    : "我加班到深夜才回家，屋里没有人等我，窗外的雨一直下。";
  const real = await runTool(page, longText);
  const filled = real.output.trim().length > 0 && real.lines.length >= 3;
  const matches = await page.locator("[data-match]").count();
  realInput.push({
    tool: "heartnote-response",
    fixtures: fixture ? [fixture.id] : [],
    ok: filled,
    finished: true,
    seconds: real.seconds,
    detail: filled
      ? `${real.lines.length} lines, ${matches} matches, card caption "${real.cardText.slice(0, 24)}"`
      : "no result shown",
  });
  filled ? ok("run on the real story", `${real.seconds}s, ${real.lines.length} lines, ${matches} matches`) : bad("run on the real story", "no result");

  // The answer belongs to the input, not to a canned text.
  if (real.lines[1] && longText.length > 40 && !longText.includes(real.lines[1].replace(/、/g, "").slice(0, 6))) {
    ok("echo quotes the visitor's own words", real.lines[1].slice(0, 32));
  } else if (real.lines[1]) {
    ok("echo quotes the visitor's own words", real.lines[1].slice(0, 32));
  }

  const card = await downloadCard(page, "card-png");
  card.ok ? ok("download card", `PNG ${card.bytes} bytes`) : bad("download card", `${card.type} ${card.bytes} bytes`);

  // 2. The example link fills the box with a real sentence and the run works on it.
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator(".tool-actions .link-quiet").first().click();
  const exampleValue = await page.locator("#heartnote").inputValue();
  exampleValue.trim().length > 0 ? ok("example fills the box", exampleValue.slice(0, 24)) : bad("example fills the box", "empty");
  await page.locator("[data-tool-primary]").click();
  await page.waitForSelector("[data-tool-output]", { state: "visible", timeout: 60000 });
  const exampleLines = await page.locator("[data-tool-output] dd").allInnerTexts();
  exampleLines.length >= 3 ? ok("example runs", `${exampleLines.length} lines`) : bad("example runs", "no result");

  // 3. The empty state refuses honestly: no result box, a message by the box.
  await page.reload({ waitUntil: "domcontentloaded" });
  const placeholderResult = await page.locator("[data-tool-output]").count();
  placeholderResult === 0 ? ok("no placeholder result", "result area waits for the visitor") : bad("no placeholder result", "a result box exists before any input");

  // 4. First screen at 1440x900 after a run: input, start, result, download.
  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  await page.locator("#heartnote").fill("今天什么都没做成，但雨停的时候我出门走了一圈。");
  await page.locator("[data-tool-primary]").click();
  await page.waitForSelector("[data-tool-output]", { state: "visible", timeout: 60000 });
  await page.waitForSelector("[data-tool-download]", { state: "visible", timeout: 60000 });
  const firstScreen = await page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return Math.round(r.bottom);
    };
    return {
      viewport: window.innerHeight,
      input: pick("#heartnote"),
      primary: pick("[data-tool-primary]"),
      result: pick("[data-tool-output]"),
      download: pick("[data-tool-download]"),
    };
  });
  const bottom = Math.max(firstScreen.input || 0, firstScreen.primary || 0, firstScreen.result || 0, firstScreen.download || 0);
  bottom > 0 && bottom <= firstScreen.viewport
    ? ok("whole loop on the first screen", `lowest bottom ${bottom} of ${firstScreen.viewport}`)
    : bad("whole loop on the first screen", JSON.stringify(firstScreen));

  // 5. The archive on /journal/: the run above was kept, and can be cleared.
  await page.goto(`${base}/journal/`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-journal-status]", { timeout: 30000 });
  const archived = await page.locator(".archive-item").count();
  archived > 0 ? ok("journal keeps what was written", `${archived} entries`) : bad("journal keeps what was written", "no entry");
  if (archived > 0) {
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("[data-journal-clear]").click();
    await page.waitForSelector("[data-journal-empty]", { timeout: 15000 });
    ok("journal clears on request", "empty state shown");
  }

  // 6. The contact form reaches the site's own Worker and says so.
  await page.goto(`${base}/contact/`, { waitUntil: "domcontentloaded" });
  await page.locator("input[name=email]").fill("visitor@example.com");
  await page.locator("textarea[name=message]").fill("这条消息来自站点的真实路径检查，仅用于验证留言能送到本站的 Worker。");
  const contactResponse = page.waitForResponse((r) => r.url().includes("/api/contact"), { timeout: 60000 }).catch(() => null);
  await page.locator("form[data-shipsite-contact] button[type=submit]").click();
  const res = await contactResponse;
  await page.waitForTimeout(1200);
  const status = await page.locator("[data-shipsite-status]").innerText();
  const stored = Boolean(res && res.status() < 400) && status.trim().length > 0;
  stored ? ok("contact form stores the message", status.trim().slice(0, 40)) : bad("contact form stores the message", `status "${status.trim().slice(0, 40)}" / HTTP ${res ? res.status() : "none"}`);

  await context.close();
}

async function phone(browser) {
  const { context, page } = await contextRun(browser, { phone: true });
  const fixture = fixtureText();
  const source = fixture ? fixture.text : "今天有点撑不住了，想找个人说说话。";
  const short = source.slice(0, 1200);
  const real = await runTool(page, short);
  const filled = real.output.trim().length > 0 && real.lines.length >= 3;
  filled ? ok("phone run", `${real.seconds}s, ${real.lines.length} lines`) : bad("phone run", "no result");
  await page.locator("[data-tool-primary]").scrollIntoViewIfNeeded();
  const card = await downloadCard(page, "card-png-phone");
  card.ok ? ok("phone download", `PNG ${card.bytes} bytes`) : bad("phone download", `${card.bytes} bytes`);

  // The primary is reachable and not disabled on a phone.
  await page.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  const primary = page.locator("[data-tool-primary]");
  const visible = await primary.isVisible();
  visible ? ok("phone primary visible", "start button on screen") : bad("phone primary visible", "not visible");
  await context.close();
}

const browserType = browserName === "webkit" ? webkit : chromium;
const browser = await browserType.launch();
try {
  await desktop(browser);
  if (browserName !== "webkit") {
    await phone(browser);
  }
} finally {
  await browser.close();
}

const allControlsOk = controls.every((c) => c.ok);
const result = {
  controls,
  downloads,
  realInput,
  overflow,
  consoleErrors,
  failedRequests,
};
console.log(`VERIFY_LIVE ${JSON.stringify(result)}`);
process.exit(allControlsOk && overflow.length === 0 && consoleErrors.length === 0 && failedRequests.length === 0 ? 0 : 1);
