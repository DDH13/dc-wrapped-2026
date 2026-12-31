"""Draws the DebateWrapped portraits. Run: python3 scripts/portraits/generate.py
Needs Pillow and numpy. To add someone, write a hair function if needed and add a row to CAST."""
from pathlib import Path
import sys

from PIL import Image

from engine import LINE, RGB, SIZE, Canvas, blob, disc, mirror, poly, shift

OUT = Path(__file__).resolve().parents[2] / 'public/art/portraits'
H = RGB['hair']
WHITE = RGB['white']


# ---------- hair: each style paints a back and a front, and exposes the front mask ----------
def locks(c, mask, dark=(), light=()):
    c.outline(mask, H[0])
    c.fill(mask, H[1])
    for s in light:
        c.stroke(s, H[2], mask)
    for s in dark:
        c.stroke(s, H[0], mask)


def shine(c, mask, strokes):
    for s in strokes:
        c.stroke(s, H[3], mask)


def curls(c, centres):
    """Overlapping round curls, each lit from the top left and creased at the bottom right."""
    whole = curl_mask(centres)
    c.outline(whole, H[0])
    c.fill(whole, H[1])
    for x, y, r in centres:
        m = disc(x, y, r + .3)
        c.fill(m, H[1])
        c.fill(m & ~disc(x - .8, y - .8, r), H[0])
        c.fill(disc(x - .6, y - .6, r - 1) & ~disc(x + .5, y + .7, r - .9), H[2])
    for x, y, r in centres[::3]:
        c.dots([(round(x - r / 2), round(y - r / 2)), (round(x - r / 2) + 1, round(y - r / 2))], H[3])


def curl_mask(centres):
    m = disc(0, 0, .1) & False
    for x, y, r in centres:
        m = m | disc(x, y, r + .3)
    return m


class Hair:
    back = staticmethod(lambda c: None)
    over = staticmethod(lambda c: None)  # drawn last, over the clothes


class Curly(Hair):
    c1 = [(17, 23, 3), (47, 23, 3), (16, 18, 3.6), (48, 18, 3.6), (18, 12, 4), (46, 12, 4), (23, 8, 4), (41, 8, 4),
          (32, 6, 4.4), (27, 11, 4), (37, 11, 4), (32, 13, 3.6), (22, 15, 3.6), (42, 15, 3.4), (27, 17, 3), (35, 17, 2.6)]
    mask = curl_mask(c1)

    def front(self, c):
        curls(c, self.c1)


class SidePart(Hair):
    """Neatly combed over from a parting on the right."""
    mask = blob([(17, 27), (15, 19), (17, 11), (24, 6), (34, 5), (43, 8), (48, 14), (48, 21), (46, 27), (45, 21),
                 (42, 16), (39, 14), (34, 17), (27, 19), (21, 19), (19, 22)])

    def front(self, c):
        locks(c, self.mask, dark=[[(39, 14), (40, 10), (38, 7)], [(37, 13), (28, 16), (20, 17)], [(35, 9), (26, 11), (19, 15)],
                                  [(43, 13), (46, 19)]],
              light=[[(36, 11), (28, 13), (20, 16)], [(34, 7), (25, 8), (19, 13)], [(42, 10), (46, 15)]])
        shine(c, self.mask, [[(24, 9), (29, 7)], [(24, 13), (27, 12)], [(43, 11), (44, 12)]])


class Crop(Hair):
    """Short school crop with a square hairline."""
    mask = blob([(18, 26), (16, 20), (17, 12), (23, 7), (32, 5), (41, 7), (47, 12), (48, 20), (46, 26), (45, 20),
                 (43, 16), (38, 15), (32, 16), (26, 15), (21, 16), (19, 20)])

    def front(self, c):
        locks(c, self.mask, dark=[[(22, 15), (23, 12)], [(28, 15), (29, 12)], [(35, 15), (35, 12)], [(41, 15), (40, 12)]],
              light=[[(20, 13), (24, 9)], [(26, 12), (29, 8)], [(33, 12), (34, 8)], [(39, 12), (38, 9)], [(44, 13), (42, 10)]])
        shine(c, self.mask, [[(25, 9), (28, 8)], [(31, 8), (33, 8)]])


