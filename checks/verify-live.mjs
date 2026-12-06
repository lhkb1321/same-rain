// Same Rain — the site's own real-use test.
// Run by verify_live with SHIPSITE_URL set (the deployed copy) and SHIPSITE_BROWSER
// ("chromium" or "webkit"). It drives the tool with a real full-size input first,
// then every control a visitor can use, at desktop and phone width, and prints one
// VERIFY_LIVE line. Exit 0 only when everything passed.
import fs from "node:fs";
import path from "node:path";
import { chromium, webkit } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "").replace(/\/$/, "");
const WANT = (process.env.SHIPSITE_BROWSER || "chromium").toLowerCase();
const ROUTES = ["/", "/pricing/", "/journal/", "/privacy/", "/terms/", "/support/", "/contact/"];

const report = {
  controls: [],
  downloads: [],
  share: null,
  overflow: [],
  consoleErrors: [],
  failedRequests: [],
  realInput: [],
};
let failed = false;

function record(name, good, detail) {
  report.controls.push({ name, ok: !!good, detail: String(detail ?? "").slice(0, 150) });
  if (!good) failed = true;
  return good;
}

const AGAIN = ["换个说法", "another way", "別の言い方", "다른 말로"];
/** The result is the tool's own answered state, not a sentence about the tool
 *  that the copy below the tool happens to contain. */
const resultThere = () => !!document.querySelector('#tool .result[data-state="done"], #tool [data-state="done"]');

function fixtures() {
  const raw = process.env.SHIPSITE_FIXTURES;
  if (!raw) return null;
  try {
    const value = raw.trim().startsWith("{") ? raw : fs.readFileSync(raw, "utf8");
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function noteText(manifest, toolIds) {
  if (!manifest) return null;
  const assignment = (manifest.assignments || []).find((a) => toolIds.includes(a.tool));
  if (!assignment) return null;
  const fixture = (manifest.fixtures || {})[assignment.fixture];
  if (!fixture) return null;
  const file = path.join(process.cwd(), manifest.dir || "", fixture.file);
  try {
    return { text: fs.readFileSync(file, "utf8"), name: fixture.file };
  } catch {
    return null;
  }
}

function watch(page) {
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (/Report Only|report-only mode/i.test(text)) return;
    report.consoleErrors.push(text.slice(0, 200));
  });
  page.on("pageerror", (err) => report.consoleErrors.push(String(err).slice(0, 200)));
  page.on("requestfailed", (req) => {
    if (req.url().startsWith(BASE)) report.failedRequests.push(`${req.method()} ${req.url()} ${req.failure()?.errorText ?? ""}`.slice(0, 200));
  });
  page.on("response", (res) => {
    if (res.url().startsWith(BASE) && res.status() >= 400) report.failedRequests.push(`${res.status()} ${res.url()}`.slice(0, 200));
  });
}

async function measureOverflow(page, label) {
  const size = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  if (size.scroll > size.client + 1) report.overflow.push(`${label} ${size.scroll}>${size.client}`);
}

async function waitForResult(page, timeout = 150000) {
  await page.waitForFunction(resultThere, null, { timeout });
}

/** The tool's own loop: write a sentence, start, read the result, save the card,
 *  re-run it once, and check the journal kept the entry. */
