// Where the bling goes (mm, centre of each piece). Read by deco.js. Every claim here is true of the paper
// (training-free, no labels, no generator, no real images, starts from noise, ResNet / DETR / DINOv2 / CLIP,
// 100 DSF samples calibrate a quantized DINOv2, NeurIPS 2026, the game takes about 9 minutes); the rest is parody.
window.__placements = [
  ({ put, sticker, shout, ribbon, led, emo, img, svgp, K }) => {
    const U = "under", O = "over";

    // ------------------------------------------------ the title sign
    svgp(O, "crown-title", 548, 26, 50, K.crown(), { r: 16, h: 37 });
    led(U, 790, 31, `<span class="r">★</span> LIMITED EVENT <span class="c">◆</span> NeurIPS 2026 <span class="c">◆</span> GRAND OPENING <span class="r">★</span>`, { fs: 10.5 });
    for (const [x, y, w] of [[1003, 108, 9], [960, 90, 12], [990, 160, 10], [612, 15, 7], [1195, 162, 8], [520, 60, 7]]) svgp(O, "sparkle", x, y, w, K.sparkle("#fff8c0"), { cls: "glow" });

    // ------------------------------------------------ NE pocket: the dragon, arrows to the QR
    img(U, "dragon", 1073, 196, 178, "gen/beast-dragon.png");
    shout(O, 1012, 226, "神龍", { font: "jp", fs: 12, r: -8 });
    svgp(U, "wing-qr-l", 1200, 196, 58, `<img src="gen/wing-l.png" style="width:100%">`, { h: 58, cls: "glow" });
    svgp(O, "arrow-qr", 1182, 132, 44, K.arrow("red"), { h: 25, r: -12 });
    shout(O, 1160, 112, "SCAN!!", { fs: 12, textcls: "holo", r: -12 });
    svgp(O, "arrow-qr2", 1186, 232, 36, K.arrow("gold"), { h: 21, r: -28 });
    shout(O, 1136, 246, "TAP TAP TAP", { fs: 7.5, textcls: "pop", r: -6 });
    sticker(O, 1384, 240, 34, "SCAN<br>NOW", { c1: "rainbow", c2: "purple", fs: 6.5, r: 12 });

    // ------------------------------------------------ west and east sea strips, the island's top edge
    shout(U, 464, 395, "至尊VIP", { font: "jp", fs: 15, cls: "vert" });
    emo(U, 464, 215, 18, "👑");
    emo(U, 464, 520, 17, "💎");
    svgp(U, "bolt-w", 470, 300, 16, K.bolt(), { h: 38, r: 12 });
    shout(U, 937, 330, "JACKPOT", { fs: 12, cls: "vert up", textcls: "holo" });
    emo(U, 938, 212, 17, "💰");
    emo(U, 937, 470, 16, "💖");
    svgp(U, "bolt-e", 940, 505, 14, K.bolt("#bff6ff"), { h: 34, r: -10 });
    ribbon(O, 700, 193, "REVIEWER 2 COULD NOT STOP IT", { fs: 7.6, r: -1.5 });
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
    ribbon(O, 512, 650, "GOLDEN LION · UR", { fs: 6.2 });
    ribbon(O, 637, 650, "GODDESS · SSR", { fs: 6.2, bg: "linear-gradient(180deg,#c86bff,#7a1fd4 55%,#3a0a6a)" });
    shout(O, 470, 548, "대박!!", { font: "kr", fs: 14, r: -12, textcls: "holo" });

    // ------------------------------------------------ SE flank: white tiger and the trophy
    img(U, "wing", 794, 580, 62, "gen/wing-l.png");
    img(U, "wing", 880, 580, 62, "gen/wing-r.png");
    img(U, "tiger", 836, 604, 92, "gen/beast-tiger.png", { cls: "glowc" });
    ribbon(O, 836, 650, "WHITE TIGER · UR", { fs: 6.2, bg: "linear-gradient(180deg,#8af0ff,#1f8bff 55%,#1a1a8a)" });
    svgp(U, "trophy", 920, 600, 40, K.trophy(), { h: 48 });
    svgp(U, "laurel", 920, 598, 62, K.laurel(), { h: 58 });

    // ------------------------------------------------ the 777 reels around the filmstrip
    led(O, 700, 655, `<span class="r">7</span><span class="c">7</span><span class="r">7</span> JACKPOT REELS: x₀ → x<sub>T</sub> <span class="r">7</span><span class="c">7</span><span class="r">7</span>`, { fs: 8.5 });

    // ------------------------------------------------ the SSR verdict and the mascot
    put(U, "pillar", 912, 815, 60, "", { h: 100, style: "background:linear-gradient(90deg,transparent,rgb(255 255 255/55%) 35%,rgb(255 250 200/90%) 50%,rgb(255 255 255/55%) 65%,transparent);z-index:-1" });
    put(O, "pillar", 912, 818, 64, "", { h: 92, style: "background:radial-gradient(ellipse at 50% 60%, rgb(255 240 160/80%), rgb(255 60 200/35%) 45%, transparent 70%);mix-blend-mode:screen" });
    img(O, "wing", 891, 828, 36, "gen/wing-l.png");
    img(O, "wing", 933, 828, 36, "gen/wing-r.png");
    img(O, "mascot", 912, 830, 34, "gen/beast-robot.png");
    shout(O, 912, 782, "SSR", { font: "titan", fs: 22, r: -8 });
    ribbon(O, 860, 765, "SSR確定!!", { fs: 7.5, cls: "jpr" });
    sticker(O, 942, 868, 26, "★5", { c1: "rainbow", c2: "red", fs: 7, r: 10 });

    // ------------------------------------------------ joke seals on the plates' inner edges
    svgp(O, "seal", 456, 262, 40, K.seal("100%", "LABEL", "FREE", "red"), { kind: "seal" });
    svgp(O, "seal", 457, 448, 40, K.seal("NO GENERATOR", "INSIDE", "GUARANTEED", "purple"), { kind: "seal" });
    svgp(O, "seal", 458, 640, 40, K.seal("CERTIFIED", "TRAINING", "FREE", "green"), { kind: "seal" });
    svgp(O, "seal", 942, 306, 40, K.seal("STARTS FROM", "NOISE", "PURE", "blue"), { kind: "seal" });
    svgp(O, "seal", 944, 440, 40, K.seal("NO REAL", "IMAGES", "USED", "pink"), { kind: "seal" });

    // ------------------------------------------------ POP stickers in empty plate corners
    sticker(O, 56, 333, 34, "FREE*", { c1: "gold", c2: "red", fs: 7.4, r: -10 });
    shout(O, 125, 335, "*training-free", { font: "bun", fs: 5.6, textcls: "pop", r: -3 });
    sticker(O, 398, 628, 38, "∇log p<br>INSIDE!", { c1: "rainbow", c2: "purple", fs: 5.6, r: 8 });

    // ------------------------------------------------ page corners and edges
    for (const [x, y] of [[9, 9], [1391, 9], [9, 891], [1391, 891]]) svgp(O, "corner-gem", x, y, 20, K.gem("#ff1f6a"), { cls: "glowc", kind: "gem" });
    ribbon(O, 30, 875, "0 LABELS!!", { fs: 6, r: 45 });
    ribbon(O, 1372, 875, "TRAINING-FREE", { fs: 5.4, r: -45 });
  },
];
