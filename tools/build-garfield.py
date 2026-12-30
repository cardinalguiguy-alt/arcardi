"""
 tools/build-garfield.py — LES IMAGES DE LA MAISON GARFIELD, CRAN PAR CRAN (2026-12-30). Le modèle : `build-salon.py`.
 Des rendus de `tools/blender/garfield.py … pieces` aux images du jeu (WebP, public/town/garfield/), et components/ferme/garfieldCadres.js : où se pose chaque pièce et sa ligne de tri.
 USAGE : python3 tools/build-garfield.py <dossier des rendus>
"""
import hashlib, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
DIR = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); OUT = os.path.join(ROOT, "public/town/garfield"); os.makedirs(OUT, exist_ok=True); CRANS = [1, 2, 3, 4]
J = json.load(open(os.path.join(DIR, "cadres.json"))); PL = json.load(open(os.path.join(DIR, "plan.json"))); K = J["PPC"]; bas = lambda q: q["y"] + q["h"]
TRI = dict(fond=None, muret=999, tringle_o=998, table=bas(PL["TABLE"]), foulards=bas(PL["PORTE_FOULARDS"]) - .1, canape=bas(PL["CANAPE"]), comptoir=bas(PL["COMPTOIR"]), parapluies=PL["PARAPLUIES"]["y"] + .2, rampe=bas(PL["ESCALIER"]))
TRI.update({f"buste{i}": p["y"] + .1 for i, p in enumerate(PL["BUSTES"])}, **{f"plante{i}": p["y"] + .3 for i, p in enumerate(PL["PLANTES"])}, **{f"volant{k}": 0 for k in range(6)}, **{n: 0 for n in J["cadres"] if n.startswith("v_")})      # 0 : le jeu les pose lui-même


def reduit(a, w, h):      # des couleurs prémultipliées : sinon un liseré sombre borde chaque pièce
    p = a.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; c = [np.asarray(Image.fromarray(p[..., k]).resize((w, h), Image.BOX if a.shape[1] % w == 0 else Image.LANCZOS)) for k in range(4)]
    al = np.clip(c[3], 0, 255); return Image.fromarray((np.dstack([np.clip(q / np.maximum(al, 1e-3) * 255, 0, 255) for q in c[:3]] + [al]) + .5).astype(np.uint8), "RGBA")


def guerir(q, noir):      # ⚠️ une pièce rendue à part garde le NOIR de ce que sa voisine enfermait (docs/PIEGES.md) : il prend la couleur la plus proche
    if not noir.any(): return q
    q = q.copy(); mal = noir | (q[..., 3] < 250); c = q[..., :3].astype(np.float32); E = [(np.where(mal[..., None], 0, c), (~mal).astype(np.float32))]
    while min(E[-1][1].shape) > 2:
        a, k = E[-1]; h, w = (k.shape[0] + 1) // 2, (k.shape[1] + 1) // 2; A, S = np.zeros((h, w, 3), np.float32), np.zeros((h, w), np.float32)
        for y in (0, 1):
            for x in (0, 1): t = k[y::2, x::2]; A[:t.shape[0], :t.shape[1]] += a[y::2, x::2] * t[..., None]; S[:t.shape[0], :t.shape[1]] += t
        E.append((A / np.maximum(S, 1e-6)[..., None], np.minimum(S, 1)))
    v = E[-1][0]
    for a, k in reversed(E[:-1]): v = np.repeat(np.repeat(v, 2, 0), 2, 1)[:k.shape[0], :k.shape[1]]; v = np.where(k[..., None] > 0, a, v)
    q[noir, :3] = v[noir]; return q


def une(n):
    im = {p: np.asarray(Image.open(os.path.join(DIR, f"{p}-{n}.png")).convert("RGBA")) for p in ("jour", "nuit")}; j = im["jour"]; m = (j[..., :3].max(2) <= 5) & (j[..., 3] > 6); i = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(9)); noir = (np.asarray(i) > 127) & (j[..., 3] > 0)
    u0, _, _, v1 = J["cadres"][n]; cy = J["H"] - v1; art = K / 16; ys, xs = np.nonzero(j[..., 3] > 6); H_, W_ = j.shape[:2]; a, b, c, d = max(0, int(xs.min() / art - 1)), max(0, int(ys.min() / art - 1)), min(W_ // int(art), int((xs.max() + 1) / art + 2)), min(H_ // int(art), int((ys.max() + 1) / art + 2)); w, h = c - a, d - b
    for p, q in im.items():
        g = guerir(q, noir)[round(b * art):round(d * art), round(a * art):round(c * art)]
        for z in CRANS: (Image.fromarray(g, "RGBA") if z == art else reduit(g, w * z, h * z)).save(os.path.join(OUT, f"{n}-{p}-z{z}.webp"), "WEBP", quality=86 if z > 2 else 90, method=5, alpha_quality=90)
    return n, dict(x=u0 + a / 16, y=cy + b / 16, w=w / 16, h=h / 16, tri=None if TRI[n] is None else round(TRI[n], 3), noir=int(noir.sum()))


with ThreadPoolExecutor(3) as ex: C = dict(ex.map(une, list(J["cadres"])))
print({n: q.pop("noir") for n, q in C.items()}); V = hashlib.md5(b"".join(open(os.path.join(OUT, f), "rb").read() for f in sorted(os.listdir(OUT)) if f.endswith("-z2.webp"))).hexdigest()[:8]
open(os.path.join(ROOT, "components/ferme/garfieldCadres.js"), "w").write("/* ÉCRIT PAR tools/build-garfield.py — ne pas modifier à la main. Où se pose chaque image de la boutique (en cases, coin nord-ouest) et sa ligne de tri (`null` : le fond). Les images : public/town/garfield/<pièce>-<jour|nuit>-z<cran>.webp */\nexport const CADRES = {\n" + "".join(f"  {n}: " + "{ " + ", ".join(f"{k}: {json.dumps(v)}" for k, v in C[n].items()) + " },\n" for n in sorted(C)) + "};\nexport const VERSION = \"" + V + "\";\n")
