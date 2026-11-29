// 只补 05：轮换弹药打到真破防，截结算层 + 战绩卡
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9337;
const BASE = 'https://pofang-game-hf2x9frsjfn.qoder.zone';
const PROFILE = 'D:/pofang/dev/shoot-card-profile';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = spawn(
  EDGE,
  [
    '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
    `--user-agent=${UA}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion',
    '--window-size=1000,850', 'about:blank',
  ],
  { stdio: 'ignore' },
);
process.on('exit', () => { try { browser.kill(); rmSync(PROFILE, { recursive: true, force: true }); } catch {} });

async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) => r.json());
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(500);
  }
  throw new Error('edge devtools not reachable');
}
const ws = new WebSocket(await connect());
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let msgId = 0;
const waiting = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { const { res, rej } = waiting.get(m.id); waiting.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
};
const cdp = (method, params = {}) => new Promise((res, rej) => { const id = ++msgId; waiting.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => {
  const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'js error');
  return r.result.value;
};

await cdp('Page.enable');
await cdp('Runtime.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1000, height: 850, deviceScaleFactor: 2, mobile: false });
await cdp('Page.navigate', { url: `${BASE}/` });
await cdp('Page.bringToFront');
await sleep(3000);

// 一次性音效提示要关掉，否则挡住画面
console.log('tip:', await evaluate(`[...document.querySelectorAll("button")].find(x=>x.textContent.includes("知道了"))?.click() || "none"`));
await sleep(400);

// 轮换三种弹药，别连续同一发（会被判复读扣分）
const PLAN = `
(async () => {
  const log = [];
  const kinds = ['讲道理', '阴阳回去', '胡搅蛮缠'];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const lastTag = () => { const r = document.querySelectorAll('.move-tag'); return r.length ? r[r.length - 1].innerText : ''; };
  const state = () => document.querySelector('.finisher') ? 'finisher'
    : document.querySelector('.result-overlay') ? 'result' : 'play';
  let idle = 0;
  for (let i = 0; i < 10 && state() === 'play'; i++) {
    const want = kinds.find((k) => !lastTag().includes(k)) || kinds[i % 3];
    const btn = [...document.querySelectorAll('.ammo-btn')].find((b) => b.textContent.includes(want) && !b.disabled);
    if (!btn) { if (++idle > 25) break; idle++; await sleep(1200); i--; continue; }
    idle = 0;
    const min = document.querySelectorAll('.judge-badge').length + 1;
    btn.click();
    await sleep(1500);
    const t0 = Date.now();
    let hit = false;
    while (Date.now() - t0 < 70000) {
      if (state() !== 'play') break;
      if (document.querySelectorAll('.judge-badge').length >= min) { hit = true; break; }
      await sleep(400);
    }
    log.push({ move: log.length + 1, want, hit,
      badge: [...document.querySelectorAll('.judge-badge')].pop()?.innerText.replace(/\\s+/g, ' ') });
    await sleep(900);
  }
  // 破防慢镜头要手动点掉，否则进不了结算层
  for (let i = 0; i < 12 && state() === 'finisher'; i++) { document.querySelector('.finisher').click(); await sleep(1200); }
  return { log, end: state() };
})()
`;
const out = await evaluate(PLAN);
console.log('trace:', JSON.stringify(out, null, 1));
console.log('overlay:', await evaluate(`document.querySelector('.result-overlay') ? document.querySelector('.result-overlay').innerText.replace(/\\s+/g,' ').slice(0,160) : 'NONE'`));

await sleep(3000); // 等破防演出落定
console.log('scrolled:', await evaluate(`(() => { const p = document.querySelector('.result-panel') || document.querySelector('.result-overlay'); if (p) { p.scrollTop = p.scrollHeight; return p.className; } return 'no-panel'; })()`));
await sleep(800);
const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
writeFileSync('D:/pofang/submission/screenshots/05-破防结算战绩卡.png', Buffer.from(data, 'base64'));
console.log('saved 05');
ws.close();
browser.kill();
