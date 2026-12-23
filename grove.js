(function (root) {
  const trees = {
    oak: ["Тихий дуб", "#82a77c", "#b8cf9f", 0],
    pine: ["Лесная ель", "#62958a", "#a4c5af", 180],
    sakura: ["Сакура", "#d59aa9", "#efc4ce", 300],
    gold: ["Золотой клён", "#caa15d", "#eace96", 450],
    birch: ["Серебряная берёза", "#91b783", "#d2dfac", 650],
    willow: ["Плакучая ива", "#7b9e72", "#b7ca93", 850],
    cedar: ["Голубой кедр", "#6c969d", "#b0c9cc", 1100],
    magnolia: ["Магнолия", "#b58aab", "#e4c9df", 1400],
    redwood: ["Великая секвойя", "#547a67", "#91af87", 2000],
  };
  const decor = {
    stones: { name: "Мшистые камни", price: 100 },
    mushrooms: { name: "Грибная семейка", price: 150 },
    flowers: { name: "Лесные цветы", price: 220 },
    bench: { name: "Скамейка", price: 350 },
    lantern: { name: "Тёплый фонарь", price: 500 },
    pond: { name: "Лесной пруд", price: 750 },
    tent: { name: "Палатка мечтателя", price: 950 },
  };
  const milestones = [
    { minutes: 60, name: "Первая поляна", reward: 30 },
    { minutes: 300, name: "Молодая роща", reward: 80 },
    { minutes: 900, name: "Живой лес", reward: 150 },
    { minutes: 1800, name: "Лесной хранитель", reward: 250 },
    { minutes: 3600, name: "Заповедник", reward: 400 },
    { minutes: 6000, name: "Древний лес", reward: 650 },
  ];
  function init(s) {
    s.decorations ??= [];
    s.claimedRewards ??= [];
    return s;
  }
  const minutes = (s) =>
    s.sessions.filter((x) => x.success).reduce((n, x) => n + x.minutes, 0);
  function buyTree(s, k) {
    if (!trees[k] || s.unlocked.includes(k) || s.coins < trees[k][3])
      return false;
    s.coins -= trees[k][3];
    s.unlocked.push(k);
    s.species = k;
    return true;
  }
  function buyDecor(s, k) {
    init(s);
    if (
      !decor[k] ||
      decor[k].quest ||
      s.decorations.some((d) => d.kind === k) ||
      s.coins < decor[k].price
    )
      return false;
    s.coins -= decor[k].price;
    s.decorations.push({ kind: k, x: 65, y: 75, placed: false });
    return true;
  }
  function place(s, k, x, y) {
    init(s);
    const d = s.decorations.find((d) => d.kind === k);
    if (!d || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    d.x = Math.max(8, Math.min(92, x));
    d.y = Math.max(36, Math.min(88, y));
    d.placed = true;
    return true;
  }
  function claim(s, index) {
    init(s);
    const m = milestones[index];
    if (!m || s.claimedRewards.includes(index) || minutes(s) < m.minutes)
      return false;
    s.coins += m.reward;
    s.claimedRewards.push(index);
    return true;
  }
  function valid(s) {
    return (
      (s.decorations === undefined ||
        (Array.isArray(s.decorations) &&
          new Set(s.decorations.map((d) => d?.kind)).size ===
            s.decorations.length &&
          s.decorations.every(
            (d) =>
              d &&
              Object.hasOwn(decor, d.kind) &&
              Number.isFinite(d.x) &&
              d.x >= 8 &&
              d.x <= 92 &&
              Number.isFinite(d.y) &&
              d.y >= 36 &&
              d.y <= 88 &&
              typeof d.placed === "boolean",
          ))) &&
      (s.claimedRewards === undefined ||
        (Array.isArray(s.claimedRewards) &&
          new Set(s.claimedRewards).size === s.claimedRewards.length &&
          s.claimedRewards.every(
            (i) => Number.isInteger(i) && i >= 0 && i < milestones.length,
          )))
    );
  }
  function art(k) {
    if (root.Grove?.extraArt?.(k))
      return `<svg viewBox="0 0 130 120" role="img" aria-label="${decor[k].name}">${root.Grove.extraArt(k)}</svg>`;
    const shapes = {
      stones:
        '<ellipse cx="68" cy="94" rx="50" ry="13" fill="#8caa75" opacity=".25"/><path d="M19 88L29 62L53 54L74 76L68 96H30Z" fill="#9ba69b"/><path d="M58 94L67 69L89 65L110 90L98 99Z" fill="#b3b9a7"/><path d="M29 62L53 54L65 66L42 74Z" fill="#c5cfb4"/><path d="M31 86Q44 74 59 87M76 88Q87 77 99 87" stroke="#7c9b65" stroke-width="8" stroke-linecap="round"/>',
      mushrooms:
        '<ellipse cx="67" cy="100" rx="48" ry="9" fill="#7c9b65" opacity=".2"/><path d="M47 91L49 52M83 96L82 74M25 99L27 81" stroke="#ecddbc" stroke-width="10" stroke-linecap="round"/><path d="M21 56Q47 10 74 56Z" fill="#c88477"/><path d="M61 77Q82 43 105 77Z" fill="#dba18b"/><path d="M11 83Q26 58 42 83Z" fill="#b99b7c"/><g fill="#f6e4cb"><circle cx="43" cy="40" r="4"/><circle cx="58" cy="48" r="3"/><circle cx="81" cy="66" r="3"/></g>',
      flowers:
        '<g stroke="#7e9f70" stroke-width="3"><path d="M32 101L30 64M61 102L64 46M92 101L94 66M47 102L46 80"/></g><g fill="#e5b7c4"><circle cx="30" cy="61" r="12"/><circle cx="64" cy="44" r="13"/></g><g fill="#ead7a2"><circle cx="94" cy="63" r="11"/><circle cx="46" cy="79" r="9"/></g><g fill="#fff4d1"><circle cx="30" cy="61" r="4"/><circle cx="64" cy="44" r="4"/><circle cx="94" cy="63" r="4"/></g>',
      bench:
        '<ellipse cx="65" cy="105" rx="53" ry="9" fill="#56765e" opacity=".14"/><path d="M29 68V104M99 68V104" stroke="#6d7f68" stroke-width="7"/><path d="M20 44H108V57H20ZM20 61H108V72H20ZM15 79H113V91H15Z" fill="#bb946f"/><path d="M23 47H104M23 64H104M19 82H109" stroke="#ddbb92" stroke-width="3"/>',
      lantern:
        '<circle cx="65" cy="55" r="44" fill="#ffe5a0" opacity=".2"/><circle cx="65" cy="55" r="30" fill="#fff1b9" opacity=".3"/><path d="M65 103V70" stroke="#7c8065" stroke-width="6"/><path d="M48 39H82L78 72H52Z" fill="#f7dea0" stroke="#8f8b6b" stroke-width="4"/><path d="M44 38L65 22L86 38ZM51 75H79L83 82H47Z" fill="#859078"/>',
      pond: '<ellipse cx="66" cy="77" rx="61" ry="33" fill="#a6b795"/><ellipse cx="65" cy="73" rx="55" ry="28" fill="#8eb9b3"/><ellipse cx="61" cy="69" rx="43" ry="20" fill="#accfca"/><path d="M35 65Q57 57 77 63M62 78H92" stroke="#dbece0" stroke-width="3" fill="none"/><ellipse cx="39" cy="81" rx="13" ry="6" fill="#7d9c76"/><circle cx="39" cy="78" r="5" fill="#e8c2ce"/><path d="M108 70V47M113 73V52" stroke="#859b6a" stroke-width="3"/>',
      tent: '<ellipse cx="65" cy="105" rx="58" ry="10" fill="#597655" opacity=".16"/><path d="M8 99L58 27L111 96Z" fill="#d6b68c"/><path d="M58 27L124 70L111 96Z" fill="#b59d7e"/><path d="M31 98L58 49L83 97Z" fill="#667f68"/><path d="M58 49L59 97H31Z" fill="#91a081"/><path d="M9 99L2 106M111 96L125 105" stroke="#a28f73" stroke-width="2"/>',
    };
    return `<svg viewBox="0 0 130 120" role="img" aria-label="${decor[k]?.name || ""}">${shapes[k] || ""}</svg>`;
  }
  function hash(s) {
    let h = 2166136261;
    for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
  }
  function scene(s, plant) {
    const sessions = s.sessions.filter((x) => x.success),
      pages = Math.max(1, Math.ceil(sessions.length / 160));
    const parts = [];
    for (let page = 0; page < pages; page++) {
      const chunk = sessions.slice(page * 160, (page + 1) * 160),
        n = chunk.length;
      let objects = chunk.map((t, i) => {
        const category = t.tag === "Учёба" ? 1 : t.tag === "Быт" ? 2 : 0;
        const members = chunk.filter(
            (v) =>
              (v.tag === "Учёба" ? 1 : v.tag === "Быт" ? 2 : 0) === category,
          ),
          rank = members.indexOf(t);
        const grouped = s.life?.grouped;
        const angle = (grouped ? rank : i) * 2.3999632297,
          r = Math.sqrt(
            ((grouped ? rank : i) + 0.5) /
              Math.max(18, grouped ? members.length : n),
          );
        const x =
            (grouped ? [245, 510, 755][category] : 460) +
            Math.cos(angle) * r * (grouped ? 155 : 365) +
            (hash(t.id + "x") - 0.5) * 30,
          y =
            (grouped ? [345, 430, 340][category] : 375) +
            Math.sin(angle) * r * (grouped ? 90 : 145) +
            (hash(t.id + "y") - 0.5) * 25,
          size = (grouped ? 175 : 230) + (y - 260) * 0.22 + hash(t.id) * 35;
        const svg = plant(t.species, t.minutes, t.id).replace(
          "<svg ",
          `<svg x="${x - size / 2}" y="${y - size * 0.9}" width="${size}" height="${size}" style="width:${size}px;height:${size}px" `,
        );
        return {
          y,
          html: `<g class="grove-tree" data-tree="${t.id}" tabindex="0" role="button" aria-label="Открыть историю дерева: ${t.date}, ${t.minutes} минут"><title>${t.date} · ${trees[t.species]?.[0] || "Дерево"} · ${t.minutes} мин</title>${svg}</g>`,
        };
      });
      if (page === 0)
        for (const d of s.decorations || []) {
          if (!d.placed) continue;
          const x = d.x * 10,
            y = d.y * 6.4,
            size = d.kind === "pond" ? 185 : 110;
          objects.push({
            y,
            html: `<g class="grove-decoration" data-scene-decor="${d.kind}"><title>${decor[d.kind].name}</title>${art(d.kind).replace("<svg ", `<svg x="${x - size / 2}" y="${y - size * 0.8}" width="${size}" height="${size}" style="width:${size}px;height:${size}px" `)}</g>`,
          });
        }
      objects.sort((a, b) => a.y - b.y);
      parts.push(
        `<svg class="grove-scene" ${page === 0 ? 'id="grove-scene"' : ""} viewBox="0 0 1000 640" role="img" aria-label="Лесная поляна ${page + 1}"><defs><linearGradient id="ground${page}" x2="0" y2="1"><stop stop-color="#e5eddb"/><stop offset="1" stop-color="#c7d9b4"/></linearGradient></defs><rect width="1000" height="640" rx="24" fill="url(#ground${page})"/><ellipse cx="480" cy="411" rx="405" ry="153" fill="#a5bf91" opacity=".19"/><path d="M960 630Q610 490 775 411Q880 340 711 250" fill="none" stroke="#e6ddbe" stroke-width="38" opacity=".65"/><g fill="#93ad80" opacity=".25">${Array.from({ length: 85 }, (_, i) => `<ellipse cx="${55 + hash(i + "m") * 880}" cy="${240 + hash(i + "n") * 330}" rx="${3 + hash(i) * 12}" ry="3"/>`).join("")}</g>${objects.map((o) => o.html).join("")}${n === 0 ? '<text x="500" y="305" text-anchor="middle" fill="#829773" font-size="18">Первая сессия даст начало твоему лесу</text>' : ""}</svg>`,
      );
    }
    return parts.join("");
  }
  root.Grove = {
    trees,
    decor,
    milestones,
    init,
    buyTree,
    buyDecor,
    place,
    claim,
    valid,
    art,
    scene,
  };
  if (typeof module !== "undefined") module.exports = root.Grove;
})(globalThis);
