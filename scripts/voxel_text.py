"""Voxel lettering for the hero: the name (Alagard) and the title (Pixelify
Sans) extruded into cubes, same front-facing isometric projection as every
other voxel asset (depth recedes up-right on a 2:1 slope).

Each lit pixel of the font's bitmap is one cube. Front faces keep the text's
CSS colours (the name keeps its primary -> accent -> magical gradient), tops
are a lighter tint and right faces a darker shade of the same colour.

Run after changing personal.name / personal.title in portfolioData.json or
the colour tokens in src/index.css:
    python scripts/voxel_text.py
Writes public/voxel/text-<key>-{light,dark}.svg (name, title, h-<section>) and
src/data/voxelText.json (sizes and fonts VoxelText needs).
"""
import io, json, os, sys

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(__file__))
from voxel_lib import faces, bounds, svg  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), "..")
C, DX, DY = 2, 2, 1  # one font pixel = one cube = 2 svg units

# colour tokens from src/index.css (:root / .dark)
ROOMS = {
    "light": {"primary": "#b3261e", "accent": "#2b6e2b", "magical": "#2f62c9", "secondary": "#565b6a", "text": "#1f2230"},
    "dark": {"primary": "#ffb547", "accent": "#5fd8ff", "magical": "#ff5fd2", "secondary": "#a8a3b6", "text": "#ece6d6"},
}


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def hexc(c): return "#%02x%02x%02x" % tuple(round(v) for v in c)
def mix(a, b, t): return hexc([x + (y - x) * t for x, y in zip(rgb(a), rgb(b))])


def material(c):
    return {"front": [c], "top": [mix(c, "#ffffff", 0.38)], "right": [mix(c, "#000000", 0.42)], "ao": c}


def bitmap(font_file, size, text, wght=None):
    """1-bit raster of the text, one font pixel per image pixel: set of (x, y)"""
    t = TTFont(os.path.join(ROOT, "public", "fonts", font_file))
    if wght: t = instantiateVariableFont(t, {"wght": wght})
    t.flavor = None
    buf = io.BytesIO(); t.save(buf); buf.seek(0)
    font = ImageFont.truetype(buf, size)
    x0, y0, x1, y1 = font.getbbox(text)
    img = Image.new("1", (x1 - x0 + 2, y1 - y0 + 2), 0)
    d = ImageDraw.Draw(img); d.fontmode = "1"
    d.text((-x0 + 1, -y0 + 1), text, font=font, fill=1)
    px = img.load()
    return {(x, y) for y in range(img.height) for x in range(img.width) if px[x, y]}, img.height


def advance(font_file, size, text, wght=None):
    """unhinted advance width of the text in font pixels: what a browser lays out
    (the 1-bit raster snaps each glyph to whole pixels and comes out wider)"""
    t = TTFont(os.path.join(ROOT, "public", "fonts", font_file))
    if wght: t = instantiateVariableFont(t, {"wght": wght})
    cmap, hmtx = t.getBestCmap(), t["hmtx"]
    return sum(hmtx[cmap[ord(ch)]][0] for ch in text) * size / t["head"].unitsPerEm


def build(pixels, H, depth, colour_at):
    """cubes {(x, z, d): material key} + palette; z counts up from the bottom row"""
    cubes, pal = {}, {}
    for x, y in pixels:
        col = colour_at(x, y)
        pal.setdefault(col, material(col))
        for d in range(depth):
            cubes[(x, H - 1 - y, d)] = col
    pal["stone"] = material("#808080")
    return cubes, pal


def gradient(pixels, stops):
    """CSS bg-gradient-to-br across the lettering's box, quantised to 16 bands"""
    xs = [p[0] for p in pixels]; ys = [p[1] for p in pixels]
    W, H = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
    a, b, c = stops

    def at(x, y):
        t = round(((x - min(xs)) / W / 2 + (y - min(ys)) / H / 2) * 16) / 16
        return mix(a, b, t * 2) if t <= 0.5 else mix(b, c, (t - 0.5) * 2)
    return at


data = json.load(open(os.path.join(ROOT, "src", "data", "portfolioData.json"), encoding="utf-8"))["personal"]
JOBS = {
    # key: (font file, raster px = 1 font pixel, text, weight, depth in cubes, colour)
    "name": ("alagard.woff2", 16, data["name"], None, 2, lambda r, px: gradient(px, (r["primary"], r["accent"], r["magical"]))),
    "title": ("pixelify-sans-latin.woff2", 11, data["title"], 500, 1, lambda r, px: (lambda x, y: r["secondary"])),
}
# section titles (SectionHeading title prop): key = the section's slug
HEADINGS = {
    "experience": "Experience",
    "projects": "Featured Projects",
    "skills": "Technical Skills",
    "education": "Education",
    "awards": "Awards & Certifications",
    "contact": "Let's Connect",
}
for slug, text in HEADINGS.items():
    JOBS[f"h-{slug}"] = ("alagard.woff2", 16, text, None, 2, lambda r, px: (lambda x, y: r["text"]))

manifest = {}
for key, (ff, size, text, wght, depth, paint) in JOBS.items():
    pixels, H = bitmap(ff, size, text, wght)
    for room, r in ROOMS.items():
        cubes, pal = build(pixels, H, depth, paint(r, pixels))
        F = faces(cubes, pal, C, DX, DY)
        x0, y0, x1, y1 = bounds(F, C)
        out = svg(F, C, (x0, y0, x1 - x0, y1 - y0))
        path = os.path.join(ROOT, "public", "voxel", f"text-{key}-{room}.svg")
        open(path, "w", encoding="utf-8").write(out)
        print(f"{key}-{room}: {x1 - x0}x{y1 - y0} units, {len(out) / 1024:.1f} KB")
    # w, h in font pixels (C svg units each): VoxelText sizes the art as w * p, h * p
    # and lays the real (transparent) text over it in the same font at size * p
    manifest[key] = {"text": text, "w": (x1 - x0) / C, "h": (y1 - y0) / C,
                     "font": "heading" if ff.startswith("alagard") else "body", "size": size, "weight": wght or 400,
                     # letter-spacing (font px) that stretches the live text over the lettering, extrusion excluded
                     "ls": round(((x1 - x0) / C - depth - advance(ff, size, text, wght)) / len(text), 3)}

json.dump(manifest, open(os.path.join(ROOT, "src", "data", "voxelText.json"), "w"), indent=2)
print(json.dumps(manifest))
