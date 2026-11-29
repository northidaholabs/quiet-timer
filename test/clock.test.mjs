import test from 'node:test';
import assert from 'node:assert/strict';
import { createClock, clockText, spoken, DAY } from '../clock.js';
const rig = () => { const t = { v: 1e12 }; return [createClock(() => t.v), ms => { t.v += ms; }, t]; };
const MIN = 60e3;

test('counts down and finishes once', () => {
  const [c, go] = rig(); c.start({ ms: 5 * MIN });
  go(MIN); assert.equal(c.left(), 4 * MIN); assert.equal(c.fraction(), 0.8); assert.equal(c.tick(), '');
  go(4 * MIN); assert.equal(c.tick(), 'done'); assert.equal(c.tick(), ''); assert.equal(c.fraction(), 0);
});
test('a sleeping tab still ends at the right time', () => {
  const [c, go] = rig(); c.start({ ms: MIN }); const end = c.end;
  go(40 * MIN); assert.equal(c.tick(), 'done'); assert.equal(c.endedAt, end);
});
test('pause holds the time, resume carries on', () => {
  const [c, go] = rig(); c.start({ ms: 2 * MIN }); go(30e3); c.pause(); go(10 * MIN);
  assert.equal(c.left(), 90e3); assert.equal(c.tick(), ''); c.resume(); go(89e3); assert.equal(c.tick(), ''); go(1e3); assert.equal(c.tick(), 'done');
});
test('adding time never overfills, works paused, and does nothing when done', () => {
  const [c, go] = rig(); c.start({ ms: 2 * MIN }); go(MIN); c.add(MIN); assert.equal(c.left(), 2 * MIN); assert.equal(c.fraction(), 1);
  c.add(MIN); assert.equal(c.fraction(), 1); assert.equal(c.total, 3 * MIN);
  c.pause(); c.add(MIN); assert.equal(c.left(), 4 * MIN); c.finish(); c.add(MIN); assert.equal(c.phase, 'done');
});
test('warning comes once, not on short timers, and again only after time is added', () => {
  const [c, go] = rig(); c.start({ ms: 3 * MIN, warn: MIN }); go(119e3); assert.equal(c.tick(), ''); go(1e3); assert.equal(c.tick(), 'warn'); assert.equal(c.tick(), '');
  c.add(MIN); go(MIN); assert.equal(c.tick(), 'warn');
  c.start({ ms: MIN, warn: MIN }); go(59e3); assert.equal(c.tick(), '');
});
test('turns swap, wait for a tap, then finish', () => {
  const [c, go] = rig(); c.start({ mode: 'turns', ms: MIN, turns: 2 }); go(MIN); assert.equal(c.tick(), 'swap'); assert.equal(c.turn, 0);
  go(9 * MIN); assert.equal(c.tick(), ''); assert.equal(c.left(), MIN); c.nextTurn(); assert.equal(c.turn, 1); assert.equal(c.left(), MIN); go(MIN); assert.equal(c.tick(), 'done');
});
test('a wait never ends by itself and cannot be paused', () => {
  const [c, go] = rig(); c.start({ mode: 'wait' }); go(5 * MIN); assert.equal(c.tick(), ''); c.pause(); c.add(MIN); assert.equal(c.phase, 'running'); c.finish(); assert.equal(c.phase, 'done');
});
test('reload picks up running, paused, swap and wait', () => {
  for (const mode of ['countdown', 'wait', 'turns']) {
    const [c, go, t] = rig(); c.start({ mode, ms: 5 * MIN, turns: 4 }); go(MIN); const d = createClock(() => t.v);
    assert.equal(d.load(c.save()), true); assert.equal(d.left(), c.left()); assert.equal(d.mode, mode);
  }
  const [c, go, t] = rig(); c.start({ ms: 5 * MIN }); go(MIN); c.pause(); go(50 * MIN); const d = createClock(() => t.v); assert.ok(d.load(c.save())); assert.equal(d.left(), 4 * MIN);
});
test('old or broken records are dropped', () => {
  const [c, go, t] = rig(); c.start({ ms: MIN }); const s = c.save(); const load = x => createClock(() => t.v).load(x);
  go(61 * MIN + 1); assert.equal(load(s), false);
  for (const x of ['', 'null', '{}', '[]', '{"phase":"running"}', '{"phase":"running","mode":"countdown","total":"x"}', null]) assert.equal(load(x), false, String(x));
  c.start({ ms: MIN }); const o = JSON.parse(c.save()); assert.equal(load(JSON.stringify({ ...o, end: t.v + 2 * DAY })), false); assert.equal(load(JSON.stringify({ ...o, turn: 3 })), false);
});
test('time added to one turn does not lengthen the next', () => {
  const [c, go] = rig(); c.start({ mode: 'turns', ms: 5 * MIN, turns: 4 }); go(10e3); c.add(MIN); go(6 * MIN); assert.equal(c.tick(), 'swap'); assert.equal(c.left(), 5 * MIN); c.nextTurn(); assert.equal(c.left(), 5 * MIN); assert.equal(c.total, 5 * MIN);
});
test('warning survives pause and reload, and done is remembered briefly', () => {
  const [c, go, t] = rig(); c.start({ ms: 3 * MIN, warn: MIN }); go(130e3); c.tick(); assert.ok(c.warning); c.pause(); assert.ok(c.warning);
  const d = createClock(() => t.v); assert.ok(d.load(c.save())); assert.ok(d.warning); d.resume(); assert.equal(d.tick(), ''); d.add(2 * MIN); assert.ok(!d.warning);
  go(20 * MIN); assert.equal(d.tick(), 'done'); const s = d.save(); go(1000); assert.equal(createClock(() => t.v).load(s), false);
  d.start({ ms: MIN }); go(MIN); d.tick(); const e = createClock(() => t.v); assert.ok(e.load(d.save())); assert.equal(e.phase, 'done');
});
test('text', () => {
  assert.equal(clockText(245000), '4:05'); assert.equal(clockText(1), '0:01'); assert.equal(clockText(0), '0:00'); assert.equal(clockText(3600e3), '1:00:00');
  assert.equal(spoken(60), '1 minute'); assert.equal(spoken(90), '1 minute 30 seconds'); assert.equal(spoken(0), '0 seconds');
});
