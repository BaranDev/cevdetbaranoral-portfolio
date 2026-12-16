"""Voxel fonts: Alagard and Pixelify Sans rebuilt out of cubes, so the voxel
lettering is ordinary text anywhere (any words, line wrapping, search, copy).

Each glyph is the source font's bitmap at its native pixel size (Alagard 16px,
Pixelify Sans 11px), one cube per lit pixel, extruded `depth` cubes and drawn
in the same front-facing projection as every other voxel asset (scripts/
voxel_lib.py: depth recedes up-right on a 2:1 slope).

The result is a COLRv0 colour font (Chrome, Edge, Firefox, Safari). It follows
the CSS `color`: front faces are painted in the text colour, and see-through
palette layers mix the tops 38% toward white and the rights 42% toward black,
the same shading as scripts/voxel_text.py. Layers go back to front, so nearer
cubes cover farther ones.

Alagard has no Turkish letters; Ç ç Ğ ğ İ ı Ö ö Ş ş Ü ü are built here from
the base letters plus pixel accents.

Run:  python scripts/voxel_font.py
Out:  public/fonts/voxel/alagard-voxel.woff2, public/fonts/voxel/pixelify-voxel.woff2

Use (crisp at whole multiples of the native size: 16px, 32px, 48px... for
Alagard Voxel; 11px, 22px, 33px... for Pixelify Voxel):
    @font-face { font-family: "Alagard Voxel"; src: url(/fonts/voxel/alagard-voxel.woff2) format("woff2"); }
    h2 { font-family: "Alagard Voxel"; font-size: 32px; color: #ece6d6; }
"""
import io, os, sys

from PIL import ImageFont
from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import flagOverlapSimple
from fontTools.varLib.instancer import instantiateVariableFont

sys.path.insert(0, os.path.dirname(__file__))
from voxel_lib import faces, shapes  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), "..")
FONTS_DIR = os.path.join(ROOT, "public", "fonts")
C, DX, DY = 2, 2, 1  # voxel_lib units: a cube is C wide, each depth step moves DX right, DY up
CURRENT = 0xFFFF  # COLR palette index for the text colour
TOP, RIGHT = 0, 1  # CPAL entries: see-through white and black
PALETTE = [(1, 1, 1, 0.38), (0, 0, 0, 0.42)]

SPECS = {
    "alagard": {
        "family": "Alagard Voxel", "files": ["alagard.woff2"], "px": 16, "wght": None, "depth": 2, "unit": 64,
        "copyright": "Voxel version (c) 2026 Cevdet Baran Oral (https://cevdetbaran.com). Based on Alagard by Hewett Tsoi (Pix3M).",
        "license": "Free font, built on Alagard by Hewett Tsoi (Pix3M); credit its author when you use it.",
        "license_url": "",
    },
    "pixelify": {
        "family": "Pixelify Voxel", "files": ["pixelify-sans-latin.woff2", "pixelify-sans-latin-ext.woff2"],
        "px": 11, "wght": 500, "depth": 1, "unit": 100,
        "copyright": "Copyright 2021 The Pixelify Sans Project Authors (https://github.com/eifetx/Pixelify-Sans). "
                     "Voxel version 2026 Cevdet Baran Oral (https://cevdetbaran.com).",
        "license": "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
        "license_url": "https://openfontlicense.org",
        # glyphs whose half-pixel details do not survive the 11px grid, redrawn: char -> (rows, advance)
        "draw": {"@": ([".####.", "#....#", "#.##.#", "#.###.", "#.....", ".####."], 7)},
    },
}


def load(file, px, wght):
    """the source as a PIL font at its native pixel size, plus its cmap and metrics"""
    t = TTFont(os.path.join(FONTS_DIR, file))
    if wght: t = instantiateVariableFont(t, {"wght": wght})
    t.flavor = None
    buf = io.BytesIO(); t.save(buf); buf.seek(0)
    return ImageFont.truetype(buf, px), set(t.getBestCmap()), t


def bitmap(font, ch):
    """lit pixels as {(x, z)}: x right from the pen, z up, row 0 sits on the baseline"""
    mask, (ox, oy) = font.getmask2(ch, mode="1", anchor="ls")
    w, h = mask.size
    return {(ox + i, -(oy + j) - 1) for j in range(h) for i in range(w) if mask.getpixel((i, j))}


