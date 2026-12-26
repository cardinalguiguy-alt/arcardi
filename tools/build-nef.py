"""
 tools/build-nef.py — LES IMAGES DE LA CATHÉDRALE, CRAN PAR CRAN (2026-12-25)
 Des rendus de `tools/blender/nef.py` (mis en couleur par `tools/blender/piscine_image.py -- <dossier> <pièces> bains`), des vitraux (`nef-vitraux.mjs`) et des portraits
 (`nef-portraits.mjs`) aux images du jeu, en WebP, dans public/town/nef/. Écrit aussi components/ferme/nefCadres.js : où se pose chaque image et sa ligne de tri.
 USAGE : python3 tools/build-nef.py <dossier des rendus> <dossier des portraits> [pieces|soleil|vues|images|statues ...]     (sans rien : les quatre premiers)
 Une pièce absente du dossier garde ses images et son cadre.
"""
import hashlib, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
DIR, PORT = sys.argv[1], sys.argv[2]; QUOI = sys.argv[3:] or ["pieces", "soleil", "vues", "images"]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); OUT = os.path.join(ROOT, "public/town/nef"); os.makedirs(OUT, exist_ok=True); CRANS = [1, 2, 3, 4]
# la ligne de tri : là où la pièce touche le sol, au plus près de nous (en cases). Les pièces répétées (piles, chaises, prie-dieu) la donnent pour leur premier exemplaire.
TRI = dict(mur0=36.9, mur1=36.9, mur2=36.9, abside=37.7, bras=28.7, horloge=29.7, orgue=37.0, garde=38.4, sud=99, pile=48.45, pileg=48.7, pilea=40.6, chaise0=38.22, chaise1=39.17, stalle_n=38.1, stalle_s=47.1, autel=43.9, prie=39.82, bruloir=33.1, fonts=34.75, lutrin=42.3, madone=30.2, vantail_n=40.1, vantail_s=44.06)
JOUR, NUIT = np.array([0.86, 0.85, 0.87]), np.array([1.0, 1.0, 1.0])            # la pierre du jour, un peu dans l'ombre : c'est ce qui fait chanter les taches des vitraux
f_cadres = os.path.join(ROOT, "components/ferme/nefCadres.js"); cadres = {}
if os.path.exists(f_cadres): cadres = {m[1]: json.loads(re.sub(r"(\w+):", r'"\1":', m[2])) for m in re.finditer(r"^  (\w+): (\{.*?\}),$", open(f_cadres).read(), re.M)}
COUPE = dict(mur0=(0, 28), mur1=(28, 99), mur2=(0, 69.75), abside=(69.75, 99))     # deux pièces rendues avec leur voisine : on coupe au milieu d'une travée
poids = {}


def ecrit(im, nom, q, cle):
    p = os.path.join(OUT, nom + ".webp"); im.save(p, "WEBP", quality=q, method=5, alpha_quality=90); poids[cle] = poids.get(cle, 0) + os.path.getsize(p)


def reduit(a, w, h):                                                            # on moyenne des couleurs PRÉMULTIPLIÉES : sinon un liseré sombre borde chaque pièce
    p = a.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; c = [np.asarray(Image.fromarray(p[..., k]).resize((w, h), Image.BOX if a.shape[1] % w == 0 else Image.LANCZOS)) for k in range(4)]
    al = np.clip(c[3], 0, 255); r = np.dstack([np.clip(q / np.maximum(al, 1e-3) * 255, 0, 255) for q in c[:3]] + [al]); return Image.fromarray((r + 0.5).astype(np.uint8), "RGBA")


