"""Generate the voxel assets once (castle, card frame, theme switch, LED) as SVGs
in public/voxel/. Rerun only when the art changes:  python scripts/voxel_build.py

Projection: front-facing isometric. A cube's front face is a flat C x C
square, so wall fronts read as straight, clean surfaces (content panels are
"painted" on them); depth recedes up-right on the 2:1 slope of the voxel
LED, so every cube also shows its top and right faces.

Painter's order: back depth layers first; inside a layer the recessed faces
(tops, rights) go before the front faces. Faces of one kind inside a layer
never overlap, so they merge into one path per colour per layer, which keeps
the files small. Stone gets per-cube tone variation (a mixed-brick texture,
like a Minecraft build) and ambient occlusion under overhangs.

Prints the layout metrics the React side needs (src/constants/castle.ts).
"""

import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from voxel_lib import hsh, faces, runs_of, shapes, bounds, svg, grouped as _grouped  # noqa: E402

ROOMS = {
    "light": {
        "stone": {"front": ["#353946", "#2f3340", "#3b3f4e", "#2b2f3b"], "top": ["#5d6375", "#555b6c"],
                  "right": ["#1b1d26", "#21232d"], "ao": "#22252e"},
        "hole": {"front": ["#0b0c10"], "top": ["#0b0c10"], "right": ["#0b0c10"], "ao": "#0b0c10"},
    },
    "dark": {
        "stone": {"front": ["#c6c1d4", "#bcb6cb", "#cfcadc", "#b5afc5"], "top": ["#eeebf5", "#e4e1ed"],
                  "right": ["#8b859b", "#837d93"], "ao": "#9e98af"},
        "hole": {"front": ["#2b2740"], "top": ["#2b2740"], "right": ["#2b2740"], "ao": "#2b2740"},
    },
}


C, DX, DY = 4, 4, 2  # castle cube: 4px front face, one cube of depth = 4px right, 2px up
total = 0


def write(name, cubes, view_fn, px=None, pz=None, CC=C, DDX=DX, DDY=DY, rooms=ROOMS):
    global total
    for room, pal in rooms.items():
        L = faces(cubes, pal, CC, DDX, DDY, px, pz)
        out = svg(L, CC, view_fn(L))
        open(f"public/voxel/{name}-{room}.svg", "w").write(out)
        total += len(out)


# ── curtain wall: body 2 deep, protruding ledge on corbels, chunky merlons
# (2 deep) on the ledge, a low back parapet. Tiles in x every P cubes.
def wall(P, merlons):
    c = {}
    for x in range(-P, 2 * P):
        k = x % P
        for z in range(4):
            for d in (0, 1): c[(x, z, d)] = "stone"
        c[(x, 3, -1)] = "stone"          # ledge (string course)
        c[(x, 4, 1)] = "stone"           # back parapet
        if merlons:
            if k in (1, 4): c[(x, 2, -1)] = "stone"            # corbels under the ledge
            if 1 <= k <= 4:
                for z in (4, 5):
                    for d in (-1, 0): c[(x, z, d)] = "stone"   # merlon
    return c


def x_tile(P):
    def v(L):
        _, y0, _, y1 = bounds(L, C)
        return (0, y0, P * C, y1 - y0)
    return v


wall6 = wall(6, True)
write("castle/wall", wall6, x_tile(6), px=6)
write("castle/course", wall(2, False), x_tile(2), px=2)
_, wy0, _, wy1 = bounds(faces(wall6, ROOMS["light"], C, DX, DY, 6), C)

# ── plinth: a protruding slab in front of the panel bottom, 2 cubes tall
plinth = {(x, z, -1): "stone" for x in range(-2, 4) for z in range(2)}
write("castle/plinth", plinth, x_tile(2), px=2)
_, py0, _, py1 = bounds(faces(plinth, ROOMS["light"], C, DX, DY, 2), C)

# ── tower: 10x3 body standing one cube proud of the wall (d = -1), an
# overhanging ring on corbels, merlons on the ring, a cross arrow-slit and a
# flag pole. The body repeats as the shaft tile (period 2 cubes).
N, ZB = 10, 12
def tower_body(z_range):
    return {(x, z, d): "body" for x in range(N) for z in z_range for d in (-1, 0, 1)}

tower = tower_body(range(0, ZB))
for x in range(-1, N + 1):
    for d in (-2, -1, 0, 1):
        for z in (ZB, ZB + 1): tower[(x, z, d)] = "stone"          # ring
