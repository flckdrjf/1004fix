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
  'stop-timing': { low: true, min: 0, max: 4999 },
  'number-type': { low: true, min: 3000, max: 120000 }
};
// 새 미니게임 (games/arcade-data.js 와 같은 분류): 시간(ms)·횟수·점수
const ARCADE = [['mine-field number-grid maze-run picture-logic aim-thirty zero-one tower-view queen-place tile-pairs', { low: true, min: 1000, max: 3600000 }], ['all-off box-push number-guess color-flood ring-tower putt-golf color-pour pipe-link car-exit fleet-hunt card-tidy magic-square mirror-light ice-slide turn-tiles cake-flip frog-swap river-boat', { low: true, min: 1, max: 100000 }], ['brick-breaker gem-match balloon-hop block-stack mole-tap flip-discs paddle-duel star-guard meteor-dodge lane-drive roof-runner fruit-basket light-echo dot-boxes quick-math odd-shade bubble-clear rock-field road-cross cloud-jump cave-flight gravity-flip zigzag-road stick-bridge hoop-shot bow-aim spot-kick ten-pins air-puck trail-duel land-claim drop-merge block-fit cell-spread seed-pits sum-thirteen card-chain seat-memory tile-recall number-rain big-pick flash-count arrow-swipe lane-tiles knight-walk sum-ten clock-read cup-track gauge-stop color-gate ring-guard line-fishing balance-find rule-tap chain-pop', { low: false, min: 1, max: 1000000 }]];
ARCADE.forEach(([ids, rule]) => ids.split(' ').forEach((id) => { GAMES[id] = rule; }));
const TOP = 77; // 화면에 보여 주는 순위
const KEEP = 100; // KV 방식에서 저장하는 개수(D1 은 지우지 않고 모두 저장)
// 점수·이동 수가 같으면 마지막 점수를 더 빨리 낸 사람이 위. 시간 값이 없는 옛 기록은 뒤로.
const TIE_BY_TIME = ['snake', '2048', 'memory-match', 'slide-puzzle', 'color-word', 'dot-hit'];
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
    if (env.RANK_DB) {
      try { return json({ month: month(), period, top: await dbTop(env, game, period, room), store: 'd1' }); }
      catch (e) { console.error('rank db', e && e.message); return json({ error: 'unavailable' }, 503); }
    }
    return json({ month: month(), period, top: (await read(env, `rank:${game}:${period}${room ? ':r:' + room : ''}`)).slice(0, TOP) });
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
  const pin = body.pin;
  if (typeof pin !== 'string' || !/^[0-9]{4}$/.test(pin)) return json({ error: 'pin' }, 400);
  const id = name.toLowerCase().replace(/[ _-]/g, '');
  const time = TIE_BY_TIME.includes(game) && Number.isInteger(body.time) && body.time > 0 && body.time <= 3600000 ? body.time : undefined;
  if (env.RANK_DB) {
    try { return await dbPost(context, { game, g, name, id, score, time, country, room, pin, pepper, ipHash }); }
    catch (e) { console.error('rank db', e && e.message); return json({ error: 'unavailable' }, 503); }
  }
  const get = (key) => env.VISITS_KV.get(key);
  // 별명 주인 확인: 처음 순위에 올릴 때 정한 4자리 비번. 비번 원문은 저장하지 않습니다.
  const nickKey = 'nick:' + id;
  const [waiting, nick] = await Promise.all([get(rl), get(nickKey)]);
  if (waiting) return json({ error: 'wait' }, 429);
  let owner = null;
  try { owner = JSON.parse(nick || 'null'); } catch (e) {}
  if (owner) {
    // 대입 방지: 같은 IP는 별명당 1시간에 5번, 별명 전체는 하루 50번까지.
    const mineKey = `pinf:${ipHash}:${id}`, allKey = `pinf:all:${id}`;
    const [mineFails, allFails] = (await Promise.all([get(mineKey), get(allKey)])).map((v) => +v || 0);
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

  const cmp = (a, b) => (g.low ? a.s - b.s : b.s - a.s) || (a.t || 1e12) - (b.t || 1e12);
  const entry = time ? { n: name, s: score, c: country, t: time } : { n: name, s: score, c: country };
  const boards = {};
  const periods = [month(), month().slice(0, 4)];
  const targets = periods.map((p) => [p, '']).concat(room ? periods.map((p) => [p, ':r:' + room]) : []);
  const lists = await Promise.all(targets.map(([period, suffix]) => read(env, `rank:${game}:${period}${suffix}`)));
  const writes = [];
  targets.forEach(([period, suffix], i) => {
    const list = lists[i];
    const mine = list.find((e) => same(e.n, id));
    let next = list;
    if (!mine || cmp(entry, mine) < 0) {
      next = list.filter((e) => !same(e.n, id)).concat(entry)
        .sort(cmp).slice(0, KEEP);
    }
    if (JSON.stringify(next) !== JSON.stringify(list)) { // 순위가 바뀔 때만 씁니다 (무료 쓰기 한도 절약)
      writes.push(env.VISITS_KV.put(`rank:${game}:${period}${suffix}`, JSON.stringify(next)));
    }
    if (suffix === (room ? ':r:' + room : '')) boards[period.length === 4 ? 'year' : 'month'] = next.slice(0, TOP);
  });
  const changed = writes.length > 0;
  if (changed) {
    writes.push(env.VISITS_KV.put(rl, '1', { expirationTtl: 60 }));
    if (!owner) {
      const salt = crypto.randomUUID();
      writes.push(env.VISITS_KV.put(nickKey, JSON.stringify({ salt, hash: await hash(salt + ':' + pin + ':' + pepper) })));
      writes.push(env.VISITS_KV.put(newKey, String(made + 1), { expirationTtl: 86400 }));
    }
    await Promise.all(writes);
  }
  return json({ month: month(), period: month(), top: boards.month, ranked: changed });
}

