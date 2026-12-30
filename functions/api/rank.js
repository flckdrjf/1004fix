/**
 * 1004fix 미니게임 랭킹. GET /api/rank?game=ID, POST /api/rank {game,name,score}
 * GET 에 &period=YYYY-MM 또는 YYYY 를 주면 그 달·그 해의 순위를 돌려줍니다.
 * 저장: VISITS_KV 의 rank:<game>:<YYYY-MM>, rank:<game>:<YYYY>(한국 시각, 상위 100명), 1분짜리 rl:<IP 해시>,
 * nick:<별명>(4자리 비번의 소금·해시), 하루짜리 newid:<날짜>:<IP 해시>, 틀린 횟수 pinf:* (최대 하루).
 * IP 원문은 저장하지 않습니다. 점수는 게임이 브라우저에서 돌기 때문에 조작을 완전히 막을 수 없고,
 * 사람이 낼 수 없는 값만 거릅니다.
 */
const GAMES = {
  reaction: { low: true, min: 101, max: 3000 },
  snake: { low: false, min: 1, max: 400 },
  '2048': { low: false, min: 4, max: 400000, step: 4 },
  'memory-match': { low: true, min: 8, max: 500 },
  'slide-puzzle': { low: true, min: 5, max: 5000 },
  'number-tap': { low: true, min: 3000, max: 120000 },
  'color-word': { low: false, min: 1, max: 60 },
  'dot-hit': { low: false, min: 1, max: 80 },
  'stop-timing': { low: true, min: 0, max: 5000 },
  'number-type': { low: true, min: 3000, max: 120000 }
};
const TOP = 100;
const ROOM = /^[a-z0-9]{6}$/; // '우리끼리 방' 코드. 링크를 받은 사람끼리의 순위.
// 국가는 본인이 고른 값만 저장합니다(위치 추적 없음). 빈 값은 '월드'.
const COUNTRIES = ['', 'KR', 'US', 'JP', 'CN', 'TW', 'HK', 'IN', 'ES', 'MX', 'GB', 'DE', 'FR', 'IT', 'BR', 'CA', 'AU', 'VN', 'TH', 'PH', 'ID', 'SG', 'MY', 'RU', 'TR', 'SA'];
const BAD = ['시발','씨발','ㅅㅂ','병신','ㅂㅅ','개새','좆','존나','니미','느금','섹스','보지','자지','fuck','shit','bitch','cunt','nigg','porn','sex','dick','pussy','まんこ','ちんこ','死ね','操你','傻逼','管理자','admin','운영자'];