CENTRE = blob([(17, 32), (14, 23), (16, 13), (23, 7), (32, 5), (41, 7), (48, 13), (50, 23), (47, 32), (46, 25),
               (43, 19), (37, 15), (32, 11), (27, 15), (21, 19), (18, 25)])


def centre_front(c):
    locks(c, CENTRE, dark=[[(32, 11), (32, 5)], [(29, 12), (21, 16), (17, 24)], [(35, 12), (43, 16), (47, 24)],
                           [(28, 8), (19, 13), (16, 21)], [(36, 8), (45, 13), (48, 21)]],
          light=[[(29, 10), (20, 15), (17, 21)], [(35, 10), (44, 15), (47, 21)], [(27, 7), (21, 10)], [(37, 7), (43, 10)]])
    shine(c, CENTRE, [[(21, 13), (25, 10)], [(40, 11), (43, 13)]])


class Plaits(Hair):
    """Centre parting, two plaits tied with white ribbon."""
    mask = CENTRE

    def front(self, c):
        centre_front(c)

    def over(self, c):
        for side in (0, 1):
            x = 49 if side else 14
            for i, y in enumerate((38, 43, 48, 53)):
                dx = 1 if i % 2 else 0
                m = disc(x + (-dx if side else dx), y, 3.3, 3)
                c.outline(m, H[0])
                c.fill(m, H[1])
                c.stroke([(x - 2, y - 1), (x + 1, y - 2)], H[2], m)
                c.stroke([(x - 1, y + 2), (x + 2, y)], H[0], m)
            tail = poly([(x - 2, 58), (x + 2, 58), (x + 1, 63), (x - 1, 63)])
            c.outline(tail, H[0])
            c.fill(tail, H[1])
            bow = poly([(x - 5, 54), (x, 56), (x + 5, 54), (x + 5, 59), (x, 57), (x - 5, 59)])
            c.layer(bow, 'white', shade=None)
            c.dots([(x, 56), (x, 57), (x - 3, 57), (x + 3, 57)], WHITE[1])


class Ponytail(Hair):
    """High ponytail swinging to the left, side-swept front."""
    mask = blob([(17, 30), (14, 22), (16, 13), (23, 8), (33, 6), (42, 8), (48, 14), (49, 23), (47, 30), (45, 23),
                 (43, 17), (40, 13), (35, 17), (27, 20), (20, 21), (18, 25)])

    def back(self, c):
        m = blob([(22, 8), (14, 4), (7, 9), (4, 19), (5, 30), (3, 40), (7, 46), (12, 41), (14, 32), (13, 22), (17, 14)])
        locks(c, m, dark=[[(16, 9), (10, 15), (9, 28), (7, 42)], [(12, 18), (11, 30), (10, 39)]],
              light=[[(12, 8), (7, 16), (7, 28), (6, 38)], [(15, 12), (12, 20), (12, 31)]])
        shine(c, m, [[(9, 11), (7, 15)], [(10, 23), (10, 27)]])

    def front(self, c):
        locks(c, self.mask, dark=[[(40, 13), (39, 9), (30, 8)], [(37, 13), (28, 17), (18, 19)], [(33, 10), (24, 13), (17, 19)],
                                  [(44, 15), (47, 23)]],
              light=[[(35, 13), (26, 16), (18, 18)], [(30, 9), (22, 12), (17, 17)], [(43, 11), (47, 18)]])
        shine(c, self.mask, [[(23, 11), (27, 10)], [(25, 15), (28, 14)]])
        c.layer(poly([(20, 4), (23, 5), (20, 14), (16, 12)]), 'maroon', shade=(1, 1))


