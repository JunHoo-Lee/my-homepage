"""
Pixel art for the DSF poster, composed from the game's own art and data.

  python3 -I gen.py bg              -> gen/bg.png (whole-poster sea + island, night blended into dawn)
  python3 -I gen.py sprites         -> gen/face-*.png, gen/sprite-*.png
  python3 -I gen.py frames FILE     -> gen/frame-<kind>-<w>x<h>.png for every window listed in FILE

Every image is composed at art resolution and enlarged with NEAREST by an integer
factor, so pixels stay square and crisp in the PDF.

Scale: one map art pixel = 0.7 mm on the poster. Interface art (frames, faces,
suspects) uses a UI pixel of 2 map pixels = 1.4 mm. Files are written at
0.2333 mm per image pixel (about 109 dpi): map art x3, UI art x6.
"""
import json
import os
import random
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
GEN = os.path.join(HERE, "gen")
PUB = os.path.join(ROOT, "public", "play", "dsf")

P_MM = 0.7  # map art pixel, mm
BG_W, BG_H = 2000, 1286  # poster in map art pixels
UP = 3  # map art pixel -> image pixels
UI_UP = 6  # UI art pixel -> image pixels
MX, MY = 664, 236  # where the 672 x 800 map sits on the poster, art px
TILE = 16

# ------------------------------------------------------------------ grades (engine/grade.ts)


def clamp(v):
    return 0 if v < 0 else 255 if v > 255 else int(round(v))


def g_night(c):
    r, g, b = c
    luma = 0.3 * r + 0.59 * g + 0.11 * b
    r += (luma - r) * 0.22
    g += (luma - g) * 0.22
    b += (luma - b) * 0.22
    return (0.36 * r + 6, 0.46 * g + 12, 0.6 * b + 44)


def g_lit(c):
    r, g, b = c
    return (r, 0.94 * g, 0.8 * b)


def g_dawn(c):
    r, g, b = c
    return (0.9 * r + 26, 0.82 * g + 18, 0.78 * b + 34)


GRADES = {"raw": lambda c: c, "night": g_night, "lit": g_lit, "dawn": g_dawn}


def grade_image(im, name):
    fn = GRADES[name]
    out = im.copy()
    px = out.load()
    cache = {}
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            k = (r, g, b)
            if k not in cache:
                cache[k] = tuple(clamp(v) for v in fn(k))
            px[x, y] = cache[k] + (a,)
    return out


def hex_rgb(h):
    n = int(h[1:], 16)
    return ((n >> 16) & 255, (n >> 8) & 255, n & 255)


# ------------------------------------------------------------------ the island (engine/render.ts)

DATA = None


def data():
    global DATA
    if DATA is None:
        with open(os.path.join(GEN, "map.json")) as f:
            DATA = json.load(f)
    return DATA


GRID = None  # the ground grid in use: the island by default, or the schematic's islet


def ground_at(x, y):
    G = GRID or data()["GROUND"]
    if x < 0 or y < 0 or y >= len(G) or x >= len(G[0]):
        return "~"
    return G[y][x]


def is_land(x, y):
    return ground_at(x, y) != "~"


def is_path(x, y):
    k = ground_at(x, y)
    return k == "=" or (x == 21 and k == "t")


def bake_island(sheet):
    """Ground, decals and every standing thing, in one RGBA layer of the map's size."""
    return bake_ground(sheet, things=True)