function json(body, status) {
  return new Response(JSON.stringify(body), { status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
}
function month() { return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 7); }
export function cleanName(v) {
  const n = String(v || '').normalize('NFKC').trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}\p{M}\p{N} _-]{2,15}$/u.test(n)) return null;
  if ((n.match(/\p{N}/gu) || []).length > 4) return null; // 전화번호 방지
  const flat = n.toLowerCase().replace(/[ _\-0-9]/g, '');
  return BAD.some((w) => flat.includes(w)) ? null : n;
}
const same = (n, id) => n.toLowerCase().replace(/[ _-]/g, '') === id;
async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
async function read(env, key) {
  try { const a = JSON.parse((await env.VISITS_KV.get(key)) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
export async function onRequest(context) {
  const { request, env } = context;
  if (!env.VISITS_KV) return json({ error: 'unavailable' }, 503);
  const url = new URL(request.url);
  if (request.method === 'GET') {
    const game = url.searchParams.get('game');
    if (!Object.hasOwn(GAMES, game)) return json({ error: 'game' }, 400);
    const period = url.searchParams.get('period') || month();
    if (!/^20\d\d(-(0[1-9]|1[0-2]))?$/.test(period)) return json({ error: 'period' }, 400);
    const room = url.searchParams.get('room') || '';
    if (room && !ROOM.test(room)) return json({ error: 'room' }, 400);
    return json({ month: month(), period, top: await read(env, `rank:${game}:${period}${room ? ':r:' + room : ''}`) });
  }
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  if (request.headers.get('origin') !== url.origin) return json({ error: 'origin' }, 403);
  let body;
  try { const text = await request.text(); if (text.length > 300) return json({ error: 'size' }, 413); body = JSON.parse(text); } catch (e) { return json({ error: 'body' }, 400); }
  const game = body && body.game;
  if (!Object.hasOwn(GAMES, game)) return json({ error: 'game' }, 400);
  const g = GAMES[game], score = body.score;
  if (!Number.isInteger(score) || score < g.min || score > g.max || (g.step && score % g.step)) return json({ error: 'score' }, 400);
  const name = cleanName(body.name);
  if (!name) return json({ error: 'name' }, 400);

  const country = body.country === undefined ? '' : body.country;
  if (!COUNTRIES.includes(country)) return json({ error: 'country' }, 400);

  const ip = request.headers.get('cf-connecting-ip') || '';
  const room = body.room || '';
  if (room && !ROOM.test(room)) return json({ error: 'room' }, 400);
  const pepper = env.VISIT_SALT || '1004fix-rank';
  const ipHash = await hash(ip + ':' + pepper);
  const rl = 'rl:' + ipHash;
  if (await env.VISITS_KV.get(rl)) return json({ error: 'wait' }, 429);

  // 별명 주인 확인: 처음 순위에 올릴 때 정한 4자리 비번. 비번 원문은 저장하지 않습니다.
  const pin = body.pin;
  if (typeof pin !== 'string' || !/^[0-9]{4}$/.test(pin)) return json({ error: 'pin' }, 400);
  const id = name.toLowerCase().replace(/[ _-]/g, '');
  const nickKey = 'nick:' + id;
  let owner = null;
  try { owner = JSON.parse((await env.VISITS_KV.get(nickKey)) || 'null'); } catch (e) {}
  if (owner) {
    // 대입 방지: 같은 IP는 별명당 1시간에 5번, 별명 전체는 하루 50번까지.
    const mineKey = `pinf:${ipHash}:${id}`, allKey = `pinf:all:${id}`;
    const mineFails = +(await env.VISITS_KV.get(mineKey)) || 0;
    const allFails = +(await env.VISITS_KV.get(allKey)) || 0;
    if (mineFails >= 5 || allFails >= 50) return json({ error: 'locked' }, 429);
    if (await hash(owner.salt + ':' + pin + ':' + pepper) !== owner.hash) {
      await env.VISITS_KV.put(mineKey, String(mineFails + 1), { expirationTtl: 3600 });
      await env.VISITS_KV.put(allKey, String(allFails + 1), { expirationTtl: 86400 });
      return json({ error: 'wrongpin' }, 403);
    }
  }

  // 새 별명은 IP(해시)당 하루 3개까지. 기존 별명은 제한 없습니다.
  const newKey = `newid:${new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)}:${ipHash}`;
  let made = 0;
  if (!owner) {
    made = +(await env.VISITS_KV.get(newKey)) || 0;
    if (made >= 3) return json({ error: 'manynew' }, 429);
  }

  const better = (a, b) => (g.low ? a < b : a > b);
  const boards = {};
  let changed = false;
  const periods = [month(), month().slice(0, 4)];
  const targets = periods.map((p) => [p, '']).concat(room ? periods.map((p) => [p, ':r:' + room]) : []);
  for (const [period, suffix] of targets) {
    const where = `rank:${game}:${period}${suffix}`;
    const list = await read(env, where);
    const mine = list.find((e) => same(e.n, id));
    let next = list;
    if (!mine || better(score, mine.s)) {
      next = list.filter((e) => !same(e.n, id)).concat({ n: name, s: score, c: country })
        .sort((a, b) => (g.low ? a.s - b.s : b.s - a.s)).slice(0, TOP);
    }
    if (JSON.stringify(next) !== JSON.stringify(list)) { // 순위가 바뀔 때만 씁니다 (무료 쓰기 한도 절약)
      await env.VISITS_KV.put(where, JSON.stringify(next));
      changed = true;
    }
    if (suffix === (room ? ':r:' + room : '')) boards[period.length === 4 ? 'year' : 'month'] = next;
  }
  if (changed) {
    await env.VISITS_KV.put(rl, '1', { expirationTtl: 60 });
    if (!owner) {
      const salt = crypto.randomUUID();
      await env.VISITS_KV.put(nickKey, JSON.stringify({ salt, hash: await hash(salt + ':' + pin + ':' + pepper) }));
      await env.VISITS_KV.put(newKey, String(made + 1), { expirationTtl: 86400 });
    }
  }
  return json({ month: month(), period: month(), top: boards.month, ranked: changed });
}
