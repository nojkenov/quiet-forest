let selectedSubject = null;
function study() {
  state.subjects ??= [];
  if (!state.subjects.some((s) => s.id === selectedSubject))
    selectedSubject = state.subjects[0]?.id;
  const subject = state.subjects.find((s) => s.id === selectedSubject),
    items = state.tasks.filter((t) => t.subjectId === selectedSubject);
  return (
    heading(
      "УЧЁБА ПО ПОЛОЧКАМ",
      "Предметы и лабораторные.",
      "Собери задания, условия и заметки в одном месте.",
    ) +
    `<div class="card"><form id="subject-form"><input id="subject-name" placeholder="Название предмета" maxlength="100" required><button class="primary">+ Предмет</button></form><div class="entry-dates">${state.subjects.map((s) => `<button data-subject="${s.id}" class="${s.id === selectedSubject ? "active" : ""}">${esc(s.name)}</button>`).join("")}</div></div>${subject ? `<div class="card study-detail"><h2>${esc(subject.name)}</h2><p class="muted">Выполнено ${items.filter((t) => t.done).length} из ${items.length}</p><form id="lab-form"><label>Задание<input id="lab-title" placeholder="Лабораторная №1" maxlength="200" required></label><label>Описание<textarea id="lab-description" placeholder="Условие, требования к сдаче, ссылки и заметки" maxlength="20000" rows="4"></textarea></label><button class="primary">+ Добавить задание</button></form>${items.map((t) => `<article class="study-lab"><div class="task-row"><input type="checkbox" data-lab-done="${t.id}" ${t.done ? "checked" : ""} aria-label="Задание выполнено"><strong>${esc(t.text)}</strong><button data-lab-edit="${t.id}">Изменить</button><button data-lab-focus="${t.id}">◷ Фокус</button><button data-lab-delete="${t.id}" aria-label="Удалить задание">×</button></div><p class="lab-description">${esc(t.description || "Описание пока не добавлено.")}</p></article>`).join("")}</div>` : '<p class="empty-text">Добавь первый предмет, чтобы записать лабораторные.</p>'}`
  );
}
function bindStudy() {
  on("#subject-form", "submit", (e) => {
    e.preventDefault();
    const name = $("#subject-name").value.trim();
    if (!name) return;
    state.subjects ??= [];
    const s = { id: crypto.randomUUID(), name };
    state.subjects.push(s);
    selectedSubject = s.id;
    save();
    render();
  });
  all(
    "[data-subject]",
    (b) =>
      (b.onclick = () => {
        selectedSubject = b.dataset.subject;
        render();
      }),
  );
  on("#lab-form", "submit", (e) => {
    e.preventDefault();
    const text = $("#lab-title").value.trim();
    if (!text) return;
    state.tasks.push({
      id: crypto.randomUUID(),
      text,
      description: $("#lab-description").value,
      subjectId: selectedSubject,
      category: "Учёба",
      done: false,
    });
    save();
    render();
  });
  all(
    "[data-lab-done]",
    (b) =>
      (b.onchange = () => {
        const t = state.tasks.find((t) => t.id === b.dataset.labDone);
        F.setDone(state, t.id, b.checked);
        if (b.checked) {
          const log = state.taskLog.find((l) => l.id === t.completionId);
          if (log)
            log.text = `${state.subjects.find((s) => s.id === t.subjectId)?.name}: ${t.text}`;
        }
        save();
        render();
      }),
  );
  all(
    "[data-lab-delete]",
    (b) =>
      (b.onclick = () =>
        confirmAction(
          "Удалить задание? Запись о выполнении в ежедневнике останется.",
          () => {
            state.tasks = state.tasks.filter(
              (t) => t.id !== b.dataset.labDelete,
            );
            save();
            render();
          },
        )),
  );
  all(
    "[data-lab-focus]",
    (b) =>
      (b.onclick = () => {
        view = "focus";
        render();
        if (!state.active) {
          $("#task").value = b.dataset.labFocus;
          syncTask();
        }
      }),
  );
  all(
    "[data-lab-edit]",
    (b) =>
      (b.onclick = () => {
        const t = state.tasks.find((t) => t.id === b.dataset.labEdit),
          d = document.createElement("dialog");
        d.innerHTML = `<form><h2>Редактировать задание</h2><label>Название<input name="title" maxlength="200" value="${esc(t.text)}" required></label><label>Описание<textarea name="description" rows="7" maxlength="20000">${esc(t.description || "")}</textarea></label><div class="actions"><button type="button">Отмена</button><button class="primary">Сохранить</button></div></form>`;
        document.body.append(d);
        d.querySelector("button[type=button]").onclick = () => d.close();
        d.querySelector("form").onsubmit = (e) => {
          e.preventDefault();
          const text = d.querySelector("input").value.trim();
          if (!text) return;
          t.text = text;
          t.description = d.querySelector("textarea").value;
          save();
          d.close();
          render();
        };
        d.onclose = () => d.remove();
        d.showModal();
      }),
  );
}
