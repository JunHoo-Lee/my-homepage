// Decorations for the HYPER-MAXIMALIST poster: SVG ornaments, ad furniture, guardians.
// Every piece is placed by its centre in mm: put(layer, name, x, y, w, html, {r, h, cls}).
// Slogans are jokes in ad-speak; every claim in them is true of the paper (see README.md).
(function () {
  const NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  // ------------------------------------------------------------ shared gradients
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffef0"/><stop offset=".15" stop-color="#fff0a0"/><stop offset=".35" stop-color="#ffd21f"/><stop offset=".5" stop-color="#e69500"/><stop offset=".55" stop-color="#8a4a00"/><stop offset=".65" stop-color="#ffcc2a"/><stop offset=".82" stop-color="#fff3a6"/><stop offset="1" stop-color="#b86a00"/></linearGradient>
    <linearGradient id="gGoldD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7c0"/><stop offset=".25" stop-color="#ffd21f"/><stop offset=".5" stop-color="#a85a00"/><stop offset=".75" stop-color="#ffe680"/><stop offset="1" stop-color="#c98a00"/></linearGradient>
    <radialGradient id="gCoin" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffbe0"/><stop offset=".25" stop-color="#ffe14a"/><stop offset=".65" stop-color="#e69500"/><stop offset="1" stop-color="#7a3e00"/></radialGradient>
    <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a8a"/><stop offset=".5" stop-color="#e0003c"/><stop offset="1" stop-color="#7a0028"/></linearGradient>
    <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8af0ff"/><stop offset=".5" stop-color="#1f8bff"/><stop offset="1" stop-color="#1a1a8a"/></linearGradient>
    <linearGradient id="gRainbow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff1f8f"/><stop offset=".17" stop-color="#ff7a00"/><stop offset=".33" stop-color="#ffe600"/><stop offset=".5" stop-color="#2bff88"/><stop offset=".67" stop-color="#19d3ff"/><stop offset=".83" stop-color="#7a5cff"/><stop offset="1" stop-color="#ff2bd6"/></linearGradient>
    <linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6ff7a"/><stop offset=".5" stop-color="#1fc84a"/><stop offset="1" stop-color="#0a5a28"/></linearGradient>
    <linearGradient id="gPurple" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a8ff"/><stop offset=".5" stop-color="#8a2be2"/><stop offset="1" stop-color="#3a0a6a"/></linearGradient>
    <linearGradient id="gPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3e0"/><stop offset=".5" stop-color="#ff1fa0"/><stop offset="1" stop-color="#8a0050"/></linearGradient>
  </defs></svg>`;
  document.body.insertAdjacentHTML("afterbegin", defs);

  const FILL = { gold: "url(#gGold)", red: "url(#gRed)", blue: "url(#gBlue)", rainbow: "url(#gRainbow)", green: "url(#gGreen)", purple: "url(#gPurple)", pink: "url(#gPink)", coin: "url(#gCoin)" };
  const f = (c) => FILL[c] || c;
  const svg = (vb, body) => `<svg xmlns="${NS}" viewBox="${vb}">${body}</svg>`;
  const pts = (arr) => arr.map((p) => p.map((v) => v.toFixed(2)).join(",")).join(" ");
  const star = (n, R, r, rot = -90) => pts(Array.from({ length: 2 * n }, (_, i) => { const a = ((rot + (i * 180) / n) * Math.PI) / 180; const rr = i % 2 ? r : R; return [Math.cos(a) * rr, Math.sin(a) * rr]; }));

  // ------------------------------------------------------------ the kit (SVG strings)
  const K = {
    burst: (c1 = "gold", c2 = "red", n = 22) => svg("-52 -52 104 104",
      `<polygon points="${star(n, 50, 38)}" fill="${f(c2)}" stroke="#2a0010" stroke-width="2.2" stroke-linejoin="round"/>
       <polygon points="${star(n, 42, 33, -90 + 180 / n)}" fill="${f(c1)}" stroke="#fff6c0" stroke-width="1.4"/>`),
    star: (c = "gold") => svg("-52 -52 104 104",
      `<polygon points="${star(5, 48, 20)}" fill="${f(c)}" stroke="#3a1400" stroke-width="3" stroke-linejoin="round"/>
       <polygon points="${star(5, 30, 12)}" fill="#fff" opacity=".35"/>`),
    sparkle: (c = "#fff") => svg("-50 -50 100 100", `<path d="M0-50 C4-8 8-4 50 0 C8 4 4 8 0 50 C-4 8 -8 4 -50 0 C-8-4 -4-8 0-50Z" fill="${c}"/>`),
    heart: (c = "pink") => svg("-52 -50 104 100",
      `<path d="M0 44 C-60 4 -52 -44 -20 -44 C-8 -44 0 -34 0 -26 C0 -34 8 -44 20 -44 C52 -44 60 4 0 44Z" fill="${f(c)}" stroke="#4a0028" stroke-width="3.5"/>
       <ellipse cx="-22" cy="-24" rx="10" ry="6" fill="#fff" opacity=".7" transform="rotate(-30 -22 -24)"/>`),
    gem: (c = "#19d3ff") => svg("-50 -46 100 92",
      `<polygon points="-48,-12 -26,-42 26,-42 48,-12 0,44" fill="${c}" stroke="#101030" stroke-width="2.5" stroke-linejoin="round"/>
       <polygon points="-48,-12 -26,-42 -12,-12" fill="#fff" opacity=".55"/><polygon points="-26,-42 26,-42 12,-12 -12,-12" fill="#fff" opacity=".35"/>
       <polygon points="26,-42 48,-12 12,-12" fill="#000" opacity=".15"/><polygon points="-48,-12 -12,-12 0,44" fill="#fff" opacity=".2"/>
       <polygon points="12,-12 48,-12 0,44" fill="#000" opacity=".3"/><polygon points="-12,-12 12,-12 0,44" fill="#fff" opacity=".12"/>
       <polygon points="-16,-36 -10,-30 -16,-24 -22,-30" fill="#fff"/>`),
    crown: () => svg("0 0 140 104",
      `<path d="M10 88 L4 26 L36 54 L52 10 L70 48 L88 10 L104 54 L136 26 L130 88Z" fill="url(#gGold)" stroke="#4a1e00" stroke-width="4" stroke-linejoin="round"/>
       <rect x="8" y="80" width="124" height="20" rx="5" fill="url(#gGoldD)" stroke="#4a1e00" stroke-width="4"/>
       <circle cx="4" cy="24" r="7" fill="url(#gCoin)" stroke="#4a1e00" stroke-width="3"/><circle cx="52" cy="8" r="7" fill="url(#gCoin)" stroke="#4a1e00" stroke-width="3"/>
       <circle cx="88" cy="8" r="7" fill="url(#gCoin)" stroke="#4a1e00" stroke-width="3"/><circle cx="136" cy="24" r="7" fill="url(#gCoin)" stroke="#4a1e00" stroke-width="3"/>
       <circle cx="70" cy="46" r="6" fill="url(#gCoin)" stroke="#4a1e00" stroke-width="3"/>
       <polygon points="70,58 80,70 70,82 60,70" fill="#ff1f6a" stroke="#4a0018" stroke-width="2.5"/><polygon points="34,62 42,70 34,78 26,70" fill="#19d3ff" stroke="#0a2040" stroke-width="2.5"/>
       <polygon points="106,62 114,70 106,78 98,70" fill="#2bff88" stroke="#0a4020" stroke-width="2.5"/>
       <circle cx="22" cy="90" r="4" fill="#fff"/><circle cx="46" cy="90" r="4" fill="#ff1f6a"/><circle cx="70" cy="90" r="4" fill="#fff"/><circle cx="94" cy="90" r="4" fill="#19d3ff"/><circle cx="118" cy="90" r="4" fill="#fff"/>
       <path d="M20 40 L22 76" stroke="#fff" stroke-width="3" opacity=".6"/>`),
    medal: (label = "1", ribbon = "red") => svg("-50 -50 100 130",
      `<polygon points="-30,10 -8,10 -14,78 -24,68 -36,76" fill="${f(ribbon)}" stroke="#2a0010" stroke-width="2.5"/>
       <polygon points="30,10 8,10 14,78 24,68 36,76" fill="${f(ribbon === "red" ? "blue" : "red")}" stroke="#2a0010" stroke-width="2.5"/>
       <polygon points="${star(16, 48, 42)}" fill="url(#gGoldD)" stroke="#3a1400" stroke-width="2.5"/>
       <circle r="34" fill="url(#gCoin)" stroke="#5a2a00" stroke-width="3"/><circle r="27" fill="none" stroke="#fff6c0" stroke-width="2" stroke-dasharray="3 3"/>
       <text y="12" text-anchor="middle" font-family="Bungee" font-size="${label.length > 2 ? 22 : 34}" fill="#8a0028" stroke="#fff6c0" stroke-width=".8">${label}</text>`),
    laurel: (c = "gold") => {
      let leaves = "";
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
        const a = (200 - i * 17) * Math.PI / 180;
        const x = s * Math.cos(a) * 44, y = Math.sin(a) * -44 + 6;
        const rot = s * (i * 17 - 20) + (s < 0 ? 180 : 0);
        leaves += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="11" ry="5" transform="rotate(${(s * (110 - i * 17)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${f(c)}" stroke="#3a1400" stroke-width="1.6"/>`;
      }
      return svg("-60 -56 120 112", leaves + `<path d="M-14 52 Q0 40 14 52" stroke="#d4004a" stroke-width="6" fill="none"/>`);
    },
    arrow: (c = "red") => svg("0 0 140 80",
      `<polygon points="0,22 80,22 80,0 140,40 80,80 80,58 0,58 12,40" fill="${f(c)}" stroke="#2a0010" stroke-width="4" stroke-linejoin="round"/>
       <polygon points="8,26 80,26 80,10 126,40 84,40 84,30 14,30" fill="#fff" opacity=".35"/>`),
    bolt: (c = "#fff7a0") => svg("0 0 60 140", `<polygon points="34,0 6,76 28,76 14,140 56,52 32,52 50,0" fill="${c}" stroke="#ff8a00" stroke-width="3" stroke-linejoin="round"/>`),
    seal: (top, mid, bot, c = "red") => {
      const id = "sp" + uid++;
      return svg("-60 -60 120 120",
        `<polygon points="${star(28, 58, 52)}" fill="${f(c)}" stroke="#2a0010" stroke-width="2"/>
         <circle r="47" fill="url(#gGoldD)" stroke="#3a1400" stroke-width="2"/><circle r="40" fill="${f(c)}" stroke="#fff6c0" stroke-width="2"/>
         <path id="${id}" d="M-29 0 A29 29 0 0 1 29 0" fill="none"/><path id="${id}b" d="M-31 2 A31 31 0 0 0 31 2" fill="none"/>
         <text font-family="Bungee" font-size="11" fill="#fff" letter-spacing=".2"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${top}</textPath></text>
         <text font-family="Bungee" font-size="11" fill="#fff" letter-spacing=".2"><textPath href="#${id}b" startOffset="50%" text-anchor="middle" dominant-baseline="hanging">${bot}</textPath></text>
         <text y="7" text-anchor="middle" font-family="Bungee" font-size="${mid.length > 6 ? 14 : mid.length > 4 ? 17 : 22}" fill="#fff6a0" stroke="#3a0010" stroke-width=".8">${mid}</text>`);
    },
    trophy: () => svg("0 0 100 120",
      `<path d="M22 8 H78 V40 C78 62 62 74 50 74 C38 74 22 62 22 40Z" fill="url(#gGold)" stroke="#3a1400" stroke-width="3.5"/>
       <path d="M22 16 C2 16 2 44 26 50 M78 16 C98 16 98 44 74 50" fill="none" stroke="url(#gGoldD)" stroke-width="7"/>
       <path d="M22 16 C2 16 2 44 26 50 M78 16 C98 16 98 44 74 50" fill="none" stroke="#3a1400" stroke-width="1.5"/>
       <rect x="44" y="74" width="12" height="18" fill="url(#gGoldD)" stroke="#3a1400" stroke-width="3"/>
       <rect x="26" y="92" width="48" height="10" rx="2" fill="url(#gGold)" stroke="#3a1400" stroke-width="3"/><rect x="18" y="102" width="64" height="14" rx="3" fill="#5a1a8a" stroke="#3a1400" stroke-width="3"/>
       <polygon points="${star(5, 14, 6).split(" ").map((p) => p.split(",").map(Number)).map(([x, y]) => `${x + 50},${y + 36}`).join(" ")}" fill="#fff6c0" stroke="#a85a00" stroke-width="1.5"/>
       <path d="M30 14 V40" stroke="#fff" stroke-width="4" opacity=".55"/>`),
    coin: () => svg("-50 -50 100 100", `<circle r="46" fill="url(#gCoin)" stroke="#5a2a00" stroke-width="5"/><circle r="34" fill="none" stroke="#a85a00" stroke-width="4"/><text y="17" text-anchor="middle" font-family="Bungee" font-size="46" fill="#a85a00">$</text>`),
    explosion: (c1 = "#fff6a0", c2 = "#ff5a00") => {
      const R = Array.from({ length: 30 }, (_, i) => [i % 2 ? 26 + (i * 37 % 11) : 48 - (i * 13 % 9), i]);
      const p = R.map(([r, i]) => { const a = i / 30 * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
      const q = p.map(([x, y]) => [x * 0.62, y * 0.62]);
      return svg("-52 -52 104 104", `<polygon points="${pts(p)}" fill="${c2}" stroke="#4a0010" stroke-width="2"/><polygon points="${pts(q)}" fill="${c1}"/><circle r="12" fill="#fff"/>`);
    },
  };
  window.__K = K;

  // ------------------------------------------------------------ placing
  const PX = 96 / 25.4;
  let count = {};
  function put(layer, name, x, y, w, html, o = {}) {
    const d = document.createElement("div");
    d.className = "d " + (o.cls || "");
    d.dataset.name = name;
    d.style.left = x + "mm"; d.style.top = y + "mm"; d.style.width = w + "mm";
    if (o.h) d.style.height = o.h + "mm";
    if (o.r) d.style.setProperty("--r", o.r + "deg");
    if (o.z) d.style.zIndex = o.z;
    if (o.style) d.style.cssText += o.style;
    d.innerHTML = html;
    document.getElementById(layer === "under" ? "deco-under" : "deco-over").appendChild(d);
    count[o.kind || "ornament"] = (count[o.kind || "ornament"] || 0) + 1;
    return d;
  }
  // a starburst sticker with words on it
  function sticker(layer, x, y, w, words, o = {}) {
    const fs = o.fs || w * 0.16;
    return put(layer, "sticker:" + words.replace(/<[^>]+>/g, ""), x, y, w,
      `${K.burst(o.c1 || "gold", o.c2 || "red", o.n || 22)}<div class="bt ${o.font || "bun"} ${o.textcls || "pop"}" style="font-size:${fs}mm; ${o.tstyle || ""}">${words}</div>`,
      { r: o.r, h: w, cls: "burst " + (o.cls || "glow"), kind: "slogan" });
  }
  function shout(layer, x, y, words, o = {}) {
    return put(layer, "shout:" + words.replace(/<[^>]+>/g, ""), x, y, o.w || 0, `<div class="${o.font || "bun"} ${o.textcls || "gold3d"}" style="font-size:${o.fs || 14}mm">${words}</div>`,
      { r: o.r, cls: "shout " + (o.cls || ""), kind: "slogan", style: "width:auto" });
  }
  function ribbon(layer, x, y, words, o = {}) {
    return put(layer, "ribbon:" + words, x, y, 0, `<div class="ribbon" style="font-size:${o.fs || 9}mm; ${o.bg ? "background:" + o.bg : ""}">${words}</div>`, { r: o.r, kind: "slogan", style: "width:auto", cls: o.cls });
  }
  function led(layer, x, y, html, o = {}) {
    return put(layer, "led", x, y, 0, `<div class="led" style="font-size:${o.fs || 12}mm">${html}</div>`, { r: o.r, kind: "slogan", style: "width:auto", cls: o.cls });
  }
  function emo(layer, x, y, w, ch, o = {}) {
    return put(layer, "emoji", x, y, w, `<div class="emo" style="font-size:${w * 0.85}mm">${ch}</div>`, { r: o.r, kind: "emoji" });
  }
  function img(layer, name, x, y, w, src, o = {}) {
    return put(layer, name, x, y, w, `<img src="${src}" alt="">`, { r: o.r, cls: "px " + (o.cls || "glow"), kind: o.kind || "creature", style: o.style });
  }
  function svgp(layer, name, x, y, w, s, o = {}) {
    return put(layer, name, x, y, w, s, { r: o.r, h: o.h || w, cls: o.cls || "glow", kind: o.kind || "ornament", style: o.style });
  }

  // ------------------------------------------------------------ the layout of the bling (mm, page coordinates)
  window.__decorate = function () {
    count = {};
    const grid = location.search.includes("grid");
    if (grid) {
      const g = document.createElement("div");
      g.style.cssText = "position:absolute;inset:0;z-index:99;pointer-events:none;background:repeating-linear-gradient(90deg,rgb(0 255 0/70%) 0 0.6mm,transparent 0.6mm 50mm),repeating-linear-gradient(0deg,rgb(0 255 0/70%) 0 0.6mm,transparent 0.6mm 50mm);";
      document.body.appendChild(g);
      for (let x = 0; x < 1400; x += 50) for (let y = 0; y < 900; y += 100) {
        const t = document.createElement("div"); t.textContent = `${x},${y}`;
        t.style.cssText = `position:absolute;left:${x + 1}mm;top:${y + 1}mm;z-index:100;font:bold 5mm monospace;color:#0f0;background:#000`;
        document.body.appendChild(t);
      }
    }
    (window.__placements || []).forEach((fn) => fn({ put, sticker, shout, ribbon, led, emo, img, svgp, K }));
    // gem corners on every plate
    const gems = ["#ff1f6a", "#19d3ff", "#2bff88", "#b45cff", "#ffe600"];
    let gi = 0;
    for (const w of document.querySelectorAll(".win")) {
      const r = w.getBoundingClientRect();
      for (const [x, y] of [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]]) {
        svgp("over", "gem-corner", x / PX, y / PX, 11, K.gem(gems[gi++ % gems.length]), { cls: "glowc", kind: "gem" });
      }
    }
    return count;
  };
})();
