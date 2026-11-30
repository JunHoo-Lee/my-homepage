// Where the bling goes (mm, centre of each piece). Read by deco.js. Every claim here is true of the paper
// (training-free, no labels, no generator, no real images, starts from noise, ResNet / DETR / DINOv2 / CLIP,
// 100 DSF samples calibrate a quantized DINOv2, NeurIPS 2026, the game takes about 9 minutes); the rest is parody.
window.__placements = [
  ({ put, sticker, shout, ribbon, led, emo, img, svgp, K }) => {
    const U = "under", O = "over";

    // ------------------------------------------------ the title sign
    svgp(O, "crown-title", 593, 21, 36, K.crown(), { r: 16, h: 37 });
    led(U, 803, 31, `<span class="r">★</span> LIMITED EVENT <span class="c">◆</span> NeurIPS 2026 <span class="c">◆</span> GRAND OPENING <span class="r">★</span>`, { fs: 10.5 });
    for (const [x, y, w] of [[1003, 108, 9], [990, 160, 10], [612, 15, 7], [1195, 162, 8], [1150, 112, 7]]) svgp(O, "sparkle", x, y, w, K.sparkle("#fff8c0"), { cls: "glow" });

    // ------------------------------------------------ NE pocket: the dragon, arrows to the QR
    img(U, "dragon", 1073, 196, 178, "gen/beast-dragon.png");
    shout(O, 1012, 226, "神龍", { font: "jp", fs: 12, r: -8 });
    svgp(U, "wing-qr-l", 1200, 196, 58, `<img src="gen/wing-l.png" style="width:100%">`, { h: 58, cls: "glow" });
    svgp(O, "arrow-qr", 1188, 176, 44, K.arrow("red"), { h: 25, r: -8 });
    shout(O, 1163, 156, "SCAN!!", { fs: 12, textcls: "holo", r: -8 });
    sticker(O, 1140, 212, 38, "PLAY IN<br>9 MIN!", { c1: "gold", c2: "pink", fs: 6, r: -10 });
    svgp(O, "arrow-qr2", 1192, 232, 34, K.arrow("gold"), { h: 20, r: -30 });
    shout(O, 1118, 236, "TAP TAP TAP!!", { fs: 8.5, textcls: "pop", r: -4 });

    // ------------------------------------------------ west and east sea strips, the island's top edge
    shout(U, 465, 352, "至尊VIP", { font: "jp", fs: 13, cls: "vert" });
    sticker(O, 466, 213, 34, "JACK<br>POT!!", { c1: "rainbow", c2: "red", fs: 6.4, r: -12 });
    emo(U, 464, 520, 17, "💎");
    svgp(U, "bolt-w", 470, 300, 16, K.bolt(), { h: 38, r: 12 });
    shout(U, 937, 364, "JACKPOT", { fs: 8.6, cls: "vert up", textcls: "holo" });
    emo(U, 938, 212, 17, "💰");
    emo(U, 937, 470, 16, "💖");
    svgp(U, "bolt-e", 940, 505, 14, K.bolt("#bff6ff"), { h: 34, r: -10 });
    ribbon(O, 700, 201, "REVIEWER 2 COULD NOT STOP IT", { fs: 9 });
    for (const [x, y, w, c] of [[560, 196, 10, "gold"], [840, 197, 10, "pink"], [600, 190, 7, "#19d3ff"]]) svgp(U, "star", x, y, w, K.star(c));

    // ------------------------------------------------ the moat and the door
    shout(U, 630, 432, "大当たり", { font: "jp", fs: 13, cls: "vert" });
    shout(U, 784, 432, "超激レア", { font: "jp", fs: 13, cls: "vert", textcls: "holo" });
    put(U, "door-glow", 703, 350, 70, "", { h: 70, style: "border-radius:50%;background:radial-gradient(circle, rgb(255 255 220/85%) 0 10%, rgb(255 210 60/55%) 35%, transparent 70%);mix-blend-mode:screen" });
    for (const [x, y] of [[680, 335], [728, 333], [703, 318], [690, 372], [718, 370]]) svgp(U, "sparkle", x, y, 9, K.sparkle("#fff"), { cls: "glow" });

    // ------------------------------------------------ SW flank: golden lion and goddess on plinths
    const plinth = (x, y, w) => put(U, "plinth", x, y, w, "", { h: w * 0.22, style: "border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#fff6c0,#ffd21f 35%,#a85a00 75%,#4a1e00);box-shadow:0 0 0 0.8mm #3a1400,0 0 8mm 2mm rgb(255 210 60/80%)" });
    plinth(512, 652, 100); plinth(637, 652, 96); plinth(836, 652, 100);
    img(U, "wing", 470, 580, 62, "gen/wing-l.png");
    img(U, "wing", 556, 580, 62, "gen/wing-r.png");
    img(U, "lion", 512, 604, 92, "gen/beast-lion.png");
    put(U, "halo", 637, 566, 82, "", { h: 82, style: "border-radius:50%;background:conic-gradient(#ff1f8f,#ffe600,#2bff88,#19d3ff,#7a5cff,#ff1f8f);-webkit-mask:radial-gradient(circle,transparent 0 58%,#000 60% 70%,transparent 72%);filter:drop-shadow(0 0 4mm #fff)" });
    img(U, "wing", 597, 590, 56, "gen/wing-l.png");
    img(U, "wing", 677, 590, 56, "gen/wing-r.png");
    img(U, "goddess", 637, 606, 86, "gen/beast-goddess.png");
    ribbon(O, 512, 640, "GOLDEN LION · UR", { fs: 6.2 });
    ribbon(O, 637, 640, "GODDESS · SSR", { fs: 6.2, bg: "linear-gradient(180deg,#c86bff,#7a1fd4 55%,#3a0a6a)" });
    shout(O, 470, 548, "대박!!", { font: "kr", fs: 14, r: -12, textcls: "holo" });

    // ------------------------------------------------ SE flank: white tiger and the trophy
    img(U, "wing", 794, 580, 62, "gen/wing-l.png");
    img(U, "wing", 880, 580, 62, "gen/wing-r.png");
    img(U, "tiger", 836, 604, 92, "gen/beast-tiger.png", { cls: "glowc" });
    ribbon(O, 836, 640, "WHITE TIGER · UR", { fs: 6.2, bg: "linear-gradient(180deg,#8af0ff,#1f8bff 55%,#1a1a8a)" });
    svgp(U, "trophy", 920, 600, 40, K.trophy(), { h: 48 });
    svgp(U, "laurel", 920, 598, 62, K.laurel(), { h: 58 });

    // ------------------------------------------------ the 777 reels around the filmstrip
    svgp(U, "explosion", 735, 652, 60, K.explosion(), { cls: "glow" });
    led(O, 735, 657, `<span class="r">7</span><span class="c">7</span><span class="r">7</span> JACKPOT REELS <span class="r">7</span><span class="c">7</span><span class="r">7</span>`, { fs: 9.5 });

    // ------------------------------------------------ the SSR verdict and the mascot
    put(U, "pillar", 912, 815, 60, "", { h: 100, style: "background:linear-gradient(90deg,transparent,rgb(255 255 255/55%) 35%,rgb(255 250 200/90%) 50%,rgb(255 255 255/55%) 65%,transparent);z-index:-1" });
    put(O, "ssr-rays", 919, 828, 76, "", { h: 76, style: "border-radius:50%;background:repeating-conic-gradient(from 0deg, rgb(255 240 150/85%) 0 5deg, transparent 5deg 12deg, rgb(255 120 220/70%) 12deg 15deg, transparent 15deg 22deg);-webkit-mask:radial-gradient(circle,#000 15%,transparent 70%);mix-blend-mode:screen" });
    put(O, "pillar", 912, 818, 64, "", { h: 92, style: "background:radial-gradient(ellipse at 50% 60%, rgb(255 240 160/80%), rgb(255 60 200/35%) 45%, transparent 70%);mix-blend-mode:screen" });
    img(O, "wing", 898, 826, 38, "gen/wing-l.png");
    img(O, "wing", 940, 826, 38, "gen/wing-r.png");
    img(O, "mascot", 919, 832, 40, "gen/beast-robot.png");
    svgp(O, "explosion", 914, 786, 44, K.explosion("#fff", "#ff1f8f"), { cls: "glow" });
    shout(O, 912, 784, "SSR", { font: "titan", fs: 22, r: -8 });
    put(O, "ribbon:SSR確定", 845, 765, 0, `<div class="ribbon jp" style="font-family:'Dela Gothic One';font-size:8mm">SSR確定!! 激レア</div>`, { kind: "slogan", style: "width:auto" });
    sticker(O, 942, 868, 26, "★5", { c1: "rainbow", c2: "red", fs: 7, r: 10 });

    // ------------------------------------------------ joke seals on the plates' inner edges
    svgp(O, "seal", 461, 244, 48, K.seal("100%", "LABEL", "FREE", "red"), { kind: "seal" });
    svgp(O, "seal", 462, 450, 48, K.seal("NO GENERATOR", "INSIDE", "CERTIFIED", "purple"), { kind: "seal" });
    svgp(O, "seal", 463, 600, 46, K.seal("CERTIFIED", "TRAINING", "FREE", "green"), { kind: "seal" });
    svgp(O, "seal", 939, 300, 48, K.seal("STARTS FROM", "NOISE", "PURE", "blue"), { kind: "seal" });
    svgp(O, "seal", 940, 426, 46, K.seal("NO REAL", "IMAGES", "USED", "pink"), { kind: "seal" });

    // ------------------------------------------------ POP stickers in empty plate corners
    sticker(O, 52, 337, 34, "FREE*", { c1: "gold", c2: "red", fs: 9, r: -10 });
    shout(O, 128, 339, "*training-free", { font: "bun", fs: 7.5, textcls: "pop", r: -3 });
    sticker(O, 400, 626, 42, "∇log p<br>INSIDE!", { c1: "rainbow", c2: "purple", fs: 6.6, r: 8 });

    // ------------------------------------------------ page corners and edges
    for (const [x, y] of [[6, 6], [1394, 6], [6, 894], [1394, 894]]) svgp(O, "corner-gem", x, y, 13, K.gem("#ff1f6a"), { cls: "glowc", kind: "gem" });
    ribbon(O, 18, 884, "0 LABELS", { fs: 4.6, r: 45 });
    ribbon(O, 1382, 884, "NO LABELS", { fs: 4.6, r: -45 });

    // ------------------------------------------------ ribbons across every gap between clue plates
    const RIB = {
      left: ["★ STARTS FROM PURE NOISE ★ 0 LABELS!! ★", "NO LABEL · NO GENERATOR · NO REAL IMAGES", "★ SCORE ASCENT ↑↑↑ FROM STATIC ★"],
      right: ["WORKS ON ResNet · DETR · DINOv2 · CLIP", "★ −θ ANCHOR ★ ZERO TRAINING STEPS ★", "100 DSF SAMPLES CALIBRATE A QUANTIZED DINOv2", "★ PLAY IT IN 9 MINUTES ★ SCAN NOW ★"],
    };
    const BG = ["", "linear-gradient(180deg,#8af0ff,#1f8bff 55%,#1a1a8a)", "linear-gradient(180deg,#c86bff,#7a1fd4 55%,#3a0a6a)", "linear-gradient(180deg,#b6ff7a,#1fa84a 55%,#0a5a28)"];
    const PX = 96 / 25.4;
    for (const col of document.querySelectorAll(".col")) {
      const wins = [...col.querySelectorAll(":scope > .win")].map((w) => w.getBoundingClientRect());
      const c = col.getBoundingClientRect();
      for (let i = 0; i + 1 < wins.length; i++) {
        const y = (wins[i].bottom + wins[i + 1].top) / 2 / PX;
        const t = RIB[col.id][i];
        if (t) ribbon(O, (c.left + c.right) / 2 / PX + (col.id === "left" ? 20 : -20), y, t, { fs: 8.2, bg: BG[i % BG.length] });
      }
    }

    // ------------------------------------------------ more bling: explosions, bolts, hearts, stars, arrows, shouts
    svgp(U, "explosion", 1010, 228, 40, K.explosion("#fff6a0", "#ff2bd6"), { cls: "glow" });
    for (const [x, y, w, r, c] of [[1150, 240, 14, 25, "#bff6ff"], [450, 330, 13, -8, "#fff7a0"], [952, 560, 13, 12, "#fff7a0"], [452, 655, 12, 20, "#bff6ff"], [598, 24, 12, 30, "#fff7a0"]])
      svgp(O, "bolt", x, y, w, K.bolt(c), { h: w * 2.3, r });
    for (const [x, y, w, c] of [[955, 80, 13, "pink"], [975, 110, 10, "pink"], [452, 520, 11, "red"], [945, 365, 12, "pink"], [700, 640, 0, ""]])
      if (w) svgp(O, "heart", x, y, w, K.heart(c), { h: w * 0.96 });
    for (const [x, y, w, c] of [[892, 77, 9, "gold"], [470, 200, 12, "rainbow"], [935, 200, 12, "gold"], [1195, 112, 10, "rainbow"], [600, 655, 10, "gold"], [870, 655, 10, "rainbow"]])
      svgp(O, "star", x, y, w, K.star(c));
    sticker(O, 1016, 159, 24, "NEW!!", { c1: "gold", c2: "red", fs: 6.4, r: 12 });
    for (const [x, y, w, ch] of [[1188, 60, 0, ""], [995, 182, 12, "🎰"], [1040, 245, 0, ""], [690, 196, 0, ""], [455, 600, 0, ""]]) if (w) emo(O, x, y, w, ch);

    // ------------------------------------------------ lens flares
    const flare = (x, y, w) => put(O, "flare", x, y, w, "", { h: w * 0.32, style: "background:radial-gradient(ellipse 50% 50% at 50% 50%, #fff 0 5%, rgb(255 245 190/75%) 12%, transparent 32%), linear-gradient(90deg, transparent, rgb(255 255 255/85%) 50%, transparent) center/100% 7% no-repeat, linear-gradient(0deg, transparent, rgb(255 255 255/70%) 50%, transparent) center/2% 100% no-repeat;mix-blend-mode:screen" });
    flare(596, 14, 70); flare(703, 352, 120); flare(928, 772, 32); flare(1230, 236, 0); flare(470, 200, 50); flare(1095, 172, 60);

    // ------------------------------------------------ foreground particles over the sea, the sign and the island's rim
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const markers = [...document.querySelectorAll(".marker, .maplabel")].map((m) => m.getBoundingClientRect());
    const solid = [...document.querySelectorAll(".win, .top .title, .top .byline, .top .credit, .top .question, .quote")].map((m) => m.getBoundingClientRect());
    const hit = (x, y, pad) => [...markers, ...solid].some((r) => x * PX > r.left - pad * PX && x * PX < r.right + pad * PX && y * PX > r.top - pad * PX && y * PX < r.bottom + pad * PX);
    let n = 0;
    for (let k = 0; k < 4000 && n < 260; k++) {
      const x = 12 + rnd() * 1376, y = 12 + rnd() * 876;
      if (hit(x, y, 4)) continue;
      n++;
      const t = rnd();
      if (t < 0.45) svgp(U, "sparkle", x, y, 4 + rnd() * 9, K.sparkle(["#fff", "#fff6a0", "#bff6ff", "#ffc8f0"][n % 4]), { cls: "glow" });
      else if (t < 0.65) svgp(U, "coin", x, y, 5 + rnd() * 5, K.coin(), { r: rnd() * 60 - 30, cls: "" });
      else if (t < 0.8) svgp(U, "star", x, y, 5 + rnd() * 6, K.star(["gold", "rainbow", "pink"][n % 3]), { r: rnd() * 40, cls: "" });
      else if (t < 0.9) svgp(U, "gem", x, y, 5 + rnd() * 5, K.gem(["#ff1f6a", "#19d3ff", "#2bff88", "#b45cff"][n % 4]), { cls: "glowc" });
      else svgp(U, "heart", x, y, 5 + rnd() * 5, K.heart(["pink", "red"][n % 2]), { r: rnd() * 40 - 20, cls: "" });
    }
  },
];
