// Builds the HYPER-MAXIMALIST DSF poster: node poster/dsf-max/build.mjs [--crops] [--grid]
//   1. exports the island's data from the game's TypeScript (map.ts, atlas.ts) to gen/map.json
//   2. composes the pixel art (gen.py: suspects, logo; gen_max.py: island, galaxy, guardians)
//   3. lays out poster.html in Chromium, renders the formulas with KaTeX, spreads the clue plates,
//      places the decorations (deco.js) and checks the text
//   4. RASTER pipeline: screenshots the page at DPR 1.35 (7143 x 4592 px, 129.6 dpi) and wraps that one
//      JPEG in a PDF of exactly 1400 x 900 mm -> dsf-poster-max.pdf, plus dsf-poster-max-preview.png (2800 x 1800)
//   5. decodes the QR from a render of the final PDF
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const GEN = path.join(HERE, "gen");
const require = createRequire(path.join(ROOT, "package.json"));
const katex = require("katex");
const { createJiti } = require("jiti");
const { chromium } = require(require.resolve("playwright", { paths: [ROOT, "/usr/lib/node_modules", "/usr/local/lib/node_modules", "/opt/node-tools/node_modules"] }));

const MM_TO_PX = 96 / 25.4;
const PAGE = { w: 1400, h: 900 };
const VIEW = { width: Math.round(PAGE.w * MM_TO_PX), height: Math.round(PAGE.h * MM_TO_PX) };
const DPR = 1.35;
const FAST = process.argv.includes("--fast"); // skip regenerating art that already exists

fs.mkdirSync(GEN, { recursive: true });
for (const f of fs.readdirSync(GEN)) if (/^crop-.*\.png$/.test(f)) fs.rmSync(path.join(GEN, f));

// ---------------------------------------------------------------- 1. the island's data
if (!FAST || !fs.existsSync(path.join(GEN, "map.json"))) {
  const jiti = createJiti(path.join(ROOT, "package.json"));
  const map = jiti(path.join(ROOT, "app/play/dsf/map.ts"));
  const { ATLAS } = jiti(path.join(ROOT, "app/play/dsf/engine/atlas.ts"));
  const out = {
    GROUND: map.GROUND,
    THINGS: map.THINGS.map((t) => ({ id: t.id, kind: t.kind, lamp: t.lamp, stand: t.stand, parts: t.parts })),
    DECOR: map.DECOR.map((d) => d.parts),
    DECALS: map.DECALS,
    FOOTPRINTS: map.FOOTPRINTS,
    CAUSEWAY_LAMPS: map.CAUSEWAY_LAMPS,
    PLANTS: map.PLANTS,
    SPAWN: map.SPAWN,
    ATLAS,
    HASH: Array.from({ length: map.MAP_H }, (_, y) => Array.from({ length: map.MAP_W }, (_, x) => [map.tileHash(x, y, 1), map.tileHash(x, y, 2)])),
  };
  fs.writeFileSync(path.join(GEN, "map.json"), JSON.stringify(out));
}

// ---------------------------------------------------------------- 2. pixel art
const py = (script, ...args) => execFileSync("python3", ["-I", path.join(HERE, script), ...args], { stdio: "inherit" });
if (!FAST) {
  py("gen.py", "sprites");
  py("gen_max.py", "island");
  py("gen_max.py", "beasts");
  py("gen_max.py", "bg");
}
// the QR (gen/qr-poster.png), the result figures (gen/fig-*.png, gen/traj-*.png) and the clue 3 schematic
// are copied unchanged from poster/dsf/gen; see poster/dsf/build.mjs for how they were made.
for (const f of ["qr-poster.png", "fig-uncond.png", "fig-cond.png", "fig-XAI_DFG.png", "schematic.png", "arrow.png", "logo-snu.png", ...[0, 1, 2, 3, 4, 5].map((i) => `traj-${i}.png`)]) {
  if (!fs.existsSync(path.join(GEN, f))) throw new Error(`missing gen/${f}: copy it from poster/dsf/gen`);
}

// ---------------------------------------------------------------- 3. layout
async function fitText(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const root = document.documentElement.style;
    const PX = 96 / 25.4;
    // the title must end left of the logo plaque, the epigraph and its credit left of the QR box
    const room = document.querySelector("#logos").getBoundingClientRect().left - 6 * PX;
    const title = document.querySelector(".title");
    let over = title.getBoundingClientRect().right / room;
    if (over > 1) root.setProperty("--title-scale", (1 / over).toFixed(3));
    const ep = document.querySelector(".epigraph");
    const room2 = document.querySelector("#qrbox").getBoundingClientRect().left - 30 * PX;
    const used = document.querySelector(".credit").getBoundingClientRect().right;
    over = (used - ep.getBoundingClientRect().left) / (room2 - ep.getBoundingClientRect().left);
    if (over > 1) root.setProperty("--quote-scale", (1 / over).toFixed(3));
  });
}

