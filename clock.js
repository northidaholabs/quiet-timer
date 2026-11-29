// The timing core. No page code in here, so it can be tested on its own (test/clock.test.mjs).
// It works from the wall clock and an end time, never by counting ticks, so it stays right when the
// tab sleeps, the device locks, or the page is reloaded.
//
// Phases: 'ready' -> 'running' <-> 'paused' -> 'done'. Turn taking adds 'swap', between two turns.
// Modes:  'countdown' (known length), 'wait' (no known length, a grown-up ends it), 'turns'.
export const DAY = 24 * 3600e3;

export function createClock(now = Date.now) {
  let c = fresh();
  function fresh() { return { phase: 'ready', mode: 'countdown', id: '', len: 0, total: 0, end: 0, left: 0, turn: 0, turns: 1, warn: 0, warned: false, endedAt: 0 }; }
  const left = () => c.mode === 'wait' ? 0
    : c.phase === 'running' ? Math.max(0, c.end - now())
    : c.phase === 'paused' ? c.left
    : c.phase === 'done' ? 0 : c.phase === 'swap' ? c.len : c.total;

  function begin() { c.phase = 'running'; c.total = c.len; c.end = now() + c.total; c.left = 0; c.warned = false; }
  return {
    get phase() { return c.phase; }, get mode() { return c.mode; }, get turn() { return c.turn; }, get turns() { return c.turns; },
    get end() { return c.end; }, get endedAt() { return c.endedAt; }, get total() { return c.total; },
    get id() { return c.id; },
    // The warning is on show from its moment until the end, unless time is added.
    get warning() { return c.warned && c.phase !== 'done' && c.phase !== 'swap' && left() <= c.warn; },
    left,
    // How full the shape is, 1 (all the time left) to 0.
    fraction: () => (c.mode === 'wait' || !c.total) ? (c.phase === 'done' ? 0 : 1) : c.phase === 'swap' ? 1 : Math.min(1, Math.max(0, left() / c.total)),
    start({ mode = 'countdown', ms = 0, turns = 1, warn = 0 }) {
      c = { ...fresh(), mode, id: Math.random().toString(36).slice(2), len: mode === 'wait' ? 0 : ms, turns: mode === 'turns' ? turns : 1, warn };
      begin();
    },
    pause() { if (c.phase === 'running' && c.mode !== 'wait') { c.left = left(); c.phase = 'paused'; } },
    resume() { if (c.phase === 'paused') { c.end = now() + c.left; c.phase = 'running'; c.left = 0; } },
    // More time. The shape fills back up by that share, and never past full.
    add(ms) {
      if (c.mode === 'wait') return;
      if (c.phase === 'running') c.end += ms; else if (c.phase === 'paused') c.left += ms; else return;
      c.total = Math.max(c.total, left());
      if (c.warn && left() > c.warn) c.warned = false;
    },
    nextTurn() { if (c.phase === 'swap') { c.turn++; begin(); } },
    // A grown-up ends it early but calls it finished (the end of a wait, or "time is up now").
    finish() { if (c.phase !== 'ready' && c.phase !== 'done') { c.phase = 'done'; c.endedAt = now(); } },
    reset() { c = fresh(); },
    // Call often. Says what just happened, once each: 'warn', 'swap', 'done' or ''.
    tick() {
      if (c.phase !== 'running' || c.mode === 'wait') return '';
      const l = c.end - now();
      if (l <= 0) {
        c.endedAt = c.end;
        if (c.mode === 'turns' && c.turn + 1 < c.turns) { c.phase = 'swap'; return 'swap'; }
        c.phase = 'done'; return 'done';
      }
      if (c.warn && !c.warned && c.total > c.warn && l <= c.warn) { c.warned = true; return 'warn'; }
      return '';
    },
    save: () => JSON.stringify(c),
    // Picks up after a reload. A timer that ended over an hour ago, or a broken record, is dropped.
    load(text) {
      try {
        const o = JSON.parse(text), n = now(), num = k => Number.isFinite(o[k]) && o[k] >= 0;
        if (!o || !['running', 'paused', 'swap', 'done'].includes(o.phase) || !['countdown', 'wait', 'turns'].includes(o.mode)) return false;
        if (typeof o.id !== 'string' || o.id.length > 20) return false;
        if (!['len', 'total', 'end', 'left', 'turn', 'turns', 'warn', 'endedAt'].every(num)) return false;
        if (o.phase === 'done' && (o.endedAt > n + 1000 || o.endedAt < n - 600e3)) return false;
        if (o.total > DAY || o.len > DAY || o.left > DAY || (o.mode !== 'wait' && !o.len) || o.turns > 50 || o.turn >= o.turns) return false;
        if (o.mode !== 'wait' && (!o.total || (o.phase === 'running' && (o.end < n - 3600e3 || o.end > n + DAY)))) return false;
        if (o.mode === 'wait' && o.phase !== 'done' && (o.end > n + 1000 || o.end < n - DAY)) return false;
        c = { ...fresh(), ...Object.fromEntries(Object.keys(fresh()).map(k => [k, o[k]])) , warned: !!o.warned };
        return true;
      } catch { return false; }
    },
  };
}

// "4:05" for the optional numbers. Rounds up, so it reads 0:01 until the time is really gone.
export function clockText(ms) {
  const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s % 60).padStart(2, '0');
}
// "5 minutes", "30 seconds", "1 minute 30 seconds": for labels and screen readers.
export function spoken(sec) {
  const m = Math.floor(sec / 60), s = sec % 60, p = (n, w) => n ? `${n} ${w}${n === 1 ? '' : 's'}` : '';
  return [p(m, 'minute'), p(s, 'second')].filter(Boolean).join(' ') || '0 seconds';
}
