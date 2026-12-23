const F = Forest,
  $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
let state;
try {
  const s = JSON.parse(localStorage.getItem("quiet-forest"));
  state = F.valid(s) ? F.migrate(s) : F.migrate(F.fresh());
} catch {
  state = F.migrate(F.fresh());
}
const categories = ["Работа", "Учёба", "Быт"];
const categoryOptions = (selected) =>
  [...new Set([...categories, selected].filter(Boolean))]
    .map(
      (c) => `<option ${c === selected ? "selected" : ""}>${esc(c)}</option>`,
    )
    .join("");
let view = "focus",
  mode = "timer",
  compact = false,
  pinned = false,
  date = F.day(),
  displays = [],
  noise = null,
  audio;
const types = Grove.trees;
let placing = null;
let albumMonth = "all",
  walking = false;
function scenic(s) {
  return Grove.scene(s, Plants.plant)
    .split(/(?=<svg class="grove-scene")/)
    .filter(Boolean)
    .map((svg) => Life.enrich(svg, s))
    .join("");
}

function save() {
  Life.sync(state);
  try {
    localStorage.setItem("quiet-forest", JSON.stringify(state));
  } catch {
    toast("Ошибка сохранения. Экспортируйте резервную копию.");
  }
}
function toast(t) {
  $("#toast").textContent = t;
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), 4500);
}
function tree(k = "oak", g = 1) {
  return Plants.plant(k, g * 45);
}
const good = () => state.sessions.filter((s) => s.success),
  total = () => good().reduce((n, s) => n + s.minutes, 0),
  today = () =>
    good()
      .filter((s) => s.date === F.day())
      .reduce((n, s) => n + s.minutes, 0);
const heading = (k, t, p) =>
  `<div class="heading"><div class="eyebrow">${k}</div><h1>${t}</h1><p>${p}</p></div>`;
