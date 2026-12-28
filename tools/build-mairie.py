"""
 tools/build-mairie.py — LES IMAGES DE L'HÔTEL DE VILLE, CRAN PAR CRAN (2026-12-27)
 2026-12-28 — le nouveau bâtiment : sept décors, donc sept listes de pièces (`cadres-<décor>.json`) ; `d`, dans mairieCadres.js, dit de quel décor est chaque image.
 Des rendus de `tools/blender/hdv.py` aux images du jeu, en WebP, dans public/town/mairie/. Écrit aussi components/ferme/mairieCadres.js : où se pose chaque image et sa ligne de tri.
 USAGE : python3 tools/build-mairie.py <dossier des rendus> [pièce ...]     (sans rien : celles dont le rendu est plus récent que l'image)
"""
import hashlib, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
DIR, SEULES = sys.argv[1], sys.argv[2:]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); OUT = os.path.join(ROOT, "public/town/mairie"); os.makedirs(OUT, exist_ok=True); CRANS = [1, 2, 3, 4]
PLAN = json.load(open(os.path.join(DIR, "plan.json"))); DE = {}; J = {"cadres": {}}
for d in ("hall", "escalier", "jardin", "galerie", "palier", "balcon", "attente"):
    f = os.path.join(DIR, f"cadres-{d}.json")
    if os.path.exists(f): q = json.load(open(f)); J.update(H=q["H"], PPC=q["PPC"]); J["cadres"].update(q["cadres"]); DE.update({n: d for n in q["cadres"]})
K = J["PPC"]; E = PLAN["ETAGE"]; bas = lambda q: q["y"] + q["h"]; SL = PLAN["SALON"]; MS = PLAN["MASSIFS"]
# la ligne de tri : là où la pièce touche le sol, au plus près de nous (en cases du PLAN, l'étage à y + 200). Celles qui se répètent ou se peignent par tranches la calculent dans mairieArt.js. Les murets du sud passent devant tout.
TRI = dict(anneau=90, balustre_n=90.02, tambour=80.6, maquette=PLAN["MAQUETTE"]["y"] + PLAN["MAQUETTE"]["p"] / 2 + .3, banc0=0, banc1=0, table_conseil=bas(PLAN["TABLE_CONSEIL"]), table_maire=bas(PLAN["TABLE_MAIRE"]), rampe=68.7, table_plans=bas(PLAN["TABLE_PLANS"]), table_lecture=bas(PLAN["TABLE_LECTURE"]), pupitre_plans=bas(PLAN["PUPITRE"]), globe=PLAN["GLOBE"]["y"] + .4,
    arcade_n=22.1, arcade_n2=22.12, massif0=bas(MS[0]), massif1=bas(MS[1]), massif2=bas(MS[2]), comptoir_cafe=bas(PLAN["COMPTOIR_CAFE"]), vis=PLAN["VIS"]["y"], guirlandes=900, arcade_haute=E + 22.1, rampe_haute=E + 68.7, tambour_cotes=E + 89.7,
    sofa_n=SL["sofas"][0]["y"] - .02, sofa_s=SL["sofas"][1]["y"] - .02, sofa_dos=SL["sofas"][1]["y"] + .5, table_ronde=SL["rond"]["y"] + .3, poele=PLAN["POELE"]["y"] + .6, aquarium=bas(PLAN["AQUARIUM"]), navire=bas(PLAN["NAVIRE"]), bureau_huissier=bas(PLAN["BUREAU_HUISSIER"]))
CY_, R_ = PLAN["HALL"]["y"], PLAN["HALL"]["r"]
f_cadres = os.path.join(ROOT, "components/ferme/mairieCadres.js"); cadres = {}; poids = {}
if os.path.exists(f_cadres) and " d: " in open(f_cadres).read(): cadres = {m[1]: json.loads(re.sub(r"(\w+):", r'"\1":', m[2])) for m in re.finditer(r"^  (\w+): (\{.*?\}),$", open(f_cadres).read(), re.M)}


