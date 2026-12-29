"""
 tools/build-clocher.py — LES IMAGES DE LA CHAMBRE DES CLOCHES (2026-12-25)
 Des rendus de `tools/blender/clocher.py` et `tools/blender/ville.py` aux images du jeu, dans public/town/nef/ (préfixe `cl-`). Écrit aussi components/ferme/clocherCadres.js.
 USAGE, dans l'ordre :
   1. node tools/nef-plan.mjs <dossier>/plan.json ; node tools/clocher-plan.mjs <dossier> ; les vitraux, le pavement et les deux ciels dans <dossier>/v et <dossier>/sol.png (ceux de la nef)
   2. blender -b -P tools/blender/clocher.py -- <dossier> jeu 64 64 ; … cloches 64 40 ; … maille 64 1 ; … gens 64 1 ; … pano 4096 32     puis     blender -b -P tools/blender/ville.py -- <dossier> 4096 24
   3. blender -b -P tools/blender/piscine_image.py -- <dossier> <pièces> bains                                                              (le trait et les paliers du dessin)
   4. <Python de Blender> tools/build-clocher.py <dossier> ciel                                                                              (la ville, sa brume et son ciel)
   5. python3 tools/build-clocher.py <dossier> [pieces] [cloches] [horloge] [maille] [gens] [vues]
"""
import sys, os, re, json, hashlib, numpy as np
D = sys.argv[1]; QUOI = sys.argv[2:] or ["pieces", "cloches", "maille", "gens", "vues"]; ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, "..", "public", "town", "nef")