class Bob(Hair):
    """Chin-length bob with a fringe and cream hairband."""
    mask = blob([(16, 38), (13, 27), (14, 15), (21, 8), (32, 5), (43, 8), (50, 15), (51, 27), (48, 38), (46, 32),
                 (46, 23), (42, 20), (36, 21), (30, 20), (24, 21), (19, 22), (18, 32)])

    def back(self, c):
        locks(c, blob([(16, 20), (11, 32), (12, 42), (20, 45), (44, 45), (52, 42), (53, 32), (48, 20)]),
              light=[[(14, 33), (15, 41)], [(50, 33), (49, 41)]])

    def front(self, c):
        locks(c, self.mask, dark=[[(24, 20), (24, 15)], [(30, 19), (31, 14)], [(36, 20), (37, 15)], [(42, 19), (42, 15)],
                                  [(17, 21), (16, 33)], [(47, 21), (48, 33)]],
              light=[[(21, 19), (21, 15)], [(27, 19), (27, 14)], [(33, 19), (34, 14)], [(39, 19), (40, 14)],
                     [(15, 20), (15, 32)], [(49, 20), (49, 32)]])
        shine(c, self.mask, [[(20, 16), (22, 15)], [(26, 15), (29, 14)], [(24, 8), (28, 7)]])
        for dy, k in ((0, 2), (1, 2), (2, 0)):
            c.stroke([(17, 17 + dy), (20, 14 + dy), (25, 12 + dy), (39, 12 + dy), (44, 14 + dy), (47, 17 + dy)],
                     RGB['cream'][k], self.mask)


class Swept(Hair):
    """Textured quiff, short sides."""
    mask = blob([(18, 26), (16, 19), (15, 12), (19, 8), (23, 4), (31, 4), (39, 2), (45, 6), (48, 12), (48, 20), (46, 26),
                 (45, 19), (43, 15), (37, 14), (30, 16), (24, 14), (20, 17), (19, 21)])

    def front(self, c):
        locks(c, self.mask, dark=[[(22, 14), (26, 9), (34, 6)], [(29, 15), (33, 10), (41, 7)], [(37, 13), (40, 10), (45, 10)],
                                  [(18, 16), (20, 11)]],
              light=[[(20, 13), (23, 8), (30, 5)], [(26, 14), (30, 9), (38, 5)], [(34, 13), (37, 9), (43, 7)], [(42, 13), (46, 13)]])
        shine(c, self.mask, [[(24, 8), (27, 6)], [(32, 8), (35, 6)]])


class Wavy(Hair):
    """Tousled waves over the ears."""
    mask = blob([(17, 29), (13, 26), (15, 21), (12, 16), (16, 11), (18, 6), (25, 5), (31, 2), (37, 5), (43, 4), (46, 9),
                 (51, 12), (49, 18), (51, 24), (47, 29), (46, 23), (44, 17), (39, 13), (34, 12), (30, 16), (24, 17), (19, 20), (18, 25)])

    def back(self, c):
        locks(c, blob([(16, 22), (15, 29), (18, 35), (25, 37), (39, 37), (46, 35), (49, 29), (48, 22)]))

    def front(self, c):
        locks(c, self.mask, dark=[[(34, 12), (33, 7)], [(31, 12), (25, 15), (19, 18), (17, 27)], [(28, 9), (20, 13), (16, 21)],
                                  [(37, 11), (43, 14), (47, 21), (48, 28)], [(41, 8), (47, 14), (49, 21)]],
              light=[[(31, 9), (23, 13), (18, 17), (15, 25)], [(37, 8), (44, 12), (48, 18)], [(26, 7), (19, 11)]])
        shine(c, self.mask, [[(22, 9), (25, 8)], [(24, 13), (26, 12)], [(43, 9), (45, 11)]])


class Fade(Hair):
    """Close-cut top, faded sides."""
    mask = blob([(18, 24), (17, 18), (18, 11), (24, 7), (32, 6), (40, 7), (46, 11), (47, 18), (46, 24), (45, 18),
                 (42, 14), (37, 13), (32, 13), (27, 13), (22, 14), (19, 18)])

    def front(self, c):
        locks(c, self.mask)
        c.dots([(x, y) for y in range(8, 14) for x in range(20, 45) if (x * 3 + y * 5) % 7 == 0 and self.mask[y, x]], H[2])
        c.dots([(x, y) for y in range(16, 25) for x in range(16, 49) if (x + y) % 2 and self.mask[y, x]], H[2])
        shine(c, self.mask, [[(25, 9), (28, 8)]])