# ── pixel accents for the Turkish letters Alagard lacks ─────────
DOT = [".#", "##"]
BREVE = ["#..#", ".##."]
CEDILLA = [".#.", "..#", "##."]


def mark(rows, x0, ztop):
    return {(x0 + i, ztop - j) for j, r in enumerate(rows) for i, c in enumerate(r) if c == "#"}


def box(px):
    xs = [p[0] for p in px]; zs = [p[1] for p in px]
    return min(xs), max(xs), min(zs), max(zs)


def above(px, rows, gap=1):
    x0, x1, _, z1 = box(px)
    return px | mark(rows, (x0 + x1 + 1 - len(rows[0])) // 2, z1 + gap + len(rows))


def dots(px, gap=1):
    x0, x1, _, z1 = box(px)
    w, ztop = len(DOT[0]), z1 + gap + len(DOT)
    m = 1 if x1 - x0 + 1 >= 2 * w + 3 else 0
    return px | mark(DOT, x0 + m, ztop) | mark(DOT, x1 - m - w + 1, ztop)


def below(px, rows):
    x0, x1, z0, _ = box(px)
    return px | mark(rows, (x0 + x1 + 1 - len(rows[0])) // 2, z0 - 1)


def dotless(px):
    """drop the i's dot: everything above its first empty row"""
    _, _, z0, z1 = box(px)
    rows = sorted({z for _, z in px})
    gap = next(z for z in range(z1, z0, -1) if z not in rows)
    return {p for p in px if p[1] < gap}


TURKISH = {  # char: (base, accent)
    "İ": ("I", lambda p: above(p, DOT)), "ı": ("i", dotless),
    "Ö": ("O", dots), "ö": ("o", dots), "Ü": ("U", dots), "ü": ("u", dots),
    "Ğ": ("G", lambda p: above(p, BREVE)), "ğ": ("g", lambda p: above(p, BREVE)),
    "Ç": ("C", lambda p: below(p, CEDILLA)), "ç": ("c", lambda p: below(p, CEDILLA)),
    "Ş": ("S", lambda p: below(p, CEDILLA)), "ş": ("s", lambda p: below(p, CEDILLA)),
}


# ── cubes -> COLR layers ────────────────────────────────────────
MAT = {"front": ["F"], "top": ["T"], "right": ["R"], "ao": "F"}


def layers(pixels, depth):
    """[(palette index, [polygon])] back to front. Per depth slab: its tops and
    rights in the text colour, a white veil over the tops, a black one over the
    rights, then its fronts in the text colour (fronts cover recessed faces)."""
    cubes = {(x, z, d): "F" for x, z in pixels for d in range(depth)}
    out = []

    def add(idx, polys):
        if not polys: return
        if out and out[-1][0] == idx: out[-1][1].extend(polys)  # same paint in a row: one layer
        else: out.append((idx, list(polys)))

    slabs = {}
    for d, kind, col, _bb, _path, pts in shapes(faces(cubes, {"F": MAT, "stone": MAT}, C, DX, DY)):
        slabs.setdefault(d, {"T": [], "R": [], "F": []})[col].append(pts)
    for d in sorted(slabs, reverse=True):
        s = slabs[d]
        add(CURRENT, s["T"] + s["R"])
        add(TOP, s["T"])
        add(RIGHT, s["R"])
        add(CURRENT, s["F"])
    return out


def glyph(polys, unit):
    """voxel_lib polygons (svg units, y down) -> TrueType glyph, all contours clockwise"""
    pen = TTGlyphPen(None)
    k = unit // C
    for pts in polys:
        p = [(x * k, -y * k) for x, y in pts]
        if sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(p, p[1:] + p[:1])) > 0: p.reverse()
        pen.moveTo(p[0])
        for q in p[1:]: pen.lineTo(q)
        pen.closePath()
    g = pen.glyph()
    if g.numberOfContours > 0: g.flags[0] |= flagOverlapSimple  # contours overlap on purpose
    return g


def build(key, spec):
    px, unit, depth = spec["px"], spec["unit"], spec["depth"]
    sources = [load(f, px, spec["wght"]) for f in spec["files"]]
    metrics = sources[0][2]
    upm = px * unit
    scale = upm / metrics["head"].unitsPerEm

    chars = sorted({c for _, cmap, _ in sources for c in cmap if c >= 0x20 and c not in (0x3000,)} | {ord(c) for c in TURKISH})
    order, cmap, glyphs, hmtx, colr = [".notdef", "space"], {0x20: "space"}, {}, {}, {}
    pen = TTGlyphPen(None); glyphs[".notdef"] = pen.glyph(); glyphs["space"] = TTGlyphPen(None).glyph()
    space = round(sources[0][0].getlength(" ")) * unit
    hmtx[".notdef"] = (space, 0); hmtx["space"] = (space, 0)
    ymin = ymax = 0
    for cp in chars:
        if cp == 0x20: continue
        ch = chr(cp)
        font = next((f for f, cm, _ in sources if cp in cm), None)
        if ch in spec.get("draw", {}):
            rows, adv = spec["draw"][ch]
            pixels = mark(rows, 0, len(rows) - 1)
        elif font is None:  # only Alagard's Turkish letters land here
            base, accent = TURKISH[ch]
            pixels, adv = accent(bitmap(sources[0][0], base)), sources[0][0].getlength(base)
        else:
            pixels, adv = bitmap(font, ch), font.getlength(ch)
        name = f"uni{cp:04X}"
        order.append(name); cmap[cp] = name
        adv = round(adv) * unit
        lys = layers(pixels, depth) if pixels else []
        allp = [p for _, polys in lys for p in polys]
        glyphs[name] = glyph(allp, unit)  # fallback shape for renderers without colour fonts
        xs = [x * unit // C for p in allp for x, _ in p]
        hmtx[name] = (adv, min(xs) if xs else 0)
        if lys:
            ys = [-y * unit // C for p in allp for _, y in p]
            ymin, ymax = min(ymin, min(ys)), max(ymax, max(ys))
            colr[name] = []
            for i, (idx, polys) in enumerate(lys):
                lname = f"{name}.l{i}"
                order.append(lname); glyphs[lname] = glyph(polys, unit)
                hmtx[lname] = (adv, min(x * unit // C for p in polys for x, _ in p))
                colr[name].append((lname, idx))

    asc = round(metrics["hhea"].ascent * scale) + (depth * unit) // 2  # room for the top faces
    desc = round(metrics["hhea"].descent * scale)
    fb = FontBuilder(upm, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(hmtx)
    fb.setupHorizontalHeader(ascent=asc, descent=desc)
    fb.setupNameTable({
        "familyName": spec["family"], "styleName": "Regular", "uniqueFontIdentifier": f"{spec['family']} 1.0",
        "fullName": spec["family"], "psName": spec["family"].replace(" ", "") + "-Regular", "version": "Version 1.000",
        "copyright": spec["copyright"], "licenseDescription": spec["license"],
        "designer": "Cevdet Baran Oral (voxel version)",
        **({"licenseInfoURL": spec["license_url"]} if spec["license_url"] else {}),
    })
    fb.setupOS2(sTypoAscender=asc, sTypoDescender=desc, sTypoLineGap=0,
                usWinAscent=max(asc, ymax), usWinDescent=max(-desc, -ymin),
                sCapHeight=round(getattr(metrics["OS/2"], "sCapHeight", 0) * scale),
                sxHeight=round(getattr(metrics["OS/2"], "sxHeight", 0) * scale), fsType=0)
    fb.setupPost()
    fb.font["COLR"] = buildCOLR(colr, version=0)
    fb.font["CPAL"] = buildCPAL([PALETTE])
    fb.font.flavor = "woff2"
    out = os.path.join(FONTS_DIR, "voxel", f"{key}-voxel.woff2")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    fb.save(out)
    print(f"{spec['family']}: {len(colr)} glyphs, {len(order)} outlines, {os.path.getsize(out) / 1024:.1f} KB")


if __name__ == "__main__":
    for key, spec in SPECS.items():
        build(key, spec)
