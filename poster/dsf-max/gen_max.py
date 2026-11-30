"""
Extra art for the HYPER-MAXIMALIST variant of the DSF poster.

  python3 -I gen_max.py island   -> gen/island.png   the island alone (transparent sea), saturated, x3
  python3 -I gen_max.py bg       -> gen/galaxy.jpg   galaxy, Milky Way, nebula, lightning, bokeh, coins, confetti
  python3 -I gen_max.py beasts   -> gen/beast-*.png  guardians and the crowned mascot, pixel art x8 (NEAREST)

The guardians are recoloured and re-assembled sprites from the CC0 Ninja Adventure pack
(set NINJA to the pack folder); the island and the robot come from the game's own atlas.
"""
import math
import os
import random
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen  # noqa: E402  (the original poster's pixel-art module, copied alongside)

GEN = os.path.join(HERE, "gen")
NINJA = os.environ.get(
    "NINJA",
    "/tmp/claude-0/-home-user-my-homepage/1c5632bf-5a56-54d7-b2e6-be41c2a451f6/scratchpad/assets-candidates/ninja-adventure/x/Ninja Adventure - Asset Pack",
)
OUTLINE = (20, 27, 27, 255)


def npack(*p):
    return Image.open(os.path.join(NINJA, *p)).convert("RGBA")


# ------------------------------------------------------------------ helpers


def boost(im, sat=1.45, con=1.12):
    a = np.asarray(im).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3:]
    l = rgb.mean(axis=2, keepdims=True)
    rgb = l + (rgb - l) * sat
    rgb = (rgb - 128) * con + 128
    return Image.fromarray(np.concatenate([np.clip(rgb, 0, 255), al], 2).astype(np.uint8), "RGBA")


def ramp_map(im, stops, keep_dark=True):
    """Gradient-map every opaque pixel by luminance onto the colour stops (keeps the dark outline)."""
    out = im.copy()
    px = out.load()
    st = [np.array(s, np.float32) for s in stops]
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a == 0 or (keep_dark and (r, g, b) in ((20, 27, 27), (0, 0, 0))):
                continue
            l = (0.3 * r + 0.59 * g + 0.11 * b) / 255
            t = l * (len(st) - 1)
            i = min(int(t), len(st) - 2)
            c = st[i] + (st[i + 1] - st[i]) * (t - i)
            px[x, y] = tuple(int(v) for v in c) + (a,)
    return out


def recolor(im, table):
    out = im.copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            p = px[x, y]
            if p[:3] in table:
                px[x, y] = table[p[:3]] + (p[3],)
    return out


def cut_bg(im, bg=(20, 27, 27)):
    """Remove the faceset's dark backdrop by flood fill from the border, then re-draw a 1 px outline."""
    im = im.copy()
    w, h = im.size
    px = im.load()
    seen = set()
    stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    while stack:
        x, y = stack.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h):
            continue
        seen.add((x, y))
        if px[x, y][:3] != bg:
            continue
        px[x, y] = (0, 0, 0, 0)
        stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return outline(im)


def outline(im, col=OUTLINE):
    w, h = im.size
    out = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0))
    a = im.getchannel("A").point(lambda v: 255 if v else 0)
    big = Image.new("L", (w + 2, h + 2), 0)
    big.paste(a, (1, 1))
    big = big.filter(ImageFilter.MaxFilter(3))
    out.paste(Image.new("RGBA", out.size, col), (0, 0), big)
    out.alpha_composite(im, (1, 1))
    return out


def up(im, k=8):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


GOLD = [(40, 16, 0), (120, 58, 0), (205, 130, 10), (255, 196, 40), (255, 236, 130), (255, 255, 235)]
ICE = [(30, 40, 70), (110, 130, 170), (190, 210, 235), (240, 246, 255), (255, 255, 255)]


# ------------------------------------------------------------------ the island alone


