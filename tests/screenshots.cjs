const { _electron } = require("playwright");
const path = require("node:path");
async function capture() {
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  const app = await _electron.launch({
    args: [
      process.cwd(),
      "--user-data-dir=" + path.resolve(".test-profile/screens"),
    ],
    env,
  });
  try {
    const page = await app.firstWindow();
    await page.waitForSelector("#start");
    await page.setViewportSize({ width: 1380, height: 900 });
    await page.evaluate(() => {
      state = F.migrate(F.fresh());
      state.sessions = Array.from({ length: 48 }, (_, i) => ({
        id: "demo-" + i,
        date: "2026-05-" + String(1 + (i % 24)).padStart(2, "0"),
        minutes: [15, 25, 45, 60][i % 4],
        species: Object.keys(Grove.trees)[i % 9],
        tag: ["Работа", "Учёба", "Быт"][i % 3],
        success: true,
      }));
      state.tasks = [
        "Собрать прототип",
        "Разобрать конспект",
        "Полить цветы",
      ].map((text, i) => ({
        id: String(i + 1),
        text,
        category: ["Работа", "Учёба", "Быт"][i],
      }));
      state.taskLog = state.sessions.map((s, i) => ({
        ...s,
        text: state.tasks[i % 3].text,
        category: s.tag,
        at: 0,
        date: "2026-05-" + String(1 + ((i * i + i * 3) % 29)).padStart(2, "0"),
      }));
      state.coins = 1260;
      calendarMonth = new Date(2026, 4, 1);
      render();
    });
    for (const name of ["focus", "calendar"]) {
      await page.evaluate((name) => {
        view = name;
        render();
      }, name);
      await page.screenshot({
        path: "docs/screenshots/" + name + ".png",
        animations: "disabled",
      });
    }
  } finally {
    await app.close();
  }
}
capture().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