def une(nom):
    J = json.load(open(os.path.join(DIR, "cadres-rendu.json"))); k = J["PPC"]; art = k / 16; u0, u1, v0, v1 = J["cadres"][nom]; cy = J["H"] - v1
    im = {p: np.asarray(Image.open(os.path.join(DIR, f"{p}-{nom}.png")).convert("RGBA")) for p in ("jour", "nuit") if os.path.exists(os.path.join(DIR, f"{p}-{nom}.png"))}; r = []
    if nom.startswith("fond"):
        i = int(nom[4:]); x0, x1 = J["dalles"][i], J["dalles"][i + 1]; R = [(f"{nom}{s}", x0, y, x1 - x0, 14.625) for s, y in (("a", 0), ("b", 14.625), ("c", 29.25), ("d", 43.875))]
    else:
        c0, c1 = COUPE.get(nom, (0, 99)); X = np.arange(im["jour"].shape[1]) / k + u0; im = {p: np.where(((X >= c0) & (X < c1))[None, :, None], a, 0).astype(np.uint8) for p, a in im.items()}; ys, xs = np.nonzero(im["jour"][..., 3] > 6); a, b, c, d = max(0, int(xs.min() / art - 1)), max(0, int(ys.min() / art - 1)), min(im["jour"].shape[1] / art, int((xs.max() + 1) / art + 2)), min(im["jour"].shape[0] / art, int((ys.max() + 1) / art + 2)); R = [(nom, u0 + a / 16, cy + b / 16, (c - a) / 16, (d - b) / 16)]
    for n, x, y, w, h in R:
        X, Y, LW, LH = round((x - u0) * k), round((y - cy) * k), round(w * k), round(h * k)
        for p, a in im.items():
            m = a[Y:Y + LH, X:X + LW].copy()
            if m[..., 3].max() < 6: break
            Yn, Xn = np.mgrid[0:m.shape[0], 0:m.shape[1]]; Xn = Xn / k + x; Yn = Yn / k + y
            if n == "abside":   # le pied de la première pile de l'abside, pris dans son socle au rendu : noir. On lui rend la pierre de deux cases plus haut
                d = round(2.2 * k); z0 = (Xn > 71.6) & (Xn < 74.4) & (Yn > 38.2) & (m[..., 3] > 0); haut = np.roll(m[..., :3], d, axis=0); m[z0, :3] = haut[z0]
            if n[:5] in ("fond2", "fond3"):   # les cadres du mur de l'abside sont vides (un fond noir) : un ciel bleu nuit, comme ceux du mur sud quand on s'assoit
                noir = (m[..., :3].max(axis=2) < 40) & (m[..., 3] > 250) & (((Xn > 74.4) & (Xn < 77.6) & (Yn > 31) & (Yn < 38)) | ((Xn > 68.6) & (Xn < 71.4) & (Yn > 26) & (Yn < 31.5))); m[noir, :3] = (31, 42, 92) if p == "jour" else (15, 20, 48)
            m[..., :3] = np.clip(m[..., :3] * (JOUR if p == "jour" else NUIT), 0, 255)
            for z in CRANS:
                q = Image.fromarray(m, "RGBA") if z == art else reduit(m, round(w * 16 * z), round(h * 16 * z)); ecrit(q, f"{n}-{p}-z{z}", 86 if z > 2 else 90, f"z{z}")
        else: r.append((n, dict(x=x, y=y, w=w, h=h, tri=None if nom.startswith("fond") else TRI[nom])))
    return r


if "pieces" in QUOI and os.path.exists(os.path.join(DIR, "cadres-rendu.json")):
    L = [n for n in json.load(open(os.path.join(DIR, "cadres-rendu.json")))["cadres"] if os.path.exists(os.path.join(DIR, f"jour-{n}.png")) and os.path.getmtime(os.path.join(DIR, f"jour-{n}.png")) > (os.path.getmtime(os.path.join(OUT, f"{n}{'c' if n.startswith('fond') else ''}-jour-z4.webp")) if os.path.exists(os.path.join(OUT, f"{n}{'c' if n.startswith('fond') else ''}-jour-z4.webp")) else 0)]
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(une, L): cadres.update(r)
    print("pièces refaites :", ", ".join(L) or "aucune")
    open(f_cadres, "w").write("/* ÉCRIT PAR tools/build-nef.py — ne pas modifier à la main. Où se pose chaque image de la cathédrale (en cases, coin nord-ouest) et sa ligne de tri (`null` : le fond).\n   Les images : public/town/nef/<pièce>-<jour|nuit>-z<cran>.webp */\nexport const CRANS = [1, 2, 3, 4];\nexport const CADRES = {\n" + "".join(f"  {n}: " + "{ " + ", ".join(f"{k}: {json.dumps(round(v, 4) if isinstance(v, float) else v)}" for k, v in cadres[n].items()) + " },\n" for n in sorted(cadres)) + "};\n/* L'empreinte des images : elle voyage dans leur adresse, pour que personne ne garde une ancienne statue. */\nexport const VERSION = \"" + hashlib.md5(b"".join(open(os.path.join(OUT, f), "rb").read() for f in sorted(os.listdir(OUT)) if re.match(r"(?!cl-|co-).*-z\d\.webp$", f))).hexdigest()[:8] + "\";\n")