def make_island():
    atlas = Image.open(os.path.join(gen.PUB, "world", "atlas.png")).convert("RGBA")
    isl = gen.bake_island(gen.grade_image(atlas, "lit"))
    isl = boost(isl, 1.5, 1.1)
    # the moat inside the island: transparent pixels not reachable from outside become cosmic water
    w, h = isl.size
    a = np.asarray(isl.getchannel("A")) > 0
    outside = np.zeros_like(a)
    from collections import deque
    q = deque([(0, 0)])
    outside[0, 0] = True
    while q:
        y, x = q.popleft()
        for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= yy < h and 0 <= xx < w and not outside[yy, xx] and not a[yy, xx]:
                outside[yy, xx] = True
                q.append((yy, xx))
    moat = ~a & ~outside
    rng = np.random.default_rng(7)
    yy, xx = np.mgrid[0:h, 0:w]
    water = np.zeros((h, w, 4), np.uint8)
    t = (np.sin(xx / 9.0 + yy / 13.0) + 1) / 2
    water[..., 0] = (30 + 60 * t).astype(np.uint8)
    water[..., 1] = (10 + 30 * (1 - t)).astype(np.uint8)
    water[..., 2] = (110 + 80 * t).astype(np.uint8)
    water[..., 3] = 255
    spark = rng.random((h, w)) < 0.012
    water[spark] = (255, 240, 170, 255)
    spark2 = rng.random((h, w)) < 0.006
    water[spark2] = (140, 240, 255, 255)
    arr = np.asarray(isl).copy()
    arr[moat] = water[moat]
    isl = Image.fromarray(arr, "RGBA")
    isl = isl.resize((isl.width * gen.UP, isl.height * gen.UP), Image.NEAREST)
    isl.save(os.path.join(GEN, "island.png"), optimize=True)
    print("island", isl.size)


# ------------------------------------------------------------------ the cosmos


