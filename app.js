// Quiet timer: the screens, sound and settings. Timing lives in clock.js, pictures in pictures.js.
import { createClock, clockText, spoken } from './clock.js?v=2';
import { PICTURES, loadPhotos, addPhoto, removePhoto, ownKeys, hasPicture, pictureName, pictureSvg, animalArt, ANIMALS, isOwn, MAX_PHOTOS } from './pictures.js?v=2';
import { chime, noise, cheer } from './sound.js?v=2';

// The same files run as the website and inside the Android app, where Capacitor adds native extras.
const SITE = 'https://timer.northidaholabs.com/';
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const plugin = name => (NATIVE && window.Capacitor.Plugins && window.Capacitor.Plugins[name]) || null;

const $ = id => document.getElementById(id);
const child = $('child'), gate = $('gate'), controls = $('controls'), settings = $('settings');
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* works without storage */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* same */ } },
};

// ---------- Settings (kept in this browser only) ----------
const KEY = 'quiet-timer-settings-v1', RUN = 'quiet-timer-run-v1';
const TIMES = [30, 60, 120, 180, 300, 600, 900, 1200, 1800, 2700, 3600];   // seconds
// New visitors get the fun look.
const DEFAULTS = {
  mode: 'countdown', sec: 300, childTime: true, times: [60, 120, 300, 600],
  next: 'play', words: true, shape: 'walk', animal: 'frog', childAnimal: true, tune: 'fun', cheer: true, color: 'blue', palette: 'sky', motion: 'auto', digits: false,
  sound: true, soundButton: true, volume: 'normal', warn: 0, lock: true, again: true,
  turns: 4, turnA: 'frog', turnB: 'cat',
};
// Two looks. Each sets pictures, colours and sound in one go, and leaves times and what comes next alone.
const LOOKS = {
  quiet: { shape: 'drink', tune: 'chime', cheer: false, palette: 'light', turnA: 'sun', turnB: 'moon' },
  fun:   { shape: 'walk', tune: 'fun', cheer: true, palette: 'sky', turnA: 'frog', turnB: 'cat' },
};
const ENUMS = {
  mode: ['countdown', 'wait', 'turns'], sec: TIMES, shape: ['walk', 'drink', 'bar', 'blocks', 'reveal'], animal: ANIMALS, tune: ['chime', 'fun'],
  color: ['blue', 'green', 'teal', 'purple', 'plum', 'clay', 'slate'], palette: ['light', 'sky', 'warm', 'soft', 'dark'],
  motion: ['auto', 'move', 'steps'], volume: ['quiet', 'normal'], warn: [0, 30, 60, 120], turns: [2, 4, 6, 8, 10],
};
const BOOLS = ['childTime', 'childAnimal', 'cheer', 'words', 'digits', 'sound', 'soundButton', 'lock', 'again'];
// Anything read from storage or a link goes through here, so bad values fall back to defaults.
function sanitize(o, base = DEFAULTS) {
  const out = { ...base };
  if (!o || typeof o !== 'object') return out;
  for (const k in ENUMS) if (ENUMS[k].includes(o[k])) out[k] = o[k];
  for (const k of BOOLS) if (typeof o[k] === 'boolean') out[k] = o[k];
  if (Array.isArray(o.times)) {
    const t = TIMES.filter(x => o.times.includes(x)).slice(0, 4);
    if (t.length >= 2) out.times = t;
  }
  for (const k of ['next', 'turnA', 'turnB']) if (Object.prototype.hasOwnProperty.call(PICTURES, o[k]) || isOwn(o[k]) || (k === 'next' && o[k] === 'none')) out[k] = o[k];
  return out;
}
let s = { ...DEFAULTS };
try { s = sanitize(JSON.parse(store.get(KEY) || '{}')); } catch { /* defaults */ }
// Only the choices that changed are written, so two open tabs don't undo each other's.
function save(...keys) {
  let o = {};
  try { o = JSON.parse(store.get(KEY) || '{}') || {}; } catch { /* start again */ }
  for (const k of keys.length ? keys : Object.keys(s)) o[k] = s[k];
  store.set(KEY, JSON.stringify(o));
}
// A photo that was removed (or never reached this device) falls back to a built-in picture.
function dropMissing() {
  for (const k of ['next', 'turnA', 'turnB']) if (s[k] !== 'none' && !hasPicture(s[k])) s[k] = DEFAULTS[k];
}

