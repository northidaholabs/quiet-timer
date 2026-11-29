// All sound is made on the device. Each function schedules notes at a time on the audio clock and
// returns the pieces, so a timer that is paused or stopped can take them back.
// The animal noises are the breathing pacer's.
const NOISES = {
  frog:    { len: 0.4, notes: [{ type: 'sawtooth', f: [170, 230], len: 0.13, am: 38, lp: 1400, vol: 0.85 }, { type: 'sawtooth', f: [240, 330], len: 0.2, at: 0.17, am: 38, lp: 1600, vol: 0.85 }] },
  cat:     { len: 0.65, notes: [{ type: 'sawtooth', f: [520, 820, 780, 480], len: 0.6, lp: 1800, vol: 0.7 }] },
  puffer:  { len: 0.4, notes: [0, 0.09, 0.2, 0.27].map((at, i) => ({ f: [350 + i * 90, 900 + i * 150], len: 0.08, at })) },
  penguin: { len: 0.5, notes: [{ type: 'square', f: [420, 360], len: 0.16, am: 30, lp: 1500, vol: 0.6 }, { type: 'square', f: [440, 340], len: 0.22, at: 0.22, am: 30, lp: 1500, vol: 0.6 }] },
  bunny:   { len: 0.55, notes: [{ f: [260, 620, 300], len: 0.22, vib: [14, 40] }, { f: [300, 700, 340], len: 0.24, at: 0.26, vib: [14, 40] }] },
  monster: { len: 0.75, notes: [{ type: 'sawtooth', f: [120, 90, 180], len: 0.55, am: 20, lp: 700, vol: 0.85 }, { f: [500, 900], len: 0.1, at: 0.6 }] },
};
function note(c, o, t0, vol) {
  const t = t0 + (o.at || 0), end = t + o.len, peak = vol * (o.vol || 1), src = c.createOscillator(), g = c.createGain(), all = [src];
  src.type = o.type || 'sine';
  src.frequency.setValueAtTime(o.f[0], t);
  o.f.slice(1).forEach((f, i, r) => src.frequency.exponentialRampToValueAtTime(f, t + o.len * (i + 1) / r.length));
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + Math.min(0.03, o.len / 4));
  g.gain.setValueAtTime(peak, t + o.len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, end);
  let out = src;
  if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; out.connect(f); out = f; }
  if (o.am) { const l = c.createOscillator(), d = c.createGain(), m = c.createGain(); l.frequency.value = o.am; d.gain.value = m.gain.value = 0.5; l.connect(d).connect(m.gain); out.connect(m); out = m; all.push(l); }
  if (o.vib) { const l = c.createOscillator(), d = c.createGain(); l.frequency.value = o.vib[0]; d.gain.value = o.vib[1]; l.connect(d).connect(src.frequency); all.push(l); }
  out.connect(g).connect(c.destination);
  for (const n of all) { n.start(t); n.stop(end + 0.05); }
  return all;
}
// A soft bell-like note that fades slowly.
export function chime(c, t, vol, notes = [523, 659, 784]) {
  return notes.map((f, i) => {
    const o = c.createOscillator(), g = c.createGain(), at = t + i * 0.45;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
    o.connect(g).connect(c.destination); o.start(at); o.stop(at + 1.5);
    return o;
  });
}
export const noise = (c, key, t, vol) => NOISES[key] ? NOISES[key].notes.flatMap(o => note(c, o, t, vol)) : [];
// The fun ending: the animal's noise, then a short tune.
export function cheer(c, key, t, vol) {
  const at = t + (NOISES[key] ? NOISES[key].len + 0.1 : 0);
  return [...noise(c, key, t, vol), ...[523, 659, 784, 1047].flatMap((f, i) => note(c, { type: 'triangle', f: [f], len: 0.24, at: i * 0.14 }, at, vol))];
}
