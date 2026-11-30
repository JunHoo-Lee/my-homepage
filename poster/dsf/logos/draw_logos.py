#!/usr/bin/env python3
"""Hand-authored pixel art of the MIPAL and SNU logos for the DSF poster.

Every pixel is decided here: letter strokes are explicit line lists, curves are
hand-drawn concentric quarter blocks, the emblem parts are character grids and
diagonal bands with hand-chosen limits.  The reference images are NOT read by
this script (except to paste them, untouched, beside the art in the contact
sheet).  PIL is used only to write PNGs.

    python3 -I draw_logos.py
"""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))

BLUE = (0, 45, 134)        # MIPAL
NAVY = (29, 44, 84)        # SNU
CHALK = (240, 233, 242)    # poster chalk white  #f0e9f2
LINE = (20, 27, 27)        # sprite outline      #141b1b
PAPER = (241, 233, 220)    # #f1e9dc
NIGHT = (16, 21, 49)       # #101531


class Art:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.p = [[0] * w for _ in range(h)]

    def set(s, x, y, v=1):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.p[y][x] = v

    def get(s, x, y):
        return s.p[y][x] if 0 <= x < s.w and 0 <= y < s.h else 0

    def hline(s, y, x0, x1, v=1):
        for x in range(min(x0, x1), max(x0, x1) + 1):
            s.set(x, y, v)

    def vline(s, x, y0, y1, v=1):
        for y in range(min(y0, y1), max(y0, y1) + 1):
            s.set(x, y, v)

    def rect(s, x0, y0, x1, y1, v=1):
        for y in range(y0, y1 + 1):
            s.hline(y, x0, x1, v)

    def frame(s, x0, y0, x1, y1, v=1):
        s.hline(y0, x0, x1, v); s.hline(y1, x0, x1, v)
        s.vline(x0, y0, y1, v); s.vline(x1, y0, y1, v)

    def grid(s, rows, ox, oy, ink='#', hole=None, fx=False, fy=False):
        """Stamp a character grid. chars in `ink` -> 1, chars in `hole` -> 0."""
        n, m = len(rows), max(len(r) for r in rows)
        for r, row in enumerate(rows):
            for c, ch in enumerate(row):
                x = ox + (m - 1 - c if fx else c)
                y = oy + (n - 1 - r if fy else r)
                if ch in ink:
                    s.set(x, y, 1)
                elif hole and ch in hole:
                    s.set(x, y, 0)

    def despeckle(s, n=3):
        """Remove leftover crumbs (8-connected pieces of n pixels or fewer)
        that the knock-outs can leave behind."""
        seen = set()
        for p in s.ink():
            if p in seen:
                continue
            comp, stack = [], [p]
            seen.add(p)
            while stack:
                x, y = stack.pop(); comp.append((x, y))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        q = (x + dx, y + dy)
                        if q not in seen and s.get(*q):
                            seen.add(q); stack.append(q)
            if len(comp) <= n:
                for q in comp:
                    s.set(*q, 0)

    def ink(s):
        return {(x, y) for y in range(s.h) for x in range(s.w) if s.p[y][x]}

    def paint(s, other):
        """Lay `other` on top, knocking a 1-px gap around its ink (and its holes)."""
        pts = other.ink()
        for (x, y) in pts:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    if (x + dx, y + dy) not in pts:
                        s.set(x + dx, y + dy, 0)
        for (x, y) in pts:
            s.set(x, y, 1)


# ---------------------------------------------------------------------------
# Concentric quarter-turn blocks (top-right corner orientation: the lines come
# in from the left along the top rows and leave downward on the right).
# '0' = outer line, '1' = middle, '2' = inner.  Drawn by hand; mirrored for the
# other three corners.  Gaps stay exactly one pixel, no diagonal contacts.
Q10 = [
    "00000.....",
    ".....00...",
    "1111...0..",
    "....11..0.",
    "222...1.0.",
    "...2..1..0",
    "....2..1.0",
    ".....2.1.0",
    ".....2.1.0",
    ".....2.1.0",
]
Q6 = [
    "000...",
    "...0..",
    "11..0.",
    "..1..0",
    "2..1.0",
    ".2.1.0",
]
Q4 = [
    "00..",
    "..0.",
    "1..0",
    ".1.0",
]


