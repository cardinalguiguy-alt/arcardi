"""
 build-nef-monde.py — LE VOLUME DE LA CATHÉDRALE, POUR LA VUE EN 3D CALCULÉE D'OÙ L'ON EST (2026-12-25)
 Lit ce que `tools/blender/nef.py` a rendu dans <dossier>, écrit dans public/town/nef/ :
   monde.json            le bâtiment en triangles (`maille`) : des moules posés plusieurs fois, au demi-centimètre de case ; le mobilier en vrai volume (chaises, prie-dieu) ;
                         `feux` : chaque mèche, [x, y, z, rayon], dans le repère du jeu ; et, pour chaque endroit de l'église, les quatre points de vue qui voient le mieux ce qu'on y voit (`choix`).
   oeil-<i>-<passe>.webp les panoramas peints depuis `YEUX` (components/ferme/nef.js), sans les chaises.
   verres.webp           tous les vitraux, en une planche (`verres` de monde.json dit où est chacun) : le jeu les pose lui-même, nets de tout près et d'où qu'on soit.
   pave-<passe>.webp     le pavement éclairé, vu d'en haut : 80 cases sur 30, y de 28 à 58.
 USAGE : python3 tools/build-nef-monde.py <dossier> [maille] [images] [retouche=<dossier des grandes images d'avant>]
 AVANT : node tools/nef-plan.mjs <dossier>/plan.json, puis blender -b -P tools/blender/nef.py -- <dossier> maille 64 1 ; … pano 4096 32 y0,y1,… jour,nuit ; … pano 4096 64 pave jour,nuit
"""
import sys, os, re, json, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]; QUOI = sys.argv[2:] or ["maille", "images"]; ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, "..", "public", "town", "nef"); PAS = 200
if "maille" in QUOI:
    H = json.load(open(os.path.join(D, "plan.json")))["H"]; a = np.load(os.path.join(D, "maille.npz"), allow_pickle=True); src = open(os.path.join(ICI, "blender", "nef.py"), encoding="utf8").read()
    lin = lambda h: [((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]; coul = {}
    for n, c, reste in re.findall(r'mat\("(\w+)", "(#\w{6})"([^;\n]*)', src): c2 = re.search(r'c2="(#\w{6})"', reste); q = lin(c); q = [(u + v) / 2 for u, v in zip(q, lin(c2.group(1)))] if c2 else q; coul[n] = [round(v, 3) for v in q]
    for n, c, d in re.findall(r'\("(\w+)", "(#\w{6})", "(#\w{6})"\)', src): coul["p_" + n] = [round(.75 * u + .25 * v, 3) for u, v in zip(lin(c), lin(d))]      # 2026-12-26 — les peintures, nommées dans une boucle : oubliées, elles prenaient le beige par défaut, et l'on voyait des silhouettes grises derrière les figures
    for f in os.listdir(os.path.join(D, "v")): n = f[:-4]; coul.setdefault(n, [round(float(v), 3) for v in ((np.asarray(Image.open(os.path.join(D, "v", f)).convert("RGB"), np.float32) / 255) ** 2.2).mean((0, 1))])
    noms, lots, Vx, T, sauve = [], [], [[], [], []], [], 0
    for v, t, m, l in a["moules"]:
        q = np.round(v * PAS).astype(np.int64); _, prem, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); ordre = np.argsort(prem); rang = np.empty_like(ordre); rang[ordre] = np.arange(len(ordre)); q = q[prem[ordre]]; t = rang[inv.reshape(-1)[t]]
        t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; noms.append(m) if m not in noms else None; lots.append([len(q), len(t), noms.index(m), int(l)])
        for k in range(3): Vx[k] += np.diff(q[:, k], prepend=0).tolist()
        T += np.diff(t.ravel(), prepend=0).tolist()
    M = np.round(a["mat"].reshape(-1, 12), 4); U, inv = np.unique(M, axis=0, return_inverse=True); P = np.stack([a["poses"], inv.reshape(-1)], 1); P = P[np.argsort(P[:, 1], kind="stable")]; b = np.load(os.path.join(D, "meilleurs.npz")); mob = json.load(open(os.path.join(D, "mobilier.json"))); feux = [[round(float(v), 3) for v in q] for q in mob.get("feux", [])]; mob = mob["chaises"]
    net = lambda x: int(x) if float(x).is_integer() else float(x)
    o = {"H": H, "pas": PAS, "mats": [coul.get(n, [.6, .5, .35]) for n in noms], "noms": noms, "lots": lots, "V": Vx, "T": T, "M": [[net(x) for x in r] for r in U], "P": P.ravel().tolist(), "choix": {"x0": float(b["gx"][0]), "y0": float(b["gy"][0]), "pas": 2, "nx": len(b["gx"]), "ny": len(b["gy"]), "c": b["c"].ravel().tolist()},
         "mobilier": {k: [{"v": p["v"], "t": p["t"], "c": coul.get(p["m"], [.4, .2, .1]), "m": p["m"], "l": int(p["l"])} for p in L] for k, L in mob.items()}, "feux": feux}
    # Les vitraux : une planche rangée sur 4096 par 2048, gardée aux trois quarts. `verres` : { nom: [u0, v0, u1, v1] }, v compté depuis le haut. Le jeu refait leur couleur exacte (gain mesuré : 2,05 le jour, 0,073 la nuit, en lumière linéaire).
    PL_ = Image.new("RGB", (4096, 2048)); o["verres"] = {}; xx = 0
    def range_(nom, x, y, w, h): PL_.paste(Image.open(os.path.join(D, "v", nom + ".png")).convert("RGB").resize((w, h), Image.LANCZOS), (x, y)); o["verres"][nom] = [round((x + .5) / 4096, 5), round((y + .5) / 2048, 5), round((x + w - .5) / 4096, 5), round((y + h - .5) / 2048, 5)]
    for i in range(9): range_(f"v{i}", i * 454, 0, 450, 834)
    range_("rose", 0, 842, 1200, 1200); range_("roseo", 1208, 842, 1200, 1200)
    for i in range(3): range_(f"h{i}", 2416 + i * 330, 842, 322, 1186)
    range_("petite", 3408, 842, 480, 480); range_("lancette", 3408, 1330, 306, 704); PL_.resize((3072, 1536), Image.LANCZOS).save(os.path.join(SORTIE, "verres.webp"), quality=66, method=6); print("verres.webp", os.path.getsize(os.path.join(SORTIE, "verres.webp")) // 1024, "ko")
    f = os.path.join(SORTIE, "monde.json"); json.dump(o, open(f, "w"), separators=(",", ":")); import gzip; print("monde.json", os.path.getsize(f) // 1024, "ko,", len(gzip.compress(open(f, "rb").read())) // 1024, "ko sur le réseau ;", len(lots), "moules,", len(P), "poses,", len(U), "places,", sum(l[1] for l in lots), "triangles à lire", noms)
AV = next((q[9:] for q in QUOI if q.startswith("retouche=")), None)
if AV:                                                # 2026-12-26 — recoudre les bouts rendus par `RETOUCHE=1` (nef.py) dans les grandes images d'avant : un fondu de quatorze pixels sur les bords, et l'écart de couture mesuré
    def coudre(q):
            v, L, p = q
            a = np.asarray(Image.open(os.path.join(AV, f"pano-{v}-{p}.png")).convert("RGB")).astype(np.float32).copy(); H_, W_ = a.shape[:2]; pire = 0
            for k, (x0, y0, x1, _) in enumerate(L):
                b = np.asarray(Image.open(os.path.join(D, f"bout-{v}-{k}-{p}.png")).convert("RGB")).astype(np.float32); h, w = b.shape[:2]; X, Y = int(x0 * W_), H_ - int(y0 * H_) - h; g = lambda n, bas, haut: np.minimum(np.minimum((np.arange(n) + 1) / 14, 1) if bas else np.ones(n), np.minimum((n - np.arange(n)) / 14, 1) if haut else np.ones(n))
                m = (g(h, Y > 0, Y + h < H_)[:, None] * g(w, X > 0, X + w < W_ - 1)[None])[..., None]; z = a[Y:Y + h, X:X + w]; e = np.abs(np.asarray(Image.fromarray(np.clip(z - b + 128, 0, 255).astype(np.uint8)).resize((max(1, w // 8), max(1, h // 8)), Image.BOX)).astype(float) - 128).max(2); pire = max(pire, float(np.median(np.concatenate([e[0], e[-1], e[:, 0], e[:, -1]])))); a[Y:Y + h, X:X + w] = z * (1 - m) + b * m
            Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8)).save(os.path.join(D, f"pano-{v}-{p}.png")); print("cousu", v, p, len(L), "bouts, écart au bord", round(pire, 1), "sur 255")
    for p in ("jour", "nuit"):                        # 2026-12-27 — le pavement aussi se recoud, quand `ZONES` (nef.py) n'en a refait que des bouts ; mêmes chiffres ici, par la variable du même nom
        if os.environ.get("ZONES") and os.path.exists(os.path.join(D, f"bpave-0-{p}.png")):
            a = np.asarray(Image.open(os.path.join(AV, f"pave-{p}.png")).convert("RGB")).astype(np.float32).copy(); H_, W_ = a.shape[:2]
            for k, q in enumerate(os.environ["ZONES"].split(";")):
                x0, y0, x1, y1 = map(float, q.split(",")); b = np.asarray(Image.open(os.path.join(D, f"bpave-{k}-{p}.png")).convert("RGB")).astype(np.float32); h, w = b.shape[:2]; X, Y = int(x0 / 80 * W_), H_ - int((1 - (y1 - 28) / 30) * H_) - h; r = lambda n: np.minimum(np.minimum((np.arange(n) + 1) / 14, 1), np.minimum((n - np.arange(n)) / 14, 1)); m = (r(h)[:, None] * r(w)[None])[..., None]; a[Y:Y + h, X:X + w] = a[Y:Y + h, X:X + w] * (1 - m) + b * m
            Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8)).save(os.path.join(D, f"pave-{p}.png")); print("pavé recousu", p)
    with ThreadPoolExecutor(4) as e: list(e.map(coudre, [(v, L, p) for v, L in json.load(open(os.path.join(D, "retouche.json"))).items() for p in ("jour", "nuit") if os.path.exists(os.path.join(D, f"bout-{v}-0-{p}.png"))]))      # 2026-12-27 — quatre à la fois : quarante images l'une après l'autre prenaient des minutes
if "images" in QUOI:
    def convertir(f):
        m = re.match(r"pano-y(\d+)-(jour|nuit)\.png$", f); q = re.match(r"(?:pave|cloture-\d)-(jour|nuit)\.png$", f)
        if not m and not q: return
        n = f"oeil-{m.group(1)}-{m.group(2)}.webp" if m else f[:-4] + ".webp"; s = os.path.join(SORTIE, n)
        if os.path.exists(s) and os.path.getmtime(s) > os.path.getmtime(os.path.join(D, f)): return
        im = Image.open(os.path.join(D, f)).convert("RGB"); im.save(s, quality=78 if m else 82, method=6); print(n, im.size, os.path.getsize(s) // 1024, "ko")
    with ThreadPoolExecutor(4) as e: list(e.map(convertir, sorted(os.listdir(D))))
# La version des images : elle voyage dans monde.json, que le navigateur revérifie toujours ; les images, elles, se gardent sans rien redemander, et changent de nom quand elles changent.
import hashlib; f = os.path.join(SORTIE, "monde.json"); o = json.load(open(f)); o["version"] = hashlib.md5(b"".join(open(os.path.join(SORTIE, n), "rb").read() for n in sorted(os.listdir(SORTIE)) if re.match(r"(oeil|pave|verres|statues).*webp$", n))).hexdigest()[:8]; json.dump(o, open(f, "w"), separators=(",", ":")); print("version", o["version"])