def reduit(a, w, h):                                                            # on moyenne des couleurs PRÉMULTIPLIÉES : sinon un liseré sombre borde chaque pièce
    p = a.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; c = [np.asarray(Image.fromarray(p[..., k]).resize((w, h), Image.BOX if a.shape[1] % w == 0 else Image.LANCZOS)) for k in range(4)]
    al = np.clip(c[3], 0, 255); r = np.dstack([np.clip(q / np.maximum(al, 1e-3) * 255, 0, 255) for q in c[:3]] + [al]); return Image.fromarray((r + 0.5).astype(np.uint8), "RGBA")


def rendu(p, n): return np.asarray(Image.open(os.path.join(DIR, f"{p}-{n}.png")).convert("RGBA"))


def gros(m, n):                                                                 # un masque grossi (n > 0) ou rogné (n < 0) de n pixels
    i = Image.fromarray((m * 255).astype(np.uint8)); return np.asarray(i.filter((ImageFilter.MaxFilter if n > 0 else ImageFilter.MinFilter)(2 * abs(n) + 1))) > 127


def noirs(n):
    """⚠️ Une pièce rendue à part garde le NOIR de ce qui était enfermé dans sa voisine (la lumière n'y entre pas) : le bout d'un tapis sous le tapis d'à côté, le haut d'une colonne dans l'anneau. Deux cas : une autre pièce montre
    cet endroit, il devient transparent ; personne ne le montre, il prend la couleur la plus proche. Le masque se lit sur l'image de JOUR (la nuit a de vrais noirs)."""
    a = rendu("jour", n); m = (a[..., :3].max(2) <= 5) & (a[..., 3] > 6); m = m if n.startswith(FINS) else gros(gros(m, -2), 2)
    if n in ("fond_balcon", "balustre_haute"):      # 2026-12-28 : le chant de la dalle du balcon, au pied de la balustrade, dessinait un arc noir autour du vide
        x0, _, _, y1 = J["cadres"][n]; Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; r = np.hypot(X / K + x0 - 38, Y / K + J["H"] - y1 - 89.8); nu = (a[..., :3].max(2) <= 30) & (a[..., 3] > 6)
        if n == "balustre_haute": return gros(nu, 2), np.zeros(m.shape, bool)      # sous le socle : on y voit alors la dalle, guérie
        f = gros(nu & (r > 11.15) & (r < 12.0) & (Y / K + J["H"] - y1 < 91.5), 3); return np.zeros(m.shape, bool), f
    if n not in NUS: return None, None
    m = gros(m, 3) & (a[..., 3] > 0); u0, _, _, v1 = J["cadres"][n]; vu = np.zeros(m.shape, bool)
    if n not in ("colonne", "colonne_j", "souche", "souche_j"):                                                            # la colonne sert six fois : sous l'anneau, elle est pleine
        for o, (x0, x1, w0, w1) in J["cadres"].items():
            if o == n or DE[o] != DE[n] or not os.path.exists(os.path.join(DIR, f"jour-{o}.png")): continue
            dx, dy = round((x0 - u0) * K), round((v1 - w1) * K); xa, ya, xb, yb = max(0, dx), max(0, dy), min(m.shape[1], dx + round((x1 - x0) * K)), min(m.shape[0], dy + round((w1 - w0) * K))
            if xa >= xb or ya >= yb or not m[ya:yb, xa:xb].any(): continue
            q = rendu("jour", o)[ya - dy:yb - dy, xa - dx:xb - dx]; k = (q[..., 3] > 250) & (q[..., :3].max(2) > 8); h, w = k.shape; vu[ya:ya + h, xa:xa + w] |= k
    if n == "anneau": return m & False, m      # il touche le tambour : son bord se remplit, sinon un filet se voit entre les deux
    return m & vu, m & ~vu


NUS = {n for n in J["cadres"] if n.startswith(("fond_", "muret_", "anneau", "colonne", "souche", "comptoir", "tambour", "arcade", "massif", "rampe"))}

FINS = ("anneau", "balustre", "tambour", "arcade")      # 2026-12-28 — là, le noir enfermé n'a que deux ou trois pixels de large (un filet le long de la rotonde) : on le prend tel quel


