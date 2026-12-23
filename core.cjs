(function (root) {
  const day = (t = Date.now()) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const fresh = () => ({
    version: 1,
    coins: 0,
    unlocked: ["oak"],
    species: "oak",
    tasks: [],
    entries: {},
    sessions: [],
    active: null,
    settings: { minutes: 25, goal: 120, strict: false, tag: "Работа" },
  });
  const elapsed = (s, now = Date.now()) =>
    s
      ? Math.max(
          0,
          (s.elapsed || 0) + (s.paused ? 0 : Math.max(0, now - s.started)),
        )
      : 0;
  function finish(state, success, now = Date.now()) {
    const a = state.active;
    if (!a) return null;
    const ms = a.mode === "timer" && success ? a.duration : elapsed(a, now);
    const item = {
      id: a.id,
      date: day(now),
      ended: now,
      minutes: Math.floor(ms / 60000),
      species: a.species,
      tag: a.tag,
      task: a.task,
      taskText:
        a.taskText || state.tasks.find((t) => t.id === a.task)?.text || "",
      success,
      mode: a.mode,
    };
    state.active = null;
    if (a.mode !== "break") {
      state.sessions.push(item);
      if (success) state.coins += Math.max(1, Math.floor(ms / 60000));
    }
    return item;
  }
  function valid(s) {
    const id = (v) => typeof v === "string" && /^[a-zA-Z0-9-]+$/.test(v),
      date = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v),
      kind = (v) =>
        [
          "oak",
          "sakura",
          "pine",
          "gold",
          "birch",
          "willow",
          "cedar",
          "magnolia",
          "redwood",
        ].includes(v);
    return Boolean(
      s &&
        s.version === 1 &&
        Number.isFinite(s.coins) &&
        s.coins >= 0 &&
        Array.isArray(s.tasks) &&
        s.tasks.every(
          (t) =>
            t &&
            id(t.id) &&
            typeof t.text === "string" &&
            typeof t.done === "boolean",
        ) &&
        Array.isArray(s.sessions) &&
        s.sessions.every(
          (t) =>
            t &&
            id(t.id) &&
            date(t.date) &&
            kind(t.species) &&
            typeof t.tag === "string" &&
            Number.isFinite(t.minutes) &&
            t.minutes >= 0 &&
            typeof t.success === "boolean",
        ) &&
        Array.isArray(s.unlocked) &&
        s.unlocked.every(kind) &&
        s.unlocked.includes(s.species) &&
        s.entries &&
        typeof s.entries === "object" &&
        !Array.isArray(s.entries) &&
        Object.entries(s.entries).every(
          ([d, e]) =>
            date(d) &&
            e &&
            typeof e.text === "string" &&
            typeof e.mood === "string",
        ) &&
        s.settings &&
        typeof s.settings.tag === "string" &&
        typeof s.settings.strict === "boolean" &&
        Number.isFinite(s.settings.minutes) &&
        s.settings.minutes >= 1 &&
        s.settings.minutes <= 180 &&
        Number.isFinite(s.settings.goal) &&
        s.settings.goal > 0,
    );
  }
  function migrate(s) {
    s.taskLog ??= [];
    s.tasks.forEach((t) => {
      t.category ??= "Работа";
    });
    return s;
  }
  function setDone(s, id, done, now = Date.now()) {
    migrate(s);
    const t = s.tasks.find((t) => t.id === id);
    if (!t || t.done === done) return;
    t.done = done;
    if (done) {
      t.completionId = `${id}-${now}`;
      s.taskLog.push({
        id: t.completionId,
        taskId: id,
        text: t.text,
        category: t.category,
        date: day(now),
        at: now,
      });
    } else {
      if (t.completionId)
        s.taskLog = s.taskLog.filter((e) => e.id !== t.completionId);
      delete t.completionId;
    }
  }
  function journalDay(s, date) {
    return {
      tasks: (s.taskLog || []).filter((t) => t.date === date),
      sessions: s.sessions.filter((t) => t.date === date),
    };
  }
  const baseValid = valid;
  function validHistory(s) {
    return (
      baseValid(s) &&
      s.tasks.every(
        (t) =>
          (t.category === undefined || typeof t.category === "string") &&
          (t.completionId === undefined || typeof t.completionId === "string"),
      ) &&
      (s.taskLog === undefined ||
        (Array.isArray(s.taskLog) &&
          s.taskLog.every(
            (e) =>
              e &&
              typeof e.id === "string" &&
              typeof e.taskId === "string" &&
              typeof e.text === "string" &&
              typeof e.category === "string" &&
              /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
              Number.isFinite(e.at),
          ))) &&
      s.sessions.every(
        (e) => e.taskText === undefined || typeof e.taskText === "string",
      )
    );
  }
  const grove =
    typeof module !== "undefined" ? require("./grove.js") : root.Grove;
  const life = typeof module !== "undefined" ? require("./life.js") : root.Life;
  const api = {
    day,
    fresh,
    elapsed,
    finish,
    valid: (s) => validHistory(s) && grove.valid(s) && life.valid(s),
    migrate: (s) => life.init(grove.init(migrate(s))),
    setDone,
    journalDay,
  };
  if (typeof module !== "undefined") module.exports = api;
  else root.Forest = api;
})(globalThis);