async function layout(browser, scale) {
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: scale });
  await page.goto(pathToFileURL(path.join(HERE, "poster.html")).href + (process.argv.includes("--grid") ? "?grid" : ""));
  await page.evaluate(() => document.fonts.ready);
  const tex = await page.$$eval("[data-tex]", (els) => els.map((el) => el.dataset.tex));
  const html = tex.map((t) => katex.renderToString(String.raw`\displaystyle ${t}`, { throwOnError: true, output: "html" }));
  await page.evaluate((html) => document.querySelectorAll("[data-tex]").forEach((el, i) => (el.innerHTML = html[i])), html);
  await page.evaluate(async () => {
    for (const f of ["Titan One", "Bungee", "Bungee Shade", "Monoton", "Dela Gothic One", "Black Han Sans", "Noto Color Emoji"]) await document.fonts.load(`40px "${f}"`, "大当たり激レア確定至尊대박ABC💎");
    await document.fonts.load('italic 400 40px "Instrument Serif"');
    await document.fonts.ready;
  });
  await fitText(page);
  const gaps = await page.evaluate(() => window.__spread());
  const ndeco = await page.evaluate(() => window.__decorate());
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => (im.onload = im.onerror = r))))));
  // checks: text wider than its plate, plates overlapping, things off the page, text leaving its plate, text sizes
  const report = await page.evaluate(() => {
    const out = [];
    const PX = 25.4 / 96;
    const B = 5.6 / PX; // the gold border
    for (const el of document.querySelectorAll(".win *")) {
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== "visible") out.push(`overflow-x ${el.className}`);
    }
    const wins = [...document.querySelectorAll(".win")].map((w) => [w, w.getBoundingClientRect()]);
    const name = (w) => w.id || w.querySelector(".tag")?.textContent;
    for (let i = 0; i < wins.length; i++) for (let j = i + 1; j < wins.length; j++) {
      const [a, ra] = wins[i], [b, rb] = wins[j];
      if (ra.left < rb.right && rb.left < ra.right && ra.top < rb.bottom && rb.top < ra.bottom) out.push(`overlap: ${name(a)} / ${name(b)}`);
    }
    for (const [w, r] of wins) if (r.bottom * PX > 892 || r.right * PX > 1392 || r.left * PX < 8 || r.top * PX < 8) out.push(`near edge: ${name(w)}`);
    for (const w of document.querySelectorAll(".win")) {
      const box = w.getBoundingClientRect();
      const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        if (!t.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(t);
        for (const r of range.getClientRects()) {
          if (r.left < box.left + B - 1 || r.right > box.right - B + 1 || r.top < box.top + B - 1 || r.bottom > box.bottom - B + 1)
            out.push(`text outside plate in ${name(w)}: "${t.textContent.trim().slice(0, 30)}"`);
        }
      }
    }
    // decorations must not sit on the informative text or figures (the hit test: what is on top at sample points)
    const covered = [];
    for (const l of document.querySelectorAll(".d svg polygon, .d svg path, .d svg circle, .d svg ellipse, .d svg rect, .d svg text, .d img, .d > div")) l.style.pointerEvents = "auto";
    const targets = [...document.querySelectorAll(".win, .top .title, .top .byline, .top .credit, .top .question, .top .quote, .maplabel, .marker")];
    for (const el of targets) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const rects = [];
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        if (!t.textContent.trim()) continue;
        const range = document.createRange(); range.selectNodeContents(t);
        rects.push(...range.getClientRects());
      }
      for (const im of el.querySelectorAll("img")) rects.push(im.getBoundingClientRect());
      for (const r of rects) {
        const step = 6 / PX, sx = [], sy = [0.15, 0.5, 0.85];
        for (let x = r.left + 0.5; x <= r.right - 0.5; x += step) sx.push(x);
        sx.push(r.right - 0.5);
        if (r.height > 3 * step) { sy.length = 0; for (let y = r.top + 0.5; y <= r.bottom; y += step) sy.push((y - r.top) / r.height); }
        for (const [x, fy] of sx.flatMap((x) => sy.map((fy) => [x, fy]))) {
          const y = r.top + r.height * fy;
          const hit = document.elementFromPoint(x, y);
          if (hit && hit.closest("#deco-over, #deco-under")) {
            const key = `${hit.closest(".d")?.dataset.name || "deco"} over ${name(el.closest(".win") || el) || el.className}`;
            if (!covered.some((c) => c.startsWith(key + " at"))) covered.push(`${key} at ${(x * PX).toFixed(0)},${(y * PX).toFixed(0)}mm`);
          }
        }
      }
    }
    out.push(...[...new Set(covered)]);
    for (const l of document.querySelectorAll(".d *")) l.style.pointerEvents = "";
    let minText = 1e9, minTex = 1e9;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!t.textContent.trim() || t.parentElement.closest("script, #deco-over, #deco-under")) continue;
      const size = parseFloat(getComputedStyle(t.parentElement).fontSize) * 0.75;
      if (t.parentElement.closest(".katex")) minTex = Math.min(minTex, size); else minText = Math.min(minText, size);
    }
    out.push(`(info) smallest informative text ${minText.toFixed(1)} pt, smallest KaTeX glyph ${minTex.toFixed(1)} pt`);
    return out;
  });
  console.log("column gaps (mm):", gaps.map((g) => `${g.col} ${g.gapMm.toFixed(1)}`).join(", "), "| decorations:", JSON.stringify(ndeco));
  console.log("CHECKS:\n  " + report.join("\n  "));
  return page;
}