for x in range(0, N, 2): tower[(x, ZB - 1, -2)] = "stone"         # front corbels
for d in (-1, 1): tower[(N, ZB - 1, d)] = "stone"                  # side corbels
for x in range(-1, N + 1):
    if (x + 1) % 3 != 2:
        for z in (ZB + 2, ZB + 3): tower[(x, z, -2)] = tower[(x, z, 1)] = "stone"
for d in (-1, 0):
    if (d + 2) % 3 != 2:
        for z in (ZB + 2, ZB + 3): tower[(N, z, d)] = tower[(-1, z, d)] = "stone"
for z in range(ZB + 2, ZB + 8): tower[(4, z, 0)] = "stone"         # flag pole
for z in (ZB - 6, ZB - 5, ZB - 4): tower[(4, z, -1)] = "hole"      # arrow-slit
for x in (3, 5): tower[(x, ZB - 5, -1)] = "hole"

Lt = faces(tower, ROOMS["light"], C, DX, DY, pz=2)
tx0, ty0, tx1, _ = bounds(Lt, C)
cut = -4 * C + DY  # crown view ends at the bottom edge of body row z=4 (front, d=-1); on the shaft's 8px grid
write("castle/crown", tower, lambda _: (tx0, ty0, tx1 - tx0, cut - ty0), pz=2)
shaft = tower_body(range(-6, 12))
write("castle/shaft", shaft, lambda _: (tx0, cut, tx1 - tx0, 2 * C), pz=2)

# ── card frame: a 9-slice voxel slab. The card stands out of the page one
# slab deep (SD px up, 2 * SD px right, the 2:1 slope): a lit top face and a
# shaded right face drawn outside the card (border-image-outset), and on its
# front a ring of small cubes, one per 8px cell: 6px front face, depth 2px
# right / 1px up. Image 32 x 28: front plane x 0..24, y SD..SD+24; slices
# top SD+8, right 2*SD+8, bottom 8, left 8 (see shadow-neumorphic in
# src/index.css, which must match these numbers).
SD = 4
CARD = {
    "light": {"front": ["#b8b1a3", "#b2ab9c"], "top": "#ddd7cb", "right": "#8f887b",
              "slab_top": "#fdfbf6", "slab_right": "#cfc7b6"},
    "dark": {"front": ["#3d3850", "#38334a"], "top": "#56506a", "right": "#29253a",
             "slab_top": "#2c2838", "slab_right": "#0b0a0f"},
}
for room, s in CARD.items():
    W = H = 24
    body = [
        # slab faces: top (0,SD)-(2SD,0)-(W+2SD,0)-(W,SD); right (W,SD)-(W+2SD,0)-(W+2SD,H)-(W,H+SD)
        f'<path fill="{s["slab_top"]}" d="M0 {SD}L{2 * SD} 0H{W + 2 * SD}L{W} {SD}z"/>',
        f'<path fill="{s["slab_right"]}" d="M{W} {SD}L{W + 2 * SD} 0V{H}L{W} {H + SD}z"/>',
    ]
    for gy in range(3):
        for gx in range(3):
            if (gx, gy) == (1, 1): continue
            x0, y0 = gx * 8, SD + gy * 8 + 2
            f = s["front"][(gx + gy) % len(s["front"])]
            body.append(f'<path fill="{s["top"]}" d="M{x0} {y0}l2 -1h6l-2 1z"/>'
                        f'<path fill="{s["right"]}" d="M{x0 + 6} {y0}l2 -1v6l-2 1z"/>'
                        f'<path fill="{f}" d="M{x0} {y0}h6v6h-6z"/>')
    w, h = W + 2 * SD, H + SD
    out = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
           'shape-rendering="crispEdges">' + "".join(body) + "</svg>")
    open(f"public/voxel/card-{room}.svg", "w").write(out)
    total += len(out)

