const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  F = require("../core.cjs");
test("legacy tasks migrate without inventing completion dates", () => {
  const s = F.fresh();
  s.tasks = [{ id: "old", text: "Старая задача", done: true }];
  F.migrate(s);
  assert.equal(s.tasks[0].category, "Работа");
  assert.deepEqual(s.taskLog, []);
  assert.ok(F.valid(s));
});
test("completion is dated, idempotent, undoable, and survives deletion", () => {
  const s = F.migrate(F.fresh());
  s.tasks.push({ id: "task", text: "Уборка", category: "Быт", done: false });
  const first = new Date(2026, 10, 12, 12).getTime(),
    next = new Date(2026, 10, 13, 12).getTime();
  F.setDone(s, "task", true, first);
  F.setDone(s, "task", true, first);
  assert.equal(F.journalDay(s, "2026-11-12").tasks.length, 1);
  F.setDone(s, "task", false);
  assert.equal(s.taskLog.length, 0);
  F.setDone(s, "task", true, next);
  s.tasks = [];
  assert.equal(F.journalDay(s, "2026-11-13").tasks[0].text, "Уборка");
  assert.equal(F.journalDay(s, "2026-11-12").tasks.length, 0);
  assert.ok(F.valid(JSON.parse(JSON.stringify(s))));
});
test("focus session keeps task title after deletion", () => {
  const s = F.migrate(F.fresh());
  s.active = {
    id: "session",
    started: 1000,
    elapsed: 0,
    duration: 60000,
    mode: "timer",
    species: "oak",
    tag: "Учёба",
    task: "deleted",
    taskText: "Прочитать главу",
  };
  F.finish(s, true, 61000);
  assert.equal(s.sessions[0].taskText, "Прочитать главу");
  assert.ok(F.valid(s));
});
test("malformed imported history is rejected", () => {
  const s = F.fresh();
  s.taskLog = [{ date: "bad" }];
  assert.equal(F.valid(s), false);
});