class Long(Hair):
    """Long loose waves falling in front of one shoulder."""
    mask = blob([(17, 34), (13, 26), (14, 14), (21, 7), (31, 5), (41, 7), (49, 13), (51, 25), (48, 34), (46, 26),
                 (44, 18), (39, 12), (34, 16), (27, 20), (21, 23), (19, 29)])

    def back(self, c):
        m = blob([(15, 18), (10, 30), (11, 42), (7, 52), (10, 62), (54, 62), (57, 52), (53, 42), (54, 30), (49, 18)])
        locks(c, m, light=[[(13, 30), (13, 41), (10, 50)], [(51, 30), (52, 42), (55, 51)]])

    def front(self, c):
        locks(c, self.mask, dark=[[(39, 12), (37, 7)], [(36, 12), (27, 17), (19, 22), (17, 32)], [(32, 9), (22, 13), (16, 22)],
                                  [(43, 14), (48, 22), (48, 31)]],
              light=[[(34, 11), (24, 16), (18, 21), (16, 29)], [(28, 8), (20, 12), (16, 18)], [(42, 10), (48, 17), (49, 26)]])
        shine(c, self.mask, [[(21, 12), (25, 10)], [(24, 16), (27, 14)], [(45, 13), (47, 16)]])

    def over(self, c):
        m = blob([(13, 32), (17, 37), (18, 43), (22, 49), (20, 57), (22, 65), (9, 65), (6, 57), (9, 49), (9, 41)])
        locks(c, m, dark=[[(14, 37), (14, 45), (17, 52), (14, 63)], [(11, 43), (10, 51), (10, 60)]],
              light=[[(12, 36), (12, 44), (13, 52), (12, 61)], [(16, 42), (19, 50), (18, 59)]])
        shine(c, m, [[(12, 40), (12, 43)], [(18, 50), (18, 53)]])


class Bun(Hair):
    """Centre parting into a low side bun."""
    mask = CENTRE

    def back(self, c):
        m = disc(51, 38, 6.3, 5.6)
        locks(c, m, dark=[[(47, 38), (51, 35), (55, 38)], [(49, 42), (53, 40)]], light=[[(47, 35), (51, 33)], [(50, 38), (53, 38)]])
        shine(c, m, [[(49, 34), (51, 33)]])

    def front(self, c):
        centre_front(c)


class CurlyLong(Hair):
    """Shoulder-length curls."""
    sides = [(x if s else 64 - x, y, r) for x, y, r in
             [(14, 45, 4), (10, 40, 4.2), (17, 41, 3.4), (11, 33, 4.4), (13, 26, 4)] for s in (1, 0)]
    c1 = [(15, 27, 3), (49, 27, 3), (14, 20, 4), (50, 20, 4), (17, 13, 4.2), (47, 13, 4.2), (23, 8, 4.4), (41, 8, 4.4),
          (32, 6, 4.6), (28, 11, 3.8), (38, 12, 3.6), (22, 15, 3.8), (18, 20, 3), (43, 17, 3), (46, 22, 2.6)]
    mask = curl_mask(c1)

    def back(self, c):
        c.fill(poly([(13, 24), (51, 24), (50, 45), (14, 45)]), H[0])
        curls(c, self.sides)

    def front(self, c):
        curls(c, self.c1)


# ---------- clothes ----------
def torso(c, ramp, narrow):
    n = 2 if narrow else 0
    m = blob([(26, 46), (17 + n, 49), (11 + n, 53), (8 + n, 58), (7 + n, 63), (7 + n, 75), (57 - n, 75), (57 - n, 63), (56 - n, 58), (53 - n, 53), (47 - n, 49), (38, 46)])
    c.layer(m, ramp, shade=(3, 0), light=(1, 1))
    r = RGB[ramp]
    for x, k in ((15 + n, 1), (49 - n, -1)):
        c.stroke([(x, 56), (x + k, 60), (x + k, 63)], r[0])
    return m