/* ---------- D1 (env.RANK_DB 가 연결돼 있으면 사용) ----------
 * 기록은 D1 에 저장하고 지우지 않습니다. 예전 KV 기록은 처음 읽을 때 D1 로 복사하며 KV 원본은 그대로 둡니다.
 * 이중 보관: 순위판마다 하루 한 번 KV 'bak:rank:…' 에 사본(별명·점수·국가·시간만), 새 별명의 비번 해시는 KV 'nick:…' 에도 저장.
 * 복구: README 의 '랭킹 백업과 복구'. */
const NOTIME = 9999999999; // 시간 없는 기록은 같은 점수에서 뒤로
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS scores (game TEXT NOT NULL, period TEXT NOT NULL, room TEXT NOT NULL, id TEXT NOT NULL, n TEXT NOT NULL, s INTEGER NOT NULL, k INTEGER NOT NULL, c TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (game, period, room, id))',
  'CREATE INDEX IF NOT EXISTS scores_rank ON scores (game, period, room, k, t)',
  'CREATE TABLE IF NOT EXISTS nicks (id TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)'
];
const ready = new WeakMap(), done = new WeakMap(), cache = new WeakMap();
const memo = (map, db, make) => { if (!map.has(db)) map.set(db, make()); return map.get(db); };
async function db(env) {
  const d = env.RANK_DB;
  await memo(ready, d, () => d.batch(SCHEMA.map((q) => d.prepare(q))).catch((e) => { ready.delete(d); throw e; }));
  return d;
}
const UPSERT = 'INSERT INTO scores (game, period, room, id, n, s, k, c, t) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9) ' +
  'ON CONFLICT (game, period, room, id) DO UPDATE SET n = ?5, s = ?6, k = ?7, c = ?8, t = ?9 WHERE ?7 < scores.k OR (?7 = scores.k AND ?9 < scores.t)';
const upsert = (d, game, period, room, e) => d.prepare(UPSERT).bind(game, period, room, e.n.toLowerCase().replace(/[ _-]/g, ''),
  e.n, e.s, GAMES[game].low ? e.s : -e.s, e.c || '', e.t || NOTIME);
const rows = async (d, game, period, room, limit) => (await d.prepare('SELECT n, s, c, t FROM scores WHERE game = ?1 AND period = ?2 AND room = ?3 ORDER BY k, t LIMIT ?4')
  .bind(game, period, room, limit).all()).results.map((r) => (r.t < NOTIME ? r : { n: r.n, s: r.s, c: r.c }));
const keyOf = (game, period, room) => `rank:${game}:${period}${room ? ':r:' + room : ''}`;
async function migrate(env, d, game, period, room) {
  const key = keyOf(game, period, room), seen = memo(done, d, () => new Set());
  if (seen.has(key)) return;
  if (!(await d.prepare('SELECT v FROM meta WHERE k = ?1').bind('m:' + key).first())) {
    // KV 를 못 읽으면 예외를 그대로 던져 '복사 끝' 표시를 남기지 않습니다.
    const old = [];
    for (const k of [key, 'bak:' + key]) old.push(...JSON.parse((await env.VISITS_KV.get(k)) || '[]'));
    const good = old.filter((e) => e && typeof e.n === 'string' && Number.isInteger(e.s));
    if (good.length) await d.batch(good.map((e) => upsert(d, game, period, room, e))
      .concat(d.prepare('INSERT OR IGNORE INTO meta (k, v) VALUES (?1, ?2)').bind('m:' + key, String(good.length))));
  }
  if (seen.size > 2000) seen.clear();
  seen.add(key);
}
async function dbTop(env, game, period, room) {
  const d = await db(env), mem = memo(cache, d, () => new Map()), key = keyOf(game, period, room), hit = mem.get(key);
  if (hit && Date.now() - hit.at < 10000) return hit.top;
  await migrate(env, d, game, period, room);
  const top = await rows(d, game, period, room, TOP);
  if (mem.size > 500) mem.clear();
  mem.set(key, { at: Date.now(), top });
  return top;
}
const count = async (d, k, now) => ((await d.prepare('SELECT n FROM limits WHERE k = ?1 AND exp > ?2').bind(k, now).first()) || { n: 0 }).n;
const bump = (d, k, now, ttl) => d.prepare('INSERT INTO limits (k, n, exp) VALUES (?1, 1, ?3) ON CONFLICT (k) DO UPDATE SET ' +
  'n = CASE WHEN limits.exp > ?2 THEN limits.n + 1 ELSE 1 END, exp = CASE WHEN limits.exp > ?2 THEN limits.exp ELSE ?3 END').bind(k, now, now + ttl);