// Setup links: choices only, after the # in the address. Never photos, and never whether sound is on.
const LINK = { m: 'mode', t: 'sec', ct: 'childTime', ts: 'times', n: 'next', w: 'words', s: 'shape', c: 'color', p: 'palette', mo: 'motion',
  d: 'digits', sb: 'soundButton', v: 'volume', wa: 'warn', l: 'lock', a: 'again', tn: 'turns', ta: 'turnA', tb: 'turnB', an: 'animal', ca: 'childAnimal', tu: 'tune', ch: 'cheer' };
function setupLink() {
  const q = new URLSearchParams();
  for (const [short, k] of Object.entries(LINK)) q.set(short, Array.isArray(s[k]) ? s[k].join('.') : String(isOwn(s[k]) ? DEFAULTS[k] : s[k]));
  return `${NATIVE ? SITE : location.origin + location.pathname}#${q}`;   // links from the app point at the website
}
// A link opened while a timer runs waits until that timer is over.
let pending = '';
function takeLink() {
  if (!location.hash) return;
  pending = location.hash.slice(1);
  history.replaceState(null, '', location.pathname + location.search);
}
function applyLink() {
  const q = new URLSearchParams(pending), o = {};
  pending = '';
  for (const [short, k] of Object.entries(LINK)) {
    if (!q.has(short)) continue;
    const v = q.get(short);
    o[k] = k === 'times' ? v.split('.').map(Number) : BOOLS.includes(k) ? v === 'true' : typeof DEFAULTS[k] === 'number' ? Number(v) : v;
    if (isOwn(o[k])) delete o[k];
  }
  if (!Object.keys(o).length) return;
  s = sanitize(o, s); save();
}

// ---------- The timer ----------
const clock = createClock();
const active = () => ['running', 'paused', 'swap'].includes(clock.phase);
const mode = () => clock.phase === 'ready' ? s.mode : clock.mode;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const steps = () => s.motion === 'steps' || (s.motion === 'auto' && reduced.matches);
const runId = () => { try { return JSON.parse(store.get(RUN)).id; } catch { return ''; } };
let myRun = '';
function keep() {
  if (clock.phase !== 'ready') { myRun = clock.id; store.set(RUN, clock.save()); }
  else if (myRun && runId() === myRun) store.del(RUN);   // never another tab's timer
}
const say = t => { $('status').textContent = t; };

function start() {
  clock.start({ mode: s.mode, ms: s.sec * 1000, turns: s.turns, warn: s.warn * 1000 });
  say(s.mode === 'wait' ? 'Waiting.' : `Started. ${spoken(s.sec)}.`);
  changed(); $('adults').focus({ preventScroll: true });
}
function toStart() { clock.reset(); if (pending) { applyLink(); dropMissing(); } say(''); changed(); }

// Everything that follows from a change of phase: saved state, sound, screen lock, drawing.
function changed() { keep(); arm(); awake(); render(); }

function onTick(what) {
  if (what === 'warn') { keep(); render(); say('Nearly finished.'); if (s.sound && ctx && ctx.state === 'running') chime(ctx, ctx.currentTime + 0.02, VOLUME[s.volume], [523]); }
  if (what === 'swap' || what === 'done') {
    say(what === 'done' ? 'Finished.' + (s.next !== 'none' ? ` Next: ${pictureName(s.next)}.` : '') : `Next turn: ${pictureName(clock.turn % 2 ? s.turnA : s.turnB)}.`);
    // The chime was set ahead of time. If the device slept through the end, a late one would only startle.
    if (Date.now() - clock.endedAt > 4000 || (ctx && armedAt > ctx.currentTime + 0.5)) cancelChime();
    keep(); awake();
    if (settings.hidden) { cancelHold(); show(child); focusChild(); }   // the ending is never left behind the gate or the controls
  }
}
// Checked every frame while on screen, and twice a second so a hidden tab still notices the end.
const focusChild = () => ($('go').hidden ? $('again').hidden ? $('adults') : $('again') : $('go')).focus({ preventScroll: true });
function beat() { const w = clock.tick(); if (w) onTick(w); else if (clock.phase === 'running') draw(); }
let lastBeat = 0;
(function loop(now) { if (clock.phase === 'running' && now - lastBeat > 40) { lastBeat = now; beat(); } requestAnimationFrame(loop); })(0);
setInterval(() => {
  beat(); if (!controls.hidden) showLeft();
  // If the audio clock fell behind (device sleep, a phone call), set the chime again.
  if (armed.length && clock.phase === 'running' && ctx.state === 'running' && Math.abs(armedAt - audioEnd()) > 0.3) arm();
  if (!gate.hidden && !held && performance.now() - gateSeen > 30000) { show(child); $('adults').focus({ preventScroll: true }); }
}, 500);

