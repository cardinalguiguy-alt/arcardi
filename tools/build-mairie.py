"""
 tools/build-mairie.py — LES IMAGES DE L'HÔTEL DE VILLE, CRAN PAR CRAN (2026-12-27)
 Des rendus de `tools/blender/mairie.py` (mode `jeu`) aux images du jeu, en WebP, dans public/town/mairie/. Écrit aussi components/ferme/mairieCadres.js : où se pose chaque image et sa ligne de tri.
 USAGE : python3 tools/build-mairie.py <dossier des rendus> [pièce ...]     (sans rien : celles dont le rendu est plus récent que l'image)
"""
import hashlib, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
DIR, SEULES = sys.argv[1], sys.argv[2:]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); OUT = os.path.join(ROOT, "public/town/mairie"); os.makedirs(OUT, exist_ok=True); CRANS = [1, 2, 3, 4]
PLAN = json.load(open(os.path.join(DIR, "plan.json"))); J = json.load(open(os.path.join(DIR, "cadres-rendu.json"))); K = J["PPC"]
# la ligne de tri : là où la pièce touche le sol, au plus près de nous (en cases). Celles qui se répètent la donnent pour leur premier exemplaire. Les murets du sud passent devant tout.
nord, sud = PLAN["COLONNES"][0], next(c for c in PLAN["COLONNES"] if c["sud"]); fa, ch = PLAN["FAUTEUILS"][0], PLAN["CHAISES"][8]
TRI = dict(anneau=90, colonne=nord["y"] + .78, souche=sud["y"] + .78, maquette=28.4, comptoir=24, banc0=29.8, banc1=29.8, table_conseil=21.05, fauteuil=fa["y"] - .3, chaise=ch["y"] + .3, table_plans=26.2, tiroir=PLAN["TIROIRS"][0]["y"] + PLAN["TIROIRS"][0]["h"], pupitre=31.3, globe=32.1, bureau_huissier=9.75, plante=99, muret_hall=99, muret_vestibule=99, muret_mariages=99, muret_plans=99, muret_antichambre=99)
f_cadres = os.path.join(ROOT, "components/ferme/mairieCadres.js"); cadres = {}; poids = {}
if os.path.exists(f_cadres): cadres = {m[1]: json.loads(re.sub(r"(\w+):", r'"\1":', m[2])) for m in re.finditer(r"^  (\w+): (\{.*?\}),$", open(f_cadres).read(), re.M)}


def reduit(a, w, h):                                                            # on moyenne des couleurs PRÉMULTIPLIÉES : sinon un liseré sombre borde chaque pièce
    p = a.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; c = [np.asarray(Image.fromarray(p[..., k]).resize((w, h), Image.BOX if a.shape[1] % w == 0 else Image.LANCZOS)) for k in range(4)]
    al = np.clip(c[3], 0, 255); r = np.dstack([np.clip(q / np.maximum(al, 1e-3) * 255, 0, 255) for q in c[:3]] + [al]); return Image.fromarray((r + 0.5).astype(np.uint8), "RGBA")


def rendu(p, n): return np.asarray(Image.open(os.path.join(DIR, f"{p}-{n}.png")).convert("RGBA"))


def gros(m, n):                                                                 # un masque grossi (n > 0) ou rogné (n < 0) de n pixels
    i = Image.fromarray((m * 255).astype(np.uint8)); return np.asarray(i.filter((ImageFilter.MaxFilter if n > 0 else ImageFilter.MinFilter)(2 * abs(n) + 1))) > 127


def noirs(n):
    """⚠️ Une pièce rendue à part garde le NOIR de ce qui était enfermé dans sa voisine (la lumière n'y entre pas) : le bout d'un tapis sous le tapis d'à côté, le haut d'une colonne dans l'anneau. Deux cas : une autre pièce montre
    cet endroit, il devient transparent ; personne ne le montre, il prend la couleur la plus proche. Le masque se lit sur l'image de JOUR (la nuit a de vrais noirs)."""
    a = rendu("jour", n); m = (a[..., :3].max(2) <= 5) & (a[..., 3] > 6); m = gros(gros(m, -2), 2)
    if n not in NUS: return None, None
    m = gros(m, 3) & (a[..., 3] > 0); u0, _, _, v1 = J["cadres"][n]; vu = np.zeros(m.shape, bool)
    if n != "colonne":                                                            # la colonne sert six fois : sous l'anneau, elle est pleine
        for o, (x0, x1, w0, w1) in J["cadres"].items():
            if o == n or ("antichambre" in o) != ("antichambre" in n): continue
            dx, dy = round((x0 - u0) * K), round((v1 - w1) * K); xa, ya, xb, yb = max(0, dx), max(0, dy), min(m.shape[1], dx + round((x1 - x0) * K)), min(m.shape[0], dy + round((w1 - w0) * K))
            if xa >= xb or ya >= yb or not m[ya:yb, xa:xb].any(): continue
            q = rendu("jour", o)[ya - dy:yb - dy, xa - dx:xb - dx]; k = (q[..., 3] > 250) & (q[..., :3].max(2) > 8); h, w = k.shape; vu[ya:ya + h, xa:xa + w] |= k
    return m & vu, m & ~vu


