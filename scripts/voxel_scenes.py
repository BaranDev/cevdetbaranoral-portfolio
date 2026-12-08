"""Generate the overworld landmark dioramas for the Experience map, once:
public/voxel/scene-<name>-<room>.png (+ animation sprite sheets), pixel-exact
palette PNGs (these scenes are pure pixel art at 2px cubes, so PNG is far
smaller than SVG), and the
overlay manifest src/data/mapScenes.json (blinking lights, smoke, bobbing
boat, animated parts). Rerun only when the art changes:
    python scripts/voxel_scenes.py

Each job's stop on the map gets a landmark of its place, in the castle's
2:1 perspective with 2px cubes, shown at 2x (so 4px cubes, castle scale):
  harbour   Ozbul (Famagusta): glass office, warehouse, truck, pier, boat, lighthouse
  campus    EMU full-stack: main hall with portico, clock tower, flag, lawn
  library   EMU intern (RAG chatbot): library, server hut with rack lights
  radar     HAVELSAN (Ankara): citadel on a rocky hill, radar tower, radome, beacon mast
  farm      DataMilk (remote): barn with smoke, milk silo with data antenna,
            windmill, cows, crop field
Night versions are derived from the day palette (darker, bluer) and their
windows and lamps are lit.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from voxel_lib import faces, bounds, raster, save_png  # noqa: E402

C, DX, DY = 2, 2, 1
SCALE = 2


def hx(c): return [int(c[i:i + 2], 16) for i in (1, 3, 5)]
def tohex(v): return "#%02x%02x%02x" % tuple(max(0, min(255, round(x))) for x in v)
def mix(a, b, t): return tohex([p * (1 - t) + q * t for p, q in zip(hx(a), hx(b))])


def mat(front, top, right, ao=None):
    front = front if isinstance(front, list) else [front]
    top = top if isinstance(top, list) else [top]
    return {"front": front, "top": top, "right": [right], "ao": ao or mix(front[0], "#000000", 0.15)}


DAY = {
    "plaster": mat("#efe6d2", "#fbf6ea", "#c2b79f"),
    "stone": mat(["#b9b4a8", "#b0ab9e"], "#d8d4ca", "#857f72"),
    "rock": mat(["#8f8a7e", "#86817a", "#9a9488"], ["#a7c46a", "#9cba60"], "#5f5a50"),
    "brick": mat(["#b5523b", "#ad4b35"], "#cf6c52", "#7e3626"),
    "barn": mat(["#b23a2c", "#a93628"], "#c9503f", "#7a271e"),
    "roof": mat("#c0392b", ["#de5a45", "#d65340"], "#8a281e"),
    "slate": mat("#5b6b82", ["#7d8da5", "#76869e"], "#3e4a5c"),
    "glass": mat("#7fb3d9", "#a9d0ec", "#5a8db5"),
    "wood": mat(["#9a6a3e", "#92633a"], "#b88552", "#6b4626"),
    "metal": mat("#c9cdd6", "#eef0f4", "#858b9b"),
    "silo": mat(["#d9dde4", "#cfd4dc"], "#f2f4f7", "#9aa0ad"),
    "dark": mat("#3a3e48", "#50545f", "#26292f"),
    "white": mat("#f2f1ec", "#ffffff", "#c6c5bd"),
    "red": mat("#d12f27", "#e8574f", "#8f1f1a"),
    "blue": mat("#2f62c9", "#5a86e0", "#1f448e"),
    "water": mat("#2f78c4", ["#4f9be0", "#5aa6ea"], "#245f9c", "#2f78c4"),
    "road": mat("#5a5d66", ["#6b6e78", "#676a73"], "#40434a"),
    "line": mat("#e8e4d6", "#f2efe4", "#b8b4a6"),
    "sand": mat("#e0c98a", ["#f2dfa0", "#ecd896"], "#b89c5e"),
    "dirt": mat("#8a5a34", ["#9c6a40", "#94643c"], "#5e3b20"),
    "crop": mat("#4f9a35", ["#86c94e", "#7dc046"], "#3a7a26"),
    "leaf": mat(["#3f8f3a", "#4a9c40"], ["#76c55a", "#6dba52"], "#2b6a2c"),
    "trunk": mat("#7a5230", "#9a6c42", "#55391f"),
    "cow": mat("#f4f2ec", "#ffffff", "#c9c6bc"),
    "pink": mat("#e8a0a0", "#f4c0c0", "#b87878"),
    "lamp": mat("#f2e2a8", "#fff4c9", "#c9b37a"),
}
NIGHT_SKY = "#101a33"
NIGHT = {k: {"front": [mix(c, NIGHT_SKY, 0.5) for c in v["front"]],
             "top": [mix(c, NIGHT_SKY, 0.45) for c in v["top"]],
             "right": [mix(c, NIGHT_SKY, 0.58) for c in v["right"]],
             "ao": mix(v["ao"], NIGHT_SKY, 0.55)} for k, v in DAY.items()}
NIGHT["glass"] = mat("#ffd77a", "#ffe9a8", "#d9a83a", "#ffd77a")  # windows lit at night
NIGHT["lamp"] = mat("#ffe08a", "#fff1c2", "#e0b04a", "#ffe08a")
ROOMS = {"light": DAY, "dark": NIGHT}


class Scene:
    def __init__(self):
        self.c = {}
        self.lights, self.smoke, self.sprites = [], [], []
        self.bob: dict = {}

    def set(self, x, z, d, m): self.c[(x, z, d)] = m

    def box(self, x0, x1, z0, z1, d0, d1, m):
        for x in range(x0, x1 + 1):
            for z in range(z0, z1 + 1):
                for d in range(d0, d1 + 1): self.c[(x, z, d)] = m

    def cyl(self, cx, cd, r, z0, z1, m):
        for x in range(math.floor(cx - r), math.ceil(cx + r) + 1):
            for d in range(math.floor(cd - r), math.ceil(cd + r) + 1):
                if (x - cx) ** 2 + (d - cd) ** 2 <= r * r:
                    for z in range(z0, z1 + 1): self.c[(x, z, d)] = m(z) if callable(m) else m

    def gable(self, x0, x1, d0, d1, z0, m):  # roof ridge along x
        k = 0
        while d0 + k <= d1 - k:
            self.box(x0, x1, z0 + k, z0 + k, d0 + k, d1 - k, m); k += 1

    def tree(self, ox, od, big=False):
        s = 6 if big else 5
        self.box(ox + s // 2 - 1, ox + s // 2, 1, 3, od + 1, od + 2, "trunk")
        for z in range(4, 4 + s):
            for x in range(s):
                for d in range(4):
                    if (x in (0, s - 1)) + (z in (4, 3 + s)) + (d in (0, 3)) >= 2: continue
                    self.set(ox + x, z, od + d, "leaf")

    def light(self, x, z, d, color, dur=1.2, delay=0.0):
        self.lights.append({"cube": (x, z, d), "color": color, "dur": dur, "delay": delay})


def P(x, z, d): return (x * C + d * DX, -(z + 1) * C - d * DY)


# ── harbour: Ozbul (Famagusta), the current stop ─────────────────────────
def harbour():
    s = Scene()
    s.box(34, 57, 0, 0, 0, 13, "water")
    s.box(33, 33, 0, 0, 0, 14, "stone"); s.box(34, 57, 0, 0, 14, 14, "stone")
    s.box(0, 32, 0, 0, 2, 6, "road")
    for x in range(1, 32, 4): s.box(x, x + 1, 0, 0, 4, 4, "line")
    # glass office: 4 floors of window bands, parapet, AC unit, antenna mast
    s.box(4, 21, 1, 17, 12, 22, "plaster")
    for x in range(6, 20):
        for z in range(2, 17):
            if (x - 6) % 3 != 2 and (z - 2) % 5 < 3: s.set(x, z, 12, "glass")
    for d in range(14, 21):
        for z in range(2, 17):
            if (d - 14) % 3 != 2 and (z - 2) % 5 < 3: s.set(21, z, d, "glass")
    for x in range(4, 22):
        for d in range(12, 23):
            if x in (4, 21) or d in (12, 22): s.set(x, 18, d, "stone")
    s.box(8, 12, 18, 19, 15, 18, "metal")
    s.box(18, 18, 18, 26, 19, 19, "metal")
    s.light(18, 27, 19, "red", 1.6)
    # warehouse with a gable roof
    s.box(23, 31, 1, 7, 15, 22, "brick")
    s.box(26, 28, 1, 4, 15, 15, "dark")
    s.gable(23, 31, 15, 22, 8, "roof")
    # truck on the road
    s.box(5, 12, 1, 4, 3, 5, "white")
    s.box(13, 15, 1, 3, 3, 5, "blue")
    for d in range(3, 6): s.set(15, 3, d, "glass")
    for x in (6, 7, 10, 11, 13, 14): s.set(x, 1, 2, "dark")
    # pier
    s.box(36, 38, 1, 1, 2, 13, "wood")
    for d in (3, 7, 11): s.set(36, 0, d, "wood"); s.set(38, 0, d, "wood")
    # lighthouse: striped tower, lamp room, cap
    s.box(34, 57, 0, 0, 15, 26, "water")
    s.cyl(53, 22, 4.2, 0, 0, "rock")  # rocky islet under the lighthouse
    s.cyl(53, 22, 2.2, 1, 14, lambda z: "red" if (z // 3) % 2 else "white")
    s.cyl(53, 22, 1.5, 15, 16, "glass")
    s.cyl(53, 22, 1.6, 17, 17, "roof"); s.set(53, 18, 22, "roof")
    s.light(53, 16, 20, "yellow", 2.0)
    s.tree(0, 18); s.tree(26, 7)
    # boat (bobbing overlay)
    b = Scene()
    b.box(45, 50, 1, 1, 4, 7, "red"); b.box(44, 51, 2, 2, 4, 7, "white")
    b.box(46, 48, 3, 4, 5, 6, "white"); b.box(46, 48, 4, 4, 5, 5, "glass")
    b.box(50, 50, 3, 7, 5, 5, "wood")
    s.bob = b.c
    return s


# ── campus: EMU main hall (full-stack) ───────────────────────────────────
def campus():
    s = Scene()
    s.box(22, 29, 0, 0, 0, 12, "sand")
    s.box(8, 43, 1, 10, 13, 23, "plaster")
    for x in range(10, 42):
        for z in (3, 4, 7, 8):
            if (x - 10) % 4 < 2: s.set(x, z, 13, "glass")
    s.gable(8, 43, 13, 23, 11, "roof")
    # portico: floor, columns, entablature, pediment
    s.box(16, 35, 1, 1, 9, 12, "stone")
    for x in range(17, 36, 3): s.box(x, x, 2, 9, 9, 9, "white")
    s.box(16, 35, 10, 10, 9, 12, "stone")
    for k in range(4): s.box(16 + 2 * k, 35 - 2 * k, 11 + k, 11 + k, 9, 12, "stone")
    # clock tower with a clock face and a spire
    s.box(44, 49, 1, 22, 15, 20, "brick")
    s.box(45, 48, 17, 20, 15, 15, "white")
    s.set(46, 18, 15, "dark"); s.set(46, 19, 15, "dark"); s.set(47, 18, 15, "dark")
    for z in (5, 6, 10, 11): s.box(46, 47, z, z, 15, 15, "glass")
    for k in range(4): s.box(44 + k, 49 - k, 23 + k, 23 + k, 15 + k, 20 - k, "slate")
    s.set(46, 27, 17, "metal")
    # flag pole (the flag is animated) and lamp posts
    s.box(5, 5, 1, 14, 6, 6, "metal")
    for x in (14, 37):
        s.box(x, x, 1, 5, 7, 7, "dark"); s.set(x, 6, 7, "lamp")
    s.tree(0, 15); s.tree(51, 3); s.tree(40, 2)
    frames = []
    for f in range(4):
        fl = {}
        for i in range(6):
            dz = (0, 0, 1, 1, 0, 0, 1, 1, 0)[(i + 2 * f) % 4 + (i // 4)]
            for z in (11, 12, 13):
                fl[(6 + i, z - dz, 6)] = "red" if z != 12 else "white"
        frames.append(fl)
    s.sprites.append({"name": "flag", "frames": frames, "dur": 0.9})
    return s


# ── library + server hut: EMU (intern, RAG chatbot) ──────────────────────
def library():
    s = Scene()
    s.box(6, 29, 1, 12, 13, 23, "brick")
    for x in range(8, 28):
        if (x - 8) % 5 < 3:
            for z in range(3, 8): s.set(x, z, 13, "glass")
            if (x - 8) % 5 == 1: s.set(x, 8, 13, "glass")  # arched tops
    s.box(16, 19, 1, 5, 13, 13, "wood")
    s.box(14, 21, 1, 1, 10, 12, "stone")
    s.box(5, 30, 13, 13, 12, 24, "stone")
    s.box(14, 21, 14, 15, 16, 20, "glass")
    # server hut with a rack panel (lights blink) and a small dish
    s.box(35, 46, 1, 8, 14, 21, "metal")
    s.box(37, 39, 1, 5, 14, 14, "dark")
    s.box(41, 44, 3, 6, 14, 14, "dark")
    leds = [(41, 6, "green", 0.0), (42, 5, "amber", 0.3), (43, 6, "green", 0.7), (44, 4, "green", 0.2),
            (42, 3, "amber", 0.9), (44, 6, "green", 0.5)]
    for x, z, col, dl in leds: s.light(x, z, 14, col, 0.8, dl)
    s.box(42, 44, 9, 9, 17, 18, "metal"); s.box(43, 43, 10, 11, 17, 17, "metal")
    s.box(32, 32, 1, 5, 9, 9, "dark"); s.set(32, 6, 9, "lamp")
    s.box(0, 33, 0, 0, 3, 7, "sand")
    s.tree(0, 15); s.tree(48, 4); s.tree(51, 16)
    return s


# ── radar station: HAVELSAN (Ankara) ─────────────────────────────────────
def radar():
    s = Scene()
    for k in range(7): s.box(k, 26 - k, 1 + k, 1 + k, 6 + k, 27 - k, "rock")
    for x in range(7, 20):
        for d in range(13, 21):
            if x in (7, 19) or d in (13, 20):
                s.box(x, x, 8, 10, d, d, "stone")
                if (x + d) % 2 == 0: s.set(x, 11, d, "stone")
    s.box(11, 15, 8, 14, 15, 18, "stone")
    for z in (11, 12): s.set(13, z, 15, "dark")
    # radar tower: lattice legs, braces, platform, mast (the dish rotates)
    for x in (34, 38):
        for d in (14, 18): s.box(x, x, 1, 12, d, d, "metal")
    for z in (4, 8, 12):
        for x in range(34, 39): s.set(x, z, 14, "metal"); s.set(x, z, 18, "metal")
        for d in range(14, 19): s.set(34, z, d, "metal"); s.set(38, z, d, "metal")
    s.box(33, 39, 13, 13, 13, 19, "metal")
    s.box(36, 36, 14, 15, 16, 16, "dark")
    frames = []
    for f in range(4):
        a = math.pi * f / 4
        dish = {}
        for t in range(-3, 4):
            x, d = round(36 + t * math.cos(a)), round(16 + t * math.sin(a))
            for z in range(16, 20 - (abs(t) == 3)): dish[(x, z, d)] = "white"
        frames.append(dish)
    s.sprites.append({"name": "dish", "frames": frames, "dur": 1.6})
    # radome
    for x in range(41, 52):
        for d in range(4, 15):
            for z in range(1, 8):
                if (x - 46) ** 2 + (d - 9) ** 2 + ((z - 1) * 1.1) ** 2 <= 30: s.set(x, z, d, "white")
    s.box(50, 54, 0, 0, 18, 22, "stone")  # mast footing
    s.box(52, 52, 1, 20, 20, 20, "metal")
    s.light(52, 21, 20, "red", 1.4)
    s.box(28, 57, 0, 0, 1, 3, "road")
    s.tree(54, 6)
    return s


# ── farm: DataMilk (remote) ──────────────────────────────────────────────
def farm():
    s = Scene()
    s.box(4, 19, 1, 8, 12, 22, "barn")
    s.box(10, 13, 1, 5, 12, 12, "wood")
    for z in range(1, 6): s.set(10 + min(3, z - 1), z, 12, "white"); s.set(13 - min(3, z - 1), z, 12, "white")
    s.gable(4, 19, 12, 22, 9, "slate")
    s.box(6, 7, 12, 17, 19, 20, "brick")
    s.smoke.append({"cube": (6, 18, 19)})
    s.cyl(25, 18, 3.2, 1, 17, "silo")
    s.cyl(25, 18, 2.2, 18, 18, "silo"); s.cyl(25, 18, 1.2, 19, 19, "silo")
    s.box(25, 25, 20, 23, 18, 18, "metal")
    s.light(25, 24, 18, "green", 1.0)
    # windmill: lattice tower + hub (the rotor turns)
    for x in (39, 42):
        for d in (15, 18): s.box(x, x, 1, 12, d, d, "metal")
    for z in (4, 8, 12): s.box(39, 42, z, z, 15, 15, "metal")
    s.box(40, 41, 13, 13, 14, 15, "dark")
    frames = []
    for f in range(4):
        rotor = {}
        for blade in range(4):
            a = math.pi / 2 * blade + math.pi / 8 * f
            for r in range(1, 7):
                for w in (-0.4, 0.4):
                    x = round(40.5 + r * math.cos(a) - w * math.sin(a))
                    z = round(13 + r * math.sin(a) + w * math.cos(a))
                    rotor[(x, z, 13)] = "white"
        rotor[(40, 13, 13)] = rotor[(41, 13, 13)] = "dark"
        frames.append(rotor)
    s.sprites.append({"name": "rotor", "frames": frames, "dur": 0.8})
    # fence, cows, crop field
    for x in range(0, 31): s.set(x, 2, 1, "wood")
    for x in range(0, 31, 3): s.box(x, x, 1, 3, 1, 1, "wood")
    for ox in (26, 33):
        s.box(ox, ox + 3, 2, 3, 4, 5, "cow")
        s.set(ox + 1, 3, 4, "dark"); s.set(ox + 2, 2, 4, "dark")
        for lx in (ox, ox + 3):
            for d in (4, 5): s.set(lx, 1, d, "dark")
        s.box(ox + 4, ox + 5, 3, 4, 4, 5, "cow"); s.set(ox + 5, 3, 4, "pink")
    for d in range(2, 12): s.box(44, 57, 0, 0, d, d, "crop" if d % 3 == 0 else "dirt")
    for d in range(2, 12, 3):
        for x in range(44, 58, 2): s.set(x, 1, d, "crop")
    s.tree(0, 14); s.tree(50, 16, big=True)
    return s


SCENES = {"harbour": harbour, "campus": campus, "library": library, "radar": radar, "farm": farm}
manifest = {}
for name, build in SCENES.items():
    s = build()
    every = dict(s.c)
    for sp in s.sprites:
        for fr in sp["frames"]: every.update(fr)
    if s.bob: every.update(s.bob)
    x0, y0, x1, y1 = bounds(faces(every, DAY, C, DX, DY), C)
    view = (x0, y0, x1 - x0, y1 - y0)
    vw, vh = view[2], view[3]
    for room, pal in ROOMS.items():
        save_png(raster([faces(s.c, pal, C, DX, DY)], view), f"public/voxel/scene-{name}-{room}.png")
        for sp in s.sprites:  # sprite sheet: 4 frames side by side, each the scene's size
            save_png(raster([faces(fr, pal, C, DX, DY) for fr in sp["frames"]], (x0, y0, 4 * vw, vh),
                            [(i * vw, 0) for i in range(4)]),
                     f"public/voxel/scene-{name}-{sp['name']}-{room}.png")
        if s.bob:
            save_png(raster([faces(s.bob, pal, C, DX, DY)], view), f"public/voxel/scene-{name}-boat-{room}.png")

    def at(cube):
        px, py = P(*cube)
        return [px - x0, py - y0]
    manifest[name] = {
        "w": vw, "h": vh, "scale": SCALE,
        "lights": [{"at": at(l["cube"]), "color": l["color"], "dur": l["dur"], "delay": l["delay"]} for l in s.lights],
        "smoke": [{"at": at(m["cube"])} for m in s.smoke],
        "sprites": [{"name": sp["name"], "dur": sp["dur"]} for sp in s.sprites],
        "boat": bool(s.bob),
    }

json.dump(manifest, open("src/data/mapScenes.json", "w"), indent=1)
for k, v in manifest.items(): print(k, v["w"], "x", v["h"])
