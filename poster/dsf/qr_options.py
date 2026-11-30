"""Compose the QR centre-mark variants and the options sheet (called by qr-options.mjs).

  python3 -I qr_options.py compose GEN   -> GEN/qr-<v>.png and GEN/test-<v>-{full,150,100,blur}.png
  python3 -I qr_options.py sheet GEN     -> ../../logo-options.png (relative to GEN)
"""
import json
import os
import sys
from collections import Counter

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
M = 20  # px per module
QUIET = 4
INK = (0x17, 0x3E, 0x3C)  # the poster QR's own dark colour
OUTLINE = (0x14, 0x1B, 0x1B, 255)
GREEN, PALE = (0x0F, 0x5B, 0x47), (0xC8, 0xF2, 0x5C)
BADGE = 7  # badge square in modules (art 5 modules + 1-module light margin each side)
VARIANTS = ["icon", "icon-pixel", "door", "robot"]
LABELS = {
    "icon": "4a  site icon, from the SVG",
    "icon-pixel": "4b  site icon, pixel art (18 px grid + outline)",
    "door": "Sealed Door sprite",
    "robot": "robot sprite",
}


def qr_image(gen):
    d = json.load(open(os.path.join(gen, "matrix.json")))
    n, bits = d["n"], d["bits"]
    size = (n + 2 * QUIET) * M
    im = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    dr = ImageDraw.Draw(im)
    for y in range(n):
        for x in range(n):
            if bits[y * n + x]:
                x0, y0 = (x + QUIET) * M, (y + QUIET) * M
                dr.rectangle((x0, y0, x0 + M - 1, y0 + M - 1), fill=INK + (255,))
    return im, n


def outline(img):
    """The sprites' 1 px dark outline around every opaque pixel."""
    w, h = img.size
    out = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0))
    src = img.load()
    o = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] > 0:
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        o[x + 1 + dx, y + 1 + dy] = OUTLINE
    out.alpha_composite(img, (1, 1))
    return out