const browser = await chromium.launch();
{
  const page = await layout(browser, DPR);
  const full = path.join(GEN, "full.png");
  await page.screenshot({ path: full, clip: { x: 0, y: 0, width: VIEW.width, height: VIEW.height }, timeout: 0 });
  if (process.argv.includes("--crops")) {
    const crop = (name, x, y, w, h) => page.screenshot({ timeout: 0, path: path.join(GEN, `crop-${name}.png`), clip: { x: x * MM_TO_PX, y: y * MM_TO_PX, width: w * MM_TO_PX, height: h * MM_TO_PX } });
    await crop("title", 0, 0, 1000, 200);
    await crop("qr", 950, 0, 450, 330);
    await crop("left", 0, 190, 460, 360);
    await crop("right", 940, 230, 460, 380);
    await crop("map", 440, 180, 520, 500);
    await crop("bottom", 440, 600, 520, 300);
    await crop("leftlow", 0, 540, 460, 360);
    await crop("rightlow", 940, 560, 460, 340);
  }
  await page.close();
  // wrap the raster in a PDF of exactly 1400 x 900 mm
  execFileSync("python3", ["-I", "-c", `
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src = ${JSON.stringify(full)}
im = Image.open(src).convert("RGB")
W, H = im.size
dpi = W / (1400 / 25.4)
im.save(${JSON.stringify(path.join(HERE, "dsf-poster-max.pdf"))}, "PDF", resolution=dpi, quality=90)
im.resize((2800, 1800), Image.LANCZOS).save(${JSON.stringify(path.join(HERE, "dsf-poster-max-preview.png"))}, optimize=True)
print("raster", W, "x", H, "at", round(dpi, 1), "dpi")
from pypdf import PdfReader, PdfWriter
p = ${JSON.stringify(path.join(HERE, "dsf-poster-max.pdf"))}
r = PdfReader(p); pg = r.pages[0]
w_mm = float(pg.mediabox.width) / 72 * 25.4; h_mm = float(pg.mediabox.height) / 72 * 25.4
if abs(w_mm - 1400) > 0.01 or abs(h_mm - 900) > 0.01:
    pg.scale_to(1400 / 25.4 * 72, 900 / 25.4 * 72); wr = PdfWriter(); wr.add_page(pg)
    with open(p, "wb") as f: wr.write(f)
r = PdfReader(p); pg = r.pages[0]
print("pdf pages", len(r.pages), "size %.2f x %.2f mm" % (float(pg.mediabox.width) / 72 * 25.4, float(pg.mediabox.height) / 72 * 25.4))
`], { stdio: "inherit" });
  fs.rmSync(full);
}
await browser.close();

// ---------------------------------------------------------------- 5. QR from the final PDF
const QR_MODULES = process.env.QR_MODULES || "/tmp/claude-0/-home-user-my-homepage/1c5632bf-5a56-54d7-b2e6-be41c2a451f6/scratchpad/qr/node_modules";
if (fs.existsSync(path.join(QR_MODULES, "jsqr"))) {
  const tmp = fs.mkdtempSync(path.join(GEN, "qrchk-"));
  // QR box region: x 1210..1390 mm, y 10..190 mm, rendered from the PDF at 100 dpi
  execFileSync("pdftoppm", ["-png", "-r", "100", "-x", String(Math.round(1200 / 25.4 * 100)), "-y", "0", "-W", String(Math.round(200 / 25.4 * 100)), "-H", String(Math.round(200 / 25.4 * 100)), "-singlefile", path.join(HERE, "dsf-poster-max.pdf"), path.join(tmp, "qr")]);
  const qreq = createRequire(path.join(QR_MODULES, "x.js"));
  const jsQR = qreq("jsqr"), { PNG } = qreq("pngjs");
  const png = PNG.sync.read(fs.readFileSync(path.join(tmp, "qr.png")));
  const res = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  console.log("QR from PDF:", res ? JSON.stringify(res.data) : "NOT DECODED", res && res.data === "https://junhoo.me/play/dsf" ? "OK" : "FAIL");
  fs.rmSync(tmp, { recursive: true });
}
for (const f of ["dsf-poster-max.pdf", "dsf-poster-max-preview.png"]) console.log(f, (fs.statSync(path.join(HERE, f)).size / 1e6).toFixed(1), "MB");
console.log("done");
