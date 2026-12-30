/**
 * 1004fix guestbook. Route: /api/board (binding: VISITS_KV, keys prefixed "board:"; secret: ADMIN_KEY)
 * Nothing is public until the owner approves it. Raw IPs are never stored (salted hash, 60 s TTL).
 *   GET                      -> { posts } approved only
 *   POST {action:"post"}     -> queued for review
 *   POST {action:"report"}   -> 3 different reporters hide a post
 *   POST {action:"list"|"approve"|"delete"}  (Authorization: Bearer ADMIN_KEY)
 * Public reads use one key and no list(), to stay inside the KV free tier.
 */
const MAX_PER_DAY = 100, KEEP = 200, HIDE_AT = 3;

const LINK = /(https?:|www\.|\b[a-z0-9-]{2,}\s*(\.|\[dot\]|\(dot\))\s*(com|net|org|kr|jp|cn|in|io|ru|xyz|top|me|co|info|biz|shop|site|link|ly|gg)\b)/i;
const CONTACT = /([\w.+-]+@[\w-]+\.\w+|(\+?\d[\s\-.()]{0,2}){8,}|카톡\s*(id|아이디)|텔레그램|telegram|whatsapp|微信|加\s*v)/i;
const BAD = /(씨발|시발|병신|개새끼|좆|보지|자지|섹스|야동|조건만남|출장\s*샵|바카라|카지노|토토|도박|fuck|shit|bitch|cunt|porn|xxx|viagra|casino|baccarat|betting|escort|sex\b|エロ|セックス|カジノ|死ね|色情|赌博|博彩|约炮|成人视频|चूतिया|मादरचोद|बहनचोद|सेक्स|कैसीनो|puta|mierda|cabr[oó]n|sexo\b|apuestas)/i;

export function check(text, name) {
  const all = (name + " " + text).normalize("NFKC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "");
  if (text.length < 2 || text.length > 200 || name.length > 20) return "length";
  if (LINK.test(all)) return "link";
  if (CONTACT.test(all)) return "contact";
  if (BAD.test(all)) return "word";
  if (/(.)\1{9,}/u.test(all)) return "repeat";
  return "";
}

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);

async function hashIp(request) {
  const ip = request.headers.get("cf-connecting-ip") || "0";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + ":1004fix-board"));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 24);
}
const readPub = async kv => (await kv.get("board:pub", "json")) || [];
const writePub = (kv, list) => kv.put("board:pub", JSON.stringify(list.slice(0, KEEP)));
const publicView = list => list.filter(p => (p.r || []).length < HIDE_AT).map(({ id, name, text, t }) => ({ id, name, text, t }));

export async function onRequest({ request, env }) {
  const kv = env.VISITS_KV;
  if (!kv) return json({ error: "off" }, 503);
  if (request.method === "GET") return json({ posts: publicView(await readPub(kv)) });
  if (request.method !== "POST") return json({ error: "method" }, 405);

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "origin" }, 403);
  let body;
  try { body = JSON.parse((await request.text()).slice(0, 2000)); } catch { return json({ error: "bad" }, 400); }
  const action = body && body.action;

  if (action === "post") {
    if (body.website) return json({ ok: true });               // honeypot: pretend it worked
    const text = clean(body.text, 201), name = clean(body.name, 21);
    const why = check(text, name);
    if (why) return json({ error: why }, 422);
    const rl = "board:rl:" + await hashIp(request);
    if (await kv.get(rl)) return json({ error: "slow" }, 429);
    const dayKey = "board:day:" + new Date().toISOString().slice(0, 10);
    const used = Number(await kv.get(dayKey)) || 0;
    if (used >= MAX_PER_DAY) return json({ error: "full" }, 429);
    const id = Date.now().toString(36) + "-" + crypto.randomUUID().slice(0, 8);
    await kv.put(rl, "1", { expirationTtl: 60 });
    await kv.put(dayKey, String(used + 1), { expirationTtl: 172800 });
    await kv.put("board:q:" + id, JSON.stringify({ id, name, text, t: Date.now() }), { expirationTtl: 2592000 });
    return json({ ok: true });
  }

  if (action === "report") {
    const list = await readPub(kv), p = list.find(x => x.id === body.id), who = await hashIp(request);
    if (p && !(p.r || []).includes(who) && (p.r || []).length < HIDE_AT) {
      p.r = [...(p.r || []), who];
      await writePub(kv, list);
    }
    return json({ ok: true });
  }

  if (!env.ADMIN_KEY) return json({ error: "off" }, 503);
  if (request.headers.get("authorization") !== "Bearer " + env.ADMIN_KEY) return json({ error: "auth" }, 401);
  const id = clean(body.id, 40);
  if (action === "list") {
    const { keys } = await kv.list({ prefix: "board:q:", limit: 100 });
    const queue = (await Promise.all(keys.map(k => kv.get(k.name, "json")))).filter(Boolean);
    const posts = (await readPub(kv)).map(({ r, ...p }) => ({ ...p, reports: (r || []).length }));
    return json({ queue, posts });
  }
  if (action === "approve") {
    const p = await kv.get("board:q:" + id, "json");
    const list = (await readPub(kv)).filter(x => x.id !== id);
    if (p) list.unshift(p);
    else {                                                     // restore a reported post
      const old = (await readPub(kv)).find(x => x.id === id);
      if (old) list.unshift({ ...old, r: [] });
    }
    await writePub(kv, list);
    await kv.delete("board:q:" + id);
    return json({ ok: true });
  }
  if (action === "delete") {
    await kv.delete("board:q:" + id);
    await writePub(kv, (await readPub(kv)).filter(x => x.id !== id));
    return json({ ok: true });
  }
  return json({ error: "bad" }, 400);
}