# ── theme switch: a panel-mount toggle in the same 2:1 perspective, at a
# finer 2px cube so it can carry hardware detail: a brushed plate in a
# raised beveled frame, slotted corner screws, recessed label windows (the
# Light / Dark text is HTML laid into them), an indicator lamp per mode in
# a bezel (warm = light, cool = dark; the active one is lit), a hex nut on
# a washer with a bore, and a bat-handle lever rising off the plate. Three
# frames: lever left (light), pointing at you (mid-flip), right (dark).
# "full" spans the expanded sidebar; "mini" is the square plate of the
# collapsed rail and the phone header, its knob reaching past the plate.
SC, SDX, SDY = 2, 2, 1
STEEL = {
    "plate": {"front": ["#c9cdd6"], "top": ["#eef0f4"], "right": ["#858b9b"], "ao": "#a9aeba"},
    "plate2": {"front": ["#c2c6d0"], "top": ["#eef0f4"], "right": ["#858b9b"], "ao": "#a9aeba"},
    "frame": {"front": ["#b6bbc7"], "top": ["#f4f5f8"], "right": ["#757b8b"], "ao": "#9ea3b0"},
    "floor": {"front": ["#a9aebb"], "top": ["#d5d8df"], "right": ["#7d8392"], "ao": "#979cab"},
    "screw": {"front": ["#8f95a3"], "top": ["#dfe2e8"], "right": ["#5b606d"], "ao": "#8f95a3"},
    "slot": {"front": ["#2a2d35"], "top": ["#2a2d35"], "right": ["#2a2d35"], "ao": "#2a2d35"},
    "washer": {"front": ["#a3a9b6"], "top": ["#e2e5ec"], "right": ["#646a78"], "ao": "#8f95a3"},
    "nut": {"front": ["#7d8392"], "top": ["#c9cdd6"], "right": ["#4a4f5c"], "ao": "#6f7584"},
    "bore": {"front": ["#1d2027"], "top": ["#1d2027"], "right": ["#1d2027"], "ao": "#1d2027"},
    "rod": {"front": ["#6b7180"], "top": ["#a7adba"], "right": ["#40444f"], "ao": "#5f6472"},
    "knob": {"front": ["#3f434e"], "top": ["#6f7584"], "right": ["#262931"], "ao": "#3a3e48"},
    "khi": {"front": ["#6f7584"], "top": ["#a7adba"], "right": ["#3f434e"], "ao": "#6f7584"},
    "bezel": {"front": ["#6b7180"], "top": ["#b6bbc7"], "right": ["#454a57"], "ao": "#5f6472"},
    "warm_on": {"front": ["#ffd76a"], "top": ["#fff4c9"], "right": ["#d9a83a"], "ao": "#ffd76a"},
    "warm_off": {"front": ["#6e6146"], "top": ["#8a7b5c"], "right": ["#4d4331"], "ao": "#6e6146"},
    "cool_on": {"front": ["#73bbff"], "top": ["#d7ecff"], "right": ["#3d82d4"], "ao": "#73bbff"},
    "cool_off": {"front": ["#3a4a63"], "top": ["#53637e"], "right": ["#283447"], "ao": "#3a4a63"},
}
STEEL["stone"] = STEEL["plate"]

def box_(x0, x1, z0, z1, d, m, cut=False):
    """filled rectangle of cubes at depth d; cut = round off the 4 corners"""
    out = {}
    for x in range(x0, x1 + 1):
        for z in range(z0, z1 + 1):
            if cut and x in (x0, x1) and z in (z0, z1): continue
            out[(x, z, d)] = m
    return out

def plate(W, Z, fw):
    c = {}
    for x in range(W):
        for z in range(Z):
            c[(x, z, 1)] = "plate"
            c[(x, z, 0)] = "plate2" if z % 3 == 0 else "plate"     # brushed streaks
            if x < fw or x >= W - fw or z < fw or z >= Z - fw:
                c[(x, z, -1)] = "frame"                             # beveled frame
    return c

def screw(cx, cz):  # rounded 4x4 head (cx..cx+1 is its centre) with a short slot
    c = box_(cx - 1, cx + 2, cz - 1, cz + 2, -1, "screw", cut=True)
    for x in (cx, cx + 1): c[(x, cz, -1)] = "slot"
    return c

def lamp(cx, cz, mat):  # rounded bezel ring around a 2x2 lens (cx..cx+1)
    c = box_(cx - 1, cx + 2, cz - 1, cz + 2, -1, "bezel", cut=True)
    c |= box_(cx, cx + 1, cz, cz + 1, -2, mat)
    return c

def window(x0, x1, z0, z1):  # recessed label window: the plate face is cut away
    return {(x, z, 0): None for x in range(x0, x1 + 1) for z in range(z0, z1 + 1)} | \
        {(x, z, 1): "floor" for x in range(x0, x1 + 1) for z in range(z0, z1 + 1)}

