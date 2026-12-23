(function (root) {
  const G = typeof module !== "undefined" ? require("./grove.js") : root.Grove;
  const extra = {
    cabin: { name: "Домик лесника", price: 1800 },
    bridge: { name: "Деревянный мостик", price: 600 },
    stream: { name: "Лесной ручей", price: 800 },
    path: { name: "Каменная дорожка", price: 300 },
    picnic: { name: "Уголок отдыха", price: 700 },
    birdhouse: { name: "Домик для птиц", price: 0, quest: true },
    well: { name: "Колодец желаний", price: 0, quest: true },
    arch: { name: "Цветочная арка", price: 0, quest: true },
  };
  Object.assign(G.decor, extra);
  const art = {
    cabin:
      '<path d="M21 99V51L65 20L110 51V99Z" fill="#ba9875"/><path d="M10 55L65 12L120 55L111 63L65 30L19 64Z" fill="#7f9678"/><path d="M54 100V64H79V100" fill="#756e56"/><rect x="29" y="65" width="17" height="18" rx="2" fill="#f5d99d"/><rect x="87" y="65" width="15" height="18" rx="2" fill="#f5d99d"/><path d="M91 29V13H103V40" fill="#a68b75"/>',
    bridge:
      '<path d="M5 91Q65 45 125 91L125 105Q65 60 5 105Z" fill="#be9c76"/><path d="M12 89V54M42 73V40M76 72V39M112 87V54M12 54Q66 21 112 54" fill="none" stroke="#8e8265" stroke-width="5"/>',
    stream:
      '<path d="M35 5Q125 30 60 61Q1 87 95 115" fill="none" stroke="#9eaf8b" stroke-width="38"/><path d="M35 5Q125 30 60 61Q1 87 95 115" fill="none" stroke="#a2c9c3" stroke-width="28"/><path d="M35 5Q125 30 60 61Q1 87 95 115" fill="none" stroke="#d1e3d8" stroke-width="3"/>',
    path: '<g fill="#b7b9a5" stroke="#d6d9c4" stroke-width="3"><ellipse cx="35" cy="25" rx="21" ry="10"/><ellipse cx="69" cy="48" rx="24" ry="11"/><ellipse cx="48" cy="76" rx="24" ry="12"/><ellipse cx="88" cy="102" rx="26" ry="12"/></g>',
    picnic:
      '<path d="M11 100L42 53L120 72L89 113Z" fill="#d9b2a7"/><path d="M24 88L102 94M34 70L113 80M55 57L25 106M83 63L52 111" stroke="#efdbcb" stroke-width="5"/><path d="M61 79V54Q77 40 93 54V79Z" fill="#b89a6d"/><path d="M68 54Q78 29 87 54" fill="none" stroke="#ab8c66" stroke-width="4"/>',
    birdhouse:
      '<path d="M65 105V65" stroke="#9b8869" stroke-width="6"/><path d="M38 75V35L65 15L94 35V75Z" fill="#c7ab7e"/><path d="M30 37L65 8L102 37" fill="none" stroke="#829e7d" stroke-width="8"/><circle cx="66" cy="46" r="11" fill="#6e7c61"/><path d="M55 65H81" stroke="#967d5f" stroke-width="4"/>',
    well: '<ellipse cx="66" cy="89" rx="40" ry="18" fill="#abb3a4"/><path d="M26 67V89Q65 112 106 89V67Z" fill="#c4c8b5"/><ellipse cx="66" cy="67" rx="40" ry="16" fill="#7f9990"/><path d="M34 66V27M99 66V27" stroke="#9d8968" stroke-width="6"/><path d="M20 32L66 8L112 32Z" fill="#90a67e"/><path d="M66 29V66" stroke="#bba273" stroke-width="3"/>',
    arch: '<path d="M29 105V55Q29 9 66 9Q105 9 105 55V105" fill="none" stroke="#9eac87" stroke-width="9"/><g fill="#e4b4c7"><circle cx="31" cy="57" r="11"/><circle cx="43" cy="24" r="12"/><circle cx="76" cy="14" r="11"/><circle cx="103" cy="44" r="12"/><circle cx="104" cy="80" r="10"/></g>',
  };
  G.extraArt = (k) => art[k] || "";
  const quests = [
    {
      id: "days",
      name: "В своём ритме",
      text: "Фокус в 3 разных дня — без требования подряд.",
      target: 3,
      reward: "birdhouse",
      count: (s) =>
        new Set(s.sessions.filter((t) => t.success).map((t) => t.date)).size,
    },
    {
      id: "home",
      name: "Уют начинается с малого",
      text: "Заверши 5 задач категории «Быт».",
      target: 5,
      reward: "well",
      count: (s) =>
        (s.taskLog || []).filter((t) => t.category === "Быт").length,
    },
    {
      id: "species",
      name: "Разнообразие жизни",
      text: "Вырасти деревья 3 разных пород.",
      target: 3,
      reward: "arch",
      count: (s) =>
        new Set(s.sessions.filter((t) => t.success).map((t) => t.species)).size,
    },
  ];
  const critters = [
    {
      id: "squirrel",
      name: "Белка",
      rule: "10 выращенных деревьев",
      ready: (s) => s.sessions.filter((t) => t.success).length >= 10,
    },
    {
      id: "frog",
      name: "Лягушка",
      rule: "Размести пруд",
      ready: (s) =>
        (s.decorations || []).some((d) => d.kind === "pond" && d.placed),
    },
    {
      id: "bird",
      name: "Лесные птицы",
      rule: "Вырасти 3 разные породы",
      ready: (s) =>
        new Set(s.sessions.filter((t) => t.success).map((t) => t.species))
          .size >= 3,
    },
    {
      id: "butterfly",
      name: "Бабочки",
      rule: "Размести лесные цветы",
      ready: (s) =>
        (s.decorations || []).some((d) => d.kind === "flowers" && d.placed),
    },
    {
      id: "hedgehog",
      name: "Ёжик",
      rule: "20 деревьев и размещённые грибы",
      ready: (s) =>
        s.sessions.filter((t) => t.success).length >= 20 &&
        (s.decorations || []).some((d) => d.kind === "mushrooms" && d.placed),
    },
  ];
  const month = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  function init(s) {
    s.life ??= {
      time: "auto",
      weather: "clear",
      grouped: false,
      quests: [],
      animals: [],
      albums: {},
    };
    sync(s);
    return s;
  }
  function sync(s) {
    if (!s.life) return;
    for (const c of critters)
      if (c.ready(s) && !s.life.animals.includes(c.id))
        s.life.animals.push(c.id);
    for (const m of new Set(s.sessions.map((t) => t.date.slice(0, 7))))
      if (m < month() && !s.life.albums[m])
        s.life.albums[m] = {
          decorations: JSON.parse(JSON.stringify(s.decorations || [])),
          animals: [...s.life.animals],
        };
  }
  function valid(s) {
    if (s.life === undefined) return true;
    const l = s.life;
    return !!(
      l &&
      ["auto", "dawn", "day", "dusk", "night"].includes(l.time) &&
      ["clear", "rain", "mist", "snow"].includes(l.weather) &&
      typeof l.grouped === "boolean" &&
      Array.isArray(l.quests) &&
      l.quests.every((id) => quests.some((q) => q.id === id)) &&
      Array.isArray(l.animals) &&
      l.animals.every((id) => critters.some((c) => c.id === id)) &&
      l.albums &&
      typeof l.albums === "object" &&
      !Array.isArray(l.albums) &&
      Object.entries(l.albums).every(
        ([m, a]) =>
          /^\d{4}-(0[1-9]|1[0-2])$/.test(m) &&
          a &&
          Array.isArray(a.decorations) &&
          G.valid({ decorations: a.decorations }) &&
          Array.isArray(a.animals) &&
          a.animals.every((id) => critters.some((c) => c.id === id)),
      )
    );
  }
  function claim(s, id) {
    init(s);
    const q = quests.find((q) => q.id === id);
    if (!q || s.life.quests.includes(id) || q.count(s) < q.target) return false;
    s.life.quests.push(id);
    if (!s.decorations.some((d) => d.kind === q.reward))
      s.decorations.push({ kind: q.reward, x: 65, y: 75, placed: false });
    return true;
  }
  function phase(s, h = new Date().getHours()) {
    return s.life.time === "auto"
      ? h < 6 || h >= 21
        ? "night"
        : h < 10
          ? "dawn"
          : h >= 17
            ? "dusk"
            : "day"
      : s.life.time;
  }
  function monthly(s, m) {
    sync(s);
    const a = s.life.albums[m];
    return {
      ...s,
      sessions: s.sessions.filter((t) => t.date.startsWith(m)),
      decorations: a?.decorations || s.decorations,
      life: { ...s.life, animals: a?.animals || s.life.animals },
    };
  }
  function animal(id) {
    const a = {
      squirrel:
        '<path d="M21 47Q-4 19 15 9Q39-1 31 29" fill="none" stroke="#c5936c" stroke-width="13"/><ellipse cx="32" cy="42" rx="15" ry="13" fill="#cfa67e"/><circle cx="44" cy="27" r="11" fill="#cfa67e"/><path d="M37 20L38 9L46 18" fill="#bc8b65"/><circle cx="48" cy="25" r="2" fill="#465345"/>',
      frog: '<ellipse cx="31" cy="40" rx="22" ry="13" fill="#8fae76"/><circle cx="20" cy="27" r="9" fill="#abc68c"/><circle cx="41" cy="27" r="9" fill="#abc68c"/><g fill="#435a45"><circle cx="21" cy="26" r="2"/><circle cx="41" cy="26" r="2"/></g><path d="M24 40Q31 45 38 40" fill="none" stroke="#628260" stroke-width="2"/>',
      bird: '<path d="M6 34Q21 8 31 30Q42 5 58 27Q42 22 32 41Q20 26 6 34" fill="#6c8791"/>',
      butterfly:
        '<path d="M31 36Q-2 2 8 35Q6 59 30 41Q55 61 53 35Q63 1 31 36" fill="#d7adbb"/><path d="M31 28V48" stroke="#8e8675" stroke-width="3"/>',
      hedgehog:
        '<path d="M6 43L4 31L13 29L13 18L24 22L30 12L37 24L48 20L49 42Z" fill="#9e947c"/><ellipse cx="30" cy="42" rx="23" ry="12" fill="#c4b394"/><path d="M45 35L62 47L43 51Z" fill="#d8c8a6"/><circle cx="49" cy="42" r="2" fill="#52614e"/>',
    };
    return a[id] || "";
  }
  function enrich(svg, s) {
    const p = phase(s),
      color = {
        day: "transparent",
        dawn: "#edd8b4",
        dusk: "#d49c98",
        night: "#17384c",
      }[p],
      opacity = { day: 0, dawn: 0.12, dusk: 0.2, night: 0.58 }[p];
    let layer = `<g pointer-events="none"><rect width="1000" height="640" rx="24" fill="${color}" opacity="${opacity}"/>`;
    if (p === "night")
      layer +=
        '<circle cx="875" cy="72" r="25" fill="#f1e6ba" opacity=".9"/>' +
        Array.from(
          { length: 24 },
          (_, i) =>
            `<circle class="firefly" style="animation-delay:-${i % 7}s" cx="${65 + ((i * 137) % 870)}" cy="${90 + ((i * 83) % 490)}" r="${(i % 3) + 1}" fill="#fff3ae"/>`,
        ).join("");
    if (p === "dawn" || s.life.weather === "mist")
      layer +=
        '<g class="mist"><ellipse cx="350" cy="390" rx="410" ry="38" fill="#f1f4e8" opacity=".24"/><ellipse cx="690" cy="480" rx="390" ry="30" fill="#f1f4e8" opacity=".28"/></g>';
    if (s.life.weather === "rain")
      layer += Array.from(
        { length: 65 },
        (_, i) =>
          `<path class="rain" style="animation-delay:-${(i % 8) / 3}s" d="M${(i * 89) % 1000} ${(i * 71) % 640}l-7 20" stroke="#bcd4d1" opacity=".55" stroke-width="2"/>`,
      ).join("");
    if (s.life.weather === "snow")
      layer += Array.from(
        { length: 50 },
        (_, i) =>
          `<circle class="snow" style="animation-delay:-${i % 9}s" cx="${(i * 113) % 1000}" cy="${(i * 73) % 640}" r="${2 + (i % 3)}" fill="#f6f8ef"/>`,
      ).join("");
    for (const [i, id] of s.life.animals.entries()) {
      const pond = s.decorations.find((d) => d.kind === "pond" && d.placed);
      const x = id === "frog" && pond ? pond.x * 10 + 50 : 180 + i * 145,
        y =
          id === "bird"
            ? 125
            : id === "frog" && pond
              ? pond.y * 6.4
              : 525 + (i % 2) * 28;
      layer += `<g transform="translate(${x} ${y})"><g class="animal ${id}" aria-label="${critters.find((c) => c.id === id).name}">${animal(id)}</g></g>`;
    }
    for (const d of s.decorations.filter(
      (d) => d.placed && ["lantern", "cabin", "tent"].includes(d.kind),
    ))
      if (p === "night" || p === "dusk")
        layer += `<circle class="firefly" cx="${d.x * 10}" cy="${d.y * 6.4 - 35}" r="26" fill="#ffe3a0" opacity=".22"/>`;
    layer += "</g>";
    const at = svg.lastIndexOf("</svg>");
    return svg.slice(0, at) + layer + svg.slice(at);
  }
  root.Life = {
    quests,
    critters,
    month,
    init,
    sync,
    valid,
    claim,
    phase,
    monthly,
    enrich,
  };
  if (typeof module !== "undefined") module.exports = root.Life;
})(globalThis);