NUS = {"fond_hall", "fond_vestibule", "fond_mariages", "fond_plans", "fond_antichambre", "colonne", "comptoir", "muret_hall", "muret_vestibule", "muret_mariages", "muret_plans", "muret_antichambre", "anneau"}


def guerir(q, trou, plein):
    if trou is None or not (trou.any() or plein.any()): return q
    q = q.copy(); mal = trou | plein | (q[..., 3] < 250); c = q[..., :3].astype(np.float32); etages = [(np.where(mal[..., None], 0, c), (~mal).astype(np.float32))]      # la couleur la plus proche : on réduit en ne comptant que les bons pixels, puis on remonte
    while min(etages[-1][1].shape) > 2:
        a, k = etages[-1]; h, w = (k.shape[0] + 1) // 2, (k.shape[1] + 1) // 2; A_, K_ = np.zeros((h, w, 3), np.float32), np.zeros((h, w), np.float32)
        for dy in (0, 1):
            for dx in (0, 1): t = k[dy::2, dx::2]; A_[:t.shape[0], :t.shape[1]] += a[dy::2, dx::2] * t[..., None]; K_[:t.shape[0], :t.shape[1]] += t
        etages.append((A_ / np.maximum(K_, 1e-6)[..., None], np.minimum(K_, 1)))
    v = etages[-1][0]
    for a, k in reversed(etages[:-1]): v = np.repeat(np.repeat(v, 2, 0), 2, 1)[:k.shape[0], :k.shape[1]]; v = np.where(k[..., None] > 0, a, v)
    q[plein, :3] = v[plein]; q[plein, 3] = 255; q[trou, 3] = 0; return q


def une(n):
    u0, u1, v0, v1 = J["cadres"][n]; cy = J["H"] - v1; art = K / 16; T_ = noirs(n); im = {p: guerir(rendu(p, n), *T_) for p in ("jour", "nuit")}
    if n == "fond_hall":                                                          # 2026-12-27 — le tapis d'entrée court du hall au vestibule : au joint, la tranche des deux tapis dessinait un trait noir en travers
        X, Y = (lambda x: round((x - u0) * K)), (lambda y: round((y - cy) * K)); r, d_ = slice(Y(36.05), Y(36.33)), Y(36.05) - Y(35.75); im = {p: q.copy() for p, q in im.items()}
        for q in im.values(): q[r, X(19.4):X(21.0)] = 0; q[r, X(23.0):X(24.6)] = 0; q[r, X(21.0):X(23.0)] = q[r.start - d_:r.stop - d_, X(21.0):X(23.0)]
    ys, xs = np.nonzero(im["jour"][..., 3] > 6); H_, W_ = im["jour"].shape[:2]; a, b, c, d = max(0, int(xs.min() / art - 1)), max(0, int(ys.min() / art - 1)), min(W_ // int(art), int((xs.max() + 1) / art + 2)), min(H_ // int(art), int((ys.max() + 1) / art + 2)); w, h = c - a, d - b
    for p, q in im.items():
        m = q[round(b * art):round(d * art), round(a * art):round(c * art)]
        for z in CRANS:
            i = Image.fromarray(m, "RGBA") if z == art else reduit(m, w * z, h * z); f = os.path.join(OUT, f"{n}-{p}-z{z}.webp"); i.save(f, "WEBP", quality=86 if z > 2 else 90, method=5, alpha_quality=90); poids[z] = poids.get(z, 0) + os.path.getsize(f)
    return n, dict(x=u0 + a / 16, y=cy + b / 16, w=w / 16, h=h / 16, tri=None if n.startswith("fond") else round(TRI[n], 3))


age = lambda f: os.path.getmtime(f) if os.path.exists(f) else 0
L = SEULES or [n for n in J["cadres"] if age(os.path.join(DIR, f"nuit-{n}.png")) > age(os.path.join(OUT, f"{n}-nuit-z4.webp"))]
with ThreadPoolExecutor(3) as ex: cadres.update(dict(ex.map(une, L)))
print("pièces refaites :", ", ".join(L) or "aucune", "| poids par cran (Ko)", {z: v // 1024 for z, v in sorted(poids.items())})
empreinte = hashlib.md5(b"".join(open(os.path.join(OUT, f), "rb").read() for f in sorted(os.listdir(OUT)) if f.endswith("-z2.webp"))).hexdigest()[:8]
open(f_cadres, "w").write("/* ÉCRIT PAR tools/build-mairie.py — ne pas modifier à la main. Où se pose chaque image de l'hôtel de ville (en cases, coin nord-ouest) et sa ligne de tri (`null` : le fond).\n   Les images : public/town/mairie/<pièce>-<jour|nuit>-z<cran>.webp */\nexport const CADRES = {\n" + "".join(f"  {n}: " + "{ " + ", ".join(f"{k}: {json.dumps(round(v, 4) if isinstance(v, float) else v)}" for k, v in cadres[n].items()) + " },\n" for n in sorted(cadres)) + "};\n/* L'empreinte des images : elle voyage dans leur adresse (`?v=`), et le navigateur peut les garder. */\nexport const VERSION = \"" + empreinte + "\";\n")
