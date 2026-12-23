const { _electron: electron } = require("playwright"),
  a = require("node:assert/strict"),
  path = require("node:path");
(async () => {
  const app = await electron.launch({
    args: [
      path.join(__dirname, ".."),
      "--user-data-dir=" + path.join(__dirname, "../.test-profile/life"),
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
    await p.waitForSelector("#app main");
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.evaluate(() => {
      state.sessions = Array.from({ length: 36 }, (_, i) => ({
        id: "life-" + i,
        date:
          i < 18
            ? "2025-01-" + String(1 + (i % 9)).padStart(2, "0")
            : "2025-02-" + String(1 + (i % 9)).padStart(2, "0"),
        minutes: [25, 45, 60][i % 3],
        species: Object.keys(Grove.trees)[i % 9],
        tag: ["Работа", "Учёба", "Быт"][i % 3],
        taskText: "История дерева",
        success: true,
      }));
      state.coins = 9000;
      save();
    });
    await p.click('[data-view="forest"]');
    a.equal(await p.locator(".animal-cards .arrived").count(), 2);
    await p.click('[data-quest="days"]');
    a.ok(
      await p.evaluate(() =>
        state.decorations.some((d) => d.kind === "birdhouse"),
      ),
    );
    await p.selectOption("#life-time", "night");
    await p.selectOption("#life-weather", "rain");
    a.ok((await p.locator(".rain").count()) > 0);
    await p.check("#life-grouped");
    await p.selectOption("#album-month", "2025-01");
    a.equal(await p.locator(".grove-tree").count(), 18);
    await p.locator('[data-tree="life-0"]').dispatchEvent("click");
    await p.waitForSelector("dialog");
    a.ok((await p.locator("dialog").textContent()).includes("История дерева"));
    await p.click("[data-journal]");
    a.equal(await p.inputValue("#date"), "2025-01-01");
    await p.click('[data-view="forest"]');
    await app.evaluate(
      ({ session }, dest) => {
        globalThis.exportResult = "waiting";
        session.defaultSession.once("will-download", (_event, item) => {
          item.setSavePath(dest);
          item.once("done", (_event, status) => {
            globalThis.exportResult = status;
          });
        });
      },
      path.join(__dirname, "../preview-postcard.png"),
    );
    await p.click("#export-postcard");
    await p.waitForFunction(() =>
      document.querySelector("#toast").textContent.includes("готова"),
    );
    for (let i = 0; i < 30; i++) {
      if ((await app.evaluate(() => globalThis.exportResult)) === "completed")
        break;
      await p.waitForTimeout(100);
    }
    a.equal(await app.evaluate(() => globalThis.exportResult), "completed");
    await p.selectOption("#album-month", "all");
    await p.click('[data-decor-buy="cabin"]');
    await p.click('[data-place="cabin"]');
    await p.locator("#grove-scene").click({ position: { x: 400, y: 320 } });
    await p.selectOption("#life-weather", "mist");
    await p.click('[data-view="focus"]');
    await p.click("#start");
    await p.click('[data-view="forest"]');
    await p.click("#walk");
    a.ok(
      await p.locator("body").evaluate((e) => e.classList.contains("walking")),
    );
    await p.waitForFunction(() =>
      document.querySelector("#walk-time")?.textContent.includes(":"),
    );
    await p.screenshot({ path: path.join(__dirname, "../preview-walk.png") });
    await p.keyboard.press("Escape");
    a.equal(
      await p.locator("body").evaluate((e) => e.classList.contains("walking")),
      false,
    );
    await p.reload();
    await p.click('[data-view="forest"]');
    a.equal(await p.inputValue("#life-time"), "night");
    a.ok(await p.locator("#life-grouped").isChecked());
    a.ok(await p.evaluate(() => state.life.quests.includes("days")));
    a.equal(errors.length, 0, errors.join("\n"));
    console.log(
      "PASS animals, quest, weather, grouping, monthly album, tree-to-journal, PNG export, cabin placement, walk timer, Escape, persistence",
    );
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
