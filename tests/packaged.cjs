const { _electron: electron } = require("playwright");
const path = require("node:path");
(async () => {
  const app = await electron.launch({
    executablePath: path.join(
      __dirname,
      "../release-v1.6/QuietForest-win32-x64/QuietForest.exe",
    ),
    args: [
      "--user-data-dir=" + path.join(__dirname, "../.test-profile/packaged"),
    ],
    env: Object.fromEntries(
      Object.entries(process.env).filter(
        ([k]) => k.toUpperCase() !== "ELECTRON_RUN_AS_NODE",
      ),
    ),
  });
  try {
    const page = await app.firstWindow();
    await page.waitForSelector("#start");
    const errors = await page.locator("h1").textContent();
    if (errors !== "Пусть важное растёт.") throw Error("Unexpected UI");
    console.log("Packaged EXE launched successfully.");
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
