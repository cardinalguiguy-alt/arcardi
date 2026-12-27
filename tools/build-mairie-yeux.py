"""
 build-mairie-yeux.py — LE HALL DE L'HÔTEL DE VILLE, POUR LA VUE EN 3D (2026-12-27)
 Des rendus de `tools/blender/mairie_yeux.py` aux fichiers du jeu, au format de la chambre des cloches (`tools/build-clocher.py`), pour le même moteur (`nefMonde.js`) :
   public/town/nef/hv-monde.json            le volume, et pour chaque endroit les quatre points de vue qui le voient le mieux
   public/town/nef/hv-lumiere-gens.json     la lumière que reçoit quelqu'un
   public/town/mairie/oeil-<i>-<passe>.webp les panoramas
 USAGE, dans l'ordre : node tools/mairie-plan.mjs <dossier> ; blender -b -P tools/blender/mairie.py -- <dossier> 64 1 maille jour ; … 64 1 gens jour ; … 4096 40 pano jour,nuit ; python3 tools/build-mairie-yeux.py <dossier> [maille] [gens] [vues]
"""
import sys, os, re, json, gzip, hashlib, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]; QUOI = sys.argv[2:] or ["maille", "gens", "vues"]; ICI = os.path.dirname(os.path.abspath(__file__)); NEF, MV = (os.path.join(ICI, "..", "public", "town", d) for d in ("nef", "mairie")); F = os.path.join(NEF, "hv-monde.json"); PAS = 200
if "maille" in QUOI:
    a = np.load(os.path.join(D, "maille.npz"), allow_pickle=True); src = "".join(open(os.path.join(ICI, "blender", f), encoding="utf8").read() for f in ("nef.py", "mairie.py")); lin = lambda h: [((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]; coul = {}
    for n, c, reste in re.findall(r'mat\("(\w+)", "(#\w{6})"([^;\n]*)', src): c2 = re.search(r'c2="(#\w{6})"', reste.split('mat(')[0]); q = lin(c); q = [(u + v) / 2 for u, v in zip(q, lin(c2.group(1)))] if c2 else q; coul[n] = [round(v, 3) for v in q]
    for _, _, m, _ in a["moules"]:                       # les murs et les toits de la ville en miniature portent leur couleur dans leur nom
        c = re.search(r"#\w{6}", m); coul.update({re.sub(r"\.\d+$", "", m): [round(v, 3) for v in lin(c[0])]} if c else {})
    coul.setdefault("dam_v", coul["vert"]); coul.setdefault("bleu_p", coul["bleu"])
    noms, lots, Vx, T = [], [], [[], [], []], []
    for v, t, m, l in a["moules"]:
        q = np.round(v * PAS).astype(np.int64); _, prem, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); ordre = np.argsort(prem); rang = np.empty_like(ordre); rang[ordre] = np.arange(len(ordre)); q = q[prem[ordre]]; t = rang[inv.reshape(-1)[t]]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; m = re.sub(r"\.\d+$", "", m); noms.append(m) if m not in noms else None; lots.append([len(q), len(t), noms.index(m), int(l)])
        for k in range(3): Vx[k] += np.diff(q[:, k], prepend=0).tolist()
        T += np.diff(t.ravel(), prepend=0).tolist()
    M = a["mat"].reshape(-1, 12); U, inv = np.unique(np.round(M, 4), axis=0, return_inverse=True); P = np.stack([a["poses"], inv.reshape(-1)], 1); P = P[np.argsort(P[:, 1], kind="stable")]; b = np.load(os.path.join(D, "meilleurs.npz")); net = lambda x: int(x) if float(x).is_integer() else float(x)
    o = {"H": json.load(open(os.path.join(D, "plan.json")))["H"], "pas": PAS, "mats": [coul.get(n, [.6, .5, .35]) for n in noms], "noms": noms, "lots": lots, "V": Vx, "T": T, "M": [[net(x) for x in r] for r in U], "P": P.ravel().tolist(), "choix": {"x0": float(b["gx"][0]), "y0": float(b["gy"][0]), "pas": 2, "nx": len(b["gx"]), "ny": len(b["gy"]), "c": b["c"].ravel().tolist()}, "mobilier": {}}
    print("matières sans couleur :", [n for n in noms if n not in coul]); json.dump(o, open(F, "w"), separators=(",", ":")); print("hv-monde.json", os.path.getsize(F) // 1024, "ko,", len(gzip.compress(open(F, "rb").read())) // 1024, "ko sur le réseau")
if "gens" in QUOI:                                      # les harmoniques : neuf nombres par couleur rendent au mieux ce que les 42 facettes de chaque boule ont reçu (comme build-nef-gens.py)
    a = np.load(os.path.join(D, "sondes.npz")); nor = a["nor"]; x, y, z = nor[:, 0], -nor[:, 1], nor[:, 2]; B = np.stack([np.ones_like(x), x, y, z, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y], 1); inv = np.linalg.pinv(B); o = {"gx": [float(a["gx"][0]), float(a["gx"][1] - a["gx"][0]), len(a["gx"])], "gy": [float(v) for v in a["gy"]], "gz": [float(v) for v in a["gz"]], "soleil": 0}
    for p in ("jour", "nuit"):
        E = a[p].copy(); m = E.mean(axis=(3, 4)); mort = m < np.median(m) * .30      # une boule prise dans un mur, un socle ou la maquette : celle d'à côté parle pour elle
        for k, j, i in zip(*np.nonzero(mort)): c = sorted(((abs(i - u) + 1.2 * abs(j - w), w, u) for w in range(E.shape[1]) for u in range(E.shape[2]) if not mort[k, w, u]))[0]; E[k, j, i] = a[p][k, c[1], c[2]]
        C = np.einsum("bf,kjifc->kjibc", inv, E); f = float(np.abs(C).max()); o[p] = {"k": round(f / 2000, 7), "c": np.round(C / f * 2000).astype(int).ravel().tolist()}; print(p, "boules mortes", int(mort.sum()), "/", mort.size, "moyenne", round(float(E.mean()), 3))
    json.dump(o, open(os.path.join(NEF, "hv-lumiere-gens.json"), "w"), separators=(",", ":"))
if "vues" in QUOI:
    def vue(f):
        m = re.match(r"pano-y(\d+)-(jour|nuit)\.png$", f)
        if not m: return
        s = os.path.join(MV, f"oeil-{m[1]}-{m[2]}.webp")
        if os.path.exists(s) and os.path.getmtime(s) > os.path.getmtime(os.path.join(D, f)): return
        Image.open(os.path.join(D, f)).convert("RGB").save(s, "WEBP", quality=80, method=6); print(os.path.basename(s), os.path.getsize(s) // 1024, "ko", flush=True)
    with ThreadPoolExecutor(3) as ex: list(ex.map(vue, sorted(os.listdir(D))))
if os.path.exists(F): o = json.load(open(F)); o["version"] = hashlib.md5(b"".join(open(os.path.join(MV, n), "rb").read() for n in sorted(os.listdir(MV)) if n.startswith("oeil-"))).hexdigest()[:8]; json.dump(o, open(F, "w"), separators=(",", ":")); print("version", o["version"])
