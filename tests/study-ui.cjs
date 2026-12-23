const { _electron } = require("playwright"),
  path = require("path"),
  assert = require("assert");
(async () => {
  const app = await _electron.launch({
    args: [
      process.cwd(),
      "--user-data-dir=" + path.join(process.cwd(), ".test-profile/study"),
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
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.click('[data-view="study"]');
    await p.fill("#subject-name", "Математика");
    await p.click("#subject-form button");
    await p.fill("#lab-title", "Лаба 1");
    await p.fill("#lab-description", "Решить систему");
    await p.click("#lab-form button");
    await p.reload();
    await p.click('[data-view="study"]');
    assert.equal(await p.locator(".study-lab").count(), 1);
    assert.ok(
      (await p.locator(".lab-description").textContent()).includes(
        "Решить систему",
      ),
    );
    await p.check("[data-lab-done]");
    await p.click('[data-view="journal"]');
    assert.ok(
      (await p.locator(".day-tasks").textContent()).includes(
        "Математика: Лаба 1",
      ),
    );
    console.log("PASS study persistence and journal");
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
