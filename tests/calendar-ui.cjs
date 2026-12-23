const { _electron } = require("playwright"),
  path = require("path"),
  a = require("assert");
(async () => {
  const app = await _electron.launch({
    args: [
      process.cwd(),
      "--user-data-dir=" + path.join(process.cwd(), ".test-profile/calendar"),
    ],
    env: Object.fromEntries(
      Object.entries(process.env).filter(
        ([k]) => k.toUpperCase() !== "ELECTRON_RUN_AS_NODE",
      ),
    ),
  });
  try {
    const p = await app.firstWindow();
    await p.waitForSelector("main");
    await p.evaluate(() => {
      state.taskLog = [1, 2, 3, 4, 5, 6].map((i) => ({
        id: "t" + i,
        taskId: "t" + i,
        text: "Лаба",
        category: "Учёба",
        date: "2024-02-29",
        at: 0,
      }));
      calendarMonth = new Date(2024, 1, 1);
      view = "calendar";
      render();
    });
    a.equal(await p.locator("[data-calendar-date]").count(), 29);
    a.ok(
      await p
        .locator('[data-calendar-date="2024-02-29"]')
        .evaluate((e) => e.classList.contains("heat-3")),
    );
    await p.click('[data-calendar-date="2024-02-29"]');
    a.equal(await p.inputValue("#date"), "2024-02-29");
    a.equal(await p.locator(".day-tasks .activity-row").count(), 6);
    await p.click('[data-view="calendar"]');
    await p.click("#month-next");
    a.equal(await p.locator("[data-calendar-date]").count(), 31);
    await p.click("#month-prev");
    a.equal(await p.locator("[data-calendar-date]").count(), 29);
    console.log(
      "PASS leap month, intensity, diary navigation, month switching",
    );
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