if "ciel" in QUOI:                                      # par le Python de Blender : il sait lire l'EXR. Tout ce qui est loin se fond dans l'air, puis le ciel, ses nuages ou ses étoiles
    import OpenImageIO as oiio
    def passes(p):
        i = oiio.ImageInput.open(p); T, n, k = [], [], 0
        while i.seek_subimage(k, 0): s = i.spec(); T.append(np.array(i.read_image(k, 0, 0, s.nchannels, oiio.FLOAT)).reshape(s.height, s.width, s.nchannels)); n += list(s.channelnames); k += 1
        i.close(); return np.concatenate(T, 2), n
    def bruit(X, Y_, graine, oct=6):                    # un bruit lisse, sans tuile : une grille au hasard, relue en douceur
        r = np.random.default_rng(graine); G = r.random((256, 256)).astype(np.float32); s, a, t = 0, .5, 0
        for _ in range(oct):
            i, j = np.floor(X).astype(int), np.floor(Y_).astype(int); u, v = X - i, Y_ - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); g = lambda p, q: G[(j + q) % 256, (i + p) % 256]; s = s + a * ((g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v); t += a; a *= .5; X, Y_ = X * 2.03 + 17.1, Y_ * 2.03 + 5.7
        return s / t
    L = lambda h: np.array([((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[k:k + 2], 16) / 255 for k in (1, 3, 5))], np.float32)
    for f in sorted(os.listdir(D)):
        m = re.match(r"ville-(\w+)-(jour|nuit)\.exr$", f)
        if not m: continue
        a, n = passes(os.path.join(D, f)); c = lambda fin: a[..., [k for k, q in enumerate(n) if q.endswith(fin)][0]]; al = np.clip(c("Combined.A"), 0, 1)[..., None]; rgb = np.dstack([c("Combined." + q) for q in "RGB"]) / np.maximum(al, 1e-3); z = np.minimum(c("Depth.Z"), 2500)[..., None]; h, w = z.shape[:2]; nuit = m[2] == "nuit"
        la, ta = (np.arange(w) + .5) / w * 2 * np.pi - np.pi, (.5 - (np.arange(h) + .5) / h) * np.pi; T = ta[:, None, None]; st = np.maximum(np.sin(T), .0); H0, H1, H2 = (L("#5b6b9c"), L("#25346e"), L("#0a1233")) if nuit else (L("#dfe9e6"), L("#93c4e8"), L("#4d8fd0")); u = np.clip(st * 3.2, 0, 1); v = np.clip(st * 1.25 - .1, 0, 1); ciel = (H0 * (1 - u) + H1 * u) * (1 - v) + H2 * v; ciel = np.broadcast_to(ciel, (h, w, 3)).copy(); hor = H0 * (1 if not nuit else .55)
        haut = np.maximum(np.sin(ta), .02)[:, None]; k = np.cos(ta)[:, None] / (haut + .10); X, Y_ = np.cos(la)[None] * k * 1.5 + 40, np.sin(la)[None] * k * 1.5 + 40; q = bruit(X, Y_, {"ete": 3, "automne": 8, "hiver": 5, "gele": 5}[m[1]]); seuil = {"ete": .53, "automne": .48, "hiver": .44, "gele": .44}[m[1]]; nu = np.clip((q - seuil) * 5.5, 0, 1) * np.clip(np.sin(ta) * 9, 0, 1)[:, None]; omb = np.clip((bruit(X + .22, Y_ + .1, {"ete": 3, "automne": 8, "hiver": 5, "gele": 5}[m[1]]) - seuil) * 4, 0, 1)
        nc = (L("#ffffff") * (1 - .38 * omb[..., None]) + L("#8fa4c4") * .22 * omb[..., None]) if not nuit else L("#4a5a94") * (.8 - .4 * omb[..., None])
        if nuit:
            r = np.random.default_rng(6)
            for _ in range(3400):
                i, j = int(r.uniform(0, w)), int((.5 - np.arcsin(r.uniform(.03, 1)) / np.pi) * h); s = r.uniform(.15, 1) ** 2; e = 2 if s > .8 and w > 3000 else 1; ciel[j:j + e, i:i + e] += L("#fff2d4") * s * 1.1
            lune = np.arccos(np.clip(np.cos(T[..., 0]) * np.cos(.62) * np.cos(la[None] - 1.15) + np.sin(T[..., 0]) * np.sin(.62), -1, 1)); ciel += (np.exp(-np.maximum(lune - .035, 0) / .09) * .30)[..., None] * L("#cfd8ff"); ciel = np.where((lune < .035)[..., None], L("#fff4d6") * 1.05, ciel)
        else:
            so = np.arccos(np.clip(np.cos(T[..., 0]) * np.cos(.62) * np.cos(la[None] - 2.5) + np.sin(T[..., 0]) * np.sin(.62), -1, 1)); ciel += (np.exp(-so / .16) * .8 + np.exp(-so / .6) * .22)[..., None] * L("#fff0c8")
        ciel = ciel * (1 - nu[..., None] * (.92 if not nuit else .6)) + nc * nu[..., None] * (.92 if not nuit else .6); br = 1 - np.exp(-(z / (520 if not nuit else 560)) ** 1.35); im = rgb * (1.0 if not nuit else 1.0) * (1 - br) + hor * br; im = im * al + ciel * (1 - al); im = np.where(im <= .0031308, im * 12.92, 1.055 * np.maximum(im, 1e-6) ** (1 / 2.4) - .055)
        b = (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8); o = oiio.ImageOutput.create("x.png"); s = os.path.join(D, f"loin-{m[1]}-{m[2]}.png"); o.open(s, oiio.ImageSpec(w, h, 3, oiio.UINT8)); o.write_image(np.ascontiguousarray(b)); o.close(); print("ciel", m[1], m[2], w, h)
    sys.exit(0)

from PIL import Image
from concurrent.futures import ThreadPoolExecutor
def reduit(a, w, h):                                    # on moyenne des couleurs PRÉMULTIPLIÉES : sinon un liseré sombre borde chaque pièce
    p = a.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; c = [np.asarray(Image.fromarray(p[..., k]).resize((w, h), Image.BOX if a.shape[1] % w == 0 else Image.LANCZOS)) for k in range(4)]; al = np.clip(c[3], 0, 255); return Image.fromarray((np.dstack([np.clip(q / np.maximum(al, 1e-3) * 255, 0, 255) for q in c[:3]] + [al]) + .5).astype(np.uint8), "RGBA")
def ecrit(im, nom, q=88, **k): p = os.path.join(SORTIE, nom + ".webp"); im.save(p, "WEBP", quality=q, method=5, alpha_quality=90, **k); return os.path.getsize(p) // 1024
F = os.path.join(ICI, "..", "components", "ferme", "clocherCadres.js"); J = json.load(open(os.path.join(D, "cadres-rendu.json"))) if os.path.exists(os.path.join(D, "cadres-rendu.json")) else None
TRI = dict(fond=None, rampe_n=42.15, rampe_s=44.25, charpente_n=36.86, charpente_s=42.96, mecanisme=36.0, choses=35.9, sud=99, pigeon=0, chouette=36.9, roue0=37.4, roue1=37.4, roue2=37.4)
lire = lambda p, n: np.asarray(Image.open(os.path.join(D, f"{p}-{n}.png")).convert("RGBA")) if os.path.exists(os.path.join(D, f"{p}-{n}.png")) else None
if "pieces" in QUOI or "cloches" in QUOI:
    C, art, poids = {}, J["PPC"] // 16, 0
    for n, (u0, u1, v0, v1) in J["cadres"].items():
        if n.startswith("cloche"): C[n] = dict(x=u0 + J["X0"], y=J["H"] - v1, w=u1 - u0, h=v1 - v0, n=len(J["angles"])); continue
        a = lire("jour", n)
        if a is None: continue
        ys, xs = np.nonzero(a[..., 3] > 6); x, y, X, Y = [int(q) for q in (xs.min() // art, ys.min() // art, xs.max() // art + 1, ys.max() // art + 1)]
        if n[:4] == "roue": x, y, X, Y = 0, 0, a.shape[1] // art, a.shape[0] // art      # une roue tourne autour du milieu de son cadre
        C[n] = dict(x=u0 + J["X0"] + x / 16, y=J["H"] - v1 + y / 16, w=(X - x) / 16, h=(Y - y) / 16, tri=TRI[n])
        for p in ("jour", "nuit"):
            b = lire(p, n)[y * art:Y * art, x * art:X * art]
            for z in (1, 2, 3, 4): poids += ecrit(Image.fromarray(b, "RGBA") if z == art else reduit(b, (X - x) * z, (Y - y) * z), f"cl-{n}-{p}-z{z}", 86 if z > 2 else 90)
    print("pièces", poids, "ko")
    open(F, "w").write("/* ÉCRIT PAR tools/build-clocher.py — ne pas modifier à la main. Où se pose chaque image de la chambre des cloches (en cases, coin nord-ouest) et sa ligne de tri (`null` : le fond).\n   Les images : public/town/nef/cl-<pièce>-<jour|nuit>-z<cran>.webp ; une cloche a ses `n` angles (de −84 à 84 degrés, de six en six) sur une planche de huit colonnes. */\nexport const CADRES = {\n" + "".join(f"  {n}: " + "{ " + ", ".join(f"{k}: {json.dumps(round(v, 4) if isinstance(v, float) else v)}" for k, v in C[n].items()) + " },\n" for n in sorted(C)) + "};\n")
if "horloge" in QUOI:                                   # le mécanisme de l'horloge, quatorze fois plus fin, pour quand on le regarde de près : `clocher.py -- <dossier>/horloge jeu 224 40 mecanisme`, puis piscine_image.py
    c = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r"mecanisme: \{(.*?)\}", open(F).read())[1])}; u0, _, _, v1 = J["cadres"]["mecanisme"]
    for p in ("jour", "nuit"):
        a = Image.open(os.path.join(D, "horloge", f"{p}-mecanisme.png")).convert("RGBA"); k = a.width / (J["cadres"]["mecanisme"][1] - u0); x, y = (c["x"] - J["X0"] - u0) * k, (c["y"] - J["H"] + v1) * k; b = np.asarray(a.crop([round(q) for q in (x, y, x + c["w"] * k, y + c["h"] * k)])); print("horloge", p, b.shape, ecrit(Image.fromarray(b, "RGBA"), f"cl-horloge-{p}", 88), "ko")
