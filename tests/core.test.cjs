const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  F = require("../core.cjs");
const active = (extra = {}) => ({
  id: "test",
  started: 1000,
  elapsed: 0,
  paused: false,
  duration: 1500000,
  mode: "timer",
  species: "oak",
  tag: "Работа",
  task: "",
  ...extra,
});
test("elapsed excludes paused time and handles clock moving backwards", () => {
  assert.equal(F.elapsed(active(), 61000), 60000);
  assert.equal(F.elapsed(active({ paused: true, elapsed: 4000 }), 61000), 4000);
  assert.equal(F.elapsed(active(), 0), 0);
});
test("completed timer awards only planned minutes once", () => {
  const s = F.fresh();
  s.active = active();
  F.finish(s, true, 4000000);
  assert.equal(s.coins, 25);
  assert.equal(s.sessions[0].minutes, 25);
  assert.equal(F.finish(s, true), null);
  assert.equal(s.sessions.length, 1);
});
test("cancelled tree and breaks never award coins", () => {
  const s = F.fresh();
  s.active = active();
  F.finish(s, false, 61000);
  assert.equal(s.coins, 0);
  assert.equal(s.sessions[0].success, false);
  s.active = active({ mode: "break" });
  F.finish(s, true, 301000);
  assert.equal(s.sessions.length, 1);
});
test("stopwatch awards elapsed minutes", () => {
  const s = F.fresh();
  s.active = active({ mode: "watch" });
  F.finish(s, true, 181000);
  assert.equal(s.coins, 3);
});
test("backup rejects malformed payloads", () => {
  assert.ok(F.valid(F.fresh()));
  assert.ok(!F.valid({ version: 1 }));
  const s = F.fresh();
  s.tasks = [{ text: 4 }];
  assert.ok(!F.valid(s));
});
