# DSF poster (NeurIPS 2026)

A 140 x 90 cm landscape poster for *Discriminative Score Function*, drawn as a screen from the
game at `/play/dsf`: the paper title and Feynman's sentence on top, the island in the middle with
the sites numbered, the clue windows around it, one DSF run as a filmstrip and the answer under the door.

## Rebuild

    node poster/dsf/build.mjs            # dsf-poster.pdf (exactly 1400 x 900 mm) + dsf-poster-preview.png
    node poster/dsf/build.mjs --crops    # also gen/crop-*.png, zoomed checks

Needs Node with Playwright (a global install is fine), `python3` with Pillow and pypdf, and
`pdftoppm`/`pdfimages` (poppler) only if the paper figures in `gen/` must be extracted again
(set `DSF_SRC` to the paper's `image/` folder).

- `build.mjs` exports the island from `app/play/dsf/map.ts` and `engine/atlas.ts` (via jiti), runs
  `gen.py` (pixel art) and `qr_options.py poster` (the QR), renders the formulas with KaTeX, lays out
  `poster.html` in Chromium, draws each window's 9-slice frame at its measured size, checks that no
  text leaves its frame and prints the PDF and the preview.
- `gen.py` composes all pixel art with Pillow, nearest neighbour and integer scales only: the sea and
  island with the game's night and dawn grades (ported from `engine/grade.ts`, `sea.ts`, `render.ts`),
  joined by a narrow ordered-dither band; the window frames; the suspects; the clue 3 schematic.
  Map pixel 0.7 mm, interface pixel 1.4 mm, all files about 109 dpi.
- Text, numbers and formulas come from `app/play/dsf/content.ts`, `script.ts` and the paper's LaTeX.
- `font-options.png` and `logo-options.png` are earlier comparison sheets for the author; they are not
  build inputs (`qr-options.mjs` regenerates `logo-options.png` and needs the `qrcode`, `jsqr`, `pngjs`
  packages via `QR_MODULES`).

## QR code

Level H, encodes exactly `https://junhoo.me/play/dsf`, with the site icon (`app/icon.svg`) on a light
badge of 8 of 33 modules (24 % of the symbol). `gen/qr/matrix.json` holds the module matrix (from the
`qrcode` package) and `gen/qr/icon-256.png` the rendered icon; `qr_options.py poster gen/qr` writes
`gen/qr-poster.png` at 15 px per module, printed at 3.64 mm per module (symbol 12.0 cm, plus a
4-module quiet zone). It is decode-checked from the rendered PDF. `public/dsf/assets/play-qr.*` is not used.

## Sources and licences

- Pixel art: Ninja Adventure Asset Pack by Pixel-boy and AAA, CC0
  (https://pixel-boy.itch.io/ninja-adventure-asset-pack), plus sprites drawn for the game.
- Fonts used: Jersey 10 and DM Sans (`public/fonts/`), Instrument Serif Italic (`fonts/instrument-serif/`,
  from github.com/google/fonts), all SIL Open Font License 1.1, licence files alongside; KaTeX fonts (MIT).
- Logos: the Seoul National University emblem and the MIPAL mark were supplied by the author
  (`logos/ref/`) and are used unmodified (the SNU webp is converted losslessly to PNG for the PDF).
- Result figures: from the paper (uncond, cond, XAI_DFG, and the six trajectory frames of main_process),
  rasterized or extracted at the native resolution of their embedded images, unmodified.