def neck(c, skin, vee=52):
    m = poly([(27, 38), (37, 38), (37, 46), (32, vee), (27, 46)])
    c.layer(m, skin, shade=None)
    s = m.copy()
    s[46:] = False
    c.fill(s, RGB[skin][1])
    c.fill(m & disc(32, 42, 5, 3), RGB[skin][0] if skin != 'skin_deep' else RGB[skin][1])


def collar(c, ramp, drop=54):
    left = poly([(26, 43), (21, 47), (23, drop), (31, 51), (27, 47)])
    for m in (left, mirror(left)):
        c.layer(m, ramp, line=RGB[ramp][0], shade=None)
    c.stroke([(23, drop), (31, 51)], RGB[ramp][0])
    c.stroke([(41, drop), (33, 51)], RGB[ramp][0])


def tie(c, ramp, stripe=None):
    blade = poly([(30, 55), (34, 55), (36, 65), (28, 65)])
    c.layer(blade, ramp, shade=(1, 0))
    if stripe:
        for y in (57, 61):
            c.stroke([(28, y + 2), (36, y - 1)], RGB[stripe][2], blade)
    knot = poly([(29, 50), (35, 50), (34, 54), (30, 54)])
    c.layer(knot, ramp, shade=(1, 1))
    c.dots([(30, 51), (31, 51)], RGB[ramp][3])


def lapels(c, ramp, trim=None):
    left = poly([(24, 45), (19, 49), (16, 54), (20, 55), (18, 57), (27, 65), (29, 65), (24, 54)])
    for m in (left, mirror(left)):
        c.layer(m, ramp, shade=(1, 0))
        if trim:
            c.fill(m & ~(shift(m, 1, 0) & shift(m, -1, 0)) & ~poly([(24, 44), (40, 44), (36, 65), (28, 65)]), RGB[trim][2])


def shirt_tie(tie_ramp, stripe=None):
    def wear(c, skin, narrow):
        torso(c, 'white', narrow)
        neck(c, skin)
        collar(c, 'white')
        tie(c, tie_ramp, stripe)
    return wear


def blazer_tie(ramp, tie_ramp, trim=None, stripe=None):
    def wear(c, skin, narrow):
        torso(c, ramp, narrow)
        c.layer(poly([(24, 46), (40, 46), (37, 65), (27, 65)]), 'white', shade=None)
        neck(c, skin)
        lapels(c, ramp, trim)
        collar(c, 'white')
        tie(c, tie_ramp, stripe)
    return wear


def open_shirt(ramp, polo=False):
    def wear(c, skin, narrow):
        torso(c, ramp, narrow)
        r = RGB[ramp]
        neck(c, skin, 56)
        c.stroke([(32, 57), (32, 60 if polo else 63)], r[0])
        c.dots([(33, 59)] if polo else [(33, 59), (33, 62)], r[3])
        if polo:
            c.stroke([(29, 57), (29, 61), (35, 61), (35, 57)], r[0])
        left = poly([(26, 43), (20, 47), (23, 55), (30, 55), (27, 48)])
        for m in (left, mirror(left)):
            c.layer(m, ramp, line=r[0], shade=None, light=(1, 1))
    return wear


def blazer_tee(ramp, tee):
    def wear(c, skin, narrow):
        torso(c, ramp, narrow)
        c.layer(poly([(23, 47), (41, 47), (38, 65), (26, 65)]), tee, shade=None)
        crew(c, skin, tee)
        lapels(c, ramp)
    return wear


def crew(c, skin, ramp):
    band = disc(32, 45, 8, 7)
    band[:44] = False
    c.fill(band, RGB[ramp][1])
    m = (disc(32, 45, 6.3, 5.3)) | poly([(27, 38), (37, 38), (37, 46), (27, 46)])
    m[:38] = False
    c.layer(m, skin, line=RGB[ramp][0], shade=None)
    s = m.copy()
    s[46:] = False
    c.fill(s, RGB[skin][1])
    for x in (26, 38):
        c.stroke([(x, 38), (x, 44)], LINE)


def tee(ramp):
    def wear(c, skin, narrow):
        torso(c, ramp, narrow)
        crew(c, skin, ramp)
    return wear


