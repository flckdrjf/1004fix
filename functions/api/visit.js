/**
 * 1004fix — real UV visitor counter with a 1-hour per-IP-hash cooldown.
 * Route: GET /api/visit
 *
 * Privacy: the raw client IP is NEVER stored or returned. We only compute
 *   sha256(ip + ":" + salt)
 * and keep `seen:<hash> = "1"` with a 3600 s TTL in the VISITS_KV namespace.
 *
 * KV layout (binding: VISITS_KV):
 *   total        -> integer string (cumulative counted unique visits)
 *   seen:<hash>  -> "1", expirationTtl 3600
 *
 * Response JSON:
 *   { count: N, counted: true|false, reason: "ok"|"cooldown"|"bot"|..., since: "YYYY-MM-DD HH:MM KST" }
 *   - count   : current real cumulative total (never faked)
 *   - counted : true only when this request incremented the total
 *   - reason  : why it was / was not counted
 *   - since   : when this real measurement started (KST)
 */

const COOLDOWN_SECONDS = 3600;
const DEFAULT_SALT = '1004fix-uv-v1';
const DEFAULT_SINCE = '2026-12-29 16:00 KST';

// Crawlers, headless browsers, CLI/script clients: read-only (never counted).
const BOT_UA = /(bot|crawler|crawl|spider|slurp|headless|phantomjs|puppeteer|playwright|selenium|lighthouse|pagespeed|curl|wget|python|axios|node-fetch|go-http|okhttp|java\/|postman|insomnia|uptime|monitor|pingdom|statuscake|datadog|newrelic|bingpreview|facebookexternalhit|embedly|validator)/i;

// Per-isolate memory of hashes counted in the last hour. KV reads can be
// served from a 60 s edge cache (including cached "key absent" lookups), so
// this keeps the "same IP hash within 1 hour = 1 count" rule exact for
// back-to-back requests handled by the same isolate.
const recent = new Map();
const MEM_MAX = 4000;

function memorySeen(hash, now) {
  const exp = recent.get(hash);
  if (!exp) return false;
  if (exp <= now) {
    recent.delete(hash);
    return false;
  }
  return true;
}

function memoryMark(hash, now) {
  if (recent.size >= MEM_MAX) {
    for (const [k, exp] of recent) {
      if (exp <= now) recent.delete(k);
    }
    if (recent.size >= MEM_MAX) {
      const first = recent.keys().next().value;
      if (first !== undefined) recent.delete(first);
    }
  }
  recent.set(hash, now + COOLDOWN_SECONDS * 1000);
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', data);
  let out = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
  return out;
}

function parseTotal(raw) {
  const n = parseInt(raw || '0', 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store, no-cache, must-revalidate, max-age=0',
      'x-content-type-options': 'nosniff'
    }
  });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const since = (env.VISIT_SINCE && String(env.VISIT_SINCE)) || DEFAULT_SINCE;
  const kv = env.VISITS_KV;
  if (!kv) {
    return json({ count: 0, counted: false, reason: 'kv_unavailable', since }, 503);
  }

  const ua = String(request.headers.get('user-agent') || '');
  const isBot = !ua || BOT_UA.test(ua);

  try {
    const rawTotal = await kv.get('total', { cacheTtl: 30 });
    let total = parseTotal(rawTotal);

    if (isBot) {
      return json({ count: total, counted: false, reason: 'bot', since });
    }

    const ip = request.headers.get('cf-connecting-ip') || '';
    if (!ip) {
      return json({ count: total, counted: false, reason: 'no_ip', since });
    }

    const salt = (env.VISIT_SALT && String(env.VISIT_SALT)) || DEFAULT_SALT;
    const hash = await sha256Hex(ip + ':' + salt);
    const now = Date.now();

    if (memorySeen(hash, now)) {
      return json({ count: total, counted: false, reason: 'cooldown', since });
    }

    const seen = await kv.get('seen:' + hash, { cacheTtl: 30 });
    if (seen) {
      memoryMark(hash, now);
      return json({ count: total, counted: false, reason: 'cooldown', since });
    }

    total += 1;
    await kv.put('seen:' + hash, '1', { expirationTtl: COOLDOWN_SECONDS });
    await kv.put('total', String(total));
    memoryMark(hash, now);
    return json({ count: total, counted: true, reason: 'ok', since });
  } catch (err) {
    console.error('visit counter error:', err && err.message ? err.message : String(err));
    return json({ count: 0, counted: false, reason: 'error', since }, 500);
  }
}
