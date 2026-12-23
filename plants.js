(function (root) {
  const stages = (m) =>
    m < 10
      ? "Росток"
      : m < 25
        ? "Саженец"
        : m < 45
          ? "Молодое дерево"
          : "Взрослое дерево";
  const colors = {
    oak: ["#82a77c", "#b8cf9f"],
    sakura: ["#d59aa9", "#efc4ce"],
    pine: ["#62958a", "#a4c5af"],
    gold: ["#caa15d", "#eace96"],
    birch: ["#91b783", "#d2dfac"],
    willow: ["#7b9e72", "#b7ca93"],
    cedar: ["#6c969d", "#b0c9cc"],
    magnolia: ["#b58aab", "#e4c9df"],
    redwood: ["#547a67", "#91af87"],
  };
  function plant(kind = "oak", minutes = 45, seed = "") {
    const [dark, light] = colors[kind] || colors.oak;
    let h = 0;
    for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const lean = (h % 9) - 4,
      scale = 0.93 + (h % 13) / 100;
    let crown;
    if (minutes < 10)
      crown = `<path d="M140 231Q132 201 143 176" fill="none" stroke="#88a778" stroke-width="5" stroke-linecap="round"/><path d="M138 208Q102 209 105 183Q132 180 138 208Z" fill="${dark}"/><path d="M140 193Q142 162 174 163Q173 192 140 193Z" fill="${light}"/><path d="M140 230L140 204" stroke="#91a57b" stroke-width="3"/>`;
    else if (minutes < 25)
      crown = `<path d="M140 231L137 128M139 194L113 173M139 170L163 149" stroke="#aa8e70" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="${dark}"><path d="M137 186Q100 192 96 156Q126 152 137 186"/><path d="M140 158Q144 125 177 131Q175 162 140 158"/></g><g fill="${light}"><path d="M138 143Q113 130 126 103Q151 110 138 143"/><path d="M139 209Q158 182 181 196Q168 219 139 209"/></g>`;
    else {
      const young = minutes < 45,
        sz = young ? 0.73 : 1;
      crown = `<g transform="translate(140 231) scale(${sz}) translate(-140 -231)"><path d="M133 231Q140 175 132 112L145 109L150 231Z" fill="#ac8970"/><path d="M140 185L109 151M142 164L173 129" stroke="#ac8970" stroke-width="8" stroke-linecap="round"/>${kind === "pine" ? `<path d="M140 28L82 121H105L65 174H111L80 200H200L168 174H215L175 121H198Z" fill="${dark}"/><path d="M140 28V193H85L112 173H70L108 122H86Z" fill="${light}" opacity=".65"/>` : `<g fill="${dark}"><ellipse cx="104" cy="122" rx="${40 + (h % 7)}" ry="43"/><circle cx="174" cy="120" r="46"/><circle cx="139" cy="76" r="51"/><circle cx="141" cy="135" r="43"/></g><g fill="${light}"><circle cx="111" cy="87" r="33"/><circle cx="143" cy="57" r="31"/><circle cx="173" cy="91" r="29"/></g><path d="M100 117Q110 101 124 104M147 80Q160 66 173 79" fill="none" stroke="white" opacity=".25" stroke-width="5" stroke-linecap="round"/>${kind === "sakura" ? '<g fill="#fff0e8"><circle cx="103" cy="90" r="4"/><circle cx="170" cy="120" r="5"/><circle cx="150" cy="52" r="4"/><circle cx="126" cy="140" r="4"/></g>' : ""}`}</g>`;
    }
    if (
      minutes >= 25 &&
      ["birch", "willow", "cedar", "magnolia", "redwood"].includes(kind)
    ) {
      const trunks =
        kind === "birch"
          ? '<path d="M132 231L128 96H140L145 231ZM151 231L162 118H171L163 231Z" fill="#f0eddd"/><path d="M130 143H138M133 174H141M135 204H143M158 187H165M161 153H168" stroke="#8b9180" stroke-width="3"/>'
          : `<path d="M130 231L135 91H148L153 231Z" fill="${kind === "redwood" ? "#ac7962" : "#a88c70"}"/>`;
      let top = "";
      if (kind === "birch")
        top = `<g fill="${dark}"><ellipse cx="112" cy="111" rx="42" ry="56"/><ellipse cx="165" cy="99" rx="40" ry="65"/></g><g fill="${light}"><ellipse cx="115" cy="87" rx="32" ry="45"/><ellipse cx="164" cy="66" rx="29" ry="38"/></g>`;
      if (kind === "willow")
        top = `<path d="M55 174Q48 48 139 41Q234 40 228 179Q199 142 187 191Q158 133 140 185Q115 139 96 185Q76 149 55 174Z" fill="${dark}"/><g stroke="${light}" stroke-width="12" fill="none" stroke-linecap="round"><path d="M129 61Q75 86 75 158M145 60Q113 95 112 159M155 65Q165 100 164 161M163 66Q204 93 208 155"/></g>`;
      if (kind === "cedar" || kind === "redwood") {
        const tall = kind === "redwood";
        top = `<path d="M140 ${tall ? 6 : 25}L106 76H120L79 121H104L57 170H88L45 203H232L193 170H222L177 121H201L161 76H175Z" fill="${dark}"/><path d="M140 ${tall ? 6 : 25}L106 76H120L79 121H104L57 170H88L45 203H137Z" fill="${light}" opacity=".6"/><path d="M84 171H125M105 123H130M119 80H136" stroke="${light}" opacity=".5" stroke-width="5"/>`;
      }
      if (kind === "magnolia")
        top = `<g fill="${dark}"><circle cx="99" cy="124" r="39"/><circle cx="177" cy="118" r="45"/><circle cx="139" cy="76" r="48"/></g><g fill="${light}"><circle cx="107" cy="91" r="33"/><circle cx="155" cy="61" r="32"/><circle cx="178" cy="99" r="27"/></g><g fill="#f7e6ed">${[
          [100, 109],
          [140, 61],
          [175, 119],
          [145, 139],
          [181, 83],
          [116, 67],
        ]
          .map(
            ([x, y]) =>
              `<path d="M${x} ${y + 8}q-18-9-10-18q10 0 10 9q3-16 11-12q8 13-11 21"/>`,
          )
          .join("")}</g>`;
      crown = `<g transform="translate(140 231) scale(${minutes < 45 ? 0.73 : 1}) translate(-140 -231)">${trunks}${top}</g>`;
    }
    return `<svg class="tree" viewBox="0 0 280 260" role="img" aria-label="${stages(minutes)}"><ellipse cx="140" cy="234" rx="${minutes < 10 ? 26 : minutes < 25 ? 35 : 60}" ry="9" fill="#527653" opacity=".12"/><g transform="translate(140 231) rotate(${lean}) scale(${scale}) translate(-140 -231)">${crown}</g><path d="M96 234l-4-8m7 8l4-6m78 6l5-7" stroke="#9cb489" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
  root.Plants = { plant, stages };
  if (typeof module !== "undefined") module.exports = root.Plants;
})(globalThis);