// ---------- Sound: one soft chime, made on the device ----------
// It is handed to the audio clock when the timer starts, so it plays on time even when a hidden tab is slowed down.
const VOLUME = { quiet: 0.04, normal: 0.1 };
let ctx = null, armed = [], armedAt = 0;
const audioEnd = () => ctx.currentTime + Math.max(0, clock.end - Date.now()) / 1000;
function audioReady() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = ctx || new AC();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return true;
}
// Who is on the path: the animal picked, or in turn taking the picture whose turn it is.
const upTurn = () => clock.phase === 'swap' ? clock.turn + 1 : clock.phase === 'ready' ? 0 : clock.turn;
const mover = () => mode() === 'turns' ? (upTurn() % 2 ? s.turnB : s.turnA) : s.animal;
const ending = t => s.tune === 'fun' ? cheer(ctx, mover(), t, VOLUME[s.volume]) : chime(ctx, t, VOLUME[s.volume]);
const endingNow = () => { if (s.sound && audioReady()) ending(ctx.currentTime + 0.02); };
const noiseNow = k => { if (s.sound && audioReady()) noise(ctx, k, ctx.currentTime + 0.02, VOLUME[s.volume]); };
function cancelChime() { for (const o of armed) { try { o.stop(); o.disconnect(); } catch { /* already over */ } } armed = []; }
function arm() {
  cancelChime();
  if (!s.sound || clock.phase !== 'running' || clock.mode === 'wait' || !audioReady()) return;
  armedAt = audioEnd(); armed = ending(armedAt);
}

// ---------- Keeping the screen on ----------
let lock = null;
async function awake() {
  const want = clock.phase === 'running' && !document.hidden, k = plugin('KeepAwake');
  if (k) { (want ? k.keepAwake() : k.allowSleep()).catch(() => {}); return; }
  try {
    if (want && !lock && navigator.wakeLock) {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
      if (clock.phase !== 'running') { lock.release(); lock = null; }
    } else if (!want && lock) { const l = lock; lock = null; await l.release(); }
  } catch { lock = null; }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelHold(); return; }
  beat(); if (clock.phase === 'running') arm(); awake(); render();
});