if "cloches" in QUOI:
    for i in range(3):
        for p in ("jour", "nuit"):
            L = [lire(p, f"cloche{i}_{k}") for k in range(29)]
            if any(q is None for q in L): print("cloche", i, p, "incomplète"); continue
            h, w = L[0].shape[:2]; A = np.zeros((h * 4, w * 8, 4), np.uint8)
            for k, q in enumerate(L): A[k // 8 * h:k // 8 * h + h, k % 8 * w:k % 8 * w + w] = q
            print("cloche", i, p, A.shape, [ecrit(Image.fromarray(A, "RGBA") if z == 4 else reduit(A, w * 8 * z // 4, h * 4 * z // 4), f"cl-cloche{i}-{p}-z{z}", 84) for z in (2, 4)], "ko")
if "maille" in QUOI:
    PAS = 200; a = np.load(os.path.join(D, "maille.npz"), allow_pickle=True); src = "".join(open(os.path.join(ICI, "blender", f), encoding="utf8").read() for f in ("nef.py", "clocher.py")); lin = lambda h: [((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]; coul = {}; X0 = json.load(open(os.path.join(D, "clocher.json")))["X0"]; H = json.load(open(os.path.join(D, "clocher.json")))["H"]
    for n, c, reste in re.findall(r'mat\("(\w+)", "(#\w{6})"([^;\n]*)', src): c2 = re.search(r'c2="(#\w{6})"', reste); q = lin(c); q = [(u + v) / 2 for u, v in zip(q, lin(c2.group(1)))] if c2 else q; coul[n] = [round(v, 3) for v in q]
    noms, lots, Vx, T = [], [], [[], [], []], []
    for v, t, m, l in a["moules"]:
        q = np.round(v * PAS).astype(np.int64); _, prem, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); ordre = np.argsort(prem); rang = np.empty_like(ordre); rang[ordre] = np.arange(len(ordre)); q = q[prem[ordre]]; t = rang[inv.reshape(-1)[t]]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; noms.append(m) if m not in noms else None; lots.append([len(q), len(t), noms.index(m), int(l)])
        for k in range(3): Vx[k] += np.diff(q[:, k], prepend=0).tolist()
        T += np.diff(t.ravel(), prepend=0).tolist()
    M = a["mat"].reshape(-1, 12).copy(); M[:, 3] += X0; U, inv = np.unique(np.round(M, 4), axis=0, return_inverse=True); P = np.stack([a["poses"], inv.reshape(-1)], 1); P = P[np.argsort(P[:, 1], kind="stable")]; b = np.load(os.path.join(D, "meilleurs.npz")); mob = json.load(open(os.path.join(D, "mobilier.json")))["chaises"]; net = lambda x: int(x) if float(x).is_integer() else float(x)
    o = {"H": H, "pas": PAS, "mats": [coul.get(n, [.6, .5, .35]) for n in noms], "noms": noms, "lots": lots, "V": Vx, "T": T, "M": [[net(x) for x in r] for r in U], "P": P.ravel().tolist(), "choix": {"x0": float(b["gx"][0]), "y0": float(b["gy"][0]), "pas": 2, "nx": len(b["gx"]), "ny": len(b["gy"]), "c": b["c"].ravel().tolist()}, "mobilier": {k: [{"v": p["v"], "t": p["t"], "c": coul.get(p["m"], [.4, .2, .1]), "m": p["m"], "l": int(p["l"])} for p in L] for k, L in mob.items()}}
    f = os.path.join(SORTIE, "cl-monde.json"); json.dump(o, open(f, "w"), separators=(",", ":")); import gzip; print("cl-monde.json", os.path.getsize(f) // 1024, "ko,", len(gzip.compress(open(f, "rb").read())) // 1024, "ko sur le réseau")
if "gens" in QUOI:                                      # les harmoniques : neuf nombres par couleur rendent au mieux ce que les 42 facettes de chaque boule ont reçu (comme build-nef-gens.py)
    a = np.load(os.path.join(D, "sondes.npz")); nor = a["nor"]; x, y, z = nor[:, 0], -nor[:, 1], nor[:, 2]; B = np.stack([np.ones_like(x), x, y, z, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y], 1); inv = np.linalg.pinv(B); o = {"gx": [float(a["gx"][0]), float(a["gx"][1] - a["gx"][0]), len(a["gx"])], "gy": [float(v) for v in a["gy"]], "gz": [float(v) for v in a["gz"]], "soleil": 0}
    for p in ("jour", "nuit"):
        E = a[p].copy(); m = E.mean(axis=(3, 4)); mort = m < np.median(m) * .12
        for k, j, i in zip(*np.nonzero(mort)): c = sorted(((abs(i - u) + 1.2 * abs(j - w), w, u) for w in range(E.shape[1]) for u in range(E.shape[2]) if not mort[k, w, u]))[0]; E[k, j, i] = a[p][k, c[1], c[2]]
        C = np.einsum("bf,kjifc->kjibc", inv, E); f = float(np.abs(C).max()); o[p] = {"k": round(f / 2000, 7), "c": np.round(C / f * 2000).astype(int).ravel().tolist()}; print(p, "boules mortes", int(mort.sum()), "/", mort.size, "moyenne", round(float(E.mean()), 3))
    json.dump(o, open(os.path.join(SORTIE, "cl-lumiere-gens.json"), "w"), separators=(",", ":"))
if "vues" in QUOI:
    from PIL import ImageFilter
    def sans_ciel(im, nuit):                            # ⚠️ le ciel de l'image débordait en filet blanc sur l'arête des poteaux : on le remplace par ce qui l'entoure (le vrai lointain se peint à part, `cl-loin`), et l'on adoucit le blanc brûlé des ébrasements
        a = np.asarray(im).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
        m = (np.abs(a - (48, 60, 97)).max(2) < 9) if nuit else ((g > 246) & (b > 250) & (r < 246) & (r > 205)); m = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(17)); m = np.asarray(m) > 0
        if not nuit: s = np.clip((b / 255 - .74) / .24, 0, 1); s = (s * s * (3 - 2 * s))[..., None]; a = a * (1 - s + s * np.array([.955, .90, .80], np.float32))
        P = [(np.where(m[..., None], 0, a), (~m).astype(np.float32))]
        while P[-1][0].shape[0] > 4: q, w = P[-1]; h, l = q.shape[0] // 2, q.shape[1] // 2; P.append((q.reshape(h, 2, l, 2, 3).mean((1, 3)), w.reshape(h, 2, l, 2).mean((1, 3))))
        x = P[-1][0] / np.maximum(P[-1][1], 1e-3)[..., None]
        for q, w in P[-2::-1]: x = np.repeat(np.repeat(x, 2, 0), 2, 1); x = np.where(w[..., None] > .02, q / np.maximum(w, 1e-3)[..., None], x)
        return Image.fromarray(np.clip(np.where(m[..., None], x, a), 0, 255).astype(np.uint8))
    def vue(f):
        m = re.match(r"pano-y(\d+)-(jour|nuit)\.png$", f); q = re.match(r"loin-(\w+)-(jour|nuit)\.png$", f)
        if not m and not q: return
        n = f"cl-oeil-{m[1]}-{m[2]}" if m else f"cl-loin-{q[1]}-{q[2]}"; s = os.path.join(SORTIE, n + ".webp")
        if os.path.exists(s) and os.path.getmtime(s) > os.path.getmtime(os.path.join(D, f)): return
        im = Image.open(os.path.join(D, f)).convert("RGB"); im = sans_ciel(im, m[2] == "nuit") if m else im; print(n, im.size, ecrit(im, n, 78 if m else 80), "ko", flush=True)
    with ThreadPoolExecutor(3) as ex: list(ex.map(vue, sorted(os.listdir(D))))
f = os.path.join(SORTIE, "cl-monde.json")
if os.path.exists(f): o = json.load(open(f)); o["version"] = hashlib.md5(b"".join(open(os.path.join(SORTIE, n), "rb").read() for n in sorted(os.listdir(SORTIE)) if re.match(r"cl-(oeil|loin).*webp$", n))).hexdigest()[:8]; json.dump(o, open(f, "w"), separators=(",", ":")); print("version", o["version"])