def mount(cx, cz, washer, nut):  # washer + hex nut + bore, centred between cx and cx+1
    c = box_(cx - washer + 1, cx + washer, cz - washer + 1, cz + washer, -1, "washer", cut=True)
    c |= box_(cx - nut + 1, cx + nut, cz - nut + 1, cz + nut, -2, "nut", cut=True)
    c |= box_(cx, cx + 1, cz, cz + 1, -2, "bore")
    return c

def bat(x0, z0, d_front, w=4):  # bat-handle knob, rounded front, a highlight
    c = box_(x0, x0 + w - 1, z0, z0 + w - 1, d_front + 1, "knob", cut=True)
    c |= box_(x0, x0 + w - 1, z0, z0 + w - 1, d_front, "knob", cut=True)
    c[(x0 + 1, z0 + w - 2, d_front)] = "khi"
    return c

def assemble(*parts):
    c = {}
    for p in parts: c.update(p)
    return {k: v for k, v in c.items() if v}

def frames_view(frames):
    bb = [bounds(faces(c, STEEL, SC, SDX, SDY), SC) for c in frames.values()]
    x0, y0 = min(b[0] for b in bb), min(b[1] for b in bb)
    return (x0, y0, max(b[2] for b in bb) - x0, max(b[3] for b in bb) - y0)

def write_layers(name, layers, view):
    """the switch ships as stacked layers sharing one viewBox: a base (plate,
    hardware, lamps off) plus small overlays (lit lens, lever per state).
    Overlays are all in front of the base, so stacking = one full render."""
    global total
    for part, c in layers.items():
        out = svg(faces(c, STEEL, SC, SDX, SDY), SC, view)
        open(f"public/voxel/switch-{name}-{part}.svg", "w").write(out)
        total += len(out)

def mirror(parts, W):
    return {(W - 1 - x, z, d): m for (x, z, d), m in parts.items()}

# full: 84 x 24 cubes (168 x 48 px)
W, Z = 84, 24
base = assemble(plate(W, Z, 2), screw(4, 4), screw(78, 4), screw(4, 18), screw(78, 18),
                window(10, 31, 3, 9), window(52, 73, 3, 9))
lev_l = assemble({(x, z, d): "rod" for x, d in ((39, -3), (38, -3), (37, -4), (36, -4), (35, -5), (34, -5))
                  for z in (13, 14)}, bat(30, 12, -7))
lev_m = assemble({(x, z, d): "rod" for x in (41, 42) for z in (13, 14) for d in (-3, -4, -5, -6)},
                 bat(40, 12, -8))
lens = lambda cx, cz, m: box_(cx, cx + 1, cz, cz + 1, -2, m)
fbase = assemble(base, lamp(20, 16, "warm_off"), lamp(63, 16, "cool_off"), mount(41, 13, 4, 3))
full = {
    "base": fbase,
    "lamp-warm": lens(20, 16, "warm_on"),
    "lamp-cool": lens(63, 16, "cool_on"),
    "lever-light": lev_l,
    "lever-mid": lev_m,
    "lever-dark": mirror(lev_l, W),
}
fview = frames_view({k: assemble(fbase, v) for k, v in full.items()})
write_layers("full", full, fview)

# mini: 16 x 16 cubes (32 x 32 px); a tiny mode lamp in the top-right corner
MW = 16
mbase = assemble(plate(MW, MW, 1), screw(2, 2), screw(2, 12), screw(12, 2),
                 box_(11, 14, 11, 14, -1, "bezel", cut=True), box_(12, 13, 12, 13, -2, "warm_off"),
                 mount(7, 7, 3, 2))
mlev_l = assemble({(x, z, d): "rod" for x, d in ((6, -3), (5, -3), (4, -4)) for z in (7, 8)}, bat(1, 6, -5, 3))
mini = {
    "base": mbase,
    "lamp-warm": box_(12, 13, 12, 13, -2, "warm_on"),
    "lamp-cool": box_(12, 13, 12, 13, -2, "cool_on"),
    "lever-light": mlev_l,
    "lever-mid": assemble({(x, z, d): "rod" for x in (7, 8) for z in (7, 8) for d in (-3, -4)}, bat(6, 6, -6)),
    "lever-dark": mirror(mlev_l, MW),
}
mview = frames_view({k: assemble(mbase, v) for k, v in mini.items()})
write_layers("mini", mini, mview)

