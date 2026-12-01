/* 无头 Chrome 截图：浏览器内走真实登录表单拿 cookie → 打开路由 → 可选点击元素 → 截图
   用法: node .tools/shot.cjs --route "/#/shipLock/navigationScheduling/AlarmLinkage" --out D:/guanzhou/.tools/shots/a.png [--click ".push-btn"] [--wait 9000] */
const http = require('http')
const fs = require('fs')
const path = require('path')
const { spawn, execSync } = require('child_process')
const WebSocket = require('D:/guanzhou/shiplock_guangdong_demo/node_modules/ws')

const argv = process.argv.slice(2)
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d }

const BASE = arg('base', 'http://127.0.0.1:5173')
const route = arg('route', '/#/shipLock/navigationScheduling/AlarmLinkage')
const out = arg('out', 'D:/guanzhou/.tools/shots/shot.png')
const clickSel = arg('click', '')
const waitMs = Number(arg('wait', 9000))
const W = Number(arg('w', 1600))
const H = Number(arg('h', 900))
const USER = arg('user', 'admin')
const PASS = arg('pass', 'admin123')
const PORT = 9333 + Math.floor(Math.random() * 300)

const sleep = ms => new Promise(r => setTimeout(r, ms))

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => {
      let b = ''
      res.on('data', d => { b += d })
      res.on('end', () => { try { resolve(JSON.parse(b)) } catch (e) { reject(new Error('bad json')) } })
    }).on('error', reject)
  })
}

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map() }
  static async connect(port) {
    for (let i = 0; i < 80; i++) {
      try {
        const v = await getJson('http://127.0.0.1:' + port + '/json/version')
        const ws = new WebSocket(v.webSocketDebuggerUrl, { perMessageDeflate: false, maxPayload: 256 * 1024 * 1024 })
        await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej) })
        const c = new CDP(ws)
        ws.on('message', m => {
          const msg = JSON.parse(m)
          if (msg.id && c.pending.has(msg.id)) {
            const { res, rej } = c.pending.get(msg.id)
            c.pending.delete(msg.id)
            msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result)
          }
        })
        return c
      } catch (e) { await sleep(400) }
    }
    throw new Error('chrome devtools not reachable')
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej })
      this.ws.send(JSON.stringify({ id, method, params, sessionId }))
      setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); rej(new Error('cdp timeout ' + method)) } }, 60000)
    })
  }
}

const evalJs = async (cdp, S, expression) => {
  const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, S)
  if (r.exceptionDetails) return 'EXC: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text)
  return r.result && r.result.value
}

const LOGIN_JS = `(() => {
  const setVal = (el, v) => {
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  };
  const inputs = [...document.querySelectorAll('input')].filter(i => i.type !== 'hidden');
  if (inputs.length < 2) return 'no-inputs:' + inputs.length;
  setVal(inputs[0], ${JSON.stringify(USER)});
  setVal(inputs[1], ${JSON.stringify(PASS)});
  const btn = [...document.querySelectorAll('button')].find(b => /登\\s*录/.test(b.textContent || ''));
  if (!btn) return 'no-button';
  btn.click();
  return 'submitted';
})()`

async function main() {
  const profile = 'D:/guanzhou/.tools/chrome-profile-yh'
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--mute-audio',
    '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--force-device-scale-factor=1',
    '--window-size=' + W + ',' + H,
    '--user-data-dir=' + profile,
    '--remote-debugging-port=' + PORT,
    'about:blank',
  ], { stdio: 'ignore' })

  let cdp
  try {
    cdp = await CDP.connect(PORT)
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true })
    const S = sessionId
    await cdp.send('Page.enable', {}, S)
    await cdp.send('Network.enable', {}, S)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }, S)

    await cdp.send('Page.navigate', { url: BASE + '/#/login' }, S)
    await sleep(3000)

    let ok = false
    for (let attempt = 0; attempt < 2 && !ok; attempt++) {
      console.log('login attempt', attempt + 1, '->', await evalJs(cdp, S, LOGIN_JS))
      for (let i = 0; i < 20; i++) {
        await sleep(300)
        const tok = await evalJs(cdp, S, `localStorage.getItem('yh_token')`)
        if (tok) { ok = true; break }
      }
      if (!ok) await sleep(600)
    }
    if (!ok) console.log('WARN login may have failed')
    console.log('login ok')

    let r = route.replace(/^\//, '').replace(/^#/, '')
    if (!r.startsWith('/')) r = '/' + r
    const url = BASE + '/#' + r
    console.log('goto', url)
    await cdp.send('Page.navigate', { url }, S)
    await sleep(waitMs)

    const extraEval = arg('eval', '')
    if (extraEval) {
      console.log('eval ->', await evalJs(cdp, S, extraEval))
      await sleep(Number(arg('after', 2500)))
    }

    if (clickSel) {
      const r2 = await evalJs(cdp, S, `(() => { const el = document.querySelector(${JSON.stringify(clickSel)}); if (!el) return 'not-found'; el.click(); return 'clicked'; })()`)
      console.log('click', clickSel, '->', r2)
      await sleep(Number(arg('afterClick', 1400)))
    }

    const probe = arg('probe', '')
    if (probe) {
      const code = fs.readFileSync(probe, 'utf8')
      console.log('probe ->', await evalJs(cdp, S, code))
      await sleep(Number(arg('after2', 500)))
    }

    const probe2 = arg('probe2', '')
    if (probe2) {
      const code = fs.readFileSync(probe2, 'utf8')
      console.log('probe2 ->', await evalJs(cdp, S, code))
      await sleep(Number(arg('after3', 500)))
    }

    const clipArg = arg('clip', '')
    let clip
    if (clipArg) {
      const [x, y, w, h] = clipArg.split(',').map(Number)
      clip = { x, y, width: w, height: h, scale: Number(arg('scale', 2)) }
    }
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, ...(clip ? { clip } : {}) }, S)
    fs.mkdirSync(path.dirname(out), { recursive: true })
    fs.writeFileSync(out, Buffer.from(shot.data, 'base64'))
    console.log('saved', out, fs.statSync(out).size)
  } finally {
    if (cdp) try { cdp.ws.close() } catch (e) {}
    try { execSync('taskkill /PID ' + chrome.pid + ' /T /F', { stdio: 'ignore' }) } catch (e) {}
  }
}

main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