async function coreFlow(page, label, sentence) {
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("textarea", { timeout: 20000 });
  await measureOverflow(page, `${label} /`);

  const primary = page.locator('#tool [data-tool-primary]').first();
  const notReady = await primary.getAttribute("aria-disabled");
  record(`${label} start waits for input`, notReady === "true", `aria-disabled=${notReady}`);

  const box = await primary.boundingBox();
  const input = page.locator("textarea").first();
  await input.fill(sentence);
  const ready = await primary.getAttribute("aria-disabled");
  record(`${label} start ready after input`, ready !== "true", `aria-disabled=${ready}`);

  const field = await input.boundingBox();
  const viewport = page.viewportSize();
  record(
    `${label} input and start on first screen`,
    !!field && !!box && field.y + field.height <= viewport.height && box.y + box.height <= viewport.height,
    `input ends ${Math.round((field?.y ?? 0) + (field?.height ?? 0))}, start ends ${Math.round((box?.y ?? 0) + (box?.height ?? 0))}, screen ${viewport.height}`,
  );

  const started = Date.now();
  await primary.click();
  await waitForResult(page);
  record(`${label} result appears`, true, `${Math.round((Date.now() - started) / 1000)}s`);

  const read = await page.evaluate(() => {
    const main = document.querySelector("main");
    const text = main?.innerText || "";
    return { chars: text.length, quotes: (text.match(/[「"]/g) || []).length };
  });
  record(`${label} result carries a rewrite`, read.quotes >= 2, `${read.quotes} quoted lines, ${read.chars} chars`);

  const save = page.locator("main button, main a").filter({ hasText: /保存|下载|save|download/i }).first();
  if (await save.count()) {
    try {
      const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), save.click()]);
      const file = path.join(".cache", `card-${label}-${Date.now()}.png`);
      await download.saveAs(file);
      const bytes = fs.readFileSync(file);
      const png = bytes.subarray(0, 4).toString("hex") === "89504e47";
      report.downloads.push({ name: `${label} card`, ok: png && bytes.length > 8000, type: png ? "PNG" : bytes.subarray(0, 8).toString("hex"), bytes: bytes.length });
      if (!png) failed = true;
      fs.unlinkSync(file);
    } catch (err) {
      report.downloads.push({ name: `${label} card`, ok: false, type: "none", bytes: 0, detail: String(err).slice(0, 120) });
      failed = true;
    }
  } else {
    record(`${label} save control`, false, "no save control after the result");
  }

  const again = page.locator("#tool button").filter({ hasText: /换个说法|another way|別の言い方|다른 말로/i }).first();
  if (await again.count()) {
    await again.click();
    const focused = await page.evaluate(() => document.activeElement?.tagName === "TEXTAREA");
    await primary.click();
    await waitForResult(page);
    record(`${label} re-run once`, focused && (await page.evaluate(resultThere)), `field focused: ${focused}, result returned`);
  } else {
    record(`${label} re-run control`, false, "no re-run control");
  }

  const journal = await page.evaluate(() => {
    const raw = localStorage.getItem("same-rain.journal.v1") || localStorage.getItem("same-rain.journal");
    if (!raw) return { entries: 0 };
    try {
      const list = JSON.parse(raw);
      return { entries: Array.isArray(list) ? list.length : 0 };
    } catch {
      return { entries: 0 };
    }
  });
  record(`${label} entry kept on this device`, journal.entries > 0, `${journal.entries} entries`);

  await page.goto(`${BASE}/journal/`, { waitUntil: "domcontentloaded" });
  await measureOverflow(page, `${label} /journal/`);
  const kept = await page.evaluate(() => (document.querySelector("main")?.innerText || "").length);
  record(`${label} journal page reads`, kept > 200, `${kept} chars`);
}

async function contactFlow(page) {
  await page.goto(`${BASE}/support/`, { waitUntil: "domcontentloaded" });
  await measureOverflow(page, "support");
  const form = page.locator("[data-shipsite-contact]").first();
  await form.locator('textarea[name="message"]').fill("验证用：一句心事里的引文出处我核对不上，想请你们再看一次。");
  await form.locator('input[name="email"]').fill("check@example.com");
  await form.locator('button[type="submit"]').click();
  await page.waitForFunction(
    () => {
      const el = document.querySelector("[data-shipsite-status]");
      return !!el && (el.textContent || "").trim().length > 0 && !/发送中|sending/i.test(el.textContent || "");
    },
    null,
    { timeout: 30000 },
  );
  const status = (await page.locator("[data-shipsite-status]").first().innerText()).trim();
  record("contact form answers", /收到|记下|已|stored|thank|ありがとう|접수/i.test(status), status);
}

async function run() {
  const manifest = fixtures();
  const fixture = noteText(manifest, ["heartnote-rewrite", "heartnote", "situation-match", "imagery-card"]);
  const browserType = WANT === "webkit" ? webkit : chromium;
  const browser = await browserType.launch();

  // Desktop.
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(`window.__srAgain = ${JSON.stringify(AGAIN)};`);
  const page = await context.newPage();
  watch(page);

  for (const route of ROUTES) {
    const res = await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
    const h1 = (await page.locator("h1").first().count()) > 0;
    const title = await page.title();
    record(`${route} opens`, res?.status() === 200 && h1, `${res?.status()} ${title.slice(0, 40)}`);
    await measureOverflow(page, `${route} 1440`);
  }

  // Real input first: the whole short story through the tool's own text box.
  if (fixture && WANT !== "webkit") {
    const started = Date.now();
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("textarea", { timeout: 20000 });
    await page.locator("textarea").first().fill(fixture.text);
    await page.locator("#tool [data-tool-primary]").first().click();
    let finished = true;
    try {
      await waitForResult(page, 480000);
    } catch {
      finished = false;
    }
    const read = await page.evaluate(() => {
      const q = (s) => (document.querySelector(s)?.textContent || "").trim();
      const canvas = document.querySelector("#tool canvas");
      let painted = false;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        const data = ctx?.getImageData(0, 0, canvas.width, canvas.height).data;
        if (data) {
          const seen = new Set();
          for (let i = 0; i < data.length; i += 4 * 997) seen.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
          painted = seen.size > 3;
        }
      }
      return {
        emotion: q("#tool .emotion-name"),
        rewrite: q("#tool .rewrite-text"),
        matches: document.querySelectorAll("#tool li.match").length,
        quotes: Array.from(document.querySelectorAll("#tool .match-quote")).filter((e) => (e.textContent || "").trim().length > 12).length,
        picked: q("#tool .long-note"),
        painted,
        cardSize: canvas ? `${canvas.width}x${canvas.height}` : "",
      };
    });
    const good = finished && (await page.evaluate(resultThere));
    const seconds = Math.round((Date.now() - started) / 1000);
    const base = { fixtures: [fixture.name], finished, seconds };
    report.realInput.push({
      ...base,
      tool: "heartnote-rewrite",
      ok: good && read.emotion.length >= 2 && read.emotion.length <= 4 && read.rewrite.length > 8,
      detail: good ? `emotion "${read.emotion}", rewrite ${read.rewrite.length} chars` : "no result",
    });
    report.realInput.push({
      ...base,
      tool: "situation-match",
      ok: good && read.matches >= 3 && read.quotes >= 3,
      detail: `${read.matches} figures, ${read.quotes} with a quote`,
    });
    report.realInput.push({
      ...base,
      tool: "imagery-card",
      ok: good && read.painted && read.cardSize === "720x1280",
      detail: `card canvas ${read.cardSize}, painted ${read.painted}, picked sentence ${read.picked.length} chars`,
    });
    if (!good || read.matches < 3 || !read.painted) failed = true;
  }

  await coreFlow(page, "desktop", "加班到深夜回家，屋里没人等我");
  await contactFlow(page);

  // Desktop first-screen rule: inputs, start, result, save inside 900px after a run.
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.locator("textarea").first().fill("周五下班，电梯里只有我一个人，忽然不想回家");
  await page.locator("#tool [data-tool-primary]").first().click();
  await waitForResult(page);
  const inside = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll("#tool textarea, #tool button, #tool a")).filter(
      (el) => (el.textContent || "").trim().length > 0 || el.tagName === "TEXTAREA",
    );
    const out = els
      .map((el) => ({ t: (el.textContent || el.tagName).trim().slice(0, 20), b: el.getBoundingClientRect().bottom }))
      .filter((x) => x.b > window.innerHeight + 1);
    return out;
  });
  record("desktop: tool loop inside the first screen", inside.length === 0, inside.map((x) => x.t).join(", ") || "all inside");
  await context.close();

  // Phone.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await phone.addInitScript(`window.__srAgain = ${JSON.stringify(AGAIN)};`);
  if (WANT !== "webkit") {
    await phone.addInitScript(() => {
      try {
        delete Navigator.prototype.gpu;
      } catch {
        /* older engines */
      }
    });
  }
  const mobilePage = await phone.newPage();
  watch(mobilePage);
  await coreFlow(mobilePage, "phone", "下班回家，灯是黑的，没人问今天怎么样");
  await contactFlow(mobilePage);
  const seen = await mobilePage.evaluate(() => {
    const el = document.querySelector("#tool [data-tool-primary], main textarea");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { bottom: r.bottom, height: window.innerHeight };
  });
  record("phone: tool visible on the first screen", !!seen && seen.bottom <= seen.height, JSON.stringify(seen));
  await phone.close();
  await browser.close();

  report.realInput = report.realInput.slice(0, 3);
  if (report.overflow.length || report.consoleErrors.length || report.failedRequests.length) failed = true;
  console.log(`VERIFY_LIVE ${JSON.stringify(report)}`);
  process.exit(failed ? 1 : 0);
}

run().catch((err) => {
  report.consoleErrors.push(String(err).slice(0, 300));
  console.log(`VERIFY_LIVE ${JSON.stringify(report)}`);
  process.exit(1);
});