function render() {
  const nav = [
    ["focus", "◷", "Фокус"],
    ["forest", "♧", "Мой лес"],
    ["study", "▧", "Учёба"],
    ["tasks", "☷", "Задачи"],
    ["calendar", "▦", "Календарь"],
    ["journal", "▤", "Ежедневник"],
    ["stats", "▥", "Статистика"],
    ["settings", "⚙", "Настройки"],
  ];
  $("#app").innerHTML =
    `<aside><div class="brand"><b>♧</b><div>тихий лес<small>место для важного</small></div></div><nav>${nav.map(([id, i, t]) => `<button data-view="${id}" class="${view === id ? "selected" : ""}"><b>${i}</b><span>${t}</span></button>`).join("")}</nav><div class="sidebar-note">Маленькие шаги.<br>Большой, живой лес.<p>✧</p></div><small>● Всё хранится на этом ПК</small></aside><main><header><span>${new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "long" })}</span><div><button id="compact">${compact ? "↗ Развернуть" : "▣ Мини-режим"}</button><button id="pin">⌖ ${pinned ? "Закреплено" : "Закрепить"}</button><span class="coins">✦ ${state.coins}</span></div></header><section>${{ focus, forest, tasks, study, calendar, journal, stats, settings }[view]()}</section><footer>РАСТИ В СВОЁМ ТЕМПЕ <span>одна сессия — одно маленькое дерево</span></footer></main>`;
  bind();
  tick();
}
function focus() {
  const a = state.active;
  return (
    heading(
      "ВРЕМЯ ДЛЯ СЕБЯ",
      "Пусть важное растёт.",
      "Выбери одно дело. Посади дерево. Побудь здесь.",
    ) +
    `<div class="focus-layout"><div class="focus-card"><div class="tabs">${[
      ["timer", "Фокус"],
      ["watch", "Секундомер"],
      ["break", "Перерыв"],
    ]
      .map(
        ([m, t]) =>
          `<button data-mode="${m}" class="${(a?.mode || mode) === m ? "active" : ""}" ${a ? "disabled" : ""}>${t}</button>`,
      )
      .join(
        "",
      )}</div><div class="landscape"><div class="sun"></div><div class="cloud"></div><div class="hill back"></div><div class="hill front"></div><span class="spark">✧</span><div id="growing"></div><span class="flower">✿</span></div><div id="time" class="timer"></div><div id="caption" class="muted"></div><div class="duration">${[15, 25, 45, 60].map((n) => `<button data-min="${n}" class="${state.settings.minutes === n ? "active" : ""}" ${a ? "disabled" : ""}>${n} мин</button>`).join("")}<input id="minutes" type="number" min="1" max="180" aria-label="Длительность" value="${state.settings.minutes}" ${a ? "disabled" : ""}></div><div class="actions">${a ? `<button class="primary" id="pause" ${state.settings.strict && a.mode !== "break" ? "disabled" : ""}>${a.paused ? "▶ Продолжить" : "Ⅱ Пауза"}</button><button id="stop">Завершить</button>` : `<button class="primary" id="start">${mode === "break" ? "☁ Отдохнуть 5 минут" : "♧ Посадить дерево"}</button>`}</div><div class="quiet-note">${state.settings.strict ? "Строгий режим · без пауз" : "Твоё внимание превращается в маленький лес"}</div></div><div class="focus-side"><div class="card intention"><div class="eyebrow">МОЁ НАМЕРЕНИЕ</div><h2>Чему посвятим время?</h2><label>Категория<select id="tag" ${a ? "disabled" : ""}>${categoryOptions(a?.tag || state.settings.tag)}</select></label><label>Задача<select id="task" ${a ? "disabled" : ""}><option value="">Просто сосредоточиться</option>${state.tasks
      .filter((t) => !t.done)
      .map(
        (t) =>
          `<option value="${t.id}" ${a?.task === t.id ? "selected" : ""}>${esc(t.text)}</option>`,
      )
      .join(
        "",
      )}</select></label><hr><label>Твоё дерево<select id="species" ${a ? "disabled" : ""}>${state.unlocked.map((k) => `<option value="${k}" ${state.species === k ? "selected" : ""}>${types[k][0]}</option>`).join("")}</select></label></div><div class="card daily"><div class="eyebrow">СЕГОДНЯ УЖЕ ВЫРОСЛО</div><h2>${today()} <small>/ ${state.settings.goal} мин</small></h2><div class="progress"><i style="width:${Math.min(100, (today() / state.settings.goal) * 100)}%"></i></div><p>${today() >= state.settings.goal ? "Цель достигнута. Можно выдохнуть." : "Даже немного — уже начало."}</p></div><button class="card sound" id="sound">♫ <span>${noise ? "Выключить дождь" : "Тихий дождь"}<small>Мягкий фон для твоих мыслей</small></span><b>${noise ? "Ⅱ" : "▷"}</b></button></div></div>`
  );
}
function forest() {
  Life.sync(state);
  const displayState =
    albumMonth === "all" ? state : Life.monthly(state, albumMonth);
  const unlockedLevels = Grove.milestones.filter((m) => total() >= m.minutes),
    next = Grove.milestones.find((m) => total() < m.minutes);
  return (
    heading(
      "ТВОЯ МАЛЕНЬКАЯ ЭКОСИСТЕМА",
      "Здесь живёт твоё внимание.",
      "Крона к кроне, день за днём. Твоя собственная лесная история.",
    ) +
    `<div class="summary">♧ ${good().length} посадок <span>◷ ${total()} минут фокуса</span> ✦ ${state.coins} семян</div><div class="forest-level"><div><div class="eyebrow">УРОВЕНЬ ${unlockedLevels.length + 1}</div><h2>${unlockedLevels.at(-1)?.name || "Первый росток"}</h2><small>${next ? `${total()} / ${next.minutes} минут до «${next.name}»` : "Твой лес стал заповедным местом"}</small></div><div class="level-rewards">${Grove.milestones.map((m, i) => `<button data-reward="${i}" ${total() < m.minutes || state.claimedRewards.includes(i) ? "disabled" : ""}>${state.claimedRewards.includes(i) ? "✓" : total() >= m.minutes ? "✦" : "○"} ${m.name}<small>${state.claimedRewards.includes(i) ? "Получено" : `${m.minutes / 60} ч · +${m.reward} семян`}</small></button>`).join("")}</div></div>${lifePanel()}<div class="grove-toolbar"><span>${placing ? `Размещаем: ${Grove.decor[placing].name}. Нажми на поляну.` : "Нажми на дерево — откроется история сессии."}</span>${placing ? '<button id="cancel-placement">Отменить размещение</button>' : ""}</div><div class="grove-world ${placing ? "placing" : ""}">${scenic(displayState)}</div><div class="growth-legend">До 10 мин — росток · 10–24 — саженец · 25–44 — молодое дерево · от 45 — взрослое. Каждый участок вмещает 160 посадок.</div>${lifeCollection()}<h2 class="section-title">Мои декорации <small>выбери предмет и нажми на место в лесу</small></h2><div class="decor-inventory">${state.decorations.map((d) => `<div><button data-place="${d.kind}" class="${placing === d.kind ? "active" : ""}">${Grove.art(d.kind)}<span>${Grove.decor[d.kind].name}</span><small>${d.placed ? "Переместить" : "Разместить"}</small></button>${d.placed ? `<button data-hide="${d.kind}" class="hide-decoration">Убрать в инвентарь</button>` : ""}</div>`).join("") || '<p class="muted">Здесь будут покупки из лесной лавки. Можно переставлять их сколько угодно.</p>'}</div><h2 class="section-title">Питомник <small>1 минута фокуса = 1 семя · открытая порода остаётся навсегда</small></h2><div class="nursery">${Object.entries(
      types,
    )
      .map(
        ([k, t]) =>
          `<div class="card species">${tree(k)}<h3>${t[0]}</h3><button data-buy="${k}" ${state.unlocked.includes(k) ? "disabled" : ""}>${state.unlocked.includes(k) ? "✓ В коллекции" : `✦ ${t[3]} · Открыть`}</button></div>`,
      )
      .join(
        "",
      )}</div><h2 class="section-title">Лесная лавка <small>каждая декорация покупается один раз</small></h2><div class="nursery decor-shop">${Object.entries(
      Grove.decor,
    )
      .filter(([, d]) => !d.quest)
      .map(
        ([k, d]) =>
          `<div class="card species">${Grove.art(k)}<h3>${d.name}</h3><button data-decor-buy="${k}" ${state.decorations.some((x) => x.kind === k) ? "disabled" : ""}>${state.decorations.some((x) => x.kind === k) ? "✓ В инвентаре" : `✦ ${d.price} · Купить`}</button></div>`,
      )
      .join("")}</div>`
  );
}
function bindGrove() {
  all(
    "[data-reward]",
    (b) =>
      (b.onclick = () => {
        if (Grove.claim(state, +b.dataset.reward)) {
          save();
          render();
          toast("Новый рубеж! Бонусные семена уже у тебя.");
        }
      }),
  );
  all(
    "[data-decor-buy]",
    (b) =>
      (b.onclick = () => {
        if (Grove.buyDecor(state, b.dataset.decorBuy)) {
          save();
          render();
          toast("Декорация в инвентаре. Выбери её и место на поляне.");
        } else toast("Пока не хватает семян.");
      }),
  );
  all(
    "[data-place]",
    (b) =>
      (b.onclick = () => {
        albumMonth = "all";
        placing = b.dataset.place;
        render();
        $("#grove-scene").scrollIntoView({ block: "center" });
      }),
  );
  all(
    "[data-hide]",
    (b) =>
      (b.onclick = () => {
        state.decorations.find((d) => d.kind === b.dataset.hide).placed = false;
        save();
        render();
      }),
  );
  on("#cancel-placement", "click", () => {
    placing = null;
    render();
  });
  on("#grove-scene", "click", (e) => {
    if (!placing) return;
    const svg = e.currentTarget,
      p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const local = p.matrixTransform(svg.getScreenCTM().inverse());
    Grove.place(state, placing, local.x / 10, local.y / 6.4);
    placing = null;
    save();
    render();
  });
}
function tasks() {
  return (
    heading(
      "ПО ОДНОМУ ДЕЛУ ЗА РАЗ",
      "Меньше в голове. Больше ясности.",
      "Небольшой список для того, что действительно важно.",
    ) +
    `<div class="card"><form id="add-task"><input id="task-text" maxlength="200" placeholder="Что хочется сделать?" required><select id="task-category" aria-label="Категория задачи">${categoryOptions("Работа")}</select><button class="primary">+ Добавить</button></form><div class="task-list">${state.tasks.map((t) => `<div class="task-row ${t.done ? "done" : ""}"><input type="checkbox" data-check="${t.id}" ${t.done ? "checked" : ""} aria-label="Завершить задачу"><span>${esc(t.text)}</span><select data-category="${t.id}" aria-label="Категория задачи" ${t.done ? "disabled" : ""}>${categoryOptions(t.category)}</select><button data-focus-task="${t.id}" title="Сосредоточиться">◷</button><button data-delete="${t.id}" title="Удалить">×</button></div>`).join("") || '<p class="empty-text">Освободи голову — запиши одно дело.</p>'}</div></div>`
  );
}
function syncTask() {
  const t = state.tasks.find((t) => t.id === $("#task")?.value);
  if (t) {
    state.settings.tag = t.category;
    $("#tag").innerHTML = categoryOptions(t.category);
    save();
  }
}
function dayActivity() {
  const d = F.journalDay(state, date),
    minutes = d.sessions.reduce((n, s) => n + s.minutes, 0);
  return `<div class="day-activity"><div class="eyebrow">ЧТО Я ДЕЛАЛ В ЭТОТ ДЕНЬ</div><h2>${d.tasks.length} выполнено · ${minutes} мин фокуса</h2><p class="muted">Выполненные задачи появляются здесь автоматически. Если снять галочку, отметка выполнения отменится.</p><div class="day-tasks">${d.tasks.map((t) => `<div class="activity-row"><b>✓</b><span>${esc(t.text)}</span><small>${esc(t.category)}</small><time>${new Date(t.at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</time></div>`).join("") || '<p class="muted">За этот день пока нет выполненных задач.</p>'}</div>${d.sessions.length ? `<h3>Над чем работал</h3><div class="day-sessions">${d.sessions.map((t) => `<div class="activity-row"><b>◷</b><span>${esc(t.taskText || state.tasks.find((x) => x.id === t.task)?.text || "Сессия фокуса")}</span><small>${esc(t.tag)}</small><time>${t.minutes} мин${t.success ? "" : " · прервано"}</time></div>`).join("")}</div>` : ""}</div>`;
}
function journal() {
  const e = state.entries[date] || { text: "", mood: "спокойно" };
  return (
    heading(
      "СТРАНИЦА ТВОЕГО ДНЯ",
      "Мысли тоже заслуживают места.",
      "Планы, маленькие победы и всё, что хочется сохранить.",
    ) +
    `<div class="card journal"><div class="journal-top"><input type="date" id="date" value="${date}"><small id="saved">Сохраняется автоматически</small></div>${dayActivity()}<label>Как ты сегодня?<select id="mood">${["радостно", "спокойно", "обычно", "устало", "грустно"].map((m) => `<option ${e.mood === m ? "selected" : ""}>${m}</option>`).join("")}</select></label><textarea id="entry" placeholder="Что сегодня важно?&#10;&#10;За что я благодарен?&#10;&#10;Что я хочу отпустить?">${esc(e.text)}</textarea><div class="journal-bottom"><span>Это пространство только для тебя.</span></div></div><div class="entry-dates">${[
      ...new Set([
        ...Object.keys(state.entries),
        ...state.taskLog.map((t) => t.date),
        ...state.sessions.map((t) => t.date),
      ]),
    ]
      .sort()
      .reverse()
      .slice(0, 20)
      .map((d) => `<button data-date="${d}">${d}</button>`)
      .join("")}</div>`
  );
}
function stats() {
  const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      return {
        label: d.toLocaleDateString("ru", { weekday: "short" }),
        n: good()
          .filter((s) => s.date === F.day(d))
          .reduce((n, s) => n + s.minutes, 0),
      };
    }),
    max = Math.max(60, ...days.map((d) => d.n));
  return (
    heading(
      "КАЖДАЯ МИНУТА ИМЕЕТ ЗНАЧЕНИЕ",
      "Посмотри, сколько уже выросло.",
      "Без гонки и сравнений. Только твой собственный ритм.",
    ) +
    `<div class="metrics"><div class="card"><small>Всего в фокусе</small><h2>${total()} мин</h2></div><div class="card"><small>Выращено деревьев</small><h2>${good().length}</h2></div><div class="card"><small>Дней с фокусом</small><h2>${new Set(good().map((s) => s.date)).size}</h2></div></div><div class="card"><h2>Последние 7 дней</h2><div class="chart">${days.map((d) => `<div><span>${d.n}</span><i style="height:${Math.max(3, (d.n / max) * 130)}px"></i><small>${d.label}</small></div>`).join("")}</div></div><h2 class="section-title">Маленькие достижения</h2><div class="badges">${[
      [good().length >= 1, "Первый росток"],
      [total() >= 60, "Час для важного"],
      [good().length >= 10, "Своя роща"],
      [total() >= 600, "Глубокие корни"],
    ]
      .map(
        ([yes, t]) =>
          `<span class="${yes ? "earned" : ""}">${yes ? "✦" : "○"} ${t}</span>`,
      )
      .join(
        "",
      )}</div><h2 class="section-title">История посадок</h2><div class="card history">${
      state.sessions
        .slice()
        .reverse()
        .slice(0, 50)
        .map(
          (s) =>
            `<div><span>${esc(s.tag)}</span><span>${s.date}</span><span>${s.minutes} мин · ${s.success ? "выросло" : "засохло"}</span></div>`,
        )
        .join("") || '<p class="muted">Здесь появятся твои первые сессии.</p>'
    }</div>`
  );
}
function settings() {
  return (
    heading(
      "УСТРОИТЬСЯ ПОУДОБНЕЕ",
      "Твой лес. Твои правила.",
      "Всё необходимое для спокойной работы.",
    ) +
    `<div class="card settings"><label>Дневная цель, минут<input id="goal" type="number" min="1" max="1440" value="${state.settings.goal}"></label><label class="check-label"><input id="strict" type="checkbox" ${state.settings.strict ? "checked" : ""} ${state.active ? "disabled" : ""}>Строгая сессия: без паузы, отмена засушивает дерево</label><p class="muted">Другие программы остаются доступны для работы.</p><label>Монитор<select id="monitor"><option value="">Выбрать экран…</option>${displays.map((d) => `<option value="${d.id}">${esc(d.label)}</option>`).join("")}</select></label><p class="muted">Мини-режим и закрепление доступны в верхней панели. Перетаскивай окно за заголовок.</p><h2>Резервная копия</h2><p class="muted">Задачи, ежедневник, коллекция и история — в одном JSON-файле.</p><div class="actions"><button id="export">↓ Экспортировать</button><button id="import">↑ Восстановить</button><input id="file" type="file" accept=".json" hidden></div><p class="muted">Импорт заменяет данные. Сначала сохрани резервную копию.</p><h2>Тихий лес · 1.6</h2><p class="muted">Бесплатное локальное приложение. Без аккаунта, подписки и рекламы.</p></div>`
  );
}
function on(s, e, f) {
  $(s)?.addEventListener(e, f);
}
function all(s, f) {
  document.querySelectorAll(s).forEach(f);
}
function bind() {
  bindCalendar();
  bindStudy();
  bindGrove();
  if (typeof bindLife === "function") bindLife();
  all(
    "[data-view]",
    (b) =>
      (b.onclick = () => {
        view = b.dataset.view;
        walking = false;
        document.body.classList.remove("walking");
        render();
      }),
  );
  on("#compact", "click", async () => {
    if (!window.desktop)
      return toast("Мини-режим доступен в Windows-приложении.");
    compact = !compact;
    await desktop.window("compact", compact);
    document.body.classList.toggle("compact", compact);
    walking = false;
    document.body.classList.remove("walking");
    view = "focus";
    render();
  });
  on("#pin", "click", async () => {
    if (!window.desktop)
      return toast("Закрепление доступно в Windows-приложении.");
    pinned = await desktop.window("pin", !pinned);
    render();
  });
  all(
    "[data-mode]",
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.mode;
        render();
      }),
  );
  all(
    "[data-min]",
    (b) =>
      (b.onclick = () => {
        state.settings.minutes = +b.dataset.min;
        save();
        render();
      }),
  );
  on("#minutes", "change", (e) => {
    state.settings.minutes = Math.max(1, Math.min(180, +e.target.value || 25));
    save();
    render();
  });
  on("#tag", "change", (e) => {
    state.settings.tag = e.target.value.trim() || "Фокус";
    save();
  });
  on("#task", "change", syncTask);
  all(
    "[data-category]",
    (b) =>
      (b.onchange = () => {
        state.tasks.find((t) => t.id === b.dataset.category).category = b.value;
        save();
      }),
  );
  on("#species", "change", (e) => {
    state.species = e.target.value;
    save();
    render();
  });
  on("#start", "click", () => {
    state.active = {
      id: crypto.randomUUID(),
      started: Date.now(),
      elapsed: 0,
      paused: false,
      duration: (mode === "break" ? 5 : state.settings.minutes) * 60000,
      mode,
      species: state.species,
      tag: $("#tag").value,
      task: $("#task").value,
      taskText: state.tasks.find((t) => t.id === $("#task").value)?.text || "",
    };
    save();
    render();
  });
  on("#pause", "click", () => {
    const a = state.active;
    a.elapsed = F.elapsed(a);
    a.started = Date.now();
    a.paused = !a.paused;
    save();
    render();
  });
  on("#stop", "click", () => {
    const a = state.active;
    if (a.mode === "watch") {
      if (F.elapsed(a) < 60000)
        return toast("Для дерева нужна хотя бы минута фокуса.");
      complete(true);
    } else if (a.mode === "break") complete(false);
    else
      confirmAction(
        "Завершить раньше? Дерево засохнет, монеты за эту сессию не начислятся.",
        () => complete(false),
      );
  });
  on("#sound", "click", toggleSound);
  all(
    "[data-buy]",
    (b) =>
      (b.onclick = () => {
        if (!Grove.buyTree(state, b.dataset.buy))
          return toast("Ещё немного фокуса — и семян хватит.");
        save();
        render();
      }),
  );
  on("#add-task", "submit", (e) => {
    e.preventDefault();
    const text = $("#task-text").value.trim();
    if (text) {
      state.tasks.push({
        id: crypto.randomUUID(),
        text,
        done: false,
        category: $("#task-category").value,
      });
      save();
      render();
    }
  });
  all(
    "[data-check]",
    (b) =>
      (b.onchange = () => {
        F.setDone(state, b.dataset.check, b.checked);
        save();
        render();
      }),
  );
  all(
    "[data-delete]",
    (b) =>
      (b.onclick = () => {
        state.tasks = state.tasks.filter((t) => t.id !== b.dataset.delete);
        save();
        render();
      }),
  );
  all(
    "[data-focus-task]",
    (b) =>
      (b.onclick = () => {
        view = "focus";
        render();
        if (!state.active) {
          $("#task").value = b.dataset.focusTask;
          syncTask();
        }
      }),
  );
  on("#date", "change", (e) => {
    if (e.target.value) {
      date = e.target.value;
      render();
    }
  });
  const journalSave = () => {
    state.entries[date] = { text: $("#entry").value, mood: $("#mood").value };
    save();
    $("#saved").textContent = "✓ Сохранено на компьютере";
  };
  on("#entry", "input", journalSave);
  on("#mood", "change", journalSave);
  all(
    "[data-date]",
    (b) =>
      (b.onclick = () => {
        date = b.dataset.date;
        render();
      }),
  );
  on("#goal", "change", (e) => {
    state.settings.goal = Math.max(1, Math.min(1440, +e.target.value || 120));
    save();
    render();
  });
  on("#strict", "change", (e) => {
    state.settings.strict = e.target.checked;
    save();
  });
  on("#monitor", "change", (e) => {
    if (window.desktop && e.target.value)
      desktop.window("monitor", e.target.value);
  });
  on("#export", "click", () => {
    const url = URL.createObjectURL(
        new Blob([JSON.stringify(state, null, 2)], {
          type: "application/json",
        }),
      ),
      a = document.createElement("a");
    a.href = url;
    a.download = `quiet-forest-${F.day()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
  on("#import", "click", () => $("#file").click());
  on("#file", "change", async (e) => {
    try {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 10000000) throw Error();
      const incoming = JSON.parse(await file.text());
      if (!F.valid(incoming)) throw Error();
      confirmAction(
        "Заменить все данные резервной копией? Активная сессия будет сброшена.",
        () => {
          incoming.active = null;
          state = F.migrate(incoming);
          save();
          render();
          toast("Копия восстановлена.");
        },
      );
    } catch {
      toast("Неверный формат резервной копии.");
    }
  });
}
function confirmAction(t, f) {
  const d = document.createElement("dialog");
  d.innerHTML = `<h2>Минуточку…</h2><p>${esc(t)}</p><div class="actions"><button id="no">Вернуться</button><button class="primary" id="yes">Подтвердить</button></div>`;
  document.body.append(d);
  d.querySelector("#no").onclick = () => d.close();
  d.querySelector("#yes").onclick = () => {
    d.close();
    f();
  };
  d.onclose = () => d.remove();
  d.showModal();
}
function complete(ok) {
  const a = state.active;
  F.finish(state, ok);
  save();
  render();
  toast(
    a.mode === "break"
      ? "Перерыв окончен. Готов к новому ростку?"
      : ok
        ? "Дерево выросло! Спасибо за это время."
        : "Посадка завершена. Можно начать заново.",
  );
  if (ok) chime();
}
function tick() {
  const a = state.active,
    e = F.elapsed(a);
  if (a && !a.paused && a.mode !== "watch" && e >= a.duration) {
    complete(true);
    return;
  }
  if ($("#walk-time")) {
    const secs = Math.ceil(
      (a ? (a.mode === "watch" ? e : Math.max(0, a.duration - e)) : 0) / 1000,
    );
    $("#walk-time").textContent = a
      ? `${a.paused ? "Ⅱ " : ""}${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`
      : "Лес растёт в твоём темпе";
  }
  if (!$("#time")) return;
  const sec = Math.ceil(
    (a
      ? a.mode === "watch"
        ? e
        : Math.max(0, a.duration - e)
      : (mode === "break" ? 5 : state.settings.minutes) * 60000) / 1000,
  );
  $("#time").textContent =
    `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  $("#caption").textContent = a
    ? a.paused
      ? "Можно перевести дыхание"
      : a.mode === "break"
        ? "Выдохни. Лес никуда не спешит."
        : "Твоё дерево растёт вместе с вниманием"
    : "Время пустить корни";
  $("#growing").innerHTML = Plants.plant(
    a?.species || state.species,
    a ? (a.mode === "break" ? 45 : e / 60000) : 0,
    a?.id || "",
  );
  document.title = a ? `${$("#time").textContent} · Тихий лес` : "Тихий лес";
}
function context() {
  audio ||= new AudioContext();
  audio.resume();
  return audio;
}
function chime() {
  try {
    const c = context();
    [523, 659, 784].forEach((f, i) => {
      const o = c.createOscillator(),
        g = c.createGain(),
        t = c.currentTime + i * 0.18;
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + 1);
    });
  } catch {}
}
function toggleSound() {
  if (noise) {
    noise.stop();
    noise = null;
  } else {
    const c = context(),
      b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate),
      d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
    noise = c.createBufferSource();
    noise.buffer = b;
    noise.loop = true;
    const g = c.createGain();
    g.gain.value = 0.22;
    noise.connect(g).connect(c.destination);
    noise.start();
  }
  render();
}
if (
  state.active &&
  (!Number.isFinite(state.active.started) ||
    !Number.isFinite(state.active.duration) ||
    !["timer", "watch", "break"].includes(state.active.mode))
) {
  state.active = null;
  save();
}
render();
setInterval(tick, 1000);
window.desktop?.displays().then((d) => {
  displays = d;
  if (view === "settings") render();
});
