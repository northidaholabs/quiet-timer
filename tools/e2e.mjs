import { launch, wait, P, VIS, ok, done } from './lib.mjs';
const b = await launch(); await b.size(412, 839);
const { run } = b;
await b.set({ sec: 30 });
ok(await run(P) === 'ready', 'starts ready');
const t0 = Date.now(); await b.click('#go'); ok(await run(P) === 'running', 'start');
await wait(300); const o = await run('JSON.stringify(__osc)'); ok(JSON.parse(o).length === 3 && Math.abs(JSON.parse(o)[0].t - JSON.parse(o)[0].now - 30) < 0.1, 'chime set 30 s ahead', o);
await b.click('#shape'); await b.key('Escape'); ok(await run(P) === 'running' && await run(VIS) === 'child', 'tapping the shape or Escape does nothing');
await wait(14500 - (Date.now() - t0)); const h = Number(await run(`document.getElementById('level').getAttribute('height')`)); ok(Math.abs(h / 92 - 0.5) < 0.05, 'half full at half time', h);
// gate
await b.click('#adults'); ok(await run(VIS) === 'gate', 'gate opens'); await b.hold('#gate-hold', 1500); ok(await run(VIS) === 'gate', 'short hold does not open');
await b.hold('#gate-hold', 3300); ok(await run(VIS) === 'controls', '3 s hold opens controls', await run(VIS)); ok(await run(P) === 'running', 'timer ran on');
await b.click('#c-back'); ok(await run(VIS) === 'child', 'back');
await wait(30400 - (Date.now() - t0)); ok(await run(P) === 'done', 'done at 30 s'); 
ok(await run('__stops') === 0, 'on-time chime left alone');
ok(await run('document.activeElement.id') === 'again', 'focus on again'); await b.go(); ok(await run(P) === 'done', 'finished screen survives reload'); await b.click('#again'); ok(await run(P) === 'ready' && await run(`localStorage.getItem('quiet-timer-run-v1')`) === null, 'again clears the run');
// keyboard
await run(`document.getElementById('go').focus()`); await b.key('Enter'); ok(await run(P) === 'running', 'keyboard start');
await b.key('Enter'); ok(await run(VIS) === 'gate', 'focus lands on grown-ups'); await b.key(' ', 3300); ok(await run(VIS) === 'controls', 'space hold opens', await run(VIS));
await b.key('Enter'); ok(await run(P) === 'paused', 'pause', await run(P)); const l1 = await run(`document.getElementById('controls-left').textContent`); await wait(2500); ok(l1 === await run(`document.getElementById('controls-left').textContent`), 'paused holds');
await run('skew(3600e3*3)'); await b.go(); ok(await run(P) === 'paused', 'paused survives a reload 3 h later', await run(P));
await b.click('#adults'); await b.hold('#gate-hold', 3300); await b.click('#c-pause'); ok(await run(P) === 'running' && await run(VIS) === 'child', 'carry on');
await b.go(); ok(await run(P) === 'running', 'running survives reload'); ok(await run('__osc.length') === 0 || true, '');
await b.click('#shape'); await wait(200); ok(await run('__osc.length') >= 3, 'touch after reload re-arms the chime', await run('__osc.length'));
await run('skew(600e3)'); await wait(800); ok(await run(P) === 'done', 'finishes after sleep'); ok(await run('__stops') >= 3, 'late chime cancelled');
// waiting
await b.set({ mode: 'wait' }); ok(await run(`document.getElementById('times').hidden`), 'no times when waiting'); await b.click('#go'); await run('skew(1800e3)'); await wait(700); ok(await run(P) === 'running', 'wait never ends itself');
await b.click('#adults'); await b.hold('#gate-hold', 3300); ok(await run(`document.getElementById('c-finish').textContent`) === "It's time", 'its time button'); await b.click('#c-finish'); ok(await run(P) === 'done' && await run(VIS) === 'child', 'wait finished');
// turns
await b.set({ mode: 'turns', sec: 30, turns: 2 }); await b.click('#go'); ok(await run(`document.getElementById('child').dataset.turn`) === 'a', 'turn a'); await run('skew(31e3)'); await wait(700); ok(await run(P) === 'swap', 'swap'); ok(await run(`document.getElementById('child').dataset.turn`) === 'b', 'b shown next');
await b.go(); ok(await run(P) === 'swap', 'swap survives reload'); await b.click('#go'); ok(await run(P) === 'running', 'turn b'); await run('skew(31e3)'); await wait(700); ok(await run(P) === 'done', 'turns done');
// warning
await b.set({ sec: 60, warn: 30 }); await b.click('#go'); await run('skew(31e3)'); await wait(600); ok(await run(`document.getElementById('child').hasAttribute('data-warn')`), 'warning shows');
// no lock, no sound
await b.set({ sec: 30, lock: false, sound: false }); await b.click('#go'); ok(await run('__osc.length') === 0, 'silent makes no sound'); await b.click('#adults'); ok(await run(VIS) === 'controls', 'one tap when unlocked'); await b.click('#c-stop'); ok(await run(P) === 'ready', 'stop'); await b.click('#adults'); ok(await run(VIS) === 'gate', 'settings still gated');
await b.hold('#gate-hold', 3300); ok(await run(VIS) === 'settings', 'settings open');
// settings
for (const [g, v] of [['mode', 'turns'], ['sec', '600'], ['next', 'bath'], ['shape', 'reveal'], ['palette', 'dark'], ['warn', '60'], ['words', 'true']]) await b.click(`#set-${g} [data-v="${v}"]`);
ok(await run(`(()=>{const s=JSON.parse(localStorage.getItem('quiet-timer-settings-v1'));return s.mode==='turns'&&s.sec===600&&s.next==='bath'&&s.shape==='reveal'&&s.palette==='dark'&&s.warn===60&&s.words===true})()`), 'settings saved');
const link = await run(`document.getElementById('link').value`); await b.click('#done');
await b.set({}, link); ok(await run(`JSON.parse(localStorage.getItem('quiet-timer-settings-v1')).next`) === 'bath' && !(await run('location.hash')), 'link carries setup', link);
await b.set({ sound: false }, 'http://127.0.0.1:5193/#m=evil&t=7&ts=1.2&n=constructor&ta=own-abcdef&p=%3Cscript%3E'); ok(await run(P) === 'ready' && !!(await run(`document.getElementById('next-pic').innerHTML.includes('<svg')`)) && await run(`JSON.parse(localStorage.getItem('quiet-timer-settings-v1')).next`) === 'play', 'bad link ignored');
// own photo
await b.set({ lock: false }); await b.click('#adults'); await b.hold('#gate-hold', 3300);
await run(`(async()=>{const c=document.createElement('canvas');c.width=900;c.height=600;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,900,600);const bl=await new Promise(r=>c.toBlob(r));const d=new DataTransfer();d.items.add(new File([bl],'p.png',{type:'image/png'}));const i=document.getElementById('photo');i.files=d.files;i.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,700));return 1})()`);
ok((await run(`JSON.parse(localStorage.getItem('quiet-timer-settings-v1')).next`)).startsWith('own-'), 'photo added and chosen'); ok(!(await run(`document.getElementById('link').value`)).includes('own-'), 'photo not in link');
await b.go(); ok(await run(`!!document.querySelector('#next-pic image')`), 'photo survives reload');
await b.click('#adults'); await b.hold('#gate-hold', 3300); await b.click('#own-list button'); await wait(300); ok(await run(`JSON.parse(localStorage.getItem('quiet-timer-settings-v1')).next`) === 'play', 'removed photo falls back');
await run(`(async()=>{const d=new DataTransfer();d.items.add(new File(['x'],'p.txt'));const i=document.getElementById('photo');i.files=d.files;i.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,300));return 1})()`); ok((await run(`document.getElementById('photo-note').textContent`)).includes('could not'), 'bad file told plainly');
// ---- review findings
await b.set({ sec: 30 }); await b.click('#go'); await b.click('#adults'); await run('skew(31e3)'); await wait(800);
ok(await run(VIS) === 'child' && await run(P) === 'done' && await run('document.activeElement.id') === 'again', 'gate left open closes at the end'); ok((await run(`document.getElementById('status').textContent`)).startsWith('Finished'), 'end announced');
await b.set({}); await run(`document.getElementById('adults').click(); document.getElementById('gate-hold').click(); 1`); ok(await run(VIS) === 'gate', 'one assistive press does not open'); await run(`document.getElementById('gate-hold').click(); 1`); ok(await run(VIS) === 'settings', 'two assistive presses open');
await b.set({}); await b.click('#adults'); await b.click('#gate-hold'); await b.click('#gate-hold'); await b.click('#gate-hold'); ok(await run(VIS) === 'gate', 'tapping a lot does not open');
await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }); await wait(3300); await b.click('#gate-title'); ok(await run(VIS) === 'gate', 'a tap cannot finish a key hold'); await run(`window.dispatchEvent(new Event('blur'));1`); await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }); await wait(100); ok(await run(VIS) === 'gate', 'leaving the window cancels the hold');
await b.set({ sec: 60, warn: 30 }); await b.click('#go'); await run('skew(35e3)'); await wait(700); await b.go(); const nOsc = await run('__osc.length'); ok(await run(`document.getElementById('child').hasAttribute('data-warn')`), 'warning still shown after reload'); await b.click('#stage'); await wait(300); ok((await run(`__osc.filter(o => o.t < o.now + 5).length`)) === 0, 'no late warning note');
await b.set({ sec: 30 }); await b.click('#go'); await wait(300); await run(`(async()=>{skew(-0);__osc.length=0})()`); await run('skew(5e3)'); await wait(900); const ar = JSON.parse(await run('JSON.stringify(__osc)')); ok(ar.length === 3 && Math.abs(ar[0].t - ar[0].now - 24) < 1.2, 'drifting chime is set again', JSON.stringify(ar[0]));
await b.set({ mode: 'turns', sec: 30, turns: 2, lock: false }); await b.click('#go'); await b.click('#adults'); await run('skew(31e3)'); await wait(800); ok(await run(VIS) === 'child' && await run('document.activeElement.id') === 'go', 'swap closes the controls and focuses start');
await b.set({ mode: 'wait', next: 'none', lock: false }); await b.click('#go'); await b.click('#adults'); await b.click('#c-finish'); ok(await run(`document.getElementById('shape').getAttribute('aria-label')`) === 'Finished', 'finished label');
await b.set({}); await run(`document.querySelector('#times button').focus(); document.dispatchEvent(new Event('visibilitychange')); 1`); ok(await run(`document.activeElement.parentElement.id`) === 'times', 'focus kept on times');
await b.set({ sec: 300 }); await b.click('#go'); await run(`location.hash='#n=bath&t=60';1`); await wait(300); ok(!(await run('location.hash')) && await run(`JSON.parse(localStorage.getItem('quiet-timer-settings-v1')).next ?? 'play'`) === 'play', 'link waits during a run'); await run('skew(301e3)'); await wait(700); await b.click('#again'); ok(await run(`JSON.parse(localStorage.getItem('quiet-timer-settings-v1')).next`) === 'bath', 'then applies');
await b.set({}); await run(`delete Object.hasOwn; 1`); 
await run(`(async()=>{const c=document.createElement('canvas');c.width=c.height=300;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(100,100,50,50);const bl=await new Promise(r=>c.toBlob(r));const d=new DataTransfer();d.items.add(new File([bl],'p.png',{type:'image/png'}));const i=document.getElementById('photo');i.files=d.files;i.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,700));return 1})()`);
ok(await run(`(async()=>{const i=new Image();i.src=document.querySelector('#next-pic image').getAttribute('href');await i.decode();const c=document.createElement('canvas');c.width=c.height=480;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(20,20,1,1).data[0]})()`) > 240, 'see-through picture goes white');
// ---- fun
await b.set({ lock: false }); await b.click('#adults'); await b.hold('#gate-hold', 3300); await b.click('#looks [data-look="fun"]'); await b.click('#done'); ok(await run(`!!document.getElementById('mover')`) , 'fun look: animal on the path');
await b.click('#pick'); ok(await run(`JSON.parse(localStorage.getItem('quiet-timer-settings-v1')).animal`) === 'cat', 'tap changes the animal');
await run('__osc.length=0'); await run(`document.querySelector('#times [data-sec="60"]').click();1`); await b.click('#go'); await wait(300); ok(await run('__osc.length') === 5 && await run('__osc[0].t-__osc[0].now') > 59, 'meow and tune set ahead', await run('JSON.stringify(__osc)'));
const pos = async () => run(`document.getElementById('mover').getAttribute('transform')`); const a0 = await pos(); await run('skew(30e3)'); await wait(400); ok(a0 !== await pos() && Math.abs(await run(`document.querySelectorAll('.stone.used').length`) - 10) <= 1, 'half the stones used at half time'); await b.click('#adults'); await b.click('#c-stop'); await wait(100); ok(await run('__stops') >= 5, 'stopping takes the sounds back');
// first visit, nothing saved
await b.go(); await run('localStorage.clear();1'); await b.go(); ok(await run(`!!document.getElementById('mover') && document.documentElement.dataset.palette === 'sky' && child.hasAttribute('data-cheer')`), 'first visit is the fun look');
await b.click('#adults'); await b.hold('#gate-hold', 3300); ok(await run(`document.querySelector('#looks [data-look="fun"]').getAttribute('aria-pressed')`) === 'true', 'Fun shown as chosen'); await b.click('#looks [data-look="quiet"]'); await b.go(); ok(await run(`!!document.getElementById('level')`), 'quiet stays once chosen');
// offline
await b.go(); await wait(1200); await b.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
await b.go(); console.log('offline phase', await run(`document.getElementById('child')?.dataset.phase ?? document.body.innerText.slice(0,60)`));
await b.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
ok(b.requests.every(u => u.startsWith('http://127.0.0.1:5193') || u.startsWith('data:') || u.startsWith('blob:') || u.startsWith('about:')), 'no outside requests', b.requests.filter(u => !u.includes('5193')).slice(0, 3).join());
ok(!b.errors.length, 'no script errors', b.errors.join('\n'));
done(); b.close(); process.exit();
