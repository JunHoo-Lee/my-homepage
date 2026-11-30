// Builds the DSF poster: node poster/dsf/build.mjs [--crops]
//   1. exports the island's data from the game's TypeScript (map.ts, atlas.ts) to gen/map.json
//   2. composes the pixel art with gen.py (PIL, nearest-neighbour, integer scales)
//   3. lays out poster.html in Chromium, renders the formulas with KaTeX, measures the
//      windows and has gen.py draw a 9-slice frame for each at its exact size
//   4. prints dsf-poster.pdf (1400 x 900 mm) and dsf-poster-preview.png (2800 x 1800)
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
const { chromium } = require(require.resolve("playwright", { paths: [ROOT, "/usr/lib/node_modules", "/usr/local/lib/node_modules"] }));

const MM_TO_PX = 96 / 25.4;
const PAGE = { w: 1400, h: 900 };
const VIEW = { width: Math.round(PAGE.w * MM_TO_PX), height: Math.round(PAGE.h * MM_TO_PX) };

fs.mkdirSync(GEN, { recursive: true });
for (const f of fs.readdirSync(GEN)) if (/^(frame|crop)-.*\.png$/.test(f)) fs.rmSync(path.join(GEN, f));

// ---------------------------------------------------------------- 1. the island's data
{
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
const py = (...args) => execFileSync("python3", ["-I", path.join(HERE, "gen.py"), ...args], { stdio: "inherit" });
py("bg");
py("sprites");
execFileSync("python3", ["-I", path.join(HERE, "qr_options.py"), "poster", path.join(GEN, "qr")], { stdio: "inherit" });

// ---------------------------------------------------------------- 2b. result figures from the paper's PDFs, at their native image density
const SRC = process.env.DSF_SRC || "/tmp/claude-0/-home-user-my-homepage/1c5632bf-5a56-54d7-b2e6-be41c2a451f6/scratchpad/dsf-src/image";
for (const [name, dpi] of [["uncond", 461], ["cond", 307], ["XAI_DFG", 152]]) {
  const out = path.join(GEN, `fig-${name}`);
  if (!fs.existsSync(out + ".png") && fs.existsSync(path.join(SRC, `${name}.pdf`))) {
    execFileSync("pdftoppm", ["-png", "-cropbox", "-r", String(dpi), "-singlefile", path.join(SRC, `${name}.pdf`), out]);
  }
}

// ---------------------------------------------------------------- 2c. one DSF trajectory x_0 ... x_T from the overview figure (main_process.pdf)
if (!fs.existsSync(path.join(GEN, "traj-5.png")) && fs.existsSync(path.join(SRC, "main_process.pdf"))) {
  const tmp = fs.mkdtempSync(path.join(GEN, "mp-"));
  execFileSync("pdfimages", ["-png", path.join(SRC, "main_process.pdf"), path.join(tmp, "im")]);
  // image order in the PDF is not the order on the page; by x position the frames are Im8, Im7, Im4, Im5, Im6, Im3
  [14, 12, 6, 8, 10, 4].forEach((n, i) => fs.copyFileSync(path.join(tmp, `im-${String(n).padStart(3, "0")}.png`), path.join(GEN, `traj-${i}.png`)));
  fs.rmSync(tmp, { recursive: true });
}

// ---------------------------------------------------------------- 3. layout
// the quote's font (font-options.png, made earlier, compared it with three alternatives)
const QUOTE_FONTS = { A: ["Instrument Serif", 400] };
async function setQuoteFont(page, [family, weight]) {
  await page.evaluate(async ([family, weight]) => {
    const root = document.documentElement.style;
    root.setProperty("--quote", `"${family}"`);
    root.setProperty("--quote-w", weight);
    root.setProperty("--quote-scale", 1);
    await document.fonts.load(`italic ${weight} 100px "${family}"`);
    await document.fonts.ready;
    // the epigraph and its credit must fit the page width
    const ep = document.querySelector(".epigraph");
    const room = document.querySelector("#qrbox").getBoundingClientRect().left - ep.getBoundingClientRect().left - 40;
    const used = document.querySelector(".credit").getBoundingClientRect().right - ep.getBoundingClientRect().left;
    const over = used / room;
    if (over > 1) root.setProperty("--quote-scale", (1 / over).toFixed(3));
  }, [family, weight]);
}

async function layout(browser, scale) {
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: scale });
  await page.goto(pathToFileURL(path.join(HERE, "poster.html")).href);
  await page.evaluate(() => document.fonts.ready);
  await setQuoteFont(page, QUOTE_FONTS.A);
  const tex = await page.$$eval("[data-tex]", (els) => els.map((el) => el.dataset.tex));
  const html = tex.map((t) => katex.renderToString(String.raw`\displaystyle ${t}`, { throwOnError: true, output: "html" }));
  await page.evaluate((html) => document.querySelectorAll("[data-tex]").forEach((el, i) => (el.innerHTML = html[i])), html);
  await page.evaluate(() => document.fonts.ready);
  const wins = await page.evaluate(() => window.__snapWindows());
  fs.writeFileSync(path.join(GEN, "windows.json"), JSON.stringify(wins));
  py("frames", path.join(GEN, "windows.json"));
  const gaps = await page.evaluate(() => window.__spread());
  await page.evaluate(() =>
    Promise.all(
      [...document.querySelectorAll(".win")].map((w) => {
        w.dataset.framed = "1";
        const url = w.style.backgroundImage.slice(5, -2);
        w.style.backgroundImage = `url("${url}?v=${Date.now()}")`;
        return new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = `${url}?v=${Date.now()}`; });
      }),
    ),
  );
  await page.evaluate(() => Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => (im.onload = im.onerror = r))))));
  // checks: anything wider than its box, windows overlapping each other, things off the page
  const problems = await page.evaluate(() => {
    const out = [];
    const PX = 25.4 / 96;
    for (const el of document.querySelectorAll(".win *")) {
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== "visible") out.push(`overflow-x ${el.className}`);
    }
    for (const el of document.querySelectorAll(".win .math, .win .a, .win .q, .win figure, .contra")) {
      const r = el.getBoundingClientRect(), p = el.closest(".win").getBoundingClientRect();
      if (r.right > p.right - 8 * 1.4 / PX + 1) out.push(`too wide: ${el.className} in ${el.closest(".win").id || el.closest(".win").querySelector(".tag")?.textContent} by ${((r.right - p.right) * PX + 5.6).toFixed(1)}mm`);
    }
    const wins = [...document.querySelectorAll(".win")].map((w) => [w, w.getBoundingClientRect()]);
    for (let i = 0; i < wins.length; i++) for (let j = i + 1; j < wins.length; j++) {
      const [a, ra] = wins[i], [b, rb] = wins[j];
      if (ra.left < rb.right && rb.left < ra.right && ra.top < rb.bottom && rb.top < ra.bottom)
        out.push(`overlap: ${a.querySelector(".tag")?.textContent} / ${b.querySelector(".tag")?.textContent}`);
    }
    for (const [w, r] of wins) if (r.bottom * PX > 890 || r.right * PX > 1390 || r.left * PX < 10) out.push(`near edge: ${w.querySelector(".tag")?.textContent} bottom ${(r.bottom * PX).toFixed(0)}mm`);
    // every text line must sit inside its window's frame (border 4 UI px), in x and in y
    const B = 4 * 1.4 / PX;
    for (const w of document.querySelectorAll(".win")) {
      const box = w.getBoundingClientRect();
      const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        if (!t.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(t);
        for (const r of range.getClientRects()) {
          if (r.left < box.left + B - 1 || r.right > box.right - B + 1 || r.top < box.top + B - 1 || r.bottom > box.bottom - B + 1)
            out.push(`text outside frame in ${w.id || w.querySelector(".tag")?.textContent}: "${t.textContent.trim().slice(0, 30)}"`);
        }
      }
    }
    // smallest text: plain text (not KaTeX), and KaTeX separately (sub/superscripts are smaller by design)
    let minText = 1e9, minTex = 1e9;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!t.textContent.trim() || t.parentElement.closest("script, #opt-tag")) continue;
      const size = parseFloat(getComputedStyle(t.parentElement).fontSize) * 0.75; // px -> pt
      if (t.parentElement.closest(".katex")) minTex = Math.min(minTex, size); else minText = Math.min(minText, size);
    }
    out.push(`(info) smallest plain text ${minText.toFixed(1)} pt, smallest KaTeX glyph ${minTex.toFixed(1)} pt`);
    const logos = [...document.querySelectorAll("#logos img, .qr4a")].map((im) => {
      const r = im.getBoundingClientRect();
      return `${im.getAttribute("src")}: ${(r.width * PX).toFixed(0)}x${(r.height * PX).toFixed(0)}mm, ${(im.naturalWidth / (r.width * PX / 25.4)).toFixed(0)} dpi`;
    });
    const fig = [...logos, ...[...document.querySelectorAll("figure img, .frame img")].map((im) => {
      const r = im.getBoundingClientRect();
      return `${im.getAttribute("src")}: ${(r.width * PX).toFixed(0)}x${(r.height * PX).toFixed(0)}mm, ${(im.naturalWidth / (r.width * PX / 25.4)).toFixed(0)} dpi`;
    })];
    return { problems: out, fig };
  });
  console.log("column gaps (mm):", gaps.map((g) => `${g.col} ${g.gapMm.toFixed(1)}`).join(", "));
  console.log(problems.fig.join("\n"));
  if (problems.problems.length) console.log("PROBLEMS:\n  " + problems.problems.join("\n  "));
  return page;
}