def bake_ground(sheet, things=False):
    D = data()
    A = D["ATLAS"]
    G = GRID or D["GROUND"]
    W, H = len(G[0]) * TILE, len(G) * TILE
    can = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    def blit(name, sx, sy, w, h, dx, dy):
        ax, ay = A[name][0], A[name][1]
        piece = sheet.crop((ax + sx, ay + sy, ax + sx + w, ay + sy + h))
        can.alpha_composite(piece, (int(dx), int(dy)))

    for y in range(len(G)):
        for x in range(len(G[0])):
            kind = ground_at(x, y)
            dx, dy = x * TILE, y * TILE
            if kind == "~":
                n, s, w, e = is_land(x, y - 1), is_land(x, y + 1), is_land(x - 1, y), is_land(x + 1, y)
                if n or s or w or e:
                    col = 0 if w else 2 if e else 1
                    row = 0 if n else 2 if s else 1
                    blit("pond", col * TILE, row * TILE, TILE, TILE, dx, dy)
                elif is_land(x + 1, y + 1):
                    blit("convex", 0, 0, TILE, TILE, dx, dy)
                elif is_land(x - 1, y + 1):
                    blit("convex", TILE, 0, TILE, TILE, dx, dy)
                elif is_land(x + 1, y - 1):
                    blit("convex", 0, TILE, TILE, TILE, dx, dy)
                elif is_land(x - 1, y - 1):
                    blit("convex", TILE, TILE, TILE, TILE, dx, dy)
                continue
            path = is_path(x, y)
            h1, h2 = D["HASH"][y][x]
            if not path and h1 < 0.38:
                blit("tufts", int(h2 * 4) * TILE, 0, TILE, TILE, dx, dy)
            else:
                blit("grass", 0, 0, TILE, TILE, dx, dy)
            if not path:
                continue
            half = TILE // 2
            for qy in range(2):
                for qx in range(2):
                    sx = 1 if qx else -1
                    sy = 1 if qy else -1
                    h = is_path(x + sx, y)
                    v = is_path(x, y + sy)
                    d = is_path(x + sx, y + sy)
                    if h and v and not d:
                        blit("dirtInner", (1 - qx) * TILE + qx * half, (1 - qy) * TILE + qy * half, half, half, dx + qx * half, dy + qy * half)
                    else:
                        col = 1 if h else 2 if qx else 0
                        row = 1 if v else 2 if qy else 0
                        blit("dirt", col * TILE + qx * half, row * TILE + qy * half, half, half, dx + qx * half, dy + qy * half)
    if not things:
        return can
    for dc in D["DECALS"]:
        blit(dc["sprite"], dc["frame"] * TILE, 0, TILE, TILE, dc["x"], dc["y"])
    for fp in D["FOOTPRINTS"]:
        w, h = A[fp["sprite"]][2], A[fp["sprite"]][3]
        blit(fp["sprite"], 0, 0, w, h, fp["x"], fp["y"])

    # standing things, in draw order
    items = []
    for thing in D["THINGS"]:
        for p in thing["parts"]:
            items.append(p)
        if thing.get("lamp"):
            lx, ly = thing["lamp"]
            items.append({"sprite": "lamp", "x": lx * TILE, "y": (ly - 1) * TILE, "foot": (ly + 1) * TILE})
        if thing.get("stand"):
            sx, sy = thing["stand"]
            items.append({"sprite": thing["id"] + "Stone", "x": sx * TILE, "y": sy * TILE - 2, "foot": (sy + 1) * TILE, "fw": 16})
    for parts in D["DECOR"]:
        items.extend(parts)
    for lx, ly in D["CAUSEWAY_LAMPS"]:
        items.append({"sprite": "lamp", "x": lx * TILE, "y": (ly - 1) * TILE, "foot": (ly + 1) * TILE})
    for px_, py_ in D["PLANTS"]:
        items.append({"sprite": "plant", "x": px_ * TILE, "y": py_ * TILE, "foot": (py_ + 1) * TILE, "fw": 16})
    sx, sy = D["SPAWN"]
    items.append({"sprite": "you", "x": sx * TILE, "y": sy * TILE - 3, "foot": (sy + 1) * TILE, "fw": 16, "fh": 16, "frame": 1})
    items.sort(key=lambda p: p["foot"])
    for p in items:
        ax, ay, aw, ah = A[p["sprite"]]
        fw = p.get("fw") or aw
        fh = p.get("fh") or ah
        frame = p.get("frame", 0) or 0
        sxo = frame * fw if p.get("fw") and p["sprite"] != "sprout0" else 0
        if p["sprite"] == "sprout0":
            fw, sxo = aw, 0
        syo = p.get("row", 0) * fh
        blit(p["sprite"], sxo, syo, fw, fh, p["x"], p["y"])
    return can


# ------------------------------------------------------------------ the sea (engine/sea.ts)

SEA_BASE = "#0e1226"
RAMP = ["#1c2240", "#2c345a", "#4a5270", "#7c8cb4", "#b8dce5", "#f2eaf1"]
DAWN_BASE = "#86a8c2"
DAWN_RAMP = ["#7fc7db", "#7fc7db", "#7fc7db", "#bfc6d4", "#bfc6d4", "#ffe3e8"]
RUNS = [1, 1, 2, 2, 3]
SIZE = 96


class Park:
    def __init__(self, seed):
        self.s = seed

    def __call__(self):
        self.s = (self.s * 16807) % 2147483647
        return self.s / 2147483647