def win_rect(x0, x1, z0, z1, view):  # label window floor (d=1), in box px
    return (x0 * SC + SDX - view[0], -(z1 + 1) * SC - SDY - view[1], (x1 - x0 + 1) * SC, (z1 - z0 + 1) * SC)

# ── LED: a 5mm LED in the castle perspective: two steel legs (the anode is
# longer), a darker base rim, a 3x2 lens, a stepped dome and a highlight
LED = {
    "on": {"led": {"front": ["#4be86e"], "top": ["#a8ffbc"], "right": ["#2fae4d"], "ao": "#3fcf60"},
           "rim": {"front": ["#2a9c44"], "top": ["#5fe07e"], "right": ["#1d6e30"], "ao": "#2a9c44"},
           "hi": {"front": ["#c9ffd6"], "top": ["#ffffff"], "right": ["#7fe39a"], "ao": "#c9ffd6"}},
    "off": {"led": {"front": ["#1d4a2a"], "top": ["#2f6b40"], "right": ["#12301b"], "ao": "#1a4226"},
            "rim": {"front": ["#163a21"], "top": ["#245a33"], "right": ["#0d2414"], "ao": "#163a21"},
            "hi": {"front": ["#3b7a4e"], "top": ["#4f9463"], "right": ["#24583a"], "ao": "#3b7a4e"}},
}
LC, LDX, LDY = 3, 2, 1  # small cubes, same 2:1 slope
led = {(0, z, 0): "steel" for z in range(3)} | {(2, z, 0): "steel" for z in (1, 2)}
for x in range(3):
    for d in (0, 1):
        led[(x, 3, d)] = "rim"
        for z in range(4, 7): led[(x, z, d)] = "led"
for d in (0, 1): led[(1, 7, d)] = "led"
led[(0, 6, 0)] = "hi"
for name, pal in LED.items():
    pal["steel"] = {"front": ["#b3b8c4"], "top": ["#e2e5ec"], "right": ["#858b9b"], "ao": "#b3b8c4"}
    pal["stone"] = pal["led"]
lb = bounds(faces(led, LED["on"], LC, LDX, LDY), LC)
for name, pal in LED.items():
    out = svg(faces(led, pal, LC, LDX, LDY), LC, (lb[0], lb[1], lb[2] - lb[0], lb[3] - lb[1]))
    open(f"public/voxel/led-{name}.svg", "w").write(out)
    total += len(out)

# ── overworld map tiles (Experience section): a grass tile with voxel trees,
# hills and rocks in the same 2:1 perspective (2px cubes), and a sea tile.
# Day map for the light room, night map for the dark room.
MAP = {
    "light": {"grass": "#7cbf4a", "specks": ["#6aab3c", "#93d05e", "#6aab3c", "#f4e27a", "#f6f3ea", "#e98ab0"], "sea": "#3f8fd6", "wave": "#8cc8ff",
              "leaf": {"front": ["#3f8f3a", "#4a9c40"], "top": ["#76c55a", "#6dba52"], "right": ["#2b6a2c"], "ao": "#33752f"},
              "trunk": {"front": ["#7a5230"], "top": ["#9a6c42"], "right": ["#55391f"], "ao": "#6a4528"},
              "hill": {"front": ["#5f9c3c", "#58933a"], "top": ["#8fd062", "#86c75a"], "right": ["#457a2c"], "ao": "#4f8a33"},
              "rock": {"front": ["#9aa0a8", "#8d939c"], "top": ["#c6cbd2"], "right": ["#6b7079"], "ao": "#868c95"}},
    "dark": {"grass": "#2c4636", "specks": ["#253d2e", "#365541", "#253d2e", "#8a8f5a", "#5d6a78", "#6a4a68"], "sea": "#15254a", "wave": "#2f4f86",
             "leaf": {"front": ["#1e3b2a", "#234431"], "top": ["#36604a", "#315842"], "right": ["#13281b"], "ao": "#183020"},
             "trunk": {"front": ["#4a3524"], "top": ["#5e4430"], "right": ["#33251a"], "ao": "#42301f"},
             "hill": {"front": ["#2a4a35", "#284631"], "top": ["#3d6550", "#395f4a"], "right": ["#1d3526"], "ao": "#243f2e"},
             "rock": {"front": ["#5a6070", "#535968"], "top": ["#7a8090"], "right": ["#3d4250"], "ao": "#4f5564"}},
}
MC, MDX, MDY = 2, 2, 1

