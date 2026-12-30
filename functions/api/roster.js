/**
 * 1004fix private roster. Route: /api/roster   (Google sign-in; only listed e-mails)
 * Bindings: VISITS_KV (keys prefixed "roster:").
 * Variables: GOOGLE_CLIENT_ID, ADMIN_EMAILS (comma separated), SHEET_URL, SHEET_KEY.
 * Roster data lives only in KV (never in the repo, never logged).
 *   GET               -> { clientId }
 *   POST {action:"view"}  Google ID token of a listed e-mail -> rows
 *   POST {action:"sync"}  admin e-mail -> pull the Google Sheet into KV
 *   POST {action:"list"|"add"|"remove", email}  admin e-mail -> the allowed e-mail list (kept in KV)
 * Token goes in "Authorization: Bearer ...". MAX_FAILS refused tries lock that IP for LOCK_SECONDS.
 */
const MAX_FAILS = 5;
const LOCK_SECONDS = 1800;
const BOT_UA = /(bot|crawl|spider|slurp|headless|phantomjs|puppeteer|playwright|selenium|curl|wget|python|axios|node-fetch|go-http|okhttp|java\/|postman|insomnia)/i;

const memory = new Map(); // ip hash -> {n, exp}; covers KV's propagation delay within one isolate

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" }
});

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

// IPv6 users control a whole /64, so lock the prefix rather than one address.
function ipGroup(ip) {
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = tail === undefined ? h : [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t];
  return full.slice(0, 4).join(":");
}

const decode = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const parse = s => JSON.parse(new TextDecoder().decode(decode(s)));

let certs = { keys: [], exp: 0 };
async function googleKey(kid) {
  let jwk = certs.exp > Date.now() && certs.keys.find(k => k.kid === kid);
  if (!jwk) {
    const res = await fetch("https://www.googleapis.com/oauth2/v3/certs");
    certs = { keys: (await res.json()).keys, exp: Date.now() + 3600000 };
    jwk = certs.keys.find(k => k.kid === kid);
  }
  return jwk && crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
}

// Returns { email } for a genuine Google ID token issued to this site, { expired } or {}.
async function verify(token, clientId) {
  try {
    const [h, p, sig] = token.split(".");
    const header = parse(h), claims = parse(p);
    if (header.alg !== "RS256") return {};
    const key = await googleKey(header.kid);
    if (!key || !await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, decode(sig), new TextEncoder().encode(h + "." + p))) return {};
    if (claims.aud !== clientId || !["accounts.google.com", "https://accounts.google.com"].includes(claims.iss)) return {};
    if (!(claims.exp * 1000 > Date.now())) return { expired: true };
    const email = String(claims.email || "").toLowerCase();
    // Google vouches for an address only for gmail.com and Workspace accounts.
    if (claims.email_verified !== true || !(email.endsWith("@gmail.com") || claims.hd)) return {};
    return { email };
  } catch { return {}; }
}

const emails = v => String(v || "").toLowerCase().split(/[\s,;]+/).filter(Boolean);

const linked = env => !!env.SHEET_URL && String(env.SHEET_KEY || "").length >= 32;

// Reads the sheet; null if it cannot be read, so the stored copy stays as it is.
async function pull(env) {
  let sheet;
  try {
    const res = await fetch(env.SHEET_URL, { method: "POST", body: env.SHEET_KEY, signal: AbortSignal.timeout(10000) });
    sheet = await res.json();
  } catch { return null; }
  if (!sheet || !Array.isArray(sheet.rows) || !sheet.rows.every(Array.isArray)) return null;
  // Blank rows are kept (merged cells depend on positions); only trailing ones are dropped.
  const rows = sheet.rows.slice(0, 1000).map(r => r.slice(0, 1500).map(c => String(c).slice(0, 200)));
  while (rows.length && !rows[rows.length - 1].some(c => c.trim())) rows.pop();
  const int = (v, max) => Math.min(Math.max(parseInt(v, 10) || 0, 0), max);
  const merges = (Array.isArray(sheet.merges) ? sheet.merges : []).slice(0, 3000).filter(Array.isArray)
    .map(m => [int(m[0], 999), int(m[1], 1499), int(m[2], 1000), int(m[3], 1500)]);
  return { rows, merges, frozenRows: int(sheet.frozenRows, 10), frozenCols: int(sheet.frozenCols, 10) };
}