def pattern(rnd, density, bright, ramp):
    im = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    px = im.load()
    cols = [hex_rgb(c) + (255,) for c in ramp]
    for y in range(SIZE):
        scan = y % 3 == 2
        x = 0
        while x < SIZE:
            run = RUNS[int(rnd() * len(RUNS))]
            if rnd() < density:
                u = rnd()
                step = 0 if u < 0.3 else 1 if u < 0.58 else 2 if u < 0.8 else 3 if u < (0.87 if bright else 0.93) else 4 if u < (0.95 if bright else 0.985) else 5
                if scan and step > 0:
                    step -= 1
                for i in range(min(run, SIZE - x)):
                    px[x + i, y] = cols[step]
            x += run
    return im


def tiled(tile, w, h, ox=0, oy=0):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for y in range(-oy, h, SIZE):
        for x in range(-ox, w, SIZE):
            im.paste(tile, (x, y), tile)
    return im


def sea(base, ramp, thin, seed, land_alpha):
    rnd = Park(seed)
    deep = [pattern(rnd, 0.1 * thin, False, ramp) for _ in range(3)]
    surf = pattern(rnd, 0.45 * thin, True, ramp)
    im = Image.new("RGBA", (BG_W, BG_H), hex_rgb(base) + (255,))
    # three re-rolls of the calm pattern, offset, so the 96 px repeat does not read
    layer = tiled(deep[0], BG_W, BG_H)
    im.alpha_composite(layer)
    # surf near the coast, with the engine's three stepped alphas, dithered
    surf_l = tiled(surf, BG_W, BG_H, 40, 0)
    mask = surf_mask(land_alpha)
    im.paste(surf_l, (0, 0), mask)
    return im


def surf_mask(land):
    """land: L image (BG size), 255 where land is drawn. Returns L mask of surf pixels:
    the engine's stepped alphas (1.0 under 4 px, 0.6 under 10, 0.3 under 18), ordered-dithered."""
    from PIL import ImageFilter

    x0, y0 = MX - 24, MY - 24
    crop = land.crop((x0, y0, x0 + 672 + 48, y0 + 800 + 48))
    grown = {}
    cur = crop
    for d in range(1, 19):
        cur = cur.filter(ImageFilter.MaxFilter(3))
        grown[d] = cur
    w, h = crop.size
    m = Image.new("L", (w, h), 0)
    mp = m.load()
    g4, g10, g18 = grown[4].load(), grown[10].load(), grown[18].load()
    for y in range(h):
        for x in range(w):
            a = 255 if g4[x, y] else 153 if g10[x, y] else 77 if g18[x, y] else 0
            if a and BAYER4[y % 4][x % 4] * 16 + 8 < a:
                mp[x, y] = 255
    full = Image.new("L", land.size, 0)
    full.paste(m, (x0, y0))
    return full


BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
BAYER8 = [
    [0, 32, 8, 40, 2, 34, 10, 42],
    [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38],
    [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41],
    [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37],
    [63, 31, 55, 23, 61, 29, 53, 21],
]

# night -> dawn, left to right, in art px of the poster
# a narrow band (5 map tiles) over the left moat, so the door's islet stays clean dawn
BLEND_X0, BLEND_X1 = 856, 936


def lamp_points():
    D = data()
    pts = [t["lamp"] for t in D["THINGS"] if t.get("lamp")] + D["CAUSEWAY_LAMPS"]
    return [(MX + x * TILE + 8, MY + (y - 1) * TILE + 6) for x, y in pts]