def tree():
    c = {(x, z, d): "trunk" for x in (2, 3) for z in range(3) for d in (1, 2)}
    for z in range(3, 8):
        for x in range(6):
            for d in range(4):
                edge_x, edge_z, edge_d = x in (0, 5), z in (3, 7), d in (0, 3)
                if edge_x + edge_z + edge_d >= 2: continue  # round off edges: a bushy ball
                c[(x, z, d)] = "leaf"
    return c

def hill():
    c = {}
    for z, (x0, x1, d0, d1) in enumerate([(0, 13, 0, 5), (1, 12, 1, 4), (3, 10, 1, 4), (5, 8, 2, 3)]):
        for x in range(x0, x1 + 1):
            for d in range(d0, d1 + 1): c[(x, z, d)] = "hill"
    return c

def rock():
    return {(x, z, d): "rock" for x in (0, 1, 2) for z in (0, 1) for d in (0, 1) if not (z == 1 and x == 2)}

T = 192  # grass tile size, px
PLACES = [(rock, 80, 120), (rock, 172, 92), (rock, 30, 60)]  # calm ground: the landmarks carry the detail

def map_tiles():
    global total
    import random
    for room, P in MAP.items():
        pal = {k: P[k] for k in ("leaf", "trunk", "hill", "rock")}
        pal["stone"] = pal["rock"]
        rnd = random.Random(7)
        specks = "".join(
            f'<path fill="{col}" d="' + "".join(
                f"M{rnd.randrange(0, T, 2)} {rnd.randrange(0, T, 2)}h2v2h-2z" for _ in range(40 if i < 3 else 7)) + '"/>'
            for i, col in enumerate(P["specks"]))
        # each model is defined once and placed with <use>
        defs = "".join(
            f'<g id="{fn.__name__}">' + "".join(f'<path fill="{col}" d="{"".join(ps)}"/>'
                                                for col, ps in _grouped(faces(fn(), pal, MC, MDX, MDY))) + "</g>"
            for fn in (rock,))
        deco = f"<defs>{defs}</defs>" + "".join(f'<use href="#{fn.__name__}" x="{ox}" y="{oy}"/>' for fn, ox, oy in PLACES)
        out = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{T}" height="{T}" viewBox="0 0 {T} {T}" '
               f'shape-rendering="crispEdges"><rect width="{T}" height="{T}" fill="{P["grass"]}"/>{specks}{deco}</svg>')
        open(f"public/voxel/map-grass-{room}.svg", "w").write(out); total += len(out)
        sea = (f'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="16" viewBox="0 0 24 16" shape-rendering="crispEdges">'
               f'<rect width="24" height="16" fill="{P["sea"]}"/><path fill="{P["wave"]}" d="M2 4h6v2h-6zM14 12h6v2h-6z"/></svg>')
        open(f"public/voxel/map-sea-{room}.svg", "w").write(sea); total += len(sea)

map_tiles()

print(f"bytes total {total}")
print(f"switch full: box {fview[2]}x{fview[3]}, plate front x {-fview[0]}..{W * SC - fview[0]}; label windows {win_rect(10, 31, 3, 9, fview)} {win_rect(52, 73, 3, 9, fview)}")
print(f"led: box {lb[2] - lb[0]}x{lb[3] - lb[1]}")
print(f"switch mini: box {mview[2]}x{mview[3]}, plate front x {-mview[0]}..{MW * SC - mview[0]}")
print(f"wall: height {wy1 - wy0} (y {wy0}..{wy1}), tile 24 | course tile 8 | plinth height {py1 - py0} (y {py0}..{py1})")
print(f"tower box: x {tx0}..{tx1} (w {tx1 - tx0}), body front x {-DX}..{N * C - DX} -> body offset {-DX - tx0}, body w {N * C}")
print(f"tower crown: y {ty0}..{cut} (h {cut - ty0}); shaft tile 8px; pole front x {4 * C - tx0}..{5 * C - tx0}, pole top y {-(ZB + 8) * C - DY - ty0} from box top")
print(f"tower: ring front-bottom y {-(ZB) * C + 2 * DY - ty0} from box top; body z0 front bottom y {0 + DY - ty0}")
