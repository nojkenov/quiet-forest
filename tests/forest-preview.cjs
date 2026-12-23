const { _electron: electron } = require("playwright"),
  { plant } = require("../plants.js"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const items = Array.from({ length: 90 }, (_, i) => ({
  minutes: [6, 25, 45][i % 3],
  kind: ["oak", "oak", "sakura", "pine", "gold"][i % 5],
  id: `month-${i}`,
}));
const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><title>Месяц в тихом лесу</title><style>*{box-sizing:border-box}body{margin:0;background:#f8f7f0;color:#405641;font-family:'Segoe UI',sans-serif;padding:54px 70px}.eyebrow{letter-spacing:3px;font-size:11px;color:#8b9d81}h1{font:48px Georgia;margin:18px 0}p{font-size:15px;color:#8a9680}.metrics{display:flex;gap:40px;margin:27px 0 25px;color:#6a815d}.land{position:relative;border:1px solid #dce5d2;border-radius:40px;background:radial-gradient(ellipse at 80% 5%,#f4ebc9,transparent 35%),linear-gradient(#edf3e4,#dce8cf);padding:40px 30px 30px;overflow:hidden}.land:before{content:'';position:absolute;inset:48% -10% -40%;border-radius:50%;background:#d1e0c2;transform:rotate(-5deg)}.row{position:relative;display:flex;justify-content:center;height:98px}.row:nth-child(even){transform:translateX(20px)}.plant{width:77px;height:130px;margin-top:-25px;flex-shrink:0}.plant svg{width:100%;height:100%}.legend{display:flex;gap:35px;justify-content:center;margin-top:24px}.legend div{text-align:center;font-size:12px;color:#89977e}.legend svg{display:block;width:100px;height:95px}footer{display:flex;justify-content:space-between;margin-top:32px;font-size:12px;color:#93a08a}.note{font-size:12px;max-width:680px;line-height:1.7}</style><div class="eyebrow">ТИХИЙ ЛЕС · ПРИМЕР БУДУЩЕГО МЕСЯЦА</div><h1>По чуть-чуть. И вот уже целый лес.</h1><p>30 дней заботы о своём внимании — каждый росток здесь тоже важен.</p><div class="metrics"><span>♧ 90 посадок</span><span>◷ 38 часов фокуса</span><span>3 сессии в день · 6 + 25 + 45 минут</span></div><div class="land">${Array.from(
  { length: 6 },
  (_, r) =>
    `<div class="row">${items
      .slice(r * 15, r * 15 + 15)
      .map((t) => `<div class="plant">${plant(t.kind, t.minutes, t.id)}</div>`)
      .join("")}</div>`,
).join("")}</div><div class="legend">${[
  [6, "Росток · до 10 мин"],
  [15, "Саженец · 10–24 мин"],
  [25, "Молодое · 25–44 мин"],
  [45, "Взрослое · от 45 мин"],
]
  .map(([m, t]) => `<div>${plant("oak", m)}${t}</div>`)
  .join(
    "",
  )}</div><footer><span>РАСТИ В СВОЁМ ТЕМПЕ</span><span>Каждая сессия оставляет след.</span></footer><p class="note">Иллюстративный пример с разными открытыми породами. Эти посадки не добавлены в твой профиль. В приложении используются те же рисунки растений; здесь они собраны в отдельную пейзажную композицию.</p></html>`;
fs.writeFileSync(path.join(__dirname, "../preview-month.html"), html);
(async () => {
  const app = await electron.launch({
    args: [
      path.join(__dirname, ".."),
      "--user-data-dir=" + path.join(__dirname, "../.test-profile/plants"),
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
    await p.evaluate(() => {
      localStorage.clear();
    });
    await p.reload();
    await p.evaluate(() => {
      state.sessions = [6, 25, 45].map((m, i) => ({
        id: `test-${i}`,
        date: Forest.day(),
        minutes: m,
        species: "oak",
        tag: "Работа",
        success: true,
      }));
      view = "forest";
      render();
    });
    assert.equal(
      await p.locator('.grove-tree svg[aria-label="Росток"]').count(),
      1,
    );
    assert.equal(
      await p.locator('.grove-tree svg[aria-label="Молодое дерево"]').count(),
      1,
    );
    assert.equal(
      await p.locator('.grove-tree svg[aria-label="Взрослое дерево"]').count(),
      1,
    );
    await p.screenshot({ path: path.join(__dirname, "../preview-growth.png") });
    await p.evaluate(() => {
      state.sessions = Array.from({ length: 90 }, (_, i) => ({
        id: `session-${i}`,
        date: Forest.day(),
        minutes: 25,
        species: "oak",
        tag: "Работа",
        success: true,
      }));
      render();
    });
    assert.equal(await p.locator(".grove-tree svg").count(), 90);
    await p.setViewportSize({ width: 1440, height: 1200 });
    await p.setContent(html);
    await p.screenshot({
      path: path.join(__dirname, "../preview-month.png"),
      fullPage: true,
    });
    console.log(
      "PASS distinct growth stages, all 90 sessions visible; standalone monthly preview rendered.",
    );
  } finally {
    await app.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
