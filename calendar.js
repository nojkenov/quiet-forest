let calendarMonth = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1,
);
function calendar() {
  const y = calendarMonth.getFullYear(),
    m = calendarMonth.getMonth(),
    offset = (new Date(y, m, 1).getDay() + 6) % 7,
    days = new Date(y, m + 1, 0).getDate(),
    counts = {};
  for (const t of state.taskLog || [])
    counts[t.date] = (counts[t.date] || 0) + 1;
  const prefix = `${y}-${String(m + 1).padStart(2, "0")}`,
    sum = Object.entries(counts)
      .filter(([d]) => d.startsWith(prefix))
      .reduce((n, [, c]) => n + c, 0);
  return (
    heading(
      "КАЖДЫЙ ДЕНЬ ОСТАВЛЯЕТ СЛЕД",
      "Календарь твоих дел.",
      "Чем насыщеннее цвет, тем больше задач выполнено. Нажми на день, чтобы открыть ежедневник.",
    ) +
    `<div class="card calendar"><div class="calendar-top"><button id="month-prev" aria-label="Предыдущий месяц">←</button><h2>${calendarMonth.toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}</h2><button id="month-next" aria-label="Следующий месяц">→</button><button id="month-today">Сегодня</button></div><p class="muted">Выполнено за месяц: ${sum}</p><div class="calendar-grid">${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((d) => `<span class="weekday">${d}</span>`).join("")}${Array.from({ length: offset }, () => "<span></span>").join("")}${Array.from(
      { length: days },
      (_, i) => {
        const d = `${prefix}-${String(i + 1).padStart(2, "0")}`,
          n = counts[d] || 0,
          level = n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : 3;
        return `<button class="calendar-day heat-${level} ${d === F.day() ? "is-today" : ""}" data-calendar-date="${d}" aria-label="${d}: выполнено ${n}" ${d === F.day() ? 'aria-current="date"' : ""}><strong>${i + 1}</strong><span>${n ? `${n} выполнено` : "Нет задач"}</span>${state.entries[d]?.text ? "<small>• Есть запись</small>" : ""}</button>`;
      },
    ).join(
      "",
    )}</div><div class="calendar-legend">${["0 задач", "1–2 задачи", "3–5 задач", "6 и больше"].map((t, i) => `<span><i class="heat-${i}"></i>${t}</span>`).join("")}</div><p class="calendar-note">Учитываются выполненные задачи и лабораторные по дате выполнения. Снятие галочки отменяет отметку. Старые задачи без сохранённой даты не учитываются.</p></div>`
  );
}
function bindCalendar() {
  on("#month-prev", "click", () => {
    calendarMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() - 1,
      1,
    );
    render();
  });
  on("#month-next", "click", () => {
    calendarMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      1,
    );
    render();
  });
  on("#month-today", "click", () => {
    calendarMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1,
    );
    render();
  });
  all(
    "[data-calendar-date]",
    (b) =>
      (b.onclick = () => {
        date = b.dataset.calendarDate;
        view = "journal";
        render();
      }),
  );
}