# ---------- faces ----------
EYES = {
    'teen': (['.KKKKK.', 'KWHBBWK', '.WBBBW.', '.WBEBW.', '.wEEEw.'], 27),
    'adult': (['.KKKKK.', 'KWHBBWK', '.WBEBW.', '.wEEEw.'], 28),
}  # left eye, outer corner first; women get a longer lash there
BROWS = {
    'soft': ['..####', '.#....'],
    'raised': ['..###.', '##..##'],
    'thick': ['.#####', '######'],
    'level': ['.#####', '##....'],
    'arched': ['...##.', '.##..#'],
}  # left brow, outer end first; the right one is mirrored
MOUTHS = {
    'grin': (['K......K', '.KTTTTK.', '.KMMMMK.', '..KmmK..', '...KK...'], 28, 35),
    'smile': (['K.....K', '.KKKKK.', '..sss..'], 29, 36),
    'smirk': (['......K', '....KK.', 'KKKK...', '..ss...'], 29, 35),
    'beam': (['KKKKKKKK', '.KTTTTK.', '..KKKK..'], 28, 35),
    'calm': (['K....K', '.KKKK.', '..ss..'], 29, 37),
}


def head(c, p, hair):
    skin, adult, fem = RGB[p['skin']], p['adult'], p['fem']
    chin, jaw = (43 if adult and not fem else 42), p.get('jaw', 0)
    half = [(32, 10), (42, 13), (45, 21), (45, 30), (43 + jaw, 36), (38 + jaw, 40), (34, chin), (32, chin)]
    face = blob(half + [(64 - x, y) for x, y in half[-2:0:-1]])
    for ear in (disc(17.5, 31, 2.9, 4), disc(46.5, 31, 2.9, 4)):
        c.layer(ear, p['skin'], shade=None)
    for x in (17, 47):
        c.dots([(x, 30), (x, 31), (x, 32), (x + (1 if x < 32 else -1), 32)], skin[1])
    c.layer(face, p['skin'], shade=(2, 2))
    c.fill(face & shift(hair.mask, 0, 2), skin[1])
    f = p.get('turn', 0)
    c.dots([(x + f, y) for x, y in [(23, 34), (24, 34), (24, 35)]], skin[3])
    c.dots([(x + f, y) for x, y in [(32, 31), (32, 32)]], skin[3])
    c.dots([(x + f, y) for x, y in [(33, 32), (33, 33), (32, 33)]], skin[0])

    if p.get('beard'):
        b = face & ~disc(32 + f, 30, 11.5, 8.5)
        b[:31] = False
        lip = poly([(28 + f, 35), (36 + f, 35), (37 + f, 37), (27 + f, 37)])
        if p['beard'] == 'moustache':
            m = poly([(29 + f, 35), (35 + f, 35), (37 + f, 36), (27 + f, 36)])
            c.fill(m, H[2])
            c.fill(face & disc(32 + f, 41, 2.2, 1.2), H[2])
        elif p['beard'] == 'trim':
            c.fill(b | lip, H[2])
            c.fill(b & ~shift(b, 0, -1), H[1])
        else:
            yy, xx = b.nonzero()
            c.fill(b | lip, skin[1])
            c.dots([(x, y) for x, y in zip(xx, yy) if y % 2 and (x + y // 2 * 2) % 4 == y // 2 % 2 * 2 and y > 33], skin[0])

    rows, y = EYES['adult' if adult else 'teen']
    key = {'K': LINE, 'W': WHITE[3], 'w': WHITE[1], 'B': H[0], 'E': RGB['skin_deep'][1], 'H': WHITE[0]}
    c.stamp(rows, 22 + f, y, key)
    c.stamp(rows, 36 + f, y, key)
    if fem:
        c.dots([(22 + f, y), (21 + f, y), (42 + f, y), (43 + f, y)], LINE)
    brow = BROWS[p['brow']]
    by = y - (5 if p['brow'] == 'raised' else 4)
    c.stamp(brow, 22 + f, by, {'#': H[0]})
    c.stamp([r[::-1] for r in brow], 37 + f, by, {'#': H[0]})
    rows, x, y = MOUTHS[p['mouth']]
    c.stamp(rows, x + f, y, {'K': RGB['mouth'][0], 'T': WHITE[3], 'M': RGB['mouth'][0], 'm': RGB['mouth'][1], 's': skin[1]})


def glasses(c, kind, f, y=26):
    """Frames sit around the eyes, which stay fully visible."""
    cut, col = (1, H[0]) if kind == 'square' else (3, RGB['maroon'][1])
    w, h = 10, 7 if kind == 'square' else 8
    for x in (20 + f, 34 + f):
        c.stroke([(x + cut, y), (x + w - cut, y), (x + w, y + cut), (x + w, y + h - cut), (x + w - cut, y + h),
                  (x + cut, y + h), (x, y + h - cut), (x, y + cut), (x + cut, y)], col)
    c.stroke([(31 + f, y + 2), (33 + f, y + 2)], col)


def draw(p):
    c, hair = Canvas(), p['hair']()
    hair.back(c)
    p['wear'](c, p['skin'], p['fem'])
    head(c, p, hair)
    hair.front(c)
    if p.get('glasses'):
        glasses(c, p['glasses'], p.get('turn', 0))
    if p.get('studs'):
        c.dots([(16, 36), (47, 36)], RGB['gold'][1])
        c.dots([(16, 37), (47, 37)], RGB['gold'][0])
    hair.over(c)
    return c.image()


def person(name, skin, hair, wear, brow, mouth, **extra):
    return dict(name=name, skin=skin, hair=hair, wear=wear, brow=brow, mouth=mouth, **extra)


# Sheet order: three men, then three women. src/utils/portraits.js relies on it.
CAST = {
    'debater': [
        person('curly-grin', 'skin_brown', Curly, shirt_tie('maroon'), 'raised', 'grin'),
        person('side-part-glasses', 'skin_light', SidePart, blazer_tie('navy', 'maroon', trim='cream'), 'soft', 'smile', glasses='square', turn=-1, jaw=-1),
        person('short-crop', 'skin_deep', Crop, shirt_tie('navy', 'cream'), 'thick', 'smirk', turn=1, jaw=1),
        person('ribbon-plaits', 'skin_tan', Plaits, shirt_tie('maroon', 'cream'), 'arched', 'smile'),
        person('high-ponytail', 'skin_deep', Ponytail, shirt_tie('navy'), 'raised', 'beam', turn=1, jaw=-1),
        person('bob-glasses', 'skin_light', Bob, blazer_tie('maroon', 'navy'), 'soft', 'calm', glasses='round'),
    ],
    'judge': [
        person('quiff-stubble', 'skin_tan', Swept, open_shirt('olive'), 'thick', 'smirk', beard='stubble', turn=1),
        person('wavy-glasses', 'skin_deep', Wavy, blazer_tee('navy', 'cream'), 'soft', 'calm', glasses='square', beard='moustache'),
        person('fade-beard', 'skin_light', Fade, open_shirt('terracotta', polo=True), 'level', 'smile', beard='trim', turn=-1, jaw=1),
        person('long-waves', 'skin_brown', Long, open_shirt('teal'), 'arched', 'smile', studs=True, turn=1),
        person('side-bun-glasses', 'skin_tan', Bun, blazer_tee('maroon', 'cream'), 'soft', 'calm', glasses='round', studs=True),
        person('shoulder-curls', 'skin_deep', CurlyLong, tee('cream'), 'raised', 'beam', studs=True),
    ],
}


def main(out=OUT):
    out.mkdir(parents=True, exist_ok=True)
    for role, people in CAST.items():
        sheet = Image.new('RGBA', (3 * SIZE, -(-len(people) // 3) * SIZE))
        for i, p in enumerate(people):
            im = draw({**p, 'adult': role == 'judge', 'fem': i >= 3})
            im.save(out / f"{role}-{i + 1}-{p['name']}.png", optimize=True)
            sheet.paste(im, (i % 3 * SIZE, i // 3 * SIZE))
        sheet.save(out / f'{role}-sheet.png', optimize=True)


if __name__ == '__main__':
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else OUT)
