const { _electron: electron } = require("playwright"),
  a = require("node:assert/strict"),
  path = require("node:path");
(async () => {
  const app = await electron.launch({
    args: [
      path.join(__dirname, ".."),
      "--user-data-dir=" + path.join(__dirname, "../.test-profile/grove"),
    ],
    env: Object.fromEntries(
      Object.entries(process.env).filter(
        ([k]) => k.toUpperCase() !== "ELECTRON_RUN_AS_NODE",
      ),
    ),
  });
  try {
    const p = await app.firstWindow(),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.waitForSelector("#start");
    await p.evaluate(() => {
      localStorage.clear();
    });
    await p.reload();
    await p.evaluate(() => {
      state.coins = 10000;
      save();
    });
    await p.click('[data-view="forest"]');
    await p.click('[data-buy="willow"]');
    await p.click('[data-decor-buy="pond"]');
    await p.click('[data-place="pond"]');
    await p.locator("#grove-scene").click({ position: { x: 380, y: 300 } });
    a.equal(await p.locator(".grove-decoration").count(), 1);
    await p.reload();
    await p.click('[data-view="forest"]');
    a.equal(await p.locator(".grove-decoration").count(), 1);
    await p.click('[data-hide="pond"]');
    a.equal(await p.locator(".grove-decoration").count(), 0);
    await p.evaluate(() => {
      state.sessions = Array.from({ length: 90 }, (_, i) => ({
        id: "demo-" + i,
        date: Forest.day(),
        minutes: [6, 25, 45, 60, 45][i % 5],
        species: Object.keys(Grove.trees)[i % 9],
        tag: "Работа",
        success: true,
      }));
      state.decorations = Object.keys(Grove.decor).map((kind, i) => ({
        kind,
        x: [23, 37, 70, 82, 76, 64, 89][i],
        y: [79, 83, 86, 74, 82, 86, 55][i],
        placed: true,
      }));
      render();
    });
    await p.click('[data-reward="0"]');
    a.ok(await p.evaluate(() => state.claimedRewards.includes(0)));
    await p.evaluate(() =>
      document.querySelector("#toast").classList.remove("show"),
    );
    await p
      .locator("#grove-scene")
      .screenshot({
        path: path.join(__dirname, "../preview-dense-forest.png"),
      });
    await p
      .locator(".nursery")
      .first()
      .screenshot({ path: path.join(__dirname, "../preview-species.png") });
    await p
      .locator(".decor-shop")
      .screenshot({ path: path.join(__dirname, "../preview-decor.png") });
    a.equal(errors.length, 0, errors.join("\n"));
    console.log(
      "PASS shop, purchase, placement, persistence, hide, milestones, 90-tree visual preview",
    );
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