def make_bg():
    rng = np.random.default_rng(2026)
    random.seed(2026)
    W, H = 5600, 3600  # 0.25 mm per px, 101.6 dpi
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cx, cy = 700 * 4, 440 * 4  # island centre

    def noise(scale, seed):
        r = np.random.default_rng(seed)
        small = Image.fromarray((r.random((max(2, H // scale), max(2, W // scale))) * 255).astype(np.uint8))
        return np.asarray(small.resize((W, H), Image.BICUBIC)).astype(np.float32) / 255

    n1 = noise(400, 1) * 0.55 + noise(160, 2) * 0.3 + noise(60, 3) * 0.15
    n2 = noise(300, 4) * 0.6 + noise(90, 5) * 0.4
    n3 = noise(500, 6) * 0.7 + noise(120, 7) * 0.3
    img = np.zeros((H, W, 3), np.float32)
    # deep base: violet top, indigo, magenta glow bottom
    t = yy / H
    img += np.stack([40 + 60 * t, 8 + 10 * t, 70 + 30 * (1 - t)], 2)
    # nebulae in hot colours
    def cloud(n, lo, col, gain):
        m = np.clip((n - lo) / (1 - lo), 0, 1) ** 1.6 * gain
        return m[..., None] * np.array(col, np.float32)

    img += cloud(n1, 0.45, (255, 30, 190), 0.9)
    img += cloud(n2, 0.5, (30, 190, 255), 0.85)
    img += cloud(n3, 0.52, (255, 140, 20), 0.7)
    img += cloud(1 - n1, 0.58, (130, 40, 255), 1.0)
    # the Milky Way: a bright diagonal band through the island
    ang = math.radians(-24)
    d = ((xx - cx) * math.sin(ang) + (yy - cy) * math.cos(ang)) / 520
    band = np.exp(-d * d) * (0.65 + 0.7 * noise(70, 8))
    lane = np.exp(-((d + 0.12 + 0.25 * (noise(220, 9) - 0.5)) ** 2) / 0.02) * 0.6
    img += (band * (1 - lane))[..., None] * np.array([255, 220, 250], np.float32) * 0.45
    # core glow behind the island
    r2 = ((xx - cx) ** 2 + ((yy - cy) * 1.2) ** 2) / (1500**2)
    img += np.exp(-r2 * 2.2)[..., None] * np.array([255, 190, 70], np.float32) * 0.6
    img = 255 * (1 - np.exp(-img / 170))  # filmic shoulder: saturated, never blown out
    im = Image.fromarray(img.astype(np.uint8), "RGB")
    del img, xx, yy

    # stars, thick inside the band
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(lay)
    bandimg = Image.fromarray((np.clip(band, 0, 1) * 255).astype(np.uint8))
    bp = bandimg.load()
    n = 0
    while n < 52000:
        x, y = random.randrange(W), random.randrange(H)
        if random.random() > 0.18 + bp[x, y] / 255 * 0.9:
            continue
        n += 1
        c = random.choice([(255, 255, 255), (255, 240, 200), (200, 230, 255), (255, 200, 240), (255, 255, 180)])
        s = random.choice([1, 1, 1, 2, 2, 3])
        dr.ellipse((x - s / 2, y - s / 2, x + s / 2, y + s / 2), fill=c + (random.randrange(150, 256),))
    im.paste(lay, (0, 0), lay)

    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    # bokeh discs
    for _ in range(320):
        x, y, r = random.randrange(W), random.randrange(H), random.randrange(14, 90)
        c = random.choice([(255, 60, 180), (60, 220, 255), (255, 210, 60), (160, 90, 255), (90, 255, 160), (255, 120, 60)])
        k = random.uniform(0.18, 0.42)
        gd.ellipse((x - r, y - r, x + r, y + r), fill=tuple(int(v * k) for v in c))
    glow = glow.filter(ImageFilter.GaussianBlur(5))
    im = ImageChops.add(im, glow)

    # four-point sparkle stars with glow
    sp = Image.new("RGB", (W, H), (0, 0, 0))
    sd = ImageDraw.Draw(sp)
    for _ in range(700):
        x, y = random.randrange(W), random.randrange(H)
        L = random.choice([10, 14, 20, 28, 40, 60, 90])
        c = random.choice([(255, 255, 255), (255, 240, 170), (190, 240, 255), (255, 200, 255)])
        w = max(1, L // 14)
        sd.polygon([(x - L, y), (x - w, y - w), (x, y - L), (x + w, y - w), (x + L, y), (x + w, y + w), (x, y + L), (x - w, y + w)], fill=c)
    im = ImageChops.add(im, sp.filter(ImageFilter.GaussianBlur(6)))
    im = ImageChops.add(im, sp)

    # lightning: fractal bolts with a violet glow
    bolts = Image.new("RGB", (W, H), (0, 0, 0))
    bd = ImageDraw.Draw(bolts)

    def bolt(x0, y0, x1, y1, disp, width, depth=0):
        if depth > 9 or (abs(x1 - x0) + abs(y1 - y0)) < 12:
            bd.line((x0, y0, x1, y1), fill=(255, 255, 255), width=width)
            return
        mx = (x0 + x1) / 2 + random.uniform(-disp, disp)
        my = (y0 + y1) / 2 + random.uniform(-disp, disp)
        bolt(x0, y0, mx, my, disp / 2, width, depth + 1)
        bolt(mx, my, x1, y1, disp / 2, width, depth + 1)
        if depth < 4 and random.random() < 0.35:
            a = math.atan2(y1 - y0, x1 - x0) + random.uniform(-0.9, 0.9)
            L = math.hypot(x1 - x0, y1 - y0) * 0.6
            bolt(mx, my, mx + math.cos(a) * L, my + math.sin(a) * L, disp / 2, max(2, width - 3), depth + 2)

    for (x0, y0, x1, y1) in [(1900, 700, 1700, 2000), (3800, 700, 4100, 2100), (1800, 2400, 2600, 3100), (4000, 2500, 3200, 3150),
                             (2300, 650, 2800, 1000), (3500, 650, 3000, 1050), (1750, 1200, 2100, 2600), (4000, 1100, 3700, 2700)]:
        bolt(x0, y0, x1, y1, 260, 9)
    g1 = bolts.filter(ImageFilter.GaussianBlur(30))
    g1 = Image.merge("RGB", [c.point(lambda v, k=k: min(255, int(v * k))) for c, k in zip(g1.split(), (3.0, 1.6, 4.0))])
    im = ImageChops.add(im, g1)
    im = ImageChops.add(im, bolts.filter(ImageFilter.GaussianBlur(6)))
    im = ImageChops.add(im, bolts)

    # coins raining and confetti
    coin = Image.new("RGBA", (12, 12), (0, 0, 0, 0))
    cdr = ImageDraw.Draw(coin)
    cdr.ellipse((0, 0, 11, 11), fill=(120, 60, 0, 255))
    cdr.ellipse((1, 1, 10, 10), fill=(255, 196, 30, 255))
    cdr.ellipse((3, 3, 8, 8), fill=(230, 150, 10, 255))
    cdr.rectangle((5, 4, 6, 7), fill=(255, 240, 150, 255))
    cdr.point([(3, 2), (2, 3)], fill=(255, 255, 230, 255))
    cl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for _ in range(300):
        k = random.choice([4, 5, 6, 7, 9])
        c = coin.resize((coin.width * k, coin.height * k), Image.NEAREST)
        cl.alpha_composite(c, (random.randrange(-40, W), random.randrange(-40, H)))
    cd = ImageDraw.Draw(cl)
    for _ in range(2000):
        x, y = random.randrange(W), random.randrange(H)
        a = random.uniform(0, math.pi)
        L, w = random.randrange(14, 34), random.randrange(6, 12)
        c = random.choice([(255, 40, 120), (40, 220, 255), (255, 230, 40), (120, 255, 80), (190, 80, 255), (255, 140, 30), (255, 255, 255)])
        pts = [(x + math.cos(a) * L - math.sin(a) * w, y + math.sin(a) * L + math.cos(a) * w), (x + math.cos(a) * L + math.sin(a) * w, y + math.sin(a) * L - math.cos(a) * w),
               (x - math.cos(a) * L + math.sin(a) * w, y - math.sin(a) * L - math.cos(a) * w), (x - math.cos(a) * L - math.sin(a) * w, y - math.sin(a) * L + math.cos(a) * w)]
        cd.polygon(pts, fill=c + (255,))
    im = im.convert("RGBA")
    im.alpha_composite(cl)
    im.convert("RGB").save(os.path.join(GEN, "galaxy.jpg"), quality=88, subsampling=0)
    print("galaxy", im.size)


# ------------------------------------------------------------------ guardians and the mascot


def make_beasts():
    K = 8
    face_lion = npack("Actor", "Animal", "Lion", "FacesetYellow.png")
    # golden lion: the whole head mapped onto a gold ramp, eyes kept
    lion = ramp_map(face_lion, GOLD)
    lion = recolor(lion, {(255, 255, 255): (255, 255, 255)})
    up(cut_bg(lion), K).save(os.path.join(GEN, "beast-lion.png"))

    # white tiger: the same head type in ice-white, with black stripes and blue eyes
    tig = ramp_map(face_lion, ICE)
    px = tig.load()
    stripes = [
        # forehead
        (17, 12), (17, 13), (17, 14), (19, 11), (19, 12), (19, 13), (19, 14), (19, 15), (21, 12), (21, 13), (21, 14),
        (15, 13), (23, 13), (14, 15), (24, 15),
        # cheeks
        (9, 23), (10, 23), (11, 24), (9, 26), (10, 26), (11, 26), (27, 24), (28, 23), (29, 23), (27, 26), (28, 26), (29, 26),
        # mane
        (6, 14), (7, 15), (8, 16), (5, 19), (6, 20), (31, 14), (30, 15), (29, 16), (32, 19), (31, 20), (12, 8), (13, 9), (25, 8), (24, 9),
        (6, 26), (7, 27), (31, 26), (30, 27), (12, 33), (13, 32), (25, 33), (24, 32), (18, 6), (19, 7), (20, 6),
    ]
    for x, y in stripes:
        if px[x, y][3] and px[x, y][:3] != (20, 27, 27):
            px[x, y] = (24, 24, 40, 255)
    for y in range(17, 23):
        for x in range(8, 31):
            if px[x, y][:3] == (255, 255, 255):
                px[x, y] = (90, 210, 255, 255)
    up(cut_bg(tig), K).save(os.path.join(GEN, "beast-tiger.png"))

    # goddess: golden hair, a jewelled diadem in place of the flower
    prin = npack("Actor", "Character", "Princess", "Faceset.png")
    pp = prin.load()
    hair = {(73, 65, 70), (56, 52, 64), (64, 57, 66), (80, 70, 75)}
    cols = {}
    for y in range(38):
        for x in range(38):
            cols[pp[x, y][:3]] = cols.get(pp[x, y][:3], 0) + 1
    # every dark, desaturated, non-outline colour above the chin is hair
    for y in range(38):
        for x in range(38):
            r, g, b, a = pp[x, y]
            if (r, g, b) == (20, 27, 27):
                continue
            l = 0.3 * r + 0.59 * g + 0.11 * b
            if l < 80 and max(r, g, b) - min(r, g, b) < 30:
                t = l / 80
                pp[x, y] = (int(200 + 55 * t), int(130 + 100 * t), int(10 + 60 * t), a)
            elif (r, g, b) in ((224, 57, 76), (143, 62, 86), (190, 50, 70)) or (r > 180 and g < 90 and b < 110 and y < 14):
                pp[x, y] = (255, 50, 140, a)  # the flower becomes a ruby
            elif y < 12 and r > 200 and g > 150 and b < 140:
                pp[x, y] = (255, 255, 200, a)
    # diadem across the brow
    dia = ["....X.....X.....X....", "...XYX...XYX...XYX...", "XXXYRYXXXYBYXXXYRYXXX", "YYYYYYYYYYYYYYYYYYYYY"]
    pal = {"X": (120, 60, 0, 255), "Y": (255, 214, 60, 255), "R": (255, 40, 110, 255), "B": (60, 220, 255, 255)}
    for j, row in enumerate(dia):
        for i, c in enumerate(row):
            if c in pal:
                pp[9 + i, 12 + j] = pal[c]
    up(boost(cut_bg(prin), 1.3, 1.05), K).save(os.path.join(GEN, "beast-goddess.png"))

    # dragon: the boss's head, wings and body re-coloured crimson and gold and assembled anew
    tab = {
        (86, 134, 76): (150, 0, 40), (116, 163, 52): (230, 20, 60), (173, 188, 58): (255, 90, 70),
        (252, 226, 202): (255, 246, 170), (200, 150, 107): (240, 170, 30), (255, 173, 93): (255, 215, 60),
        (228, 109, 58): (255, 160, 20), (143, 62, 86): (120, 0, 60), (224, 57, 76): (60, 255, 220),
    }
    part = lambda n: recolor(npack("Actor", "Boss", "DragonGreen", n), tab)
    head, wing, b1, b2, end = part("Head.png"), part("Wing.png"), part("Body1.png"), part("Body2.png"), part("BodyEnd.png")
    can = Image.new("RGBA", (210, 140), (0, 0, 0, 0))
    can.alpha_composite(wing.transpose(Image.FLIP_LEFT_RIGHT), (36, 0))
    can.alpha_composite(wing, (117, 0))
    can.alpha_composite(end.rotate(90, expand=True), (2, 92))
    chain = [(30, 92), (48, 96), (66, 94), (82, 86), (94, 74), (96, 60)]
    for i, (bx, by) in enumerate(chain):
        can.alpha_composite(b1 if i % 2 else b2, (bx, by))
    can.alpha_composite(head, (84, 22))
    can = can.crop(can.getbbox())
    up(can, K).save(os.path.join(GEN, "beast-dragon.png"))

    # golden wings for everyone (the dragon wing in gold), left and right
    gw = ramp_map(npack("Actor", "Boss", "DragonGreen", "Wing.png"), GOLD)
    up(gw, K).save(os.path.join(GEN, "wing-r.png"))
    up(gw.transpose(Image.FLIP_LEFT_RIGHT), K).save(os.path.join(GEN, "wing-l.png"))

    # the mascot: the game's robot, crowned
    atlas = Image.open(os.path.join(gen.PUB, "world", "atlas.png")).convert("RGBA")
    bot = atlas.crop((0, 0, 16, 16))
    can = Image.new("RGBA", (16, 24), (0, 0, 0, 0))
    can.alpha_composite(bot, (0, 8))
    crown = ["..Y...Y...Y..", ".YRY.YBY.YRY.", ".YYYYYYYYYYY.", ".YWYYYRYYYWY.", ".YYYYYYYYYYY."]
    cp = {"Y": (255, 205, 40, 255), "R": (255, 40, 110, 255), "B": (60, 220, 255, 255), "W": (255, 255, 230, 255)}
    for j, row in enumerate(crown):
        for i, c in enumerate(row):
            if c in cp:
                can.putpixel((1 + i, 3 + j), cp[c])
    up(outline(can), K).save(os.path.join(GEN, "beast-robot.png"))

    # a trophy and a treasure chest from the pack, gold boosted
    up(outline(npack("Items", "Treasure", "GoldCup.png")), 16).save(os.path.join(GEN, "item-cup.png"))
    up(outline(npack("Items", "Treasure", "BigTreasureChest.png")), 8).save(os.path.join(GEN, "item-chest.png"))
    up(outline(npack("Items", "Treasure", "GoldCoin.png")), 12).save(os.path.join(GEN, "item-coin.png"))
    print("beasts ok")


if __name__ == "__main__":
    os.makedirs(GEN, exist_ok=True)
    {"island": make_island, "bg": make_bg, "beasts": make_beasts}[sys.argv[1]]()
