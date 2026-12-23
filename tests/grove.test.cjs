const { test } = require("node:test"),
  a = require("node:assert/strict"),
  F = require("../core.cjs"),
  G = require("../grove.js"),
  P = require("../plants.js");
test("purchases are affordable and never charge twice", () => {
  const s = F.migrate(F.fresh());
  s.coins = 1000;
  a.equal(G.buyTree(s, "redwood"), false);
  a.equal(G.buyTree(s, "birch"), true);
  a.equal(s.coins, 350);
  a.equal(G.buyTree(s, "birch"), false);
  a.equal(G.buyDecor(s, "bench"), true);
  a.equal(s.coins, 0);
  a.equal(G.buyDecor(s, "bench"), false);
  a.ok(F.valid(s));
});
test("decor placement and saved inventory survive roundtrip", () => {
  const s = F.migrate(F.fresh());
  s.coins = 500;
  G.buyDecor(s, "lantern");
  G.place(s, "lantern", -20, 200);
  a.deepEqual(s.decorations[0], { kind: "lantern", x: 8, y: 88, placed: true });
  a.ok(F.valid(JSON.parse(JSON.stringify(s))));
  s.decorations[0].x = NaN;
  a.equal(F.valid(s), false);
});
test("milestone reward only once and only after successful focus", () => {
  const s = F.migrate(F.fresh());
  a.equal(G.claim(s, 0), false);
  s.sessions = [{ minutes: 60, success: false }];
  a.equal(G.claim(s, 0), false);
  s.sessions[0].success = true;
  a.equal(G.claim(s, 0), true);
  a.equal(s.coins, 30);
  a.equal(G.claim(s, 0), false);
});
test("dense forest retains all trees and stable positions", () => {
  const s = F.migrate(F.fresh());
  s.sessions = Array.from({ length: 170 }, (_, i) => ({
    id: "x" + i,
    date: "2026-11-12",
    minutes: 45,
    species: "oak",
    success: true,
  }));
  const html = G.scene(s, P.plant);
  a.equal((html.match(/class="grove-tree"/g) || []).length, 170);
  a.equal((html.match(/class="grove-scene"/g) || []).length, 2);
  a.equal(html, G.scene(s, P.plant));
});
test("new species render different silhouettes and remain valid saved data", () => {
  const s = F.migrate(F.fresh());
  s.unlocked = Object.keys(G.trees);
  for (const k of s.unlocked) {
    s.species = k;
    a.ok(F.valid(s));
    a.ok(P.plant(k, 45).includes("<svg"));
  }
  a.notEqual(P.plant("willow", 45), P.plant("birch", 45));
});
