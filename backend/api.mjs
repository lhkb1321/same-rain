// Same Rain's Worker API. Every route here is the site's own code; worker.mjs
// calls handleApi() before it serves a static asset and returns what it answers.
//
// The tool itself runs in the visitor's browser. Three routes exist because
// the site needs them: the contact form stores a message, the allowance says
// what a signed-in visitor has left, and deepen runs the one cloud rewrite a
// paid plan would buy (today nobody can buy it, so a request without a session
// is answered 401 and nothing is sent to any model).

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

const FREE_LIMIT = 40;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function cookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}

function bearer(request) {
  const header = request.headers.get("Authorization") || "";
  return header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function currentUser(request, env) {
  if (!env.DB) return null;
  const token = bearer(request) || cookie(request, "sr_session");
  if (!token) return null;
  const row = await env.DB.prepare(
    "SELECT user_id, email, expires_at FROM shipsite_sessions WHERE id = ?",
  )
    .bind(token)
    .first();
  if (!row) return null;
  if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) return null;
  return { userId: row.user_id, email: row.email || "", token };
}

async function allowanceFor(env, userId) {
  const nowISO = new Date().toISOString();
  const period = nowISO.slice(0, 7);
  let row = await env.DB.prepare("SELECT tier, used, period_start FROM shipsite_allowances WHERE user_id = ?")
    .bind(userId)
    .first();
  if (!row) {
    await env.DB.prepare(
      "INSERT INTO shipsite_allowances (user_id, tier, used, period_start, updated_at) VALUES (?, 'free', 0, ?, ?)",
    )
      .bind(userId, period, nowISO)
      .run();
    row = { tier: "free", used: 0, period_start: period };
  }
  return row;
}

const GUARDRAILS = `你用中文回一句，只做一件事：把写信人这句心事说清楚。
要求：同时说出「发生了什么」和「当事人的感受」；给一个两到四字的情绪命名。
禁止：评判、诊断、建议、安慰套话、说「你已经很好了」、比对方更惨、要求对方振作。
不超过 60 字，不要引号，不要前缀。`;

async function deepenWithModel(env, sentence) {
  const key = env.LLM_API_KEY;
  if (!key) {
    const err = new Error("api_key_missing");
    err.code = "api_key_missing";
    throw err;
  }
  const model = env.LLM_MODEL || "gemini-flash-latest";
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 200,
      messages: [
        { role: "system", content: GUARDRAILS },
        { role: "user", content: sentence },
      ],
    }),
  });
  if (!res.ok) {
    const err = new Error(`upstream_${res.status}`);
    err.code = res.status === 401 || res.status === 403 ? "api_key_rejected" : "upstream_error";
    throw err;
  }
  const data = await res.json();
  const text = (data?.choices?.[0]?.message?.content || "").trim();
  if (!text) {
    const err = new Error("empty");
    err.code = "empty";
    throw err;
  }
  const nameMatch = text.match(/情绪命名[：:]\s*([^\s，。；]{2,4})/);
  return { line: text.slice(0, 240), emotion: nameMatch ? nameMatch[1] : "" };
}

async function handleContact(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, stored: false, error: "bad_json" }, 400);
  }
  const email = String(body?.email || "").trim();
  const message = String(body?.message || "").trim();
  const topic = String(body?.topic || "how").trim().slice(0, 40) || "how";
  const name = String(body?.name || "").trim().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return json({ ok: false, stored: false, error: "bad_email" }, 400);
  }
  if (message.length < 4) {
    return json({ ok: false, stored: false, error: "empty_message" }, 400);
  }
  if (message.length > 4000) {
    return json({ ok: false, stored: false, error: "message_too_long" }, 413);
  }
  if (!env.DB) {
    return json({ ok: false, stored: false, error: "storage_unavailable" }, 503);
  }
  const ip = request.headers.get("CF-Connecting-IP") || "";
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO shipsite_contact_messages (id, topic, name, email, message, created_at, user_agent, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  )
    .bind(
      id,
      topic,
      name,
      email,
      message,
      new Date().toISOString(),
      (request.headers.get("User-Agent") || "").slice(0, 200),
      ip ? await sha256Hex(ip) : "",
    )
    .run();
  return json({ ok: true, stored: true, id });
}

// The four names only the Worker's own code may write (owner-accounts.md,
// "Events"): a payment the page reported is no payment.
const WORKER_ONLY_EVENTS = new Set(["purchase", "refund", "checkout_started", "checkout_completed"]);
const EVENT_NAME = /^[a-z][a-z0-9_]{1,39}$/;

