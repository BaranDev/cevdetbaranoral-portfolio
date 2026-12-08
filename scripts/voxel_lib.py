"""Voxel renderer shared by the asset generators (voxel_build.py, voxel_scenes.py).

Projection: front-facing isometric. A cube's front face is a flat C x C
square; depth recedes up-right on a 2:1 slope (DX = 2 * DY), so every cube
also shows its top and right faces. Painter's order: back depth layers
first; inside a layer the recessed faces (tops, rights) go before the
fronts. Faces of one kind inside a layer never overlap, so they merge into
runs and into one path per colour per layer, which keeps files small.
"""


def hsh(*v):
    h = 2166136261
    for a in v:
        h = ((h ^ (a & 0xFFFF)) * 16777619) & 0xFFFFFFFF
    return h >> 7


def faces(cubes, pal, C, DX, DY, px=None, pz=None):
    """cubes: {(x, z, d): material}. z up, d = depth (0 = wall plane, + away).
    px / pz: tile periods, so the texture repeats seamlessly.
    Returns {d: (tops {(col, sy): [sx]}, rights {(col, sx): [sy]},
    fronts {(col, sy): [sx]}), C, DX, DY} for svg() to merge into runs."""
    layers = {}
    for (x, z, d), m in cubes.items():
        p = pal.get(m) or pal["stone"]  # "body" = stone with a periodic texture
        hx = x % px if px else x
        hz = z % pz if (pz and m == "body") else z  # body texture repeats with the shaft tile
        sx, sy = x * C + d * DX, -(z + 1) * C - d * DY
        tops, rights, fronts = layers.setdefault(d, ({}, {}, {}))
        if (x, z + 1, d) not in cubes:
            tops.setdefault((p["top"][hsh(hx, hz, d, 1) % len(p["top"])], sy), []).append(sx)
        if (x + 1, z, d) not in cubes:
            rights.setdefault((p["right"][hsh(hx, hz, d, 2) % len(p["right"])], sx + C), []).append(sy)
        if (x, z, d - 1) not in cubes:
            above = cubes.get((x, z + 1, d - 1))
            col = p["ao"] if above and above not in ("hole", "bore", "slot") and m not in ("hole", "bore", "slot")                 else p["front"][hsh(hx, hz, d, 3) % len(p["front"])]
            fronts.setdefault((col, sy), []).append(sx)
    return {"layers": layers, "C": C, "DX": DX, "DY": DY}


def runs_of(vals, step):
    vals = sorted(set(vals)); out = []; i = 0
    while i < len(vals):
        j = i
        while j + 1 < len(vals) and vals[j + 1] == vals[j] + step: j += 1
        out.append((vals[i], vals[j] + step - vals[i])); i = j + 1
    return out


def shapes(F):
    """merged shapes per layer, back to front: [(d, kind, col, bbox, path)]"""
    C, DX, DY = F["C"], F["DX"], F["DY"]
    out = []
    for d in sorted(F["layers"], reverse=True):
        tops, rights, fronts = F["layers"][d]
        for (col, sy), sxs in tops.items():
            for a, w in runs_of(sxs, C):
                out.append((d, 0, col, (a, sy - DY, a + w + DX, sy), f"M{a} {sy}l{DX} -{DY}h{w}l-{DX} {DY}z",
                            [(a, sy), (a + DX, sy - DY), (a + w + DX, sy - DY), (a + w, sy)]))
        for (col, x), sys_ in rights.items():
            for a, h in runs_of(sys_, C):
                out.append((d, 0, col, (x, a - DY, x + DX, a + h), f"M{x} {a}l{DX} -{DY}v{h}l-{DX} {DY}z",
                            [(x, a), (x + DX, a - DY), (x + DX, a + h - DY), (x, a + h)]))
        for (col, sy), sxs in fronts.items():
            for a, w in runs_of(sxs, C):
                out.append((d, 1, col, (a, sy, a + w, sy + C), f"M{a} {sy}h{w}v{C}h-{w}z",
                            [(a, sy), (a + w, sy), (a + w, sy + C), (a, sy + C)]))
    return out


def bounds(F, C=None):
    bb = [s[3] for s in shapes(F)]
    return min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb)


def svg(F, C, view):
    """recessed faces (tops, rights) of a layer never overlap each other, nor
    do its fronts; so inside each (layer, kind) group paths merge by colour"""
    vx, vy, vw, vh = view
    groups = {}
    order = []
    for d, kind, col, (x0, y0, x1, y1), path, _ in shapes(F):
        if not (x1 > vx and x0 < vx + vw and y1 > vy and y0 < vy + vh): continue
        key = (d, kind)
        if key not in groups: groups[key] = {}; order.append(key)
        groups[key].setdefault(col, []).append(path)
    body = "".join(f'<path fill="{col}" d="{"".join(ps)}"/>' for key in order for col, ps in groups[key].items())
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{vw:g}" height="{vh:g}" '
            f'viewBox="{vx:g} {vy:g} {vw:g} {vh:g}" shape-rendering="crispEdges">{body}</svg>')


def grouped(F):
    """paths in painter's order, merged by colour inside each (layer, kind)"""
    groups, order = {}, []
    for d, kind, col, _, path, _pts in shapes(F):
        key = (d, kind)
        if key not in groups: groups[key] = {}; order.append(key)
        groups[key].setdefault(col, []).append(path)
    return [(col, ps) for key in order for col, ps in groups[key].items()]


def raster(Fs, view, offsets=None):
    """Pixel-exact raster of one or more face sets (painter's order kept),
    sampling each pixel at its centre: returns a PIL RGBA image. Shapes are
    drawn 8x supersampled; the nearest-neighbour downscale keeps each
    output pixel's centre sample.
    offsets: per face set (dx, dy) in px (sprite sheet frames)."""
    from PIL import Image, ImageDraw
    vx, vy, vw, vh = view
    k = 8
    ss = Image.new("RGBA", (int(vw * k), int(vh * k)), (0, 0, 0, 0))
    dr = ImageDraw.Draw(ss)
    for i, F in enumerate(Fs):
        ox, oy = (offsets or [(0, 0)] * len(Fs))[i]
        for _d, _kind, col, _bb, _path, pts in shapes(F):
            dr.polygon([((x - vx + ox) * k, (y - vy + oy) * k) for x, y in pts], fill=col)
    out = ss.resize((int(vw), int(vh)), Image.NEAREST)  # nearest keeps each pixel's centre sample
    return out


def save_png(img, path):
    """exact-colour palette PNG (no dithering) with a transparent background"""
    p, trans = _pal(img)
    if trans is None: p.save(path, optimize=True)
    else: p.save(path, optimize=True, transparency=trans)


def _pal(img):
    from PIL import Image
    colors = {}
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            c = px[x, y]
            if c[3] == 0: c = (0, 0, 0, 0)
            colors.setdefault(c, len(colors))
    if len(colors) > 256: return img, None  # fall back to RGBA
    p = Image.new("P", img.size)
    pal = []
    for c in colors: pal += list(c[:3])
    p.putpalette(pal + [0] * (768 - len(pal)))
    data = [colors[(0, 0, 0, 0) if px[x, y][3] == 0 else px[x, y]] for y in range(img.height) for x in range(img.width)]
    p.putdata(data)
    return p, colors.get((0, 0, 0, 0))
