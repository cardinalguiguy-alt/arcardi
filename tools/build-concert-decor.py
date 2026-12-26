#!/usr/bin/env python3
"""build-concert-decor.py — LES IMAGES DU MOBILIER DU CONCERT, CRAN PAR CRAN (2026-12-26). Comme `build-nef.py`, mais à part : les pièces `co-…` ont leur table et leur empreinte (`components/ferme/concertCadres.js`), pour qu'une retouche de
l'estrade ne fasse pas retélécharger toute la cathédrale à tout le monde.
USAGE : python3 tools/build-concert-decor.py <dossier des rendus> [monde]       (rendus : tools/blender/concert.py, puis piscine_image.py -- <dossier> <pièces> bains)"""
import hashlib, json, os, re, sys
import numpy as np
from PIL import Image
DIR = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); OUT = os.path.join(ROOT, "public/town/nef")
# 2026-12-26 — LE MÊME MOBILIER EN VOLUME : `VOLUME=1 blender -b -P tools/blender/nef.py -- <dossier> jeu 64 64 co_estrade`, puis `build-concert-decor.py <dossier> monde` écrit public/town/nef/co-monde.json, lu par `concertVolume.js`. Ici : la couleur de chaque matière.
if "monde" in sys.argv[2:]:
    src = "".join(open(os.path.join(ROOT, "tools/blender", f), encoding="utf8").read() for f in ("nef.py", "concert.py")); lin = lambda h: [((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]; coul = {}
    for n, c, reste in re.findall(r'mat\("(\w+)", "(#\w{6})"([^;\n]*)', src): c2 = re.search(r'c2="(#\w{6})"', reste); q = lin(c); q = [(u + v) / 2 for u, v in zip(q, lin(c2.group(1)))] if c2 else q; coul[n] = [round(v, 3) for v in q]
    for n, c, d in re.findall(r'\("(\w+)", "(#\w{6})", "(#\w{6})"\)', src): coul["p_" + n] = [round(.75 * u + .25 * v, 3) for u, v in zip(lin(c), lin(d))]
    B = json.load(open(os.path.join(DIR, "concert-brut.json"))); inconnues = {p["m"] for L in B["meubles"].values() for p in L if p["m"] not in coul}; assert not inconnues, inconnues
    o = {"mobilier": {n: [{**p, "c": coul[p["m"]]} for p in L] for n, L in B["meubles"].items()}, "feux": B["feux"]}; f = os.path.join(OUT, "co-monde.json"); json.dump(o, open(f, "w"), separators=(",", ":")); print("écrit", f, round(os.path.getsize(f) / 1024), "Ko,", sum(len(p["t"]) // 3 for L in B["meubles"].values() for p in L), "triangles"); sys.exit(0)
J = json.load(open(os.path.join(DIR, "cadres-rendu.json"))); k = J["PPC"]; art = k / 16
JOUR = np.array([0.86, 0.85, 0.87])      # la même ombre de jour que la pierre (build-nef.py)
def reduit(a, w, h):
    p = a.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; c = [np.asarray(Image.fromarray(p[..., i]).resize((w, h), Image.BOX if a.shape[1] % w == 0 else Image.LANCZOS)) for i in range(4)]
    al = np.clip(c[3], 0, 255); return Image.fromarray((np.dstack([np.clip(q / np.maximum(al, 1e-3) * 255, 0, 255) for q in c[:3]] + [al]) + 0.5).astype(np.uint8), "RGBA")
C, h5, poids = {}, hashlib.md5(), 0
for n in ("estrade", "nu", "positif", "pup0", "pup1", "candelabre", "chaise", "tabouret"):
    u0, u1, v0, v1 = J["cadres"]["co_" + n]; cy = J["H"] - v1; im = {p: np.asarray(Image.open(os.path.join(DIR, f"{p}-co_{n}.png")).convert("RGBA")) for p in ("jour", "nuit")}; ys, xs = np.nonzero(im["jour"][..., 3] > 6); H, W = im["jour"].shape[:2]
    a, b, c, d = max(0, int(xs.min() / art - 1)), max(0, int(ys.min() / art - 1)), min(W // art, int((xs.max() + 1) / art + 2)), min(H // art, int((ys.max() + 1) / art + 2)); w, h = int(c - a), int(d - b); C[n] = dict(x=u0 + a / 16, y=cy + b / 16, w=w / 16, h=h / 16)
    for p, q in im.items():
        m = q[round(b * art):round(d * art), round(a * art):round(c * art)].copy()
        if p == "jour": m[..., :3] = np.clip(m[..., :3] * JOUR, 0, 255)
        for z in (1, 2, 3, 4): f = os.path.join(OUT, f"co-{n}-{p}-z{z}.webp"); (Image.fromarray(m, "RGBA") if z == art else reduit(m, w * z, h * z)).save(f, "WEBP", quality=86 if z > 2 else 90, method=5, alpha_quality=90); poids += os.path.getsize(f); h5.update(open(f, "rb").read())
s = "/* ÉCRIT PAR tools/build-concert-decor.py — ne pas modifier à la main. Où se pose chaque meuble du concert (en cases, coin nord-ouest). Les images : public/town/nef/co-<meuble>-<jour|nuit>-z<cran>.webp */\nexport const CADRES = {\n" + "".join(f"  {n}: {{ " + ", ".join(f"{a}: {round(b, 4)}" for a, b in q.items()) + " },\n" for n, q in C.items()) + "};\nexport const VERSION = \"" + h5.hexdigest()[:8] + "\";\n"
open(os.path.join(ROOT, "components/ferme/concertCadres.js"), "w").write(s); print("écrit", round(poids / 1048576, 2), "Mo"); print(s)