def vitres(q, p):
    """Les fenêtres de côté du tambour : par leur ouverture, d'en haut, on ne voit que le vide du dehors, donc le fond noir du jeu. On y met le ciel."""
    f = 4; h, w = (d // f * f for d in q.shape[:2]); v = Image.fromarray((np.pad((q[:h, :w, 3] < 8).reshape(h // f, f, w // f, f).any((1, 3)), 1, constant_values=True) * 255).astype(np.uint8)).copy(); ImageDraw.floodfill(v, (0, 0), 0); t = np.zeros(q.shape[:2], bool); t[:h, :w] = np.asarray(v)[1:-1, 1:-1].repeat(f, 0).repeat(f, 1) > 127; t = gros(t, 3) & (q[..., 3] < 250); q = q.copy(); c = np.array((236, 242, 244) if p == "jour" else (52, 66, 104), np.float32); a = q[..., 3:].astype(np.float32) / 255; m = q[..., :3] * a + c * (1 - a); q[t, :3] = m[t]; q[t, 3] = 255; return q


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
    u0, u1, v0, v1 = J["cadres"][n]; cy = J["H"] - v1; art = K / 16; T_ = noirs(n); im = {p: guerir(rendu(p, n), *T_) for p in ("jour", "nuit")}; im = {p: vitres(q, p) for p, q in im.items()} if n.startswith("tambour") else im
    ys, xs = np.nonzero(im["jour"][..., 3] > 6); H_, W_ = im["jour"].shape[:2]; a, b, c, d = max(0, int(xs.min() / art - 1)), max(0, int(ys.min() / art - 1)), min(W_ // int(art), int((xs.max() + 1) / art + 2)), min(H_ // int(art), int((ys.max() + 1) / art + 2)); w, h = c - a, d - b
    for p, q in im.items():
        m = q[round(b * art):round(d * art), round(a * art):round(c * art)]
        for z in CRANS:
            i = Image.fromarray(m, "RGBA") if z == art else reduit(m, w * z, h * z); f = os.path.join(OUT, f"{n}-{p}-z{z}.webp"); i.save(f, "WEBP", quality=86 if z > 2 else 90, method=5, alpha_quality=90); poids[z] = poids.get(z, 0) + os.path.getsize(f)
    return n, dict(x=u0 + a / 16, y=cy + b / 16, w=w / 16, h=h / 16, d=DE[n], tri=None if n.startswith("fond") else round(999 if n.startswith("muret") else TRI.get(n, 0), 3))


age = lambda f: os.path.getmtime(f) if os.path.exists(f) else 0
L = SEULES or [n for n in J["cadres"] if os.path.exists(os.path.join(DIR, f"nuit-{n}.png")) and age(os.path.join(DIR, f"nuit-{n}.png")) > age(os.path.join(OUT, f"{n}-nuit-z4.webp"))]
with ThreadPoolExecutor(3) as ex: cadres.update(dict(ex.map(une, L)))
print("pièces refaites :", ", ".join(L) or "aucune", "| poids par cran (Ko)", {z: v // 1024 for z, v in sorted(poids.items())})
empreinte = hashlib.md5(b"".join(open(os.path.join(OUT, f), "rb").read() for f in sorted(os.listdir(OUT)) if f.endswith("-z2.webp"))).hexdigest()[:8]
open(f_cadres, "w").write("/* ÉCRIT PAR tools/build-mairie.py — ne pas modifier à la main. Où se pose chaque image de l'hôtel de ville (en cases, coin nord-ouest) et sa ligne de tri (`null` : le fond).\n   Les images : public/town/mairie/<pièce>-<jour|nuit>-z<cran>.webp */\nexport const CADRES = {\n" + "".join(f"  {n}: " + "{ " + ", ".join(f"{k}: {json.dumps(round(v, 4) if isinstance(v, float) else v)}" for k, v in cadres[n].items()) + " },\n" for n in sorted(cadres)) + "};\n/* L'empreinte des images : elle voyage dans leur adresse (`?v=`), et le navigateur peut les garder. */\nexport const VERSION = \"" + empreinte + "\";\n")