def pixel_icon(gen, grid=18):
    """Downsample, snap to the icon's own two colours (plus transparent corners), majority-filter, outline."""
    big = Image.open(os.path.join(gen, "icon-256.png")).convert("RGBA")
    small = big.resize((grid, grid), Image.BOX)
    pal = {"g": GREEN, "p": PALE}
    lab = []
    for y in range(grid):
        row = []
        for x in range(grid):
            r, g, b, a = small.getpixel((x, y))
            if a < 128:
                row.append(".")
                continue
            dg = sum((c - k) ** 2 for c, k in zip((r, g, b), GREEN))
            dp = sum((c - k) ** 2 for c, k in zip((r, g, b), PALE))
            row.append("g" if dg <= dp else "p")
        lab.append(row)
    # majority filter: a pixel that disagrees with at least 6 of its 8 neighbours takes their colour
    clean = [r[:] for r in lab]
    for y in range(1, grid - 1):
        for x in range(1, grid - 1):
            nb = [lab[y + dy][x + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy]
            c, k = Counter(nb).most_common(1)[0]
            if c != lab[y][x] and k >= 6:
                clean[y][x] = c
    im = Image.new("RGBA", (grid, grid), (0, 0, 0, 0))
    for y in range(grid):
        for x in range(grid):
            if clean[y][x] != ".":
                im.putpixel((x, y), pal[clean[y][x]] + (255,))
    return outline(im)


def atlas_sprite(name, frame=0):
    data = json.load(open(os.path.join(HERE, "gen", "map.json")))
    ax, ay, w, h = data["ATLAS"][name]
    atlas = Image.open(os.path.join(ROOT, "public/play/dsf/world/atlas.png")).convert("RGBA")
    if name == "you":
        w = h = 16
    return outline(atlas.crop((ax + frame * w, ay, ax + frame * w + w, ay + h)))


def badge(art, room):
    """Largest integer NEAREST scale of art that fits room x room (or a smooth fit for non-pixel art)."""
    return art


def compose(gen):
    base, n = qr_image(gen)
    room = (BADGE - 2) * M  # art area inside the light square
    arts = {
        "icon": Image.open(os.path.join(gen, "icon-256.png")).convert("RGBA").resize((room, room), Image.LANCZOS),
        "icon-pixel": pixel_icon(gen),
        "door": atlas_sprite("doorClosed"),
        "robot": atlas_sprite("you"),
    }
    for v, art in arts.items():
        if v != "icon":
            k = max(1, min(room // art.width, room // art.height))
            art = art.resize((art.width * k, art.height * k), Image.NEAREST)
        im = base.copy()
        c0 = (QUIET + (n - BADGE) // 2) * M  # badge square aligned to the module grid
        side = BADGE * M
        ImageDraw.Draw(im).rectangle((c0, c0, c0 + side - 1, c0 + side - 1), fill=(255, 255, 255, 255))
        im.alpha_composite(art, (c0 + (side - art.width) // 2, c0 + (side - art.height) // 2))
        im = im.convert("RGB")
        im.save(os.path.join(gen, f"qr-{v}.png"))
        assert side <= 0.22 * n * M, "badge wider than 22 % of the symbol"
        im.save(os.path.join(gen, f"test-{v}-full.png"))
        im.resize((150, 150), Image.LANCZOS).save(os.path.join(gen, f"test-{v}-150.png"))
        im.resize((100, 100), Image.LANCZOS).save(os.path.join(gen, f"test-{v}-100.png"))
        im.filter(ImageFilter.GaussianBlur(4)).save(os.path.join(gen, f"test-{v}-blur.png"))
    json.dump(VARIANTS, open(os.path.join(gen, "variants.json"), "w"))
    print(f"badge {BADGE} of {n} modules = {BADGE / n:.0%} of the symbol width")


def sheet(gen):
    table = json.load(open(os.path.join(gen, "decode.json")))
    font = lambda s: ImageFont.truetype(os.path.join(ROOT, "public/fonts/jersey-10/Jersey10-Regular.ttf"), s)
    W = 2400
    out = Image.new("RGB", (W, 1900), (242, 234, 241))
    d = ImageDraw.Draw(out)
    d.text((40, 24), "QR centre options · level H · https://junhoo.me/play/dsf · 9 cm print size shown at the same scale", font=font(48), fill=(42, 38, 51))
    # first row: 4a and 4b large (the author's preference), plus the current plain QR
    big = 700
    row = [("icon", 40), ("icon-pixel", 830), ("plain", 1620)]
    for v, x in row:
        f = os.path.join(gen, "qr-plain.png" if v == "plain" else f"qr-{v}.png")
        im = Image.open(f).convert("RGB").resize((big, big), Image.LANCZOS if v == "icon" else Image.NEAREST)
        out.paste(im, (x, 100))
        lab = "current plain QR (no badge)" if v == "plain" else LABELS[v]
        d.text((x, 100 + big + 10), lab, font=font(44), fill=(122, 62, 46))
        if v in table:
            d.text((x, 100 + big + 60), "decodes: " + "  ".join(f"{k} {r}" for k, r in table[v].items()), font=font(36), fill=(42, 38, 51))
    # second row: alternatives, smaller
    small = 420
    for i, v in enumerate(["door", "robot"]):
        x = 40 + i * (small + 120)
        im = Image.open(os.path.join(gen, f"qr-{v}.png")).convert("RGB").resize((small, small), Image.NEAREST)
        out.paste(im, (x, 1000))
        d.text((x, 1000 + small + 10), LABELS[v], font=font(40), fill=(122, 62, 46))
        d.text((x, 1000 + small + 55), "  ".join(f"{k} {r}" for k, r in table[v].items()), font=font(32), fill=(42, 38, 51))
    # the pixel icon itself, enlarged, so its pixels can be judged
    pix = Image.open(os.path.join(gen, "qr-icon-pixel.png"))
    tx = 1160
    d.text((tx, 1000), "4b at 1:1 module grid (zoom)", font=font(40), fill=(122, 62, 46))
    cx = pix.width // 2
    pix.crop((cx - 70, cx - 70, cx + 70, cx + 70)).resize((420, 420), Image.NEAREST).save(os.path.join(gen, "zoom.png"))
    out.paste(Image.open(os.path.join(gen, "zoom.png")), (tx, 1050))
    d.text((1660, 1000), "Tests (jsQR, exact URL):", font=font(40), fill=(122, 62, 46))
    d.text((1660, 1050), "full = 740 px\n150 / 100 = whole QR\n  downscaled to that width\nblur = Gaussian r 4 px\n  at full size", font=font(36), fill=(42, 38, 51))
    out.crop((0, 0, W, 1540)).save(os.path.join(HERE, "logo-options.png"), optimize=True)
    print("sheet written")


def poster(gen):
    """Variant 4a for the poster: 15 px per module, 4-module quiet zone, an 8-module badge (8/33 = 24 %)
    centred exactly; printed at 3.636 mm per module, the symbol is 12.0 cm."""
    global M
    M = 15
    base, n = qr_image(gen)
    badge = 8
    side = badge * M
    c0 = QUIET * M + (n * M - side) // 2
    room = (badge - 2) * M
    icon = Image.open(os.path.join(gen, "icon-256.png")).convert("RGBA").resize((room, room), Image.LANCZOS)
    ImageDraw.Draw(base).rectangle((c0, c0, c0 + side - 1, c0 + side - 1), fill=(255, 255, 255, 255))
    base.alpha_composite(icon, (c0 + M, c0 + M))
    base.convert("RGB").save(os.path.join(HERE, "gen", "qr-poster.png"))
    print("poster QR", base.size, "modules", n, f"badge {badge / n:.1%}")


if __name__ == "__main__":
    {"compose": compose, "sheet": sheet, "poster": poster}[sys.argv[1]](sys.argv[2])
