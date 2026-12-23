const { _electron: electron } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
(async () => {
  const app = await electron.launch({
    args: [
      path.join(__dirname, ".."),
      "--user-data-dir=" + path.join(__dirname, "..", ".test-profile"),
    ],
    env: Object.fromEntries(
      Object.entries(process.env).filter(
        ([k]) => k.toUpperCase() !== "ELECTRON_RUN_AS_NODE",
      ),
    ),
  });
  try {
    const page = await app.firstWindow(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.waitForSelector("#start");
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
    await page.click('[data-view="tasks"]');
    await page.fill("#task-text", "Проверить лес");
    await page.click("#add-task button");
    assert.equal(await page.locator(".task-row").count(), 1);
    await page.click('[data-view="journal"]');
    await page.fill("#entry", "Тестовая запись. Всё растёт.");
    await page.reload();
    await page.click('[data-view="journal"]');
    assert.equal(
      await page.inputValue("#entry"),
      "Тестовая запись. Всё растёт.",
    );
    await page.click('[data-view="focus"]');
    await page.click("#start");
    await page.click("#pause");
    assert.equal(await page.locator("#pause").textContent(), "▶ Продолжить");
    await page.click("#pause");
    await page.evaluate(() => {
      state.active.started = Date.now() - state.active.duration - 1000;
      tick();
    });
    assert.equal(await page.evaluate(() => state.sessions.length), 1);
    assert.equal(await page.evaluate(() => state.coins), 25);
    await page.click('[data-view="forest"]');
    assert.equal(await page.locator(".grove-tree").count(), 1);
    await page.click('[data-view="stats"]');
    await page.click('[data-view="settings"]');
    assert.ok((await page.locator("#monitor option").count()) > 1);
    await page.click('[data-view="focus"]');
    await page.screenshot({ path: path.join(__dirname, "..", "preview.png") });
    await page.locator("#pin").evaluate((el) => el.click());
    await page.waitForFunction(() =>
      document.querySelector("#pin").textContent.includes("Закреплено"),
    );
    assert.ok(
      await app.evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows()[0].isAlwaysOnTop(),
      ),
    );
    await page.click("#compact");
    assert.ok(
      await page
        .locator("body")
        .evaluate((e) => e.classList.contains("compact")),
    );
    await page.screenshot({
      path: path.join(__dirname, "..", "preview-mini.png"),
    });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await page.click("#compact");
    assert.equal(errors.length, 0, errors.join("\n"));
    console.log(
      "UI PASS: tasks, journal persistence, pause, completion, reward, forest, statistics, monitors, pin, compact; no renderer errors.",
    );
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