// ---------- Drawing ----------
const style = () => (s.shape === 'reveal' && s.next === 'none') ? 'drink' : s.shape;
// A built-in picture or photo placed inside a drawing.
const placed = (k, x, y, size) => pictureSvg(k).replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" `);
const GLASS = 'M22 28L31 124Q32 128 36 128H64Q68 128 69 124L78 28Z';
const FIG = {
  drink: `<svg viewBox="0 0 100 133" aria-hidden="true"><defs><clipPath id="glass-in"><path d="${GLASS}"/></clipPath></defs>
    <path d="M58 26L70 4H84" fill="none" stroke="#E5484D" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="back" d="${GLASS}"/><g clip-path="url(#glass-in)"><path d="M58 26L44 118" fill="none" stroke="#E5484D" stroke-width="6" stroke-linecap="round" opacity=".55"/><rect class="left" id="level" x="10" width="80" data-top="36" data-bottom="128" opacity=".9"/></g>
    <path d="M33 46L39 112" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/><path class="line" d="${GLASS}"/></svg>`,
  bar: `<svg viewBox="0 0 100 133" aria-hidden="true"><defs><clipPath id="bar-in"><rect x="28" y="6" width="44" height="121" rx="22"/></clipPath></defs>
    <rect class="back" x="28" y="6" width="44" height="121" rx="22"/><g clip-path="url(#bar-in)"><rect class="left" id="level" x="28" width="44" data-top="6" data-bottom="127"/></g><rect class="line" x="28" y="6" width="44" height="121" rx="22"/></svg>`,
  blocks: `<svg viewBox="0 0 100 133" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => {
    const r = Math.floor(i / 2), x = 20 + (i % 2) * 32, y = 107 - r * 25;
    return `<rect class="line gap" x="${x}" y="${y}" width="27" height="20" rx="5" stroke-dasharray="3 5" opacity=".5"/><rect class="left block" x="${x}" y="${y}" width="27" height="20" rx="5"/>`;
  }).join('')}</svg>`,
  wait: `<svg viewBox="0 0 100 133" aria-hidden="true"><circle class="ripple" cx="50" cy="66" r="14"/><circle class="ripple" cx="50" cy="66" r="28"/><circle class="ripple" cx="50" cy="66" r="42"/></svg>`,
  done: `<svg viewBox="0 0 100 133" aria-hidden="true"><path class="line" d="M22 68l20 20 38-44" style="stroke-width:9"/></svg>`,
};
// The walk: stepping stones from the animal to what comes next. One stone is used up at a time.
const WALK = {
  tall: { box: '0 0 100 133', d: 'M16 112H66A19 19 0 0 0 66 74H34A19 19 0 0 1 34 36H44', size: 27, goal: [57, 13, 38] },
  wide: { box: '0 0 210 100', d: 'M18 66C34 18 62 18 76 52S116 92 136 50', size: 31, goal: [154, 26, 52] },
};
const STONES = 20;
function walkSvg(w, k) {
  const [gx, gy, gs] = w.goal;
  return `<svg viewBox="${w.box}" aria-hidden="true"><path id="way" d="${w.d}" fill="none"/><g id="stones">${'<circle class="stone" r="3"/>'.repeat(STONES)}</g>
    <rect x="${gx}" y="${gy}" width="${gs}" height="${gs}" rx="9" fill="#fff" stroke="var(--shape)" stroke-width="3"/>
    ${s.next === 'none' ? `<path d="M${gx + gs * 0.25} ${gy + gs * 0.52}l${gs * 0.18} ${gs * 0.18} ${gs * 0.32} -${gs * 0.4}" fill="none" stroke="var(--shape)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : placed(s.next, gx + gs * 0.12, gy + gs * 0.12, gs * 0.76)}
    ${s.words && s.next !== 'none' && !isOwn(s.next) ? `<text x="${gx + gs / 2}" y="${gy - 5}" text-anchor="middle" font-size="9" font-weight="600" fill="var(--ink)">${pictureName(s.next)}</text>` : ''}
    <g id="mover">${placed(k, -w.size / 2, -w.size + 5, w.size)}</g></svg>`;
}
const wide = () => $('shape').clientWidth > $('shape').clientHeight * 1.25;
let figure = '';
function drawFigure() {
  const st = style(), m = mode(), walk = st === 'walk', way = wide() ? 'wide' : 'tall';
  const key = clock.phase === 'done' ? 'done' : m === 'wait' ? (walk ? 'sit:' + mover() : 'wait') : walk ? ['walk', way, mover(), s.next, s.words].join() : st === 'reveal' ? 'reveal:' + s.next : st;
  if (key === figure) return;
  figure = key;
  if (key.startsWith('walk')) {
    $('shape').innerHTML = walkSvg(WALK[way], mover());
    const p = $('way'), len = p.getTotalLength();
    [...$('stones').children].forEach((c, i) => { const q = p.getPointAtLength(len * (i + 1) / STONES); c.setAttribute('cx', q.x.toFixed(1)); c.setAttribute('cy', q.y.toFixed(1)); });
  } else if (key.startsWith('sit')) $('shape').innerHTML = `<svg viewBox="0 0 100 133" aria-hidden="true"><g class="breathe">${placed(mover(), 8, 28, 84)}</g></svg>`;
  else if (key.startsWith('reveal')) $('shape').innerHTML = `<svg viewBox="0 0 100 133" aria-hidden="true"><rect x="4" y="20" width="92" height="92" rx="14" fill="#fff"/>${placed(s.next, 12, 28, 76)}
       <defs><clipPath id="rev-in"><rect x="4" y="20" width="92" height="92" rx="14"/></clipPath></defs><g clip-path="url(#rev-in)"><rect class="left" id="level" x="4" width="92" data-top="20" data-bottom="112"/></g><rect class="line" x="4" y="20" width="92" height="92" rx="14"/></svg>`;
  else $('shape').innerHTML = FIG[key];
}
function draw() {
  const f = clock.fraction();
  const shown = steps() ? Math.ceil(f * 20 - 1e-6) / 20 : f;
  const level = $('level');
  if (level) {
    const top = Number(level.dataset.top), bottom = Number(level.dataset.bottom), h = (bottom - top) * shown;
    level.setAttribute('y', (bottom - h).toFixed(2)); level.setAttribute('height', h.toFixed(2));
  }
  const way = $('way');
  if (way) {
    const q = way.getPointAtLength(way.getTotalLength() * (1 - shown));
    $('mover').setAttribute('transform', `translate(${q.x.toFixed(2)} ${q.y.toFixed(2)})`);
    const gone = Math.floor((1 - f) * STONES + 1e-6);
    [...$('stones').children].forEach((c, i) => c.classList.toggle('used', i < gone));
  }
  const n = Math.ceil(f * 10 - 1e-6);
  document.querySelectorAll('#shape .block').forEach((b, i) => { b.style.visibility = i < n ? '' : 'hidden'; b.previousElementSibling.style.visibility = i < n ? 'hidden' : ''; });
  $('digits').textContent = s.digits && active() && clock.mode !== 'wait' ? clockText(clock.left()) : '';
  const tenth = clock.mode === 'wait' && active() ? 100 : Math.ceil(f * 10 - 1e-6) * 10;
  const name = label(tenth);
  if ($('shape').getAttribute('aria-label') !== name) $('shape').setAttribute('aria-label', name);
}
const label = pct => clock.phase === 'done' ? 'Finished' : mode() === 'wait' ? 'Waiting' : clock.phase === 'ready' ? `Timer, ${spoken(s.sec)}` : `Timer, about ${pct} percent left`;

function render() {
  const p = clock.phase, m = mode(), turning = m === 'turns';
  const STAR = '<svg class="star" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4l14 30 32 4-24 22 7 32-29-16-29 16 7-32L4 38l32-4z"/></svg>';
  const root = document.documentElement;
  root.dataset.palette = s.palette; root.dataset.shapeColor = s.color;
  root.style.setProperty('--shape-b', s.palette === 'dark' ? (s.color === 'clay' ? '#A5D0B4' : '#E3B3A2') : (s.color === 'clay' ? '#3F7358' : '#A9503A'));
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  child.dataset.phase = p; child.dataset.style = m === 'wait' ? 'wait' : style(); child.dataset.motion = steps() ? 'steps' : 'move';
  child.toggleAttribute('data-nonext', s.next === 'none');
  child.toggleAttribute('data-warn', clock.warning);
  child.toggleAttribute('data-cheer', s.cheer);
  $('cheer').innerHTML = s.cheer && p === 'done' ? STAR + STAR + `<svg class="happy" viewBox="0 0 100 100" aria-hidden="true">${animalArt(ANIMALS.includes(mover()) ? mover() : s.animal)}</svg>` + STAR + STAR : '';
  // During a swap, the turn about to start is the one on show.
  const up = upTurn();
  child.dataset.turn = turning && p !== 'done' && up % 2 ? 'b' : 'a';
  $('turns').hidden = !turning || p === 'done';
  if (turning) {
    const all = p === 'ready' ? s.turns : clock.turns, who = (k, b) => `<span class="who ${b ? 'b' : ''} ${(up % 2 === 1) === b ? 'now' : ''}">${pictureSvg(k)}</span>`;
    $('turns').innerHTML = who(s.turnA, false) + who(s.turnB, true) + `<ol>${Array.from({ length: all }, (_, i) => `<li class="${i < up ? 'over' : ''}"></li>`).join('')}</ol>`;
    $('turns').setAttribute('role', 'img');
    $('turns').setAttribute('aria-label', `${pictureName(up % 2 ? s.turnB : s.turnA)}'s turn. Turn ${up + 1} of ${all}.`);
  }
  $('next-pic').innerHTML = s.next === 'none' ? '' : pictureSvg(s.next);
  $('next-word').textContent = s.words && s.next !== 'none' && !isOwn(s.next) ? pictureName(s.next) : '';
  $('next').setAttribute('aria-label', s.next === 'none' ? '' : `Next: ${pictureName(s.next)}`);
  $('sound').setAttribute('aria-pressed', String(s.sound));
  $('sound').classList.toggle('gone', !s.soundButton);
  $('adults').setAttribute('aria-label', active() ? 'Grown-ups: pause or stop' : 'Grown-ups: settings');
  $('times').hidden = !(p === 'ready' && s.childTime && m !== 'wait');
  const want = $('times').hidden ? '' : shownTimes().join();
  if ($('times').dataset.have !== want) {   // rebuilt only when the choices change, so focus stays put
    $('times').dataset.have = want;
    $('times').innerHTML = want && want.split(',').map(x => `<button type="button" data-sec="${x}" aria-label="${spoken(Number(x))}">${x < 60 ? `${x}<small>sec</small>` : `${x / 60}<small>min</small>`}</button>`).join('');
  }
  for (const b of $('times').children) b.setAttribute('aria-pressed', String(Number(b.dataset.sec) === s.sec));
  $('pick').hidden = !(p === 'ready' && style() === 'walk' && !turning && s.childAnimal);
  $('pick').innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${animalArt(s.animal)}</svg>`;
  $('pick').setAttribute('aria-label', `Animal: ${pictureName(s.animal)}. Press to change.`);
  $('go').hidden = !['ready', 'swap'].includes(p);
  $('go').setAttribute('aria-label', p === 'swap' ? `Start the next turn, ${pictureName(up % 2 ? s.turnB : s.turnA)}` : m === 'wait' ? 'Start waiting' : `Start, ${spoken(s.sec)}`);
  $('again').hidden = !(p === 'done' && s.again);
  drawFigure(); draw();
}
// The chosen time is always among the choices, so the start button never means a time that isn't shown.
const shownTimes = () => TIMES.filter(t => s.times.includes(t) || t === s.sec);

// ---------- Child screen buttons ----------
$('go').addEventListener('click', () => {
  audioReady();
  if (clock.phase === 'swap') { clock.nextTurn(); say('Started.'); changed(); $('adults').focus({ preventScroll: true }); }
  else if (clock.phase === 'ready') start();
});
$('again').addEventListener('click', () => { toStart(); $('go').focus({ preventScroll: true }); });
$('times').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  s.sec = Number(b.dataset.sec); save('sec'); render();
});
$('pick').addEventListener('click', () => {
  s.animal = ANIMALS[(ANIMALS.indexOf(s.animal) + 1) % ANIMALS.length];
  save('animal'); noiseNow(s.animal); render(); say(pictureName(s.animal));
});
$('sound').addEventListener('click', () => { s.sound = !s.sound; save('sound'); arm(); render(); if (s.sound && !active() && audioReady()) chime(ctx, ctx.currentTime + 0.02, VOLUME[s.volume], [523]); });
$('adults').addEventListener('click', () => { if (active() && !s.lock) openControls(); else openGate(); });

// ---------- Press and hold gate ----------
const HOLD_MS = 3000, RING = 2 * Math.PI * 52;
let held = null, full = false, heldFrom = 0, holdRaf = 0, swallow = 0, gateFor = 'settings', gateSeen = 0, touched = -1e9, asked = false;
const ring = p => { $('gate-arc').style.strokeDashoffset = String(RING * (1 - p)); $('gate-arc').style.opacity = p > 0 ? 1 : 0; };
const HELP = 'Press and hold the circle for about 3 seconds, until the ring is full. Then let go.';
function openGate() { cancelHold(); asked = false; $('gate-help').textContent = HELP; gateSeen = performance.now(); gateFor = active() ? 'controls' : 'settings'; show(gate); gate.focus(); }
function cancelHold() { held = null; full = false; cancelAnimationFrame(holdRaf); ring(0); $('gate-live').textContent = ''; }
// held remembers what is holding (a pointer's number, or a key), so nothing else can finish the hold.
function beginHold(by) {
  if (gate.hidden || held || full) return;
  held = by; heldFrom = gateSeen = performance.now(); $('gate-live').textContent = 'Holding.';
  holdRaf = requestAnimationFrame(function f(now) {
    if (!held) return;
    const p = Math.max(0, (now - heldFrom) / HOLD_MS);
    ring(Math.min(1, p));
    if (p >= 1) { full = true; $('gate-live').textContent = 'Ring full. Let go.'; return; }
    holdRaf = requestAnimationFrame(f);
  });
}
function endHold(e) {
  if (!held || held !== (e.type === 'keyup' ? e.key : 'p' + e.pointerId)) return;
  const open = full; cancelHold();
  if (!open || gate.hidden) return;
  if (e.type === 'pointerup') swallow = performance.now() + 400;   // the lift can also make a click: ignore that one
  if (gateFor === 'settings') openSettings(); else if (active()) openControls(); else { show(child); focusChild(); }
}
$('gate-hold').addEventListener('pointerdown', e => { touched = performance.now(); if (e.button === 0) beginHold('p' + e.pointerId); });
// Screen readers, switches and voice control can't hold: they send a press with no finger or key behind it.
// Two of those open it, with no time limit.
$('gate-hold').addEventListener('click', e => {
  gateSeen = performance.now();
  if (e.detail !== 0 || performance.now() - touched < 1500) return;
  if (!asked) { asked = true; $('gate-help').textContent = 'To open this part, press Hold once more.'; $('gate-live').textContent = 'To open this part, press Hold once more.'; return; }
  if (gateFor === 'settings') openSettings(); else if (active()) openControls(); else { show(child); focusChild(); }
});
gate.addEventListener('focusin', () => { gateSeen = performance.now(); });
window.addEventListener('pointerup', endHold);
window.addEventListener('pointercancel', cancelHold);
window.addEventListener('blur', cancelHold);
$('gate-hold').addEventListener('contextmenu', e => e.preventDefault());
$('gate-back').addEventListener('click', () => { cancelHold(); show(child); $('adults').focus(); });
document.addEventListener('click', e => { if (performance.now() < swallow) { e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!gate.hidden) $('gate-back').click(); else if (!controls.hidden) closeControls(); else if (!settings.hidden) closeSettings();
    return;
  }
  if (!gate.hidden && (e.key === ' ' || e.key === 'Enter') && e.target.id !== 'gate-back') { e.preventDefault(); if (!e.repeat) beginHold(e.key); }
});
document.addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && held === e.key) { e.preventDefault(); endHold(e); } });

function show(el) { for (const x of [child, gate, controls, settings]) x.hidden = x !== el; window.scrollTo(0, 0); if (el === child) render(); }

// ---------- Controls while a timer runs ----------
function showLeft() { $('controls-left').textContent = clock.mode === 'wait' ? 'Waiting' : clock.phase === 'swap' ? 'Between turns' : clockText(clock.left()) + ' left'; }
function showControls() {
  const wait = clock.mode === 'wait', swap = clock.phase === 'swap';
  $('c-pause').hidden = $('c-add').hidden = wait || swap;
  $('c-pause').textContent = clock.phase === 'paused' ? 'Carry on' : 'Pause';
  $('c-finish').textContent = wait ? "It's time" : 'Finish now';
  $('c-finish').className = wait ? 'primary' : 'plain';
  showLeft();
}
function openControls() { showControls(); show(controls); (clock.mode === 'wait' ? $('c-finish') : clock.phase === 'swap' ? $('c-back') : $('c-pause')).focus(); }
function closeControls() { show(child); (active() && clock.phase !== 'swap' ? $('adults').focus({ preventScroll: true }) : focusChild()); }
$('c-pause').addEventListener('click', () => {
  if (clock.phase === 'paused') { clock.resume(); say('Carrying on.'); changed(); closeControls(); } else { clock.pause(); say('Paused.'); changed(); showControls(); }
});
$('c-add').addEventListener('click', () => { clock.add(60000); changed(); showControls(); });
$('c-finish').addEventListener('click', () => {
  clock.finish(); cancelChime(); endingNow();
  say('Finished.' + (s.next !== 'none' ? ` Next: ${pictureName(s.next)}.` : '')); keep(); awake(); closeControls();
});
$('c-stop').addEventListener('click', () => { toStart(); closeControls(); });
$('c-back').addEventListener('click', closeControls);

// ---------- Grown-ups screen ----------
const chip = (v, html, label) => `<button type="button" data-v="${v}"${label ? ` aria-label="${label}"` : ''}>${html}</button>`;
const picChips = none => (none ? chip('none', 'Nothing') : '')
  + Object.keys(PICTURES).map(k => chip(k, pictureSvg(k) + PICTURES[k][0])).join('')
  + ownKeys().map((k, i) => chip(k, pictureSvg(k) + 'Own ' + (i + 1))).join('');
function fillChips() {
  const t = sec => chip(sec, sec < 60 ? `${sec} seconds` : `${sec / 60} min`, spoken(sec));
  $('set-sec').innerHTML = TIMES.map(t).join('');
  $('set-times').innerHTML = TIMES.map(t).join('');
  $('set-next').innerHTML = picChips(true); $('set-turnA').innerHTML = picChips(false); $('set-turnB').innerHTML = picChips(false);
  $('set-animal').innerHTML = ANIMALS.map(k => chip(k, pictureSvg(k) + PICTURES[k][0])).join('');
  $('own-list').innerHTML = ownKeys().map((k, i) => chip(k, pictureSvg(k) + 'Remove', `Remove own picture ${i + 1}`)).join('');
}
const CHIPS = ['animal', 'childAnimal', 'tune', 'cheer', 'mode', 'sec', 'childTime', 'turnA', 'turnB', 'turns', 'next', 'words', 'shape', 'color', 'palette', 'motion', 'digits', 'sound', 'volume', 'soundButton', 'warn', 'lock', 'again'];
function showSettings() {
  for (const k of CHIPS) for (const b of $('set-' + k).children) b.setAttribute('aria-pressed', String(b.dataset.v === String(s[k])));
  for (const b of $('set-times').children) {
    const on = s.times.includes(Number(b.dataset.v));
    b.setAttribute('aria-pressed', String(on)); b.disabled = on ? s.times.length <= 2 : s.times.length >= 4;
  }
  for (const b of $('looks').children) b.setAttribute('aria-pressed', String(Object.entries(LOOKS[b.dataset.look]).every(([k, v]) => s[k] === v)));
  $('animal-wrap').hidden = s.shape !== 'walk';
  $('times-wrap').hidden = !s.childTime;
  for (const el of settings.querySelectorAll('[data-for]')) el.hidden = el.dataset.for !== s.mode;
  for (const el of settings.querySelectorAll('[data-not]')) el.hidden = el.dataset.not === s.mode;
  $('link').value = setupLink(); $('copy').textContent = 'Copy link';
}
function change(k, v) { s[k] = v; save(k); render(); showSettings(); }
$('looks').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const look = LOOKS[b.dataset.look];
  Object.assign(s, look); save(...Object.keys(look)); render(); showSettings(); endingNow();
});
for (const k of CHIPS) $('set-' + k).addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const v = b.dataset.v;
  change(k, BOOLS.includes(k) ? v === 'true' : typeof DEFAULTS[k] === 'number' ? Number(v) : v);
  if (['volume', 'sound', 'tune'].includes(k)) endingNow();
  if (k === 'animal') noiseNow(v);
});
$('set-times').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const v = Number(b.dataset.v);
  change('times', TIMES.filter(t => s.times.includes(t) !== (t === v)));
});
$('photo').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  if (ownKeys().length >= MAX_PHOTOS) { $('photo-note').textContent = `That's ${MAX_PHOTOS} pictures already. Remove one first.`; return; }
  try {
    const k = await addPhoto(file);
    $('photo-note').textContent = 'Added.'; fillChips(); change('next', k);
  } catch { $('photo-note').textContent = 'That picture could not be used. Try a photo or a PNG or JPEG image.'; }
});
$('own-list').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  try { await removePhoto(b.dataset.v); } catch { $('photo-note').textContent = 'That picture could not be removed.'; return; }
  $('photo-note').textContent = 'Removed.';
  dropMissing(); figure = ''; fillChips(); save('next', 'turnA', 'turnB'); render(); showSettings(); $('photo').focus();
});
$('copy').addEventListener('click', () => {
  const ok = () => { $('copy').textContent = 'Copied'; };
  if (navigator.clipboard) navigator.clipboard.writeText($('link').value).then(ok).catch(() => $('link').select()); else $('link').select();
});
function openSettings() { if (clock.phase === 'done') toStart(); fillChips(); showSettings(); show(settings); $('settings-title').focus(); }
function closeSettings() { show(child); $('adults').focus({ preventScroll: true }); }
$('done').addEventListener('click', closeSettings);
reduced.addEventListener('change', render);

