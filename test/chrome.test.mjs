// The Lantern Before Dawn — headless Chrome test + screenshot driver.
// Serves game/ locally, drives the installed Chrome over CDP with Node's
// built-in WebSocket, and:
//   1. loads the game, counts console errors and network requests (every
//      request must be localhost or a data: URI — zero external ones);
//   2. plays the whole game with real mouse clicks and key events: cupboard
//      key, shelf jar, garden firefly, workshop drawer + clock safe at six,
//      lantern wick + matches, ending panel;
//   3. opens each ?shot= scene from shots.json and saves a real render as
//      screenshots/<name> (JPEG, 1280x860, under 256 KiB).
//   node test/chrome.test.mjs [--shoot-only]
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const CHROME = '/home/hatch/workspace/.chrome/chrome-linux64/chrome';
const PORT = 8093;
const CDP_PORT = 9335;
const PROFILE = '/tmp/lantern-chrome-profile';
const shootOnly = process.argv.includes('--shoot-only');

let passed = 0;
let failed = 0;
function check(name, condition, detail = '') {
  if (condition) { passed += 1; console.log(`ok   ${name}`); }
  else { failed += 1; console.log(`FAIL ${name} ${detail}`); }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { const res = await fetch(url); if (res.ok) return true; } catch { /* not up yet */ }
    await sleep(200);
  }
  return false;
}

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = [];
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        for (const fn of this.listeners) fn(msg);
      }
    };
  }
  ready() { return new Promise((res) => { this.ws.onopen = res; }); }
  send(method, params = {}, sessionId) {
    const id = this.nextId++;
    const msg = { id, method, params };
    if (sessionId) msg.sessionId = sessionId;
    this.ws.send(JSON.stringify(msg));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  on(fn) { this.listeners.push(fn); }
}

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: root, stdio: 'ignore' });
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  `--remote-debugging-port=${CDP_PORT}`,
  `--user-data-dir=${PROFILE}`,
  '--window-size=1280,860', '--hide-scrollbars',
  'about:blank',
], { stdio: 'ignore' });