async function save(kv, data) {
  const t = Date.now();
  await kv.put("roster:data", JSON.stringify({ ...data, t }));
  return { ...data, updated: t };
}

export async function onRequest({ request, env }) {
  const kv = env.VISITS_KV;
  const admins = emails(env.ADMIN_EMAILS);
  if (!kv || !env.GOOGLE_CLIENT_ID || !admins.length) return json({ error: "off" }, 503);
  if (request.method === "GET") return json({ clientId: env.GOOGLE_CLIENT_ID });
  if (request.method !== "POST") return json({ error: "method" }, 405);
  const ua = request.headers.get("user-agent") || "";
  if (!ua || BOT_UA.test(ua)) return json({ error: "bot" }, 403);
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "origin" }, 403);

  const lockKey = "roster:fail:" + (await sha256(ipGroup(request.headers.get("cf-connecting-ip") || "0") + ":1004fix-roster")).slice(0, 24);
  const stored = Number(await kv.get(lockKey)) || 0;
  const mem = memory.get(lockKey);
  const fails = Math.max(stored, mem && mem.exp > Date.now() ? mem.n : 0);
  if (fails >= MAX_FAILS) return json({ error: "locked", minutes: LOCK_SECONDS / 60 }, 429);

  const auth = request.headers.get("authorization") || "";
  const given = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const who = await verify(given, env.GOOGLE_CLIENT_ID);
  if (who.expired) return json({ error: "expired" }, 401);
  const admin = !!who.email && admins.includes(who.email);
  const allowed = (await kv.get("roster:allow", "json")) || [];
  const viewer = !!who.email && allowed.includes(who.email);
  if (!admin && !viewer) {
    if (memory.size > 4000) memory.clear();
    memory.set(lockKey, { n: fails + 1, exp: Date.now() + LOCK_SECONDS * 1000 });
    await kv.put(lockKey, String(fails + 1), { expirationTtl: LOCK_SECONDS });
    return json({ error: "auth", left: MAX_FAILS - fails - 1 }, 401);
  }
  if (fails) { memory.delete(lockKey); await kv.delete(lockKey); }

  let body;
  try { body = JSON.parse((await request.text()).slice(0, 400)); } catch { return json({ error: "bad" }, 400); }
  const action = body && body.action;

  if (action === "view") {
    const stored = await kv.get("roster:data", "json");
    let out = { rows: [], updated: null, ...(stored && { ...stored, t: undefined, updated: stored.t }) };
    // Every view reads the sheet; storage is written only when something changed.
    const fresh = linked(env) && await pull(env);
    if (fresh && JSON.stringify(fresh) !== JSON.stringify({ ...stored, t: undefined })) out = await save(kv, fresh);
    return json({ admin, ...out });
  }
  if (!admin) return json({ error: "forbidden" }, 403);

  if (action === "list") return json({ emails: allowed });
  if (action === "add" || action === "remove") {
    const email = String(body.email || "").trim().toLowerCase();
    if (email.length > 100 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/.test(email)) return json({ error: "email" }, 422);
    const next = allowed.filter(x => x !== email);
    if (action === "add") next.push(email);
    if (next.length > 200) return json({ error: "full" }, 422);
    await kv.put("roster:allow", JSON.stringify(next));
    return json({ emails: next });
  }
  if (action === "sync") {
    if (!linked(env)) return json({ error: "sheet_off" }, 503);
    const data = await pull(env);
    if (!data) return json({ error: "sheet_failed" }, 502);
    return json(await save(kv, data));
  }
  return json({ error: "bad" }, 400);
}