const browser = await chromium.launch();
{
  const page = await layout(browser, 1);
  await page.pdf({ path: path.join(HERE, "dsf-poster.pdf"), width: "1400mm", height: "900mm", printBackground: true, preferCSSPageSize: true });
  // Chromium rounds the page to whole CSS pixels (1400.22 x 899.92 mm); scale it to exactly 1400 x 900 mm
  execFileSync("python3", ["-I", "-c", `
from pypdf import PdfReader, PdfWriter
src = ${JSON.stringify(path.join(HERE, "dsf-poster.pdf"))}
r = PdfReader(src); w = PdfWriter()
p = r.pages[0]; p.scale_to(1400 / 25.4 * 72, 900 / 25.4 * 72); w.add_page(p)
w.compress_identical_objects() if hasattr(w, "compress_identical_objects") else None
with open(src, "wb") as f: w.write(f)
`]);
  await page.screenshot({ path: path.join(GEN, "preview-full.png") });
  await page.close();
}
execFileSync("python3", ["-I", "-c", `
from PIL import Image
im = Image.open(${JSON.stringify(path.join(GEN, "preview-full.png"))}).convert("RGB")
im.resize((2800, 1800), Image.LANCZOS).save(${JSON.stringify(path.join(HERE, "dsf-poster-preview.png"))}, optimize=True)
`]);
fs.rmSync(path.join(GEN, "preview-full.png"));

if (process.argv.includes("--crops")) {
  // zoomed checks at about 2.5x the preview's scale: headline, a formula window, the map centre
  const page = await layout(browser, 1.4);
  const crop = (name, x, y, w, h) => page.screenshot({ path: path.join(GEN, `crop-${name}.png`), clip: { x: x * MM_TO_PX, y: y * MM_TO_PX, width: w * MM_TO_PX, height: h * MM_TO_PX } });
  await crop("headline", 0, 0, 700, 170);
  await crop("right", 950, 170, 450, 380);
  await crop("map", 450, 170, 500, 520);
  await crop("bottom", 440, 520, 520, 380);
  await crop("left", 0, 170, 460, 720);
  await page.close();
}
await browser.close();
console.log("done");