async function dbPost(context, p) {
  const { env } = context, d = await db(env), now = Math.floor(Date.now() / 1000);
  const { game, id, ipHash, pepper, pin, room } = p;
  if (await count(d, 'rl:' + ipHash, now)) return json({ error: 'wait' }, 429);
  const find = () => d.prepare('SELECT salt, hash FROM nicks WHERE id = ?1').bind(id).first();
  let owner = await find();
  if (!owner) { // 예전에 KV 에 만든 별명
    const old = JSON.parse((await env.VISITS_KV.get('nick:' + id)) || 'null');
    if (old) { await d.prepare('INSERT OR IGNORE INTO nicks (id, salt, hash) VALUES (?1, ?2, ?3)').bind(id, old.salt, old.hash).run(); owner = await find(); }
  }
  const wrong = async () => (await hash(owner.salt + ':' + pin + ':' + pepper)) !== owner.hash;
  if (owner) {
    const mineKey = `pinf:${ipHash}:${id}`, allKey = `pinf:all:${id}`;
    if (await count(d, mineKey, now) >= 5 || await count(d, allKey, now) >= 50) return json({ error: 'locked' }, 429);
    if (await wrong()) {
      await d.batch([bump(d, mineKey, now, 3600), bump(d, allKey, now, 86400)]);
      return json({ error: 'wrongpin' }, 403);
    }
  } else {
    const newKey = `newid:${new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)}:${ipHash}`;
    if (await count(d, newKey, now) >= 3) return json({ error: 'manynew' }, 429);
    const salt = crypto.randomUUID(), made = { salt, hash: await hash(salt + ':' + pin + ':' + pepper) };
    const r = await d.prepare('INSERT OR IGNORE INTO nicks (id, salt, hash) VALUES (?1, ?2, ?3)').bind(id, made.salt, made.hash).run();
    if (!r.meta.changes) { owner = await find(); if (await wrong()) return json({ error: 'wrongpin' }, 403); } // 같은 순간 먼저 만든 사람이 주인
    else {
      await bump(d, newKey, now, 86400).run();
      try { await env.VISITS_KV.put('nick:' + id, JSON.stringify(made)); } catch (e) { console.error('nick backup', e && e.message); }
    }
  }
  const periods = [month(), month().slice(0, 4)];
  const targets = periods.map((x) => [x, '']).concat(room ? periods.map((x) => [x, room]) : []); // 방 기록은 전체 순위에도
  for (const [period, r] of targets) await migrate(env, d, game, period, r);
  const entry = { n: p.name, s: p.score, c: p.country, t: p.time };
  const res = await d.batch(targets.map(([period, r]) => upsert(d, game, period, r, entry)));
  const changed = res.some((x) => x.meta.changes > 0);
  if (changed) {
    await d.batch([bump(d, 'rl:' + ipHash, now, 10), d.prepare('DELETE FROM limits WHERE exp < ?1').bind(now - 86400)]);
    const mem = memo(cache, d, () => new Map());
    targets.forEach(([period, r]) => mem.delete(keyOf(game, period, r)));
    context.waitUntil(backup(env, d, game, targets));
  }
  return json({ month: month(), period: month(), top: await rows(d, game, month(), room, TOP), ranked: changed });
}
async function backup(env, d, game, targets) {
  const day = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  for (const [period, room] of targets) {
    const key = keyOf(game, period, room);
    try {
      const last = await d.prepare('SELECT v FROM meta WHERE k = ?1').bind('b:' + key).first();
      if (last && last.v === day) continue;
      await env.VISITS_KV.put('bak:' + key, JSON.stringify(await rows(d, game, period, room, 1000)));
      await d.prepare('INSERT INTO meta (k, v) VALUES (?1, ?2) ON CONFLICT (k) DO UPDATE SET v = ?2').bind('b:' + key, day).run();
    } catch (e) { console.error('rank backup', e && e.message); }
  }
}