def make_bg():
    atlas = Image.open(os.path.join(PUB, "world", "atlas.png")).convert("RGBA")
    island = {g: bake_island(grade_image(atlas, g)) for g in ("night", "lit", "dawn")}

    land = Image.new("L", (BG_W, BG_H), 0)
    land.paste(island["dawn"].getchannel("A"), (MX, MY))
    land = land.point(lambda a: 255 if a > 0 else 0)

    night = sea(SEA_BASE, RAMP, 1, 20261, land)
    dawn = sea(DAWN_BASE, DAWN_RAMP, 0.3, 4242, land)

    # night: lanterns light a stepped disc around each lamp with the lit grade
    lit_layer = Image.new("RGBA", (BG_W, BG_H), (0, 0, 0, 0))
    lit_layer.paste(island["lit"], (MX, MY))
    light = Image.new("L", (BG_W, BG_H), 0)
    lp = light.load()
    for cx, cy in lamp_points():
        for r, a in ((40, 70), (32, 140), (24, 255)):
            for y in range(cy - r, cy + r + 1):
                for x in range(cx - r, cx + r + 1):
                    if 0 <= x < BG_W and 0 <= y < BG_H and ((x - cx) ** 2 + ((y - cy) * 1.15) ** 2) <= r * r:
                        if BAYER4[y % 4][x % 4] * 16 + 8 < a:
                            lp[x, y] = 255
    isl_n = Image.new("RGBA", (BG_W, BG_H), (0, 0, 0, 0))
    isl_n.paste(island["night"], (MX, MY))
    isl_n = Image.composite(lit_layer, isl_n, light)
    night.alpha_composite(isl_n)

    isl_d = Image.new("RGBA", (BG_W, BG_H), (0, 0, 0, 0))
    isl_d.paste(island["dawn"], (MX, MY))
    dawn.alpha_composite(isl_d)

    # ordered-dither blend, column by column, in 2 x 2 cells
    mask = Image.new("L", (BG_W, BG_H), 0)
    mp = mask.load()
    for y in range(BG_H):
        for x in range(BG_W):
            t = (x - BLEND_X0) / (BLEND_X1 - BLEND_X0)
            thr = (BAYER4[y % 4][x % 4] + 0.5) / 16
            if t >= 1 or (t > 0 and thr < t):
                mp[x, y] = 255
    out = Image.composite(dawn, night, mask).convert("RGB")
    out = out.resize((BG_W * UP, BG_H * UP), Image.NEAREST)
    out.save(os.path.join(GEN, "bg.png"), optimize=True)
    print("bg", out.size)


# ------------------------------------------------------------------ sprites and faces


def make_sprites():
    faces = Image.open(os.path.join(PUB, "ui", "faces.png")).convert("RGBA")
    names = ["you", "mote", "prompter", "bookkeeper", "copyist", "artist"]
    for i, n in enumerate(names):
        f = faces.crop((i * 38, 0, i * 38 + 38, 38))
        f.resize((38 * UI_UP, 38 * UI_UP), Image.NEAREST).save(os.path.join(GEN, f"face-{n}.png"))
    atlas = Image.open(os.path.join(PUB, "world", "atlas.png")).convert("RGBA")
    A = data()["ATLAS"]
    for n in ["prompter", "bookkeeper", "copyist", "artist"]:
        for suffix in ("", "Stone"):
            ax, ay, _, _ = A[n + suffix]
            s = atlas.crop((ax, ay, ax + 16, ay + 16))
            s.resize((16 * UI_UP, 16 * UI_UP), Image.NEAREST).save(os.path.join(GEN, f"sprite-{n}{suffix}.png"))
    for n in ("doorClosed", "lamp"):
        ax, ay, w, h = A[n]
        s = atlas.crop((ax, ay, ax + w, ay + h))
        s.resize((w * UI_UP, h * UI_UP), Image.NEAREST).save(os.path.join(GEN, f"sprite-{n}.png"))
    print("sprites ok")


# ------------------------------------------------------------------ 9-slice window frames


def frame_art(kind):
    src = Image.open(os.path.join(PUB, "ui", f"win-{kind}.png")).convert("RGBA")
    # the file is 12 x 12 art enlarged 8 times; sample block centres
    art = Image.new("RGBA", (12, 12))
    for y in range(12):
        for x in range(12):
            art.putpixel((x, y), src.getpixel((x * 8 + 4, y * 8 + 4)))
    return art


def make_frame(kind, w, h):
    """w, h in UI pixels. Corners 4 x 4, edges stretched by repeating the middle."""
    art = frame_art(kind)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    B = 4

    def src(x, y):
        sx = x if x < B else (11 - (w - 1 - x)) if x >= w - B else B + (x - B) % 4
        sy = y if y < B else (11 - (h - 1 - y)) if y >= h - B else B + (y - B) % 4
        return art.getpixel((sx, sy))

    for y in range(h):
        for x in range(w):
            im.putpixel((x, y), src(x, y))
    return im.resize((w * UI_UP, h * UI_UP), Image.NEAREST)


def make_frames(path):
    with open(path) as f:
        wins = json.load(f)
    done = set()
    for win in wins:
        key = (win["kind"], win["w"], win["h"])
        if key in done:
            continue
        done.add(key)
        out = os.path.join(GEN, f"frame-{win['kind']}-{win['w']}x{win['h']}.png")
        if not os.path.exists(out):
            make_frame(*key).save(out, optimize=True)
    print("frames", len(done))


