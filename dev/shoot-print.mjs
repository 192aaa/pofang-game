// 海报版 01–08 配图：无头 Edge + 正常 UA（browser-use 面板不可见时的备用出图路径）
// 用法：node dev/shoot-print.mjs [起始序号]
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9336;
const BASE = 'https://pofang-game-hf2x9frsjfn.qoder.zone';
const OUT = 'D:/pofang/submission/screenshots';
const PROFILE = 'D:/pofang/dev/shoot-print-profile';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0';
const from = Number(process.argv[2] ?? 1);
const DESKTOP = { width: 1000, height: 850, scale: 2 };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = spawn(
  EDGE,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    `--user-agent=${UA}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--disable-features=CalculateNativeWinOcclusion',
    '--window-size=1000,850',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

process.on('exit', () => {
  try {
    browser.kill();
    rmSync(PROFILE, { recursive: true, force: true });
  } catch {}
});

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
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});

let msgId = 0;
const waiting = new Map();
const net = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) {
    const { res, rej } = waiting.get(m.id);
    waiting.delete(m.id);
    m.error ? rej(new Error(m.error.message)) : res(m.result);
  }
  if (m.method === 'Network.responseReceived' && m.params.response.url.includes('/functions/')) {
    net.push({ url: m.params.response.url, status: m.params.response.status });
  }
};
const cdp = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = ++msgId;
    waiting.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });

const evaluate = async (expression) => {
  const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'js error');
  return r.result.value;
};

async function open(query = '', size = DESKTOP) {
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: size.width,
    height: size.height,
    deviceScaleFactor: size.scale,
    mobile: size.mobile ?? false,
  });
  await cdp('Network.enable');
  await cdp('Page.navigate', { url: `${BASE}/${query}` });
  await cdp('Page.bringToFront');
  await sleep(3000);
  await evaluate(HELPERS);
}

async function shot(name) {
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${OUT}/${name}`, Buffer.from(data, 'base64'));
  console.log('saved', name, JSON.stringify(net));
}

const HELPERS = `
window.__n = (sel) => document.querySelectorAll(sel).length;
window.__click = (text) => {
  const el = [...document.querySelectorAll('button, a')]
    .find((b) => b.textContent.trim().includes(text) && !b.disabled);
  if (!el) throw new Error('no button: ' + text);
  el.click();
  return true;
};
window.__hit = async (text) => {
  for (let attempt = 0; attempt < 2; attempt++) {
    const min = window.__n('.judge-badge, .judge-inject') + 1;
    window.__click(text);
    await new Promise((r) => setTimeout(r, 1500));
    const t0 = Date.now();
    while (Date.now() - t0 < 60000) {
      if (window.__n('.judge-badge, .judge-inject') >= min) {
        await new Promise((r) => setTimeout(r, 1200));
        return { badges: window.__n('.judge-badge'), inject: window.__n('.judge-inject'), rounds: window.__n('.round-mark'), tries: attempt + 1 };
      }
      if (document.querySelector('.result-overlay')) return 'overlay';
      const ready = [...document.querySelectorAll('.ammo-btn')].some((b) => !b.disabled);
      if (ready && Date.now() - t0 > 4000) break;
      await new Promise((r) => setTimeout(r, 400));
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error('turn failed 2x: ' + text + ' | alert=' + (document.querySelector('[role=alert]')?.innerText || '-'));
};
`;

await cdp('Page.enable');
await cdp('Runtime.enable');

// 先单独验一发真 LLM 回合能不能通（这是之前踩 30s 超时的地方）
await open('', DESKTOP);
if (from <= 1) await shot('01-首屏.png');
if (from <= 2) {
  console.log('hit:', await evaluate('window.__hit("讲道理")'));
  await evaluate('[...document.querySelectorAll("button")].find(x=>x.textContent.includes("知道了"))?.click()');
  await sleep(400);
  await shot('02-真LLM命中判定.png');
}
if (from <= 3) {
  await evaluate('window.__click("透视")');
  console.log('hit:', await evaluate('window.__hit("阴阳回去")'));
  await shot('03-透视模式.png');
}
if (from <= 4) {
  console.log('hit:', await evaluate('window.__hit("试图开挂")'));
  await shot('04-反注入拦截.png');
}
if (from <= 5) {
  const done = await evaluate(`(async () => {
    for (let i = 0; i < 6 && !document.querySelector('.result-overlay'); i++) {
      const b = [...document.querySelectorAll('.ammo-btn')].filter((x) => !x.disabled)[0];
      if (!b) { await new Promise((r) => setTimeout(r, 1500)); continue; }
      try { await window.__hit(b.textContent.trim()); } catch (e) { return 'ERR ' + e.message; }
    }
    const o = document.querySelector('.result-overlay');
    return o ? o.innerText.replace(/\\s+/g, ' ').slice(0, 60) : 'NO-OVERLAY';
  })()`);
  console.log('overlay:', done);
  await sleep(1500);
  await shot('05-破防结算战绩卡.png');
}
if (from <= 6) {
  await open('', DESKTOP);
  await evaluate('window.__click("造杠精")');
  await sleep(1200);
  await shot('06-造杠精面板.png');
}
if (from <= 7) {
  await open('', { width: 390, height: 844, scale: 3, mobile: true });
  await sleep(1500);
  await shot('07-移动端首屏.png');
}
if (from <= 8) {
  await open('?mode=taboo', DESKTOP);
  await sleep(1200);
  await shot('08-诱导说词模式.png');
}

ws.close();
browser.kill();
console.log('all done');
