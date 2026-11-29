import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
export const wait = ms => new Promise(r => setTimeout(r, ms));
export async function launch(port = 9455) {
  const prof = mkdtempSync(tmpdir() + '/qt-');
  const proc = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 60; i++) { try { t = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (t.length) break; } catch {} await wait(200); }
  const ws = new WebSocket(t.find(x => x.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(), errors = [], requests = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Network.requestWillBeSent') requests.push(d.params.request.url); };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    const __r = Date.now.bind(Date); window.__skew = 0; try { window.__skew = Number(sessionStorage.skew || 0); } catch {}; Date.now = () => __r() + window.__skew;
    window.skew = ms => { window.__skew += ms; sessionStorage.skew = window.__skew; };
    window.__osc = []; const __s = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (t) { this.__t = t; window.__osc.push({ now: this.context.currentTime, t, f: this.frequency.value }); return __s.call(this, t); };
    window.__stops = 0; const __d = OscillatorNode.prototype.disconnect; OscillatorNode.prototype.disconnect = function () { window.__stops++; return __d.call(this); };` });
  const run = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true, userGesture: false }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  const size = (w, h, mobile = true, dpr = 2) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  const go = async (url = 'http://127.0.0.1:5193/') => { await send('Page.navigate', { url }); await wait(900); };
  const at = sel => run(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  const click = async sel => { await run(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'center'})`); const [x, y] = await at(sel); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); await wait(60); };
  const hold = async (sel, ms) => { const [x, y] = await at(sel); await mouse('mousePressed', x, y); await wait(ms); await mouse('mouseReleased', x, y); await wait(500); };
  const key = async (k, ms = 30) => { const code = { ' ': 'Space', Enter: 'Enter', Escape: 'Escape' }[k]; const p = { key: k, code, windowsVirtualKeyCode: { ' ': 32, Enter: 13, Escape: 27 }[k], text: k === ' ' ? ' ' : k === 'Enter' ? '\r' : undefined }; await send('Input.dispatchKeyEvent', { type: 'keyDown', ...p }); await wait(ms); await send('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await wait(60); };
  const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(n + '.png', Buffer.from(r.result.data, 'base64')); };
  const set = async (o, url) => { await go(); await run(`localStorage.clear();sessionStorage.clear();localStorage.setItem('quiet-timer-settings-v1', JSON.stringify(${JSON.stringify({ shape: 'drink', tune: 'chime', cheer: false, palette: 'light', turnA: 'sun', turnB: 'moon', ...o })}));1`); await send('Page.navigate', { url: 'about:blank' }); await wait(200); await go(url); };
  return { run, size, go, click, hold, key, shot, set, send, errors, requests, close() { ws.close(); proc.kill(); } };
}
export const P = `document.getElementById('child').dataset.phase`;
export const VIS = `['child','gate','controls','settings'].find(i=>!document.getElementById(i).hidden)`;
let fails = 0;
export const ok = (c, n, extra = '') => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + n, c ? '' : extra); };
export const done = () => { console.log(fails ? `${fails} FAILED` : 'ALL OK'); };
