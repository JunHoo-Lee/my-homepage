# DSF poster (NeurIPS 2026)

A 140 x 90 cm landscape poster for *Discriminative Score Function*, drawn as a screen from the
game at `/play/dsf`: the Feynman question on top, the island in the middle with the eight sites
numbered, the clue windows around it, the answer under the door.

## Rebuild

    node poster/dsf/build.mjs            # dsf-poster.pdf, dsf-poster-preview.png, font-options.png
    node poster/dsf/build.mjs --crops    # also gen/crop-*.png, zoomed checks

Needs Node with Playwright (global install is fine), `python3` with Pillow and pypdf,
and `pdftoppm` (poppler) only if the paper figures in `gen/` have to be re-rasterized
(set `DSF_SRC` to the paper's `image/` folder).

- `build.mjs` exports the island from `app/play/dsf/map.ts` and `engine/atlas.ts` (via jiti),
  renders the formulas with KaTeX, lays out `poster.html` in Chromium, measures every window,
  has `gen.py` draw its frame at that exact size, then prints the PDF (one page, exactly
  1400 x 900 mm) and the 2800 x 1800 preview.
- `gen.py` composes all pixel art with Pillow, nearest-neighbour and integer scales only:
  the sea and island with the game's night and dawn grades (`engine/grade.ts`, `engine/sea.ts`,
  `engine/render.ts`, ported), blended left to right with an ordered dither; the 9-slice
  window frames; faces and suspect sprites. Map pixel = 0.7 mm, interface pixel = 1.4 mm,
  every file at about 109 dpi.
- Text, numbers and formulas come from `app/play/dsf/content.ts`, `script.ts` (suspects) and the
  paper's LaTeX source.

## Sources and licences

- Pixel art: Ninja Adventure Asset Pack by Pixel-boy and AAA, CC0
  (https://pixel-boy.itch.io/ninja-adventure-asset-pack), plus sprites drawn for the game.
- Fonts: Jersey 10 and DM Sans from `public/fonts/` (SIL OFL 1.1). The quote font, Instrument Serif Italic,
  and the alternatives shown in `font-options.png` (EB Garamond, Cormorant Garamond, Playfair Display) are
  in `fonts/`, fetched from github.com/google/fonts, each with its OFL.txt.
  Formulas: KaTeX fonts (MIT/OFL).
- Result figures: from the paper (uncond, cond, XAI_DFG; the six trajectory frames from main_process), rasterized from its PDF figures at the
  native resolution of their embedded images, unmodified.
- QR code: level-H QR for https://junhoo.me/play/dsf with the site icon (`app/icon.svg`) in the centre, made by
  `qr-options.mjs` / `qr_options.py` (`python3 -I qr_options.py poster gen/qr` writes `gen/qr-poster.png`);
  `logo-options.png` compares the centre-mark variants with their decode checks.
- SNU and MIPAL marks: hand-drawn pixel files in `logos/` (used as they are, enlarged x3 NEAREST).