function hex(bytes) {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function scalarProps(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  let count = 0;
  for (const [key, value] of Object.entries(raw)) {
    if (count >= 12) break;
    if (!EVENT_NAME.test(String(key))) continue;
    if (typeof value === "string") out[key] = value.slice(0, 120);
    else if (typeof value === "number" && Number.isFinite(value)) out[key] = value;
    else if (typeof value === "boolean") out[key] = value;
    else continue;
    count += 1;
  }
  return out;
}

async function handleEvents(request, env) {
  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }
  const name = String(body?.name || "").trim();
  if (!EVENT_NAME.test(name)) return json({ ok: false, error: "bad_name" }, 400);
  if (WORKER_ONLY_EVENTS.has(name)) return json({ ok: false, error: "worker_only_event" }, 400);
  const path = String(body?.path || "/").slice(0, 300) || "/";
  const props = scalarProps(body?.props);
  const sid = /^[a-z0-9]{8,32}$/.test(String(body?.sid || "")) ? String(body.sid) : "";
  const nowISO = new Date().toISOString();
  const id = `evt_${hex(crypto.getRandomValues(new Uint8Array(8)))}`;
  const ip = request.headers.get("CF-Connecting-IP") || "";
  try {
    await env.DB.prepare(
      "INSERT INTO shipsite_events (id, created_at, event, path, props, session_id, user_agent, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
      .bind(
        id,
        nowISO,
        name,
        path,
        JSON.stringify(props),
        sid,
        (request.headers.get("User-Agent") || "").slice(0, 200),
        ip ? await sha256Hex(ip) : "",
      )
      .run();
  } catch {
    // The events table may be missing on a database never migrated: a page's
    // measurement never breaks the page, and the row is simply not kept. The
    // page gets a 200 like any other measurement it never shows.
    return json({ ok: false, error: "store_failed", stored: false }, 202);
  }
  const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
  try {
    await env.DB.prepare("DELETE FROM shipsite_events WHERE created_at < ?").bind(cutoff).run();
  } catch {
    // pruning is housekeeping
  }
  return json({ ok: true, id });
}

export async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (!path.startsWith("/api")) return null;

  if (path === "/api/_site/contact" || path === "/api/contact") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    return handleContact(request, env);
  }

  if (path === "/api/_site/events") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    return handleEvents(request, env);
  }

  if (path === "/api/deepen") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: "bad_json" }, 400);
    }
    const text = String(body?.text || body?.sentence || "").trim();
    if (text.length < 2) return json({ ok: false, error: "empty_text" }, 400);
    if (text.length > 600) return json({ ok: false, error: "text_too_long" }, 413);
    const user = await currentUser(request, env);
    if (!user) return json({ ok: false, error: "auth_required" }, 401);
    const row = await allowanceFor(env, user.userId);
    const used = Number(row.used || 0);
    if (used >= FREE_LIMIT) return json({ ok: false, error: "allowance_exhausted", remaining: 0 }, 429);
    let out;
    try {
      out = await deepenWithModel(env, text);
    } catch (err) {
      if (err?.code === "api_key_missing") return json({ ok: false, error: "api_key_missing" }, 503);
      return json({ ok: false, error: "model_error" }, 502);
    }
    const nowISO = new Date().toISOString();
    await env.DB.prepare("UPDATE shipsite_allowances SET used = used + 1, updated_at = ? WHERE user_id = ?")
      .bind(nowISO, user.userId)
      .run();
    await env.DB.prepare(
      "INSERT INTO shipsite_deepen_events (id, created_at, tier, chars, ok) VALUES (?, ?, ?, ?, 1)",
    )
      .bind(crypto.randomUUID(), nowISO, row.tier || "free", text.length)
      .run();
    return json({
      ok: true,
      emotion: out.emotion,
      line: out.line,
      remaining: Math.max(0, FREE_LIMIT - used - 1),
      tier: row.tier || "free",
    });
  }

  if (path === "/api/allowance") {
    const user = await currentUser(request, env);
    if (!user) return json({ ok: false, error: "auth_required" }, 401);
    const row = await allowanceFor(env, user.userId);
    const used = Number(row.used || 0);
    return json({
      ok: true,
      tier: row.tier || "free",
      limit: FREE_LIMIT,
      used,
      remaining: Math.max(0, FREE_LIMIT - used),
      periodStart: row.period_start,
    });
  }

  if (path === "/api/auth/config") {
    return json({ sign_in_ready: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) });
  }

  if (path === "/api/auth/google/start") {
    const ready = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
    if (!ready) {
      const wantsHtml = (request.headers.get("Accept") || "").includes("text/html");
      if (wantsHtml) {
        const target = new URL("/support/", url);
        target.searchParams.set("auth", "unavailable");
        return new Response(null, { status: 302, headers: { Location: target.toString() } });
      }
      return json({ error: "google_auth_not_configured" }, 409);
    }
    return json({ error: "sign_in_not_open" }, 409);
  }

  if (path === "/api/pay/status") {
    const live = String(env.STRIPE_SECRET_KEY || env.PAYMENT_SECRET_KEY || "");
    return json({
      keysBound: Boolean(live),
      mode: live.startsWith("sk_live_") || live.startsWith("rk_live_") ? "live" : "test",
    });
  }

  return json({ error: "not_found" }, 404);
}
