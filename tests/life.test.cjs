const { test } = require("node:test"),
  a = require("node:assert/strict"),
  F = require("../core.cjs"),
  G = require("../grove.js"),
  L = require("../life.js");
const session = (i, date = "2026-10-12") => ({
  id: "s-" + i,
  date,
  minutes: 25,
  species: ["oak", "pine", "sakura"][i % 3],
  tag: "Работа",
  success: true,
});
test("legacy migration adds life settings without changing tasks or balance", () => {
  const s = F.fresh();
  s.coins = 7;
  F.migrate(s);
  a.equal(s.coins, 7);
  a.equal(s.life.time, "auto");
  a.ok(F.valid(s));
});
test("animals unlock from habitat and focus, stay discovered", () => {
  const s = F.migrate(F.fresh());
  s.sessions = Array.from({ length: 10 }, (_, i) => session(i));
  s.decorations = [{ kind: "pond", x: 65, y: 75, placed: true }];
  L.sync(s);
  a.deepEqual(s.life.animals, ["squirrel", "frog", "bird"]);
  s.decorations[0].placed = false;
  L.sync(s);
  a.ok(s.life.animals.includes("frog"));
});
test("quest reward once, cannot be bought for free, no streak needed", () => {
  const s = F.migrate(F.fresh());
  a.equal(L.claim(s, "days"), false);
  s.sessions = ["2026-10-01", "2026-10-06", "2026-10-20"].map((d, i) =>
    session(i, d),
  );
  a.equal(G.buyDecor(s, "birdhouse"), false);
  a.equal(L.claim(s, "days"), true);
  a.equal(L.claim(s, "days"), false);
  a.equal(s.decorations.filter((d) => d.kind === "birdhouse").length, 1);
  a.ok(F.valid(s));
});
test("monthly album separates sessions and freezes past decorations", () => {
  const s = F.migrate(F.fresh());
  s.sessions = [session(0, "2025-01-01"), session(1, "2025-02-01")];
  s.decorations = [{ kind: "pond", x: 60, y: 75, placed: true }];
  L.sync(s);
  s.decorations[0].x = 80;
  a.equal(L.monthly(s, "2025-01").sessions.length, 1);
  a.equal(L.monthly(s, "2025-01").decorations[0].x, 60);
  a.equal(L.monthly(s, "2025-03").sessions.length, 0);
  a.ok(F.valid(JSON.parse(JSON.stringify(s))));
});
test("automatic and manual lighting", () => {
  const s = F.migrate(F.fresh());
  a.equal(L.phase(s, 23), "night");
  a.equal(L.phase(s, 8), "dawn");
  a.equal(L.phase(s, 13), "day");
  a.equal(L.phase(s, 18), "dusk");
  s.life.time = "day";
  a.equal(L.phase(s, 23), "day");
});
test("bad life backup rejected", () => {
  const s = F.migrate(F.fresh());
  s.life.quests = ["invented"];
  a.equal(F.valid(s), false);
});
