/**
 * 1004fix 도구 사용 횟수(월별, 한국 시각). GET /api/use → {month, counts, prev, rank}, POST /api/use {tool}
 * 저장: RANK_DB(D1) 의 use_counts(달, 도구, 횟수)뿐이며 누가 썼는지는 저장하지 않습니다.
 * 같은 사람이 같은 도구를 60초 안에 다시 쓰면 세지 않습니다. 이 판정용으로 IP 를 해시한 값을
 * limits 표에 60초짜리로 두고, 만료된 것은 다음에 셀 때 지웁니다. IP 원문은 저장하지 않습니다.
 */
const TOOLS = new Set(('calculator base64-codec bmi-calculator color-converter color-palette-extractor compound-interest-calc cooking-ratio-scaler ' +
  'deposit-interest-calc exif-viewer-stripper favicon-generator fuel-cost-calc heating-cost-calc id-photo-maker image-compress-resize ' +
  'image-rotate-flip japan-era-converter json-formatter label-studio loan-calculator markdown-html-converter net-salary-calc ' +
  'password-generator pdf-merge-split percent-unit-date-calc qr-code-generator severance-pay stock-avg-profit text-cleaner-counter ' +
  'tip-bill-split-calculator translator travel-budget-calculator unix-timestamp-converter url-encoder-decoder utm-builder ' +
  'vat-calculator watermark-maker-local withholding-3-3 world-time-converter ' +
  'savings-plan rent-convert broker-fee cagr-return break-even goal-saving inflation-value debt-ratio holiday-pay annual-leave subscription-total unit-price find-replace text-diff dummy-text regex-tester uuid-generator hash-generator html-entity jwt-decoder csv-json base-converter roman-numeral morse-code px-rem gradient-css shadow-css contrast-check slug-maker char-inspector hangul-typo initial-consonant manuscript-count image-convert image-crop images-to-pdf photo-collage image-caption image-mosaic circle-crop image-filter grid-split svg-to-png signature-pad pdf-rotate pdf-page-numbers age-calc stopwatch countdown-timer pomodoro tally-counter random-picker team-splitter ladder-draw dice-coin bmr-calorie running-pace sleep-cycle due-date metronome typing-test aspect-ratio keyboard-test').split(' '));
/* 게임: 한 판 시작 = 1회. 도구와 섞이지 않게 'g:' 를 붙여 같은 표에 저장합니다. */
const GAMES = new Set(('2048 reaction number-tap color-word dot-hit stop-timing number-type snake memory-match slide-puzzle brick-breaker mine-field gem-match number-grid balloon-hop block-stack mole-tap four-row flip-discs five-stones paddle-duel star-guard meteor-dodge lane-drive roof-runner fruit-basket all-off box-push maze-run light-echo number-guess three-row dot-boxes picture-logic color-flood peg-jump ring-tower quick-math odd-shade bubble-clear rock-field road-cross cloud-jump cave-flight gravity-flip zigzag-road stick-bridge hoop-shot bow-aim putt-golf spot-kick ten-pins air-puck trail-duel land-claim drop-merge color-pour block-fit pipe-link car-exit draughts cell-spread seed-pits last-stick fleet-hunt card-tidy sum-thirteen card-chain seat-memory tile-recall number-rain aim-thirty big-pick flash-count arrow-swipe lane-tiles make-target magic-square zero-one tower-view mirror-light ice-slide color-link turn-tiles queen-place knight-walk sum-ten tile-pairs clock-read cup-track gauge-stop color-gate ring-guard line-fishing balance-find rule-tap chain-pop cake-flip frog-swap river-boat').split(' '));
const COOLDOWN = 60;
const FIRST = '2026-12'; /* 세기 시작한 달 */
const BOT = /(bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|selenium|lighthouse|curl|wget|python|axios|node-fetch|go-http|okhttp|java\/)/i;
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS use_counts (month TEXT NOT NULL, tool TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (month, tool))',
  'CREATE TABLE IF NOT EXISTS use_order (month TEXT PRIMARY KEY, day TEXT NOT NULL, v TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS visit_total (k TEXT PRIMARY KEY, n INTEGER NOT NULL)'
];
const ready = new WeakMap();