let exitCode = 0;
try {
  check('local server starts', await waitFor(`http://127.0.0.1:${PORT}/index.html`));
  check('chrome devtools responds', await waitFor(`http://127.0.0.1:${CDP_PORT}/json/list`));
  const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const cdp = new Cdp(page.webSocketDebuggerUrl);
  await cdp.ready();
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId: page.id, flatten: true });
  const send = (m, p = {}) => cdp.send(m, p, sessionId);
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });

  const consoleErrors = [];
  const requests = [];
  cdp.on((msg) => {
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || 'exception');
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
    } else if (msg.method === 'Network.requestWillBeSent') {
      requests.push(msg.params.request.url);
    }
  });

  async function evalJs(expr) {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval failed');
    return r.result.value;
  }
  async function mouseClick(x, y) {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
  async function key(type, k, code, keyCode) {
    await send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }
  async function clickHotspot(id) {
    const { x, y } = await evalJs(`(() => {
      const hs = window.__lantern.hotspots().find((h) => h.id === '${id}');
      if (!hs) return { x: -1, y: -1 };
      const r = window.__lantern.canvasRect();
      return {
        x: r.x + ((hs.rect[0] + hs.rect[2] / 2) / 960) * r.width,
        y: r.y + ((hs.rect[1] + hs.rect[3] / 2) / 540) * r.height,
      };
    })()`);
    if (x < 0) throw new Error(`hotspot ${id} not found in room ${await evalJs('window.__lantern.state.room')}`);
    await mouseClick(x, y);
    await sleep(350);
  }
  async function clickSelector(sel) {
    const { x, y } = await evalJs(`(() => {
      const el = document.querySelector('${sel}');
      if (!el) return { x: -1, y: -1 };
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    })()`);
    if (x < 0) throw new Error(`selector ${sel} not found`);
    await mouseClick(x, y);
    await sleep(300);
  }
  async function selectItem(item) {
    const idx = await evalJs(`window.__lantern.items().indexOf('${item}')`);
    if (idx < 0) throw new Error(`item ${item} not in inventory: ${await evalJs('window.__lantern.items().join(",")')}`);
    await clickSelector(`.slot[data-slot="${idx}"]`);
  }
  async function navigate(url) {
    await send('Page.navigate', { url });
    await sleep(2000);
  }

  if (!shootOnly) {
    // --- Full play-through with real input. ---
    await navigate(`http://127.0.0.1:${PORT}/index.html`);
    check('game object exists', await evalJs(`!!window.__lantern`));
    check('starts in the tea house', await evalJs(`window.__lantern.state.room === 'teahouse'`));
    check('opening dialogue shows', (await evalJs(`window.__lantern.dialogue()`)).length > 20);
    check('six hotspots in the tea house', (await evalJs(`window.__lantern.hotspots().length`)) === 6);

    await clickHotspot('cupboard');
    check('cupboard gives the brass key', (await evalJs(`window.__lantern.items()`)).includes('brass-key'));
    await clickHotspot('shelf');
    check('shelf gives the empty jar', (await evalJs(`window.__lantern.items()`)).includes('empty-jar'));
    await clickHotspot('cat');
    check('cat talks (dialogue mentions Miso)', (await evalJs(`window.__lantern.dialogue()`)).includes('Miso'));
    await clickHotspot('portrait');
    check('portrait hints at six', (await evalJs(`window.__lantern.dialogue()`)).includes('six'));

    // Keyboard: ArrowRight moves to the garden.
    await key('keyDown', 'ArrowRight', 'ArrowRight', 39);
    await key('keyUp', 'ArrowRight', 'ArrowRight', 39);
    await sleep(400);
    check('ArrowRight changes room to garden', await evalJs(`window.__lantern.state.room === 'garden'`));

    // Wrong item first: brass key on the lantern must not light it.
    await selectItem('brass-key');
    await clickHotspot('lantern');
    check('wrong item on lantern does not light it', await evalJs(`!window.__lantern.state.flags.lanternLit`));
    await key('keyDown', 'Escape', 'Escape', 27);
    await key('keyUp', 'Escape', 'Escape', 27);
    await sleep(200);

    await selectItem('empty-jar');
    await clickHotspot('fireflies');
    const itemsAfterFirefly = await evalJs(`window.__lantern.items()`);
    check('firefly caught in the jar', itemsAfterFirefly.includes('firefly-jar') && !itemsAfterFirefly.includes('empty-jar'));

    await clickHotspot('well');
    check('well gives a line', (await evalJs(`window.__lantern.dialogue()`)).includes('well'));

    await key('keyDown', 'ArrowRight', 'ArrowRight', 39);
    await key('keyUp', 'ArrowRight', 'ArrowRight', 39);
    await sleep(400);
    check('ArrowRight changes room to workshop', await evalJs(`window.__lantern.state.room === 'workshop'`));

    await clickHotspot('drawer');
    const itemsAfterDrawer = await evalJs(`window.__lantern.items()`);
    check('drawer gives matches and note', itemsAfterDrawer.includes('matches') && itemsAfterDrawer.includes('note'));

    await clickHotspot('clock');
    check('clock puzzle opens', await evalJs(`window.__lantern.clockOpen()`));
    // Wrong time first: try at 12:00, safe must stay shut.
    await clickSelector('#clock-try');
    check('safe stays shut at 12:00', await evalJs(`!window.__lantern.state.flags.clockSolved`));
    // Set 6:00: hour+ six times from 12.
    for (let i = 0; i < 6; i++) await clickSelector('#clock-hour-plus');
    check('clock reads 6:00', (await evalJs(`document.getElementById('clock-readout').textContent`)) === '6:00');
    await clickSelector('#clock-try');
    check('safe opens at 6:00, wick obtained', await evalJs(`window.__lantern.state.flags.clockSolved && window.__lantern.items().includes('wick')`));
    check('clock puzzle closes', await evalJs(`!window.__lantern.clockOpen()`));

    await key('keyDown', 'ArrowLeft', 'ArrowLeft', 37);
    await key('keyUp', 'ArrowLeft', 'ArrowLeft', 37);
    await sleep(400);
    check('ArrowLeft returns to garden', await evalJs(`window.__lantern.state.room === 'garden'`));

    await selectItem('wick');
    await clickHotspot('lantern');
    check('wick fits the lantern', await evalJs(`window.__lantern.state.flags.wickPlaced`));
    await selectItem('matches');
    await clickHotspot('lantern');
    check('matches light the lantern', await evalJs(`window.__lantern.state.flags.lanternLit`));
    await sleep(3200);
    check('ending panel opens', await evalJs(`window.__lantern.endingOpen()`));
    check('ending stats mention moves', (await evalJs(`document.getElementById('ending-stats').textContent`)).includes('moves'));

    check('no console errors while playing', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
    const external = requests.filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}`) && !u.startsWith('data:') && !u.startsWith('about:'));
    check('zero external network requests', external.length === 0, external.slice(0, 3).join(', '));
  }

  // --- Screenshots: real renders of each ?shot= scene. ---
  const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
  mkdirSync(join(root, 'screenshots'), { recursive: true });
  for (const shot of shots) {
    await navigate(`http://127.0.0.1:${PORT}/index.html${shot.query}`);
    await sleep(1500);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    const buf = Buffer.from(data, 'base64');
    const out = join(root, 'screenshots', shot.name);
    writeFileSync(out, buf);
    const bytes = statSync(out).size;
    check(`screenshot ${shot.name} under 256 KiB`, bytes < 262144, `${bytes} bytes`);
    console.log(`     ${shot.name}: ${bytes} bytes`);
  }
  // Shot scenes must also be error-free.
  check('no console errors in shot scenes', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
} finally {
  chrome.kill('SIGKILL');
  server.kill('SIGKILL');
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) exitCode = 1;
process.exit(exitCode);