def quarter(a, block, ox, oy, lines, fx=False, fy=False):
    a.grid(block, ox, oy, ink=''.join(str(i) for i in lines), fx=fx, fy=fy)


# ---------------------------------------------------------------------------
def slanted_A(a, ax, H, lines, bars):
    """Slanted A like the original: left leg steps 1 over / 2 down, right leg
    1 over / 1 down (wide foot).  Stripes run parallel to the legs, 3 px apart;
    each stripe is a closed inverted V (flat 2-px apex); crossbar stripes are
    joined to the innermost stripe."""
    for i in range(lines):
        started = False
        for y in range(H):
            xl = ax - (y + 1) // 2 + 3 * i
            xr = ax + 1 + y - 3 * i
            if xr - xl < 1:
                continue
            if not started:
                a.hline(y, xl, xr); started = True
            else:
                a.set(xl, y); a.set(xr, y)
    k = 3 * (lines - 1)
    for y in bars:
        a.hline(y, ax - (y + 1) // 2 + k + 1, ax + y - k)


# MIPAL, large: 3 stripes per stroke (lines at offsets 0, 2, 4)
def mipal_large():
    a = Art(87, 47)
    L3 = (0, 1, 2)
    for i in L3:
        o = 2 * i
        # M left leg doubles as the L stem; concentric square L corner
        yc = 46 - o
        a.vline(o, 5 * i, yc)
        a.hline(yc, o, 12)
        # M diagonals: 45 deg, stripes 3 px apart horizontally; mirrored
        for x in range(o, 12):
            a.set(x, x + 3 * i)
            a.set(23 - x, x + 3 * i)
        a.vline(23 - o, 5 * i, 22)
        # I
        a.vline(27 + o, 0, 22)
        # P: stem with square concentric corner, bowl ends short of the stem
        a.vline(35 + o, o, 22)
        a.hline(o, 35 + o, 44)
        a.hline(17 - o, 41, 44)
        # a: ring of radius-9 corners, stem on the right, tails end at x=28
        a.hline(24 + o, 23, 25)
        a.vline(14 + o, 33, 37)
        a.vline(34 - o, 33, 46)
        a.hline(46 - o, 23, 28)
        # B: stem, small top bowl (y24-34), larger lower bowl (y34-46)
        a.vline(38 + o, 24 + o, 46 - o)
        a.hline(24 + o, 38 + o, 49)
        a.hline(34 - o, 44, 49)
        a.hline(34 + o, 44, 51)
        a.hline(46 - o, 38 + o, 51)
        a.vline(57 - o, 39, 41)
    quarter(a, Q10, 45, 0, L3)               # P bowl
    quarter(a, Q10, 45, 8, L3, fy=True)
    slanted_A(a, 63, 23, 3, (15, 17, 19))   # left foot tucks under the P bowl
    quarter(a, Q10, 14, 24, L3, fx=True)     # a
    quarter(a, Q10, 25, 24, L3)
    quarter(a, Q10, 14, 37, L3, fx=True, fy=True)
    quarter(a, Q6, 50, 24, L3)               # B upper bowl
    quarter(a, Q6, 50, 29, L3, fy=True)
    quarter(a, Q6, 52, 34, L3)               # B lower bowl
    quarter(a, Q6, 52, 41, L3, fy=True)
    return a


# MIPAL, small: 2 stripes per stroke (offsets 0, 2)
def mipal_small():
    a = Art(54, 27)
    L2 = (0, 1)
    for i in L2:
        o = 2 * i
        yc = 26 - o
        a.vline(o, 5 * i, yc)
        a.hline(yc, o, 7)
        for x in range(o, 7):
            a.set(x, x + 3 * i)
            a.set(13 - x, x + 3 * i)
        a.vline(13 - o, 5 * i, 12)
        a.vline(17 + o, 0, 12)
        a.vline(23 + o, o, 12)
        a.hline(o, 23 + o, 28)
        a.hline(9 - o, 27, 28)
        a.vline(9 + o, 19, 21)
        a.vline(20 - o, 19, 26)
        a.hline(26 - o, 14, 16)
        a.vline(24 + o, 14 + o, 26 - o)
        a.hline(14 + o, 24 + o, 30)
        a.hline(20 - o, 28, 30)
        a.hline(20 + o, 28, 31)
        a.hline(26 - o, 24 + o, 31)
    quarter(a, Q6, 29, 0, L2)
    quarter(a, Q6, 29, 4, L2, fy=True)
    slanted_A(a, 40, 13, 2, (9, 11))
    quarter(a, Q6, 9, 14, L2, fx=True)
    quarter(a, Q6, 15, 14, L2)
    quarter(a, Q6, 9, 21, L2, fx=True, fy=True)
    quarter(a, Q4, 31, 14, L2)
    quarter(a, Q4, 31, 17, L2, fy=True)
    quarter(a, Q4, 32, 20, L2)
    quarter(a, Q4, 32, 23, L2, fy=True)
    return a


# ---------------------------------------------------------------------------
# SNU emblem
FONT = {
    'V': ["#.#", "#.#", "#.#", "#.#", ".#."],
    'E': ["###", "#..", "##.", "#..", "###"],
    'R': ["##.", "#.#", "##.", "#.#", "#.#"],
    'I': ["#", "#", "#", "#", "#"],
    'T': ["###", ".#.", ".#.", ".#.", ".#."],
    'A': [".#.", "#.#", "###", "#.#", "#.#"],
    'S': [".##", "#..", ".#.", "..#", "##."],
    'L': ["#..", "#..", "#..", "#..", "###"],
    'U': ["#.#", "#.#", "#.#", "#.#", "###"],
    'X': ["#.#", "#.#", ".#.", "#.#", "#.#"],
    'M': ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
}


def text(a, s, x, y):
    for ch in s:
        g = FONT[ch]
        a.grid(g, x, y, ink='', hole='#')
        x += len(g[0]) + 1


def width(s):
    return sum(len(FONT[c][0]) + 1 for c in s) - 1


# Leaf sprites as pixel lists relative to the base pixel (y grows down),
# drawn by hand for three headings: N, NNE, NE.  The other 13 headings are
# exact 90-degree rotations / mirror images of these, so every leaf keeps the
# same clean stair-steps.
LEAF = {
    'N':   [(0, 0), (0, -1)] + [(x, y) for y in (-2, -3, -4, -5) for x in (-1, 0, 1)] + [(0, -6)],
    'NNE': [(0, 0), (0, -1), (1, -1), (0, -2), (1, -2), (2, -2), (1, -3), (2, -3), (3, -3),
            (1, -4), (2, -4), (3, -4), (2, -5), (3, -5), (3, -6)],
    'NE':  [(0, 0), (0, -1), (1, -1), (2, -1), (1, -2), (2, -2), (3, -2), (2, -3), (3, -3),
            (4, -3), (3, -4), (4, -4), (5, -4), (5, -5)],
}
LEAF_S = {
    'N':   [(0, 0), (0, -1), (0, -2)],
    'NNE': [(0, 0), (0, -1), (1, -2)],
    'NE':  [(0, 0), (1, -1), (2, -2)],
}


def leaf_pts(k, small=False):
    """k = compass heading in 22.5-degree steps, 0 = N, clockwise."""
    L = LEAF_S if small else LEAF
    q, m = divmod(k % 16, 4)
    if m == 3:
        pts, q = [(-x, y) for x, y in L['NNE']], q + 1     # NNW, rotated
    else:
        pts = L[('N', 'NNE', 'NE')[m]]
    for _ in range(q % 4):
        pts = [(-y, x) for x, y in pts]                    # rotate 90 cw
    return pts


def heading(deg):
    """maths angle (y up, ccw) -> compass step"""
    return round((90 - deg) / 22.5) % 16


# Wreath: leaf pairs whose bases sit on a circle round the emblem centre, at
# hand-picked angles (degrees, clockwise from +x, 90 = bottom).  Each pair
# splays +-`splay` degrees about the branch direction; the right branch is the
# exact mirror image.  In the large emblem every leaf is laid with a 1-px
# knock-out, so overlapping leaves stay separated like in the original.
import math


def wreath(size, cx, cy, r, phis, tip, splay, small=False):
    w = Art(size, size)
    groups = []
    for ph in phis:
        x = round(cx + r * math.cos(math.radians(ph)))
        y = round(cy + r * math.sin(math.radians(ph)))
        g = 270 - ph
        groups.append([(x, y, heading(g + splay)), (x, y, heading(g - splay))])
    if tip:
        groups.append([tip])
    for grp in groups:                      # a pair is one piece; pairs are
        lf = Art(size, size)                # separated by the knock-out
        for (x, y, k) in grp:
            for (dx, dy) in leaf_pts(k, small):
                lf.set(x + dx, y + dy)
        if small:                           # small: 1-px herringbone, no gaps
            for q in lf.ink():
                w.set(*q)
        else:
            w.paint(lf)
    for (x, y) in list(w.ink()):
        w.set(size - 1 - x, y)
    return w


SHIELD_L = [  # 19 x 26; '#' navy, '.' white glyph
    "###################",
    "###################",
    "###################",
    "####.........######",
    "####.........######",
    "###########..######",
    "###########..######",
    "###########.....###",
    "###########.....###",
    "###########..######",
    "###########.....###",
    "###########.....###",
    "###########..######",
    "###########..######",
    "###########..######",
    "######..###..######",
    "#####....##..######",
    "####..##..#..######",
    "###..####....######",
    " #..######...##### ",
    " ##########..##### ",
    "  ###############  ",
    "  ###############  ",
    "   #############   ",
    "    ###########    ",
    "      #######      ",
]

FLAME_L = [  # x 48..62, y 0..10; white curl inside
    "...#...........",
    "...##..........",
    "...####........",
    "....######.....",
    "....#########..",
    ".....###....##.",
    ".....##.###..##",
    "......#.#..#.##",
    ".......#..##.##",
    "........#....##",
    ".........######",
]


def circle_arc(cx, cy, r, ph0, ph1):
    """Midpoint-circle pixels (clean 8-connected stair-steps) between angles
    ph0..ph1 (degrees clockwise from +x, y down), ordered along the arc."""
    pts = set()
    x, y, err = r, 0, 1 - r
    while x >= y:
        for (dx, dy) in ((x, y), (y, x), (-y, x), (-x, y), (-x, -y), (-y, -x), (y, -x), (x, -y)):
            pts.add((dx, dy))
        y += 1
        if err < 0:
            err += 2 * y + 1
        else:
            x -= 1; err += 2 * (y - x) + 1
    arc = [(dx, dy, math.degrees(math.atan2(dy, dx)) % 360) for dx, dy in pts]
    arc = sorted(t for t in arc if ph0 <= t[2] <= ph1)
    arc.sort(key=lambda t: t[2])
    return [(cx + dx, cy + dy) for dx, dy, _ in arc]


# one leaf unit, pointing N and NE (others are exact rotations); the stem
# pixel it hangs from is (0,0) and not part of the leaf
LEAF_UNIT = {0: [(0, -1), (-1, -2), (0, -2), (1, -2), (-1, -3), (0, -3), (1, -3), (0, -4)],
             1: [(1, -1), (2, -1), (1, -2), (2, -2), (3, -2), (2, -3), (3, -3), (4, -4)]}


def leaf_unit(k8):
    pts = LEAF_UNIT[k8 % 2]
    for _ in range(k8 // 2):
        pts = [(-y, x) for x, y in pts]
    return pts


def laurel(S, cx, cy, r, ph0, ph1, step=4):
    """Stem arc on the left, leaves hung every `step` stem pixels, outer and
    inner alternating, each at 45 deg to the stem; right side = exact mirror."""
    w = Art(S, S)
    arc = circle_arc(cx, cy, r, ph0, ph1)
    for (x, y) in arc:
        w.set(x, y)
    for j in range(2, len(arc) - 2, step):
        (x0, y0), (x1, y1) = arc[j - 2], arc[j + 2]
        g = math.degrees(math.atan2(-(y1 - y0), x1 - x0))      # growth, y up
        ang = g + 45 if (j // step) % 2 == 0 else g - 45      # outer / inner
        k8 = round((90 - ang) / 45) % 8
        x, y = arc[j]
        for (dx, dy) in leaf_unit(k8):
            w.set(x + dx, y + dy)
    for (x, y) in list(w.ink()):
        w.set(S - 1 - x, y)
    return w


def shifted(src, S, d):
    out = Art(S, S)
    for (x, y) in src.ink():
        out.set(x + d, y + d)
    return out


def snu_large():
    S, d = 71, 3              # 65-px centre pieces, moved in by 3 px
    S0 = 65
    a = Art(S, S)
    # pen: band y-x in [-1,3], along s=x+y; nib tapers, slit, cap line
    pen = Art(S0, S0)
    for y in range(S0):
        for x in range(S0):
            dd, s = y - x, x + y
            if not (8 <= s <= 123):
                continue
            lo, hi = -1, 3
            if s >= 110: lo, hi = 0, 2
            if s >= 116: lo, hi = 1, 2
            if s >= 121: lo, hi = 1, 1
            if lo <= dd <= hi and s not in (15, 100) and not (dd == 1 and 103 <= s <= 111):
                pen.set(x, y)
    a.paint(shifted(pen, S, d))
    # torch: band x+y in [63,67] along t=x-y; head wider; flame grid on top
    tor = Art(S0, S0)
    for y in range(S0):
        for x in range(S0):
            e, t = x + y, x - y
            if -56 <= t <= 27 and 63 <= e <= 67 and not (t < -50 and e in (63, 67)):
                tor.set(x, y)
            if 29 <= t <= 40 and 61 <= e <= 69 and t != 34:
                tor.set(x, y)
    for r, row in enumerate(FLAME_L):
        for c, ch in enumerate(row):
            if ch == '#' and (48 + c) - r >= 42:
                tor.set(48 + c, r)
    a.paint(shifted(tor, S, d))
    # wreath in front of pen and torch
    a.paint(laurel(S, 35, 35, 29, 96, 248, step=3))
    b = Art(S0, S0)
    b.rect(14, 28, 50, 52)
    b.rect(31, 53, 33, 53)
    b.frame(15, 29, 31, 51, 0)
    b.frame(33, 29, 49, 51, 0)
    text(b, "VERI", 30 - width("VERI"), 35)
    text(b, "TAS", 30 - width("TAS"), 42)
    text(b, "LUX", 35, 35)
    text(b, "MEA", 35, 42)
    a.paint(shifted(b, S, d))
    sh = Art(S0, S0)
    sh.grid(SHIELD_L, 23, 7, ink='#')
    a.paint(shifted(sh, S, d))
    tie = Art(S, S)
    tie.rect(34, 63, 36, 68)
    a.paint(tie)
    a.despeckle()
    return a


SHIELD_S = [  # 10 x 13
    "##########",
    "##########",
    "##.....###",
    "######.###",
    "######..##",
    "######.###",
    "######..##",
    "###.##.###",
    "##.#.#.###",
    "#.###..###",
    " ######## ",
    "  ######  ",
    "   ####   ",
]
def snu_small():
    S = 32
    a = Art(S, S)
    # small wreath, placed by hand: 1-px chevrons (two leaves meeting at the
    # base pixel), oriented by the branch direction; right half mirrored.
    CHEV = {
        'up':   [(0, 0), (-1, -1), (-2, -2), (1, -1), (2, -2)],    # V
        'upR':  [(0, 0), (0, -1), (0, -2), (1, 0), (2, 0)],       # L
        'upL':  [(0, 0), (0, -1), (0, -2), (-1, 0), (-2, 0)],     # mirrored L
        'left': [(0, 0), (-1, -1), (-2, -2), (-1, 1), (-2, 2)],   # <
    }
    w = Art(S, S)
    for (x, y, c) in [(3, 23, 'up'), (3, 20, 'up'), (3, 17, 'up'), (3, 14, 'up'),
                      (3, 11, 'up'), (5, 7, 'upR'), (7, 4, 'upR'),
                      (5, 27, 'upL'), (8, 29, 'upL'), (12, 29, 'left'), (13, 29, None)]:
        for (dx, dy) in (CHEV[c] if c else [(0, 0)]):
            w.set(x + dx, y + dy); w.set(S - 1 - x - dx, y + dy)
    a.paint(w)
    tie = Art(S, S)
    tie.rect(15, 28, 16, 30)
    a.paint(tie)
    tips = Art(S, S)
    tips.grid(["##..", "###.", ".###", "..##"], 0, 0)          # pen end
    tips.grid(["##.", "##.", "..#"], 29, 29)                    # pen nib
    tips.grid(["..#", ".##", "#.."], 0, 29)                     # torch handle
    tips.grid(["..#.", ".##.", ".###", "####", "..##"], 28, 0)  # flame
    a.paint(tips)
    b = Art(S, S)
    b.rect(9, 14, 22, 24)
    b.rect(15, 25, 16, 25)
    for y in (17, 19, 21):
        b.hline(y, 11, 13, 0); b.hline(y, 18, 20, 0)
    a.paint(b)
    sh = Art(S, S)
    sh.grid(SHIELD_S, 11, 2, ink='#')
    a.paint(sh)
    return a


# ---------------------------------------------------------------------------
def render(a, colour, light=False):
    """1-px transparent margin; light = chalk body + 1-px dark outline."""
    W, H = a.w + 2, a.h + 2
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = im.load()
    for y in range(H):
        for x in range(W):
            if a.get(x - 1, y - 1):
                px[x, y] = (CHALK if light else colour) + (255,)
            elif light and any(a.get(x - 1 + dx, y - 1 + dy)
                               for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                px[x, y] = LINE + (255,)
    return im


def on(bg, im, k):
    big = im.resize((im.width * k, im.height * k), Image.NEAREST)
    out = Image.new('RGB', big.size, bg)
    out.paste(big, (0, 0), big)
    return out


def sheet(items):
    """items: (name, colour png, light png, reference path)."""
    pad = 24
    rows = []
    for name, col, lit, ref in items:
        r = Image.open(ref).convert('RGBA')
        refbg = Image.new('RGBA', r.size, (255, 255, 255, 255)); refbg.alpha_composite(r)
        k = max(1, 360 // col.height)
        big_c = on(PAPER, col, k)
        big_l = on(NIGHT, lit, k)
        rh = big_c.height
        refim = refbg.convert('RGB').resize((round(r.width * rh / r.height), rh), Image.LANCZOS)
        # poster size: ~5.5 cm tall at 1.4 mm (x1 here = 1 poster px)
        sm = [on(PAPER, col, 2), on(NIGHT, lit, 2), on(PAPER, col, 1), on(NIGHT, lit, 1)]
        parts = [refim, big_c, big_l] + sm
        wsum = sum(p.width for p in parts) + pad * (len(parts) + 1)
        row = Image.new('RGB', (wsum, rh + 40), (255, 255, 255))
        d = ImageDraw.Draw(row)
        x = pad
        labels = ['reference', f'{name}.png  {col.width}x{col.height} px  (x{k})',
                  f'{name}-light.png  {lit.width}x{lit.height} px  (x{k})', 'x2', 'x2', 'x1', 'x1']
        for p, lab in zip(parts, labels):
            row.paste(p, (x, 30))
            d.text((x, 8), lab, fill=(0, 0, 0))
            x += p.width + pad
        rows.append(row)
    W = max(r.width for r in rows); H = sum(r.height for r in rows) + pad * (len(rows) + 1)
    out = Image.new('RGB', (W, H), (255, 255, 255))
    y = pad
    for r in rows:
        out.paste(r, (0, y)); y += r.height + pad
    return out


def main():
    jobs = [('mipal-l', mipal_large(), BLUE, 'ref/mipal.png'),
            ('mipal-s', mipal_small(), BLUE, 'ref/mipal.png'),
            ('snu-l', snu_large(), NAVY, 'ref/snu.webp'),
            ]
    items = []
    for name, art, colour, ref in jobs:
        c = render(art, colour)
        l = render(art, colour, light=True)
        c.save(os.path.join(HERE, name + '.png'))
        l.save(os.path.join(HERE, name + '-light.png'))
        items.append((name, c, l, os.path.join(HERE, ref)))
    sheet(items).save(os.path.join(HERE, 'logos-sheet.png'))


if __name__ == '__main__':
    main()