// ---------- Start up ----------
const wakeSound = () => { if (clock.phase === 'running' && s.sound && (!ctx || ctx.state !== 'running')) arm(); };
window.addEventListener('pointerdown', wakeSound); window.addEventListener('keydown', wakeSound);   // sound after a reload needs a touch or a key
new ResizeObserver(() => { drawFigure(); draw(); }).observe($('shape'));
// Another open tab changed a choice or a photo.
window.addEventListener('storage', async e => {
  if (e.key !== KEY) return;
  try { s = sanitize(JSON.parse(e.newValue || '{}')); } catch { return; }
  await loadPhotos(); figure = ''; render(); if (!settings.hidden) { fillChips(); showSettings(); }
});
window.addEventListener('hashchange', () => { takeLink(); if (!pending || active()) return; applyLink(); dropMissing(); render(); if (!settings.hidden) { fillChips(); showSettings(); } });
takeLink();
loadPhotos().then(() => {
  if (clock.load(store.get(RUN))) { myRun = clock.id; beat(); keep(); awake(); } else { applyLink(); }
  dropMissing(); render();
});
// The phone's back button. It never leaves a running timer, and never stops one.
plugin('App')?.addListener('backButton', () => {
  if (!gate.hidden) $('gate-back').click();
  else if (!controls.hidden) closeControls();
  else if (!settings.hidden) closeSettings();
  else if (!active()) plugin('App').minimizeApp();
});
// The app already has its files on the phone, so only the website needs the offline copy.
if (!NATIVE && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