function json(body, status) {
  return new Response(JSON.stringify(body), { status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
}
const month = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 7);
async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
/* 순위: 매달 1일은 지난달 최종 순위로 시작하고, 다음 날부터는 매일 0시(한국 시각)에 이번 달 횟수로 다시 정합니다.
 * 이번 달 횟수가 같으면 지난달 횟수가 많은 쪽이 앞입니다. 방문이 들어올 때 계산하므로 예약 작업이 없습니다.
 * 지난달 횟수는 use_counts 에 그대로 남아 있습니다(달이 바뀌어도 지우지 않음). */
const lastMonth = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 2, 1)).toISOString().slice(0, 7);
async function snapshot(d, m, counts) {
  const kst = new Date(Date.now() + 9 * 3600 * 1000);
  if (kst.getUTCDate() === 1) return {}; /* 1일은 하루 종일 지난달 순위 그대로 */
  const day = kst.toISOString().slice(0, 10);
  const saved = await d.prepare('SELECT v FROM use_order WHERE month = ?1 AND day = ?2').bind(m, day).first();
  const old = saved && JSON.parse(saved.v);
  if (old && !Array.isArray(old)) return old;
  await d.prepare('INSERT INTO use_order (month, day, v) VALUES (?1, ?2, ?3) ON CONFLICT (month) DO UPDATE SET day = ?2, v = ?3')
    .bind(m, day, JSON.stringify(counts)).run();
  return counts;
}
export async function onRequest({ request, env }) {
  const d = env.RANK_DB;
  if (!d) return json({ error: 'unavailable' }, 503);
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'method' }, 405);
  let tool = '';
  if (request.method === 'POST') {
    if (request.headers.get('origin') !== url.origin) return json({ error: 'origin' }, 403);
    try { const t = await request.text(); if (t.length > 100) return json({ error: 'size' }, 413); const b = JSON.parse(t); tool = b.game ? (GAMES.has(b.game) ? 'g:' + b.game : '') : String(b.tool).startsWith('g:') ? '' : b.tool; }
    catch (e) { return json({ error: 'body' }, 400); }
    if (!tool || !(TOOLS.has(tool) || tool.startsWith('g:'))) return json({ error: 'tool' }, 400);
  }
  try {
    if (!ready.has(d)) ready.set(d, d.batch(SCHEMA.map((q) => d.prepare(q))).catch((e) => { ready.delete(d); throw e; }));
    await ready.get(d);
    const m = month();
    const read = async () => ((await d.prepare('SELECT n FROM use_counts WHERE month = ?1 AND tool = ?2').bind(m, tool).first()) || { n: 0 }).n;
    if (request.method === 'GET' && url.searchParams.has('live')) {
      /* 열어 둔 화면의 숫자 갱신: 읽기만 하며 방문이나 사용으로 세지 않습니다. */
      const res = await d.prepare("SELECT tool, n FROM use_counts WHERE month = ?1 AND tool NOT LIKE 'g:%'").bind(m).all();
      let visitors = null;
      try {
        const row = await d.prepare("SELECT n FROM visit_total WHERE k = 'total'").first();
        if (row) visitors = row.n;
        else if (env.VISITS_KV) visitors = parseInt(await env.VISITS_KV.get('total', { cacheTtl: 30 }) || '0', 10);
      } catch (e) {}
      return json({ month: m, counts: Object.fromEntries(res.results.map((r) => [r.tool, r.n])), visitors });
    }
    if (request.method === 'GET' && url.searchParams.has('history')) {
      /* 순위표 역사관: 끝난 달의 도구별 횟수(합계)만 내보냅니다. */
      const res = await d.prepare("SELECT month, tool, n FROM use_counts WHERE month >= ?1 AND month < ?2 AND tool NOT LIKE 'g:%'").bind(FIRST, m).all();
      const months = [];
      for (let x = lastMonth(m); x >= FIRST; x = lastMonth(x)) months.push({ month: x, counts: Object.fromEntries(res.results.filter((r) => r.month === x).map((r) => [r.tool, r.n])) });
      return json({ month: m, months });
    }
    if (request.method === 'GET') {
      const games = url.searchParams.has('games');
      const like = games ? "LIKE 'g:%'" : "NOT LIKE 'g:%'";
      const of = async (mm) => Object.fromEntries((await d.prepare('SELECT tool, n FROM use_counts WHERE month = ?1 AND tool ' + like).bind(mm).all()).results.map((r) => [games ? r.tool.slice(2) : r.tool, r.n]));
      const counts = await of(m), prev = await of(lastMonth(m));
      return json({ month: m, counts, prev, rank: await snapshot(d, games ? 'g:' + m : m, counts) });
    }
    const ip = request.headers.get('cf-connecting-ip') || '';
    if (!ip || BOT.test(request.headers.get('user-agent') || '')) return json({ count: await read(), counted: false });
    const now = Math.floor(Date.now() / 1000);
    const key = `use:${await hash(ip + ':' + (env.VISIT_SALT || '1004fix-use'))}:${tool}`;
    const gate = await d.prepare('INSERT INTO limits (k, n, exp) VALUES (?1, 1, ?3) ON CONFLICT (k) DO UPDATE SET exp = ?3 WHERE limits.exp <= ?2')
      .bind(key, now, now + COOLDOWN).run();
    if (!gate.meta.changes) return json({ count: await read(), counted: false });
    await d.batch([
      d.prepare('INSERT INTO use_counts (month, tool, n) VALUES (?1, ?2, 1) ON CONFLICT (month, tool) DO UPDATE SET n = n + 1').bind(m, tool),
      d.prepare("DELETE FROM limits WHERE k >= 'use:' AND k < 'use;' AND exp <= ?1").bind(now)
    ]);
    return json({ count: await read(), counted: true });
  } catch (e) {
    console.error('use counter', e && e.message);
    return json({ error: 'unavailable' }, 503);
  }
}
