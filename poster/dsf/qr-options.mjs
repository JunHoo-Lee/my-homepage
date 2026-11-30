// QR centre-mark options for the DSF poster: node poster/dsf/qr-options.mjs
// Level-H QR for exactly https://junhoo.me/play/dsf with a centre badge (at most 22 % of the symbol width),
// decode-checked with jsQR at full size, downscaled to 150 and 100 px, and after a slight blur.
// Writes gen/qr-*.png and logo-options.png. Uses qrcode/jsqr/pngjs from QR_MODULES and sharp from the repo.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const GEN = path.join(HERE, "gen", "qr");
const MODS = process.env.QR_MODULES || "/tmp/claude-0/-home-user-my-homepage/1c5632bf-5a56-54d7-b2e6-be41c2a451f6/scratchpad/qr/node_modules";
const req = createRequire(path.join(MODS, "x.js"));
const QRCode = req("qrcode");
const jsQR = req("jsqr");
const { PNG } = req("pngjs");
const sharp = createRequire(path.join(ROOT, "package.json"))("sharp");
const URL = "https://junhoo.me/play/dsf";

fs.mkdirSync(GEN, { recursive: true });
const qr = QRCode.create(URL, { errorCorrectionLevel: "H" });
const n = qr.modules.size;
fs.writeFileSync(path.join(GEN, "matrix.json"), JSON.stringify({ n, version: qr.version, bits: Array.from(qr.modules.data) }));
await sharp(path.join(ROOT, "app/icon.svg"), { density: 600 }).resize(256, 256).png().toFile(path.join(GEN, "icon-256.png"));
await sharp(path.join(ROOT, "public/dsf/assets/play-qr.svg"), { density: 600 }).resize(740, 740, { kernel: "nearest" }).png().toFile(path.join(GEN, "qr-plain.png"));

const py = (cmd) => execFileSync("python3", ["-I", path.join(HERE, "qr_options.py"), cmd, GEN], { stdio: "inherit" });
py("compose");

const decode = (file) => {
  const p = PNG.sync.read(fs.readFileSync(file));
  const r = jsQR(new Uint8ClampedArray(p.data), p.width, p.height);
  return r && r.data === URL ? "pass" : "FAIL";
};
const variants = JSON.parse(fs.readFileSync(path.join(GEN, "variants.json"), "utf8"));
const table = {};
for (const v of variants) {
  table[v] = {};
  for (const t of ["full", "150", "100", "blur"]) table[v][t] = decode(path.join(GEN, `test-${v}-${t}.png`));
}
fs.writeFileSync(path.join(GEN, "decode.json"), JSON.stringify(table, null, 1));
console.log(`QR version ${qr.version}, ${n} modules, level H`);
console.table(table);
py("sheet");