# ------------------------------------------------------------------ clue 3: the paper's functor figure, redrawn

SCH_W, SCH_H = 580, 124  # art px (0.7 mm): upper floor 0..32, ground floor 60..124
SCH_GRID = [
    "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
    "~~~~.==.........==.~~~~~~~~~~~~~~~~~",
    "~~~~.==.........==.~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
]
SCH = {"ds": (6 * TILE, 60 + 24), "dt": (17 * TILE, 60 + 24), "sea": (470, 96), "lamp": (330, 0), "far": (500, 0)}


def line(px, a, b, col, dash=0):
    (x0, y0), (x1, y1) = a, b
    n = max(abs(x1 - x0), abs(y1 - y0))
    for i in range(n + 1):
        if dash and (i // dash) % 2:
            continue
        x = round(x0 + (x1 - x0) * i / n)
        y = round(y0 + (y1 - y0) * i / n)
        px[x, y] = col


def make_schematic():
    global GRID
    atlas = Image.open(os.path.join(PUB, "world", "atlas.png")).convert("RGBA")
    A = data()["ATLAS"]
    im = Image.new("RGBA", (SCH_W, SCH_H), (0, 0, 0, 0))
    # upper floor: function space, a slate plane with a pixel border
    up = Image.new("RGBA", (SCH_W, 32), hex_rgb("#1b1f2e") + (255,))
    for x in range(SCH_W):
        up.putpixel((x, 0), hex_rgb("#4a5270") + (255,))
        up.putpixel((x, 31), hex_rgb("#4a5270") + (255,))
    for y in range(32):
        up.putpixel((0, y), hex_rgb("#4a5270") + (255,))
        up.putpixel((SCH_W - 1, y), hex_rgb("#4a5270") + (255,))
    im.alpha_composite(up, (0, 0))
    # ground floor: a patch of static sea with a small islet (the manifold), the game's own tiles
    rnd = Park(77)
    sea_t = pattern(rnd, 0.16, False, RAMP)
    ground = Image.new("RGBA", (SCH_W, 64), hex_rgb(SEA_BASE) + (255,))
    ground.alpha_composite(tiled(sea_t, SCH_W, 64))
    GRID = SCH_GRID
    islet = bake_ground(atlas)
    GRID = None
    ground.alpha_composite(islet.crop((0, 0, min(SCH_W, islet.width), 64)))
    im.alpha_composite(ground, (0, 60))
    px = im.load()
    # one glowing point of static out in the sea
    sx, sy = SCH["sea"]
    gx, gy, gw, gh = A["glow0"]
    glow = atlas.crop((gx, gy, gx + gw, gy + gh))
    im.alpha_composite(glow, (sx - 3, sy - 3))
    # the trained model: a lit lamp on the upper floor; elsewhere, an unlit one
    lx, ly = SCH["lamp"]
    ax, ay, aw, ah = A["lamp"]
    im.alpha_composite(atlas.crop((ax, ay + 4, ax + aw, ay + 32)), (lx, ly + 2))
    fx, fy = SCH["far"]
    ax, ay, aw, ah = A["lampOff"]
    im.alpha_composite(atlas.crop((ax, ay + 4, ax + aw, ay + 32)), (fx, fy + 2))
    px = im.load()
    gold, rust = hex_rgb("#ffe18d") + (255,), hex_rgb("#965340") + (255,)
    top = (lx + 8, 30)
    for k in ("ds", "dt"):
        x, y = SCH[k]
        line(px, (x, y), top, rust)
        line(px, (x + 1, y), (top[0] + 1, top[1]), rust)
    # the sea point lifts somewhere else
    line(px, (sx, sy - 4), (fx + 8, 30), gold, dash=3)
    line(px, (sx + 1, sy - 4), (fx + 9, 30), gold, dash=3)
    im.resize((SCH_W * UP, SCH_H * UP), Image.NEAREST).save(os.path.join(GEN, "schematic.png"), optimize=True)
    print("schematic", im.size)


if __name__ == "__main__":
    os.makedirs(GEN, exist_ok=True)
    cmd = sys.argv[1]
    if cmd == "bg":
        make_bg()
    elif cmd == "sprites":
        make_sprites()
        make_schematic()
    elif cmd == "frames":
        make_frames(sys.argv[2])