if "soleil" in QUOI:
    for i in range(7):
        p = os.path.join(DIR, f"soleil-{i}.png")
        if os.path.exists(p): ecrit(Image.open(p).convert("RGB").resize((80 * 24, round(58.5 * 24)), Image.LANCZOS), f"soleil-{i}", 82, "soleil")
# Au-dessus des deux arcs qui mènent des bas-côtés au bras, le modèle laisse voir le vide : la pierre du mur, juste au-dessus, est prolongée dans le trou.
TROUS = dict(nef=[(0.446, 0.352, 0.462, 0.392, -1), (0.538, 0.352, 0.554, 0.392, 1)], choeur=[(0.050, 0.315, 0.090, 0.365, 1), (0.905, 0.315, 0.950, 0.365, -1)])
# Relevé sur la vue de jour en 5120 × 2560 (x, y, largeur, hauteur) : les pointes d'arcs de l'abside, noires parce que rien n'est modélisé derrière, reçoivent la pierre du dessous,
# dans l'ombre. Les cadres des portraits, noirs aussi, restent tels quels : le jeu les habille (`habiller`, nefArt.js), voile ou portrait. Sauf les trois du fond de l'abside, derrière
# l'autel, qui n'ont pas de portrait : bleu nuit semé d'étoiles, comme dans la nef.
NUITS = dict(choeur=[(2852, 1207, 40, 106), (2228, 1207, 40, 106), (2515, 1211, 90, 52)])
POINTES = dict(choeur=[(2529, 671, 63, 65), (2802, 663, 57, 64), (2261, 663, 55, 62), (3088, 622, 39, 57), (1993, 622, 38, 56)])
def bouche(im, v):
    a = np.asarray(im).astype(np.float32).copy(); H, W = a.shape[:2]; k = W / 5120
    f = os.path.join(DIR, f"pano-{v}-jour.png"); jour = np.asarray(Image.open(f).convert("RGB")).astype(np.float32) if os.path.exists(f) else a
    gonfle = lambda m, n: gonfle(m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1), n - 1) if n else m
    for x0, y0, x1, y1, _ in TROUS.get(v, []):
        X0, Y0, X1, Y1 = int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H); z = a[Y0:Y1, X0:X1]; l = z.max(axis=2); bleu = z[..., 2] > z[..., 0] * 1.05; m = (l < 42) | (bleu & (l < 90))
        if m.sum() < 40: continue
        m = gonfle(m, 3); ys = np.nonzero(m)[0]; d = ys.max() - ys.min() + 6; haut = a[Y0 - d:Y1 - d, X0:X1]; z[m] = haut[m] * 0.93
    for x, y, w, h in POINTES.get(v, []):
        X, Y, L, h = int(x * k) - 5, int(y * k) - 5, int(w * k) + 10, int(h * k) + 10; m = gonfle(jour[Y:Y + h, X:X + L].max(axis=2) < 24, 2); bas = a[Y + h:Y + 2 * h, X:X + L][::-1]; t = np.linspace(0.34, 0.86, h)[:, None, None]; a[Y:Y + h, X:X + L][m] = (bas * t)[m]
    for x, y, w, h in NUITS.get(v, []):
        X, Y, L, h = int(x * k) - 4, int(y * k) - 4, int(w * k) + 8, int(h * k) + 8; m = gonfle(jour[Y:Y + h, X:X + L].max(axis=2) < 30, 2); q = 1.0 if a.mean() > jour.mean() * 0.8 else 0.62
        z = np.zeros((h, L, 3), np.float32) + np.array((34, 46, 96), np.float32) * q; yy, xx = np.mgrid[0:h, 0:L]; r = np.minimum(((xx + (yy // int(13 * k) % 2) * 8 * k) % (16 * k) - 8 * k) ** 2 + (yy % (13 * k) - 6.5 * k) ** 2, 99); z[r < 2.6 * k * k] = np.array((222, 180, 84), np.float32) * q; a[Y:Y + h, X:X + L][m] = z[m]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
if "vues" in QUOI:
    for v in ("nef", "choeur", "orgue"):
        for p in ("jour", "nuit"):
            f = os.path.join(DIR, f"pano-{v}-{p}.png")
            if os.path.exists(f): ecrit(bouche(Image.open(f).convert("RGB"), v), f"vue-{v}-{p}", 84, "vues")
if "images" in QUOI:
    A = Image.new("RGB", (8 * 104, 124))
    for i, n in enumerate(["s0", "s1", "s2", "s3", "s4", "s5", "s6", "voile"]):
        im = Image.open(os.path.join(PORT, n + ".png")).convert("RGB"); ecrit(im, n, 86, "images"); A.paste(im.resize((104, 124), Image.LANCZOS), (i * 104, 0))
    ecrit(A, "portraits", 92, "images")
    for i in range(9): ecrit(Image.open(os.path.join(DIR, "v", f"v{i}.png")).convert("RGB").resize((756, 1400), Image.LANCZOS), f"v{i}", 84, "images")
    ecrit(Image.open(os.path.join(DIR, "v", "rose.png")).convert("RGB").resize((1400, 1400), Image.LANCZOS), "rose", 84, "images"); ecrit(Image.open(os.path.join(DIR, "v", "cadran.png")).convert("RGBA").resize((600, 600)), "cadran", 88, "images")
# 2026-12-26 — les statues vues de près (`nef.py … pano 900 40 statues jour,nuit` → st-<qui>-<passe>.png), sous leur fiche. Dans leurs niches, sainte Barbe et saint Jean-Baptiste sont dans le noir : on relève la LUMIÈRE (en linéaire, bornée, l'épaule douce),
# jusqu'à une clarté qu'on lit ; celles qui sont bien éclairées ne changent pas, et la nuit reste plus sombre que le jour.
if "statues" in QUOI:
    import glob
    for f in sorted(glob.glob(os.path.join(DIR, "st-*-*.png"))):
        n = os.path.basename(f)[:-4]; a = np.asarray(Image.open(f).convert("RGB")).astype(np.float32) / 255; h, w = a.shape[:2]; lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4); c = a[int(h * 0.15):int(h * 0.85), int(w * 0.28):int(w * 0.72)] @ np.array([0.299, 0.587, 0.114], np.float32)
        but = 0.42 if n.endswith("jour") else 0.35; g = float(np.clip((but / max(1e-3, c.mean())) ** 2.2, 1.0, 3.6)); lin = lin * g; lin = np.where(lin > 0.6, 0.6 + 0.4 * (1 - np.exp(-(lin - 0.6) / 0.4)), lin); s = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.maximum(lin, 1e-6) ** (1 / 2.4) - 0.055)
        ecrit(Image.fromarray((np.clip(s, 0, 1) * 255 + 0.5).astype(np.uint8)), n, 84, "statues"); print(n, f"× {g:.2f}")
    # Les mêmes, cinq par rangée, SANS relever leur lumière (elles doivent se fondre dans les panoramas) : la vue en 3D les projette sur les statues (`nefStatues.js`). L'ordre est celui de `STATUES` (nef.js). Puis relancer `build-nef-monde.py … maille` : la version change.
    qui = re.findall(r'(?:id: |\[)"([a-z]+)", (?:f: \d+|-?[\d.]+, \d)', re.search(r"export const STATUES = \[(.*?)\n\];", open(os.path.join(ROOT, "components/ferme/nef.js")).read(), re.S)[1]); assert len(qui) == 15, qui
    for p in ("jour", "nuit"):
        A = Image.new("RGB", (2050, 2049)); w, h = 410, 683
        for i, q in enumerate(qui): A.paste(Image.open(os.path.join(DIR, f"st-{q}-{p}.png")).convert("RGB").resize((w, h), Image.LANCZOS), (i % 5 * w, i // 5 * h))
        ecrit(A.resize((2048, 2048), Image.LANCZOS), f"statues-{p}", 88, "planche des statues")
print("écrit (Mo) :", {k: round(v / 1048576, 2) for k, v in poids.items()})
