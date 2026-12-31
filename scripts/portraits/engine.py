"""Tiny pixel-art engine: every shape is rasterised straight onto a 64x64 grid, with no
anti-aliasing, and every colour comes from PALETTE. Masks are boolean arrays, [y, x]."""
import numpy as np
from PIL import Image, ImageDraw

SIZE = 64
# Ramps run dark -> light. Shadows lean red/purple and lights lean yellow (hue shifting).
PALETTE = {
    'line': ['#2a1518'],
    'hair': ['#141017', '#221c26', '#38313d', '#564d5a'],
    'skin_light': ['#8f4f38', '#b97650', '#d99b6c', '#ecb987'],
    'skin_tan': ['#7c4030', '#a5623f', '#c68355', '#dca06c'],
    'skin_brown': ['#66322a', '#8a4c35', '#aa6843', '#c38456'],
    'skin_deep': ['#4a2424', '#69382c', '#874d37', '#a36749'],
    'white': ['#a58a86', '#d2bba8', '#f2e4cb', '#fff6e2'],
    'maroon': ['#4a1a2a', '#6b2535', '#8c3642', '#ab5353'],
    'navy': ['#1f2038', '#2d3150', '#40496e', '#5d6a8e'],
    'olive': ['#3a3a26', '#555531', '#737342', '#939159'],
    'teal': ['#1d3b42', '#2b565a', '#3f7674', '#62958c'],
    'terracotta': ['#6b2c28', '#944435', '#b96246', '#d3845f'],
    'cream': ['#9a7560', '#c9a783', '#e8d0a6', '#f6e6c4'],
    'mouth': ['#5c2028', '#a84a4c'],
    'gold': ['#a8713a', '#efc873'],
}
RGB = {k: [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in v] for k, v in PALETTE.items()}
LINE = RGB['line'][0]


def poly(points):
    im = Image.new('1', (SIZE, SIZE))
    ImageDraw.Draw(im).polygon([(round(x), round(y)) for x, y in points], fill=1)
    return np.array(im)


def blob(points, n=10):
    """Closed Catmull-Rom curve through the points."""
    p, out = [np.array(q, float) for q in points], []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for t in np.arange(n) / n:
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return poly(out)


def disc(x, y, rx, ry=None):
    yy, xx = np.mgrid[:SIZE, :SIZE]
    return ((xx - x) / rx) ** 2 + ((yy - y) / (ry or rx)) ** 2 <= 1


def shift(m, dx, dy):
    out = np.zeros_like(m)
    out[max(dy, 0):SIZE + min(dy, 0), max(dx, 0):SIZE + min(dx, 0)] = \
        m[max(-dy, 0):SIZE + min(-dy, 0), max(-dx, 0):SIZE + min(-dx, 0)]
    return out


def mirror(m, axis=32):
    return shift(m[:, ::-1], 2 * axis - (SIZE - 1), 0)


class Canvas:
    def __init__(self):
        self.px = np.zeros((SIZE, SIZE, 4), np.uint8)

    def fill(self, mask, rgb):
        self.px[mask] = (*rgb, 255)

    def dots(self, points, rgb):
        for x, y in points:
            if 0 <= x < SIZE and 0 <= y < SIZE:
                self.px[y, x] = (*rgb, 255)

    def stroke(self, points, rgb, within=None):
        im = Image.new('1', (SIZE, SIZE))
        ImageDraw.Draw(im).line(points, fill=1)
        m = np.array(im)
        self.fill(m if within is None else m & within, rgb)

    def outline(self, mask, rgb=LINE):
        grown = shift(mask, 1, 0) | shift(mask, -1, 0) | shift(mask, 0, 1) | shift(mask, 0, -1)
        # A shape cut off by the bottom of the cell stays open there.
        self.fill(grown & ~mask, rgb)

    def layer(self, mask, ramp, line=LINE, shade=(2, 1), light=None):
        if line is not None:
            self.outline(mask, line)
        self.fill(mask, RGB[ramp][2])
        if light:
            self.fill(mask & ~shift(mask, *light), RGB[ramp][3])
        if shade:
            inner = shift(mask, -shade[0], -shade[1])
            inner[SIZE - shade[1]:] = mask[SIZE - shade[1]:]
            self.fill(mask & ~inner, RGB[ramp][1])

    def stamp(self, rows, x, y, key):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in key:
                    self.dots([(x + i, y + j)], key[ch])

    def image(self):
        return Image.fromarray(self.px, 'RGBA')
