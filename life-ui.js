function lifePanel() {
  const months = [
    ...new Set([
      ...state.sessions.map((t) => t.date.slice(0, 7)),
      Life.month(),
    ]),
  ]
    .sort()
    .reverse();
  const labels = {
      auto: "По часам компьютера",
      dawn: "Утро",
      day: "День",
      dusk: "Вечер",
      night: "Ночь",
    },
    weather = { clear: "Ясно", rain: "Дождь", mist: "Туман", snow: "Снег" };
  return `<div class="life-panel"><label>Альбом месяцев<select id="album-month"><option value="all">Весь лес</option>${months.map((m) => `<option value="${m}" ${albumMonth === m ? "selected" : ""}>${new Date(m + "-02T12:00:00").toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}</option>`).join("")}</select></label><label>Освещение<select id="life-time">${Object.entries(
    labels,
  )
    .map(
      ([k, v]) =>
        `<option value="${k}" ${state.life.time === k ? "selected" : ""}>${v}</option>`,
    )
    .join(
      "",
    )}</select></label><label>Атмосфера<select id="life-weather">${Object.entries(
    weather,
  )
    .map(
      ([k, v]) =>
        `<option value="${k}" ${state.life.weather === k ? "selected" : ""}>${v}</option>`,
    )
    .join(
      "",
    )}</select></label><label class="group-check"><input type="checkbox" id="life-grouped" ${state.life.grouped ? "checked" : ""}> Рощи по категориям</label><div class="life-actions"><button id="walk">${walking ? "← Вернуться" : "♧ Прогулка"}</button><button id="export-postcard">↓ Открытка PNG</button></div></div><p class="life-note">${albumMonth === "all" ? "Атмосфера декоративная, без подключения к прогнозу погоды." : "Альбом показывает посадки выбранного месяца. Декорации прошлого месяца сохраняются при первом открытии приложения в следующем месяце."} ${state.life.grouped ? "Рощи: слева Работа, в центре Учёба, справа Быт. Другие категории — слева." : ""}</p><div class="walk-clock"><span id="walk-time"></span><button id="walk-exit">← Вернуться</button><button id="walk-focus">К таймеру</button></div>`;
}
function lifeCollection() {
  return `<div class="life-collection"><div><h2 class="section-title">Кто живёт в лесу</h2><div class="animal-cards">${Life.critters.map((c) => `<div class="card ${state.life.animals.includes(c.id) ? "arrived" : ""}"><span>${{ squirrel: "🐿", frog: "🐸", bird: "🐦", butterfly: "🦋", hedgehog: "🦔" }[c.id]}</span><h3>${c.name}</h3><small>${state.life.animals.includes(c.id) ? "Поселился в твоём лесу" : c.rule}</small></div>`).join("")}</div></div><div><h2 class="section-title">Лесные задания <small>без дедлайнов и потери прогресса</small></h2><div class="quest-cards">${Life.quests.map((q) => `<div class="card"><h3>${q.name}</h3><p>${q.text}</p><small>Награда: ${Grove.decor[q.reward].name}</small><div class="quest-bottom"><span>${Math.min(q.target, q.count(state))} / ${q.target}</span><button data-quest="${q.id}" ${q.count(state) < q.target || state.life.quests.includes(q.id) ? "disabled" : ""}>${state.life.quests.includes(q.id) ? "✓ Получено" : "Забрать"}</button></div></div>`).join("")}</div></div></div>`;
}
function treeDetails(id) {
  const t = state.sessions.find((t) => t.id === id);
  if (!t) return;
  const d = document.createElement("dialog");
  d.className = "tree-details";
  d.innerHTML = `${Plants.plant(t.species, t.minutes, t.id)}<h2>${esc(Grove.trees[t.species][0])}</h2><p>${esc(t.date)} · ${esc(t.tag)} · ${t.minutes} минут</p><p>${esc(t.taskText || state.tasks.find((x) => x.id === t.task)?.text || "Время для важного")}</p><div class="actions"><button data-close>Закрыть</button><button data-journal class="primary">Открыть этот день</button></div>`;
  document.body.append(d);
  d.querySelector("[data-close]").onclick = () => d.close();
  d.querySelector("[data-journal]").onclick = () => {
    date = t.date;
    view = "journal";
    walking = false;
    document.body.classList.remove("walking");
    d.close();
    render();
  };
  d.onclose = () => d.remove();
  d.showModal();
}
function leaveWalk() {
  walking = false;
  document.body.classList.remove("walking");
  render();
}
function bindLife() {
  on("#album-month", "change", (e) => {
    albumMonth = e.target.value;
    placing = null;
    save();
    render();
  });
  on("#life-time", "change", (e) => {
    state.life.time = e.target.value;
    save();
    render();
  });
  on("#life-weather", "change", (e) => {
    state.life.weather = e.target.value;
    save();
    render();
  });
  on("#life-grouped", "change", (e) => {
    state.life.grouped = e.target.checked;
    save();
    render();
  });
  on("#walk", "click", async () => {
    if (walking) return leaveWalk();
    if (compact && window.desktop) {
      compact = false;
      await desktop.window("compact", false);
      document.body.classList.remove("compact");
    }
    walking = true;
    placing = null;
    document.body.classList.add("walking");
    render();
    window.scrollTo(0, 0);
  });
  on("#walk-exit", "click", leaveWalk);
  on("#walk-focus", "click", () => {
    walking = false;
    document.body.classList.remove("walking");
    view = "focus";
    render();
  });
  all(
    "[data-quest]",
    (b) =>
      (b.onclick = () => {
        if (Life.claim(state, b.dataset.quest)) {
          save();
          render();
          toast("Награда в инвентаре — можно разместить в лесу.");
        }
      }),
  );
  all("[data-tree]", (b) => {
    b.onclick = () => {
      if (!placing && !walking) treeDetails(b.dataset.tree);
    };
    b.onkeydown = (e) => {
      if ((e.key === "Enter" || e.key === " ") && !placing && !walking) {
        e.preventDefault();
        treeDetails(b.dataset.tree);
      }
    };
  });
  on("#export-postcard", "click", exportPostcard);
}
async function exportPostcard() {
  const button = $("#export-postcard");
  button.disabled = true;
  button.textContent = "Сохраняю…";
  try {
    const display =
      albumMonth === "all" ? state : Life.monthly(state, albumMonth);
    const scenes = scenic(display)
        .split(/(?=<svg class="grove-scene")/)
        .filter(Boolean),
      height = 220 + scenes.length * 640;
    const title =
      albumMonth === "all"
        ? "Мой тихий лес"
        : new Date(albumMonth + "-02T12:00:00").toLocaleDateString("ru-RU", {
            month: "long",
            year: "numeric",
          });
    const count = display.sessions.filter((t) => t.success).length,
      mins = display.sessions
        .filter((t) => t.success)
        .reduce((n, t) => n + t.minutes, 0);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="${height}" viewBox="0 0 1100 ${height}"><rect width="1100" height="${height}" fill="#f8f7f0"/><text x="50" y="62" font-family="Georgia" font-size="36" fill="#405641">${esc(title)}</text><text x="50" y="100" font-family="sans-serif" font-size="17" fill="#829074">${count} посадок · ${mins} минут фокуса</text>${scenes.map((s, i) => s.replace("<svg ", `<svg x="50" y="${130 + i * 640}" width="1000" height="640" `)).join("")}<text x="50" y="${height - 28}" font-family="sans-serif" font-size="14" fill="#829074">ТИХИЙ ЛЕС · Расти в своём темпе</text></svg>`;
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
    const canvas = document.createElement("canvas");
    canvas.width = 1100;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
    if (!blob) throw Error("PNG");
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = `quiet-forest-${albumMonth === "all" ? "all" : albumMonth}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast("Открытка готова.");
  } catch (e) {
    console.error("Export failed", e);
    toast("Не удалось создать открытку. Попробуй выбрать отдельный месяц.");
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = "↓ Открытка PNG";
    }
  }
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && walking) leaveWalk();
});
let lastLifePhase = Life.phase(state);
setInterval(() => {
  const p = Life.phase(state);
  if (p !== lastLifePhase) {
    lastLifePhase = p;
    if (view === "forest") render();
  }
}, 30000);
