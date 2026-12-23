const { _electron: electron } = require("playwright");
const assert = require("node:assert/strict"),
  path = require("node:path");
(async () => {
  const app = await electron.launch({
    args: [
      path.join(__dirname, ".."),
      "--user-data-dir=" + path.join(__dirname, "../.test-profile/journal"),
    ],
    env: Object.fromEntries(
      Object.entries(process.env).filter(
        ([k]) => k.toUpperCase() !== "ELECTRON_RUN_AS_NODE",
      ),
    ),
  });
  try {
    const p = await app.firstWindow();
    await p.waitForSelector("#start");
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.click('[data-view="tasks"]');
    await p.fill("#task-text", "Разобрать рабочий стол");
    await p.selectOption("#task-category", "Быт");
    await p.click("#add-task button");
    await p.click("[data-focus-task]");
    assert.equal(await p.inputValue("#tag"), "Быт");
    await p.click("#start");
    await p.evaluate(() => {
      state.active.started = Date.now() - state.active.duration;
      tick();
    });
    await p.click('[data-view="tasks"]');
    await p.check("[data-check]");
    await p.click('[data-view="journal"]');
    assert.equal(await p.locator(".day-tasks .activity-row").count(), 1);
    assert.ok(
      (await p.locator(".day-sessions").textContent()).includes(
        "Разобрать рабочий стол",
      ),
    );
    await p.fill("#entry", "Сегодня стало уютнее.");
    await p.reload();
    await p.click('[data-view="journal"]');
    assert.equal(await p.inputValue("#entry"), "Сегодня стало уютнее.");
    assert.equal(await p.locator(".day-tasks .activity-row").count(), 1);
    await p.fill("#date", "2020-01-01");
    await p.locator("#date").dispatchEvent("change");
    assert.equal(await p.locator(".day-tasks .activity-row").count(), 0);
    await p.click('[data-view="tasks"]');
    await p.uncheck("[data-check]");
    await p.check("[data-check]");
    await p.click("[data-delete]");
    await p.click('[data-view="journal"]');
    await p.locator("[data-date]").last().click();
    assert.equal(await p.locator(".day-tasks .activity-row").count(), 1);
    assert.ok(
      (await p.locator(".day-sessions").textContent()).includes(
        "Разобрать рабочий стол",
      ),
    );
    await p.screenshot({
      path: path.join(__dirname, "../preview-journal.png"),
      fullPage: true,
    });
    console.log(
      "PASS categories, task-to-focus, dated journal, notes persistence, date filtering, completion undo, deletion preserves history",
    );
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
