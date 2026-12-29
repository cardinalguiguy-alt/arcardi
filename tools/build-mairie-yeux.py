"""
 build-mairie-yeux.py — L'HÔTEL DE VILLE, POUR LA VUE EN 3D (2026-12-27 ; 2026-12-28 : onze lieux, `REGARDS` de mairie.js)
 Des rendus de `tools/blender/hdv_yeux.py` aux fichiers du jeu, au format de la chambre des cloches (`tools/build-clocher.py`), pour le même moteur (`nefMonde.js`) :
   public/town/nef/hv-<lieu>-monde.json          le volume, et pour chaque endroit les quatre points de vue qui le voient le mieux
   public/town/nef/hv-<lieu>-lumiere-gens.json   la lumière que reçoit quelqu'un
   public/town/mairie/oeil-<i>-<passe>.webp      les panoramas
   components/ferme/mairieVues.js                de quoi demander d'avance ce qui est derrière une porte
 USAGE, dans l'ordre : node tools/mairie-plan.mjs <dossier> ; blender -b -P tools/blender/hdv.py -- <dossier> 64 1 oeil:maille jour ; … 64 1 oeil:gens jour ; … 4096 40 oeil:pano jour,nuit ; python3 tools/build-mairie-yeux.py <dossier> [maille] [gens] [vues]
"""
import sys, os, re, json, gzip, hashlib, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
# 2026-12-29 — LE SALON DE FROUFROU PASSE PAR ICI AUSSI (`salon` en dernier mot) : un seul lieu, le préfixe `sa-`, ses images dans public/town/salon/, et des objets mobiles (`mobilier.json`, oeil:fauteuil) :
#   node tools/mairie-plan.mjs <dossier> salon ; blender -b -P tools/blender/salon.py -- <dossier> 64 1 oeil:maille jour ; … oeil:fauteuil jour ; … 64 96 oeil:gens jour ; … 4096 48 oeil:pano jour,nuit ; python3 tools/build-mairie-yeux.py <dossier> maille gens vues salon
D = sys.argv[1]; SALON = "salon" in sys.argv[2:]; QUOI = [q for q in sys.argv[2:] if q != "salon"] or ["maille", "gens", "vues"]; ICI = os.path.dirname(os.path.abspath(__file__)); NEF, MV = (os.path.join(ICI, "..", "public", "town", d) for d in ("nef", "salon" if SALON else "mairie")); PAS = 200; PLAN = json.load(open(os.path.join(D, "plan.json"))); RG = {"salle": PLAN["REGARD"]} if SALON else PLAN["REGARDS"]; PRE = lambda l: "sa-" if SALON else f"hv-{l}-"; F = lambda l: os.path.join(NEF, PRE(l) + "monde.json"); SRC = ("nef.py", "salon.py", "salon_yeux.py") if SALON else ("nef.py", "mairie.py", "hdv.py", "hdv_salles.py", "hdv_jardin.py", "hdv_plafonds.py")
def maille(lieu):
    a = np.load(os.path.join(D, f"maille-{lieu}.npz"), allow_pickle=True); src = "".join(open(os.path.join(ICI, "blender", f), encoding="utf8").read() for f in SRC); lin = lambda h: [((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))]; coul = {}
    for n, c, reste in re.findall(r'mat\("(\w+)", "(#\w{6})"([^;\n]*)', src): c2 = re.search(r'c2="(#\w{6})"', reste.split('mat(')[0]); q = lin(c); q = [(u + v) / 2 for u, v in zip(q, lin(c2.group(1)))] if c2 else q; coul[n] = [round(v, 3) for v in q]
    for _, _, m, _ in a["moules"]:                       # les murs et les toits de la ville en miniature portent leur couleur dans leur nom
        c = re.search(r"#\w{6}", m); coul.update({re.sub(r"\.\d+$", "", m): [round(v, 3) for v in lin(c[0])]} if c else {})
    coul.setdefault("bleu_p", coul["bleu"]); coul.setdefault("voile", [.93, .88, .77]); mob = json.load(open(os.path.join(D, "mobilier.json"))) if SALON else {}
    noms, lots, Vx, T = [], [], [[], [], []], []
    for v, t, m, l in a["moules"]:
        q = np.round(v * PAS).astype(np.int64); _, prem, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); ordre = np.argsort(prem); rang = np.empty_like(ordre); rang[ordre] = np.arange(len(ordre)); q = q[prem[ordre]]; t = rang[inv.reshape(-1)[t]]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; m = re.sub(r"\.\d+$", "", m); noms.append(m) if m not in noms else None; lots.append([len(q), len(t), noms.index(m), int(l)])
        for k in range(3): Vx[k] += np.diff(q[:, k], prepend=0).tolist()
        T += np.diff(t.ravel(), prepend=0).tolist()
    # « pierre_l » prendrait le grain de la vieille pierre de la cathédrale (natureDe, nefEffets.js) : ici elle est polie (2026-12-28)
    M = a["mat"].reshape(-1, 12); U, inv = np.unique(np.round(M, 4), axis=0, return_inverse=True); P = np.stack([a["poses"], inv.reshape(-1)], 1); P = P[np.argsort(P[:, 1], kind="stable")]; b = np.load(os.path.join(D, f"meilleurs-{lieu}.npz")); net = lambda x: int(x) if float(x).is_integer() else float(x)
    o = {"H": json.load(open(os.path.join(D, "plan.json")))["H"], "pas": PAS, "mats": [coul.get(n, [.6, .5, .35]) for n in noms], "noms": ["marbre_l" if n == "pierre_l" else n for n in noms], "lots": lots, "V": Vx, "T": T, "M": [[net(x) for x in r] for r in U], "P": P.ravel().tolist(), "choix": {"x0": float(b["gx"][0]), "y0": float(b["gy"][0]), "pas": 2, "nx": len(b["gx"]), "ny": len(b["gy"]), "c": b["c"].ravel().tolist()}, "mobilier": {k: [{**p, "c": coul.get(p["m"], [.6, .5, .4])} for p in L] for k, L in mob.items()}}
    print("matières sans couleur :", [n for n in noms if n not in coul]); json.dump(o, open(F(lieu), "w"), separators=(",", ":")); print(lieu, os.path.getsize(F(lieu)) // 1024, "ko,", len(gzip.compress(open(F(lieu), "rb").read())) // 1024, "ko sur le réseau")
def gens(lieu):                                      # les harmoniques : neuf nombres par couleur rendent au mieux ce que les 42 facettes de chaque boule ont reçu (comme build-nef-gens.py)
    a = np.load(os.path.join(D, f"sondes-{lieu}.npz")); nor = a["nor"]; x, y, z = nor[:, 0], -nor[:, 1], nor[:, 2]; B = np.stack([np.ones_like(x), x, y, z, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y], 1); inv = np.linalg.pinv(B); o = {"gx": [float(a["gx"][0]), float(a["gx"][1] - a["gx"][0]), len(a["gx"])], "gy": [float(v) for v in a["gy"]], "gz": [float(v) for v in a["gz"]], "soleil": 0}
    for p in ("jour", "nuit"):
        E = a[p].copy(); m = E.mean(axis=(3, 4)); mort = m < np.median(m) * .30      # une boule prise dans un mur, un socle ou la maquette : celle d'à côté parle pour elle
        for k, j, i in zip(*np.nonzero(mort)): c = sorted(((abs(i - u) + 1.2 * abs(j - w), w, u) for w in range(E.shape[1]) for u in range(E.shape[2]) if not mort[k, w, u]))[0]; E[k, j, i] = a[p][k, c[1], c[2]]
        C = np.einsum("bf,kjifc->kjibc", inv, E); f = float(np.abs(C).max()); o[p] = {"k": round(f / 2000, 7), "c": np.round(C / f * 2000).astype(int).ravel().tolist()}; print(lieu, p, "boules mortes", int(mort.sum()), "/", mort.size, "moyenne", round(float(E.mean()), 3))
    json.dump(o, open(os.path.join(NEF, PRE(lieu) + "lumiere-gens.json"), "w"), separators=(",", ":"))
for l in RG:
    if "maille" in QUOI and os.path.exists(os.path.join(D, f"maille-{l}.npz")): maille(l)
    if "gens" in QUOI and os.path.exists(os.path.join(D, f"sondes-{l}.npz")): gens(l)
if "vues" in QUOI:
    def nuit(I, v):      # 2026-12-28 : LES VITRES DE NUIT. Claires et éclairées du dedans, elles restaient blanches. Où elles donnent dehors (rouge) : le bleu de la nuit, avec un reste de reflet ; où elles donnent sur le jardin allumé (vert) : sa lumière chaude. Les masques : `oeil:vitres`
        a = np.asarray(I, np.float32); m = np.asarray(Image.open(v).convert("RGB"), np.float32) / 255; m[m < .03] = 0; r, g = m[..., :1], m[..., 1:2]; l = a.mean(2, keepdims=True) / 255
        return Image.fromarray(np.clip(a * (1 - r - g) + r * (np.array((13, 21, 52), np.float32) + np.array((34, 36, 42), np.float32) * l ** 2) + g * a * np.array((1.12, .95, .66), np.float32), 0, 255).round().astype(np.uint8))
    def vue(f):
        m = re.match(r"pano-y(\d+)-(jour|nuit)\.png$", f)
        if not m: return
        s = os.path.join(MV, f"oeil-{m[1]}-{m[2]}.webp")
        v = os.path.join(D, f"vitres-y{m[1]}.png"); v = v if m[2] == "nuit" and os.path.exists(v) else None
        if os.path.exists(s) and os.path.getmtime(s) > max(os.path.getmtime(q) for q in (os.path.join(D, f), v) if q): return
        I = Image.open(os.path.join(D, f)).convert("RGB"); (nuit(I, v) if v else I).save(s, "WEBP", quality=80, method=6); print(os.path.basename(s), os.path.getsize(s) // 1024, "ko", flush=True)
    with ThreadPoolExecutor(3) as ex: list(ex.map(vue, sorted(os.listdir(D))))
V = {}; n = 0
for l, r in RG.items():                                 # la version d'un lieu : l'empreinte de ses images
    I = [f"oeil-{i}-{p}.webp" for i in range(n, n + len(r["y"])) for p in ("jour", "nuit")]; n += len(r["y"])
    if l in ("escalier", "palier"): v0 = sum(len(q["y"]) for k, q in RG.items() if not q.get("de")); I += [f"oeil-{i}-{p}.webp" for i in range(v0, v0 + len(RG["volees"]["y"])) for p in ("jour", "nuit")]      # 2026-12-29 : les deux points de vue des volées de côté
    if not os.path.exists(F(l)): continue
    o = json.load(open(F(l))); o["version"] = hashlib.md5(b"".join(open(os.path.join(MV, q), "rb").read() for q in I if os.path.exists(os.path.join(MV, q)))).hexdigest()[:8]; json.dump(o, open(F(l), "w"), separators=(",", ":")); k = o["choix"]; V[l] = {"v": o["version"], "x0": k["x0"], "y0": k["y0"], "nx": k["nx"], "ny": k["ny"], "c": k["c"]}; mq = [q for q in I if not os.path.exists(os.path.join(MV, q))]; print(l, o["version"], "manque " + str(len(mq)) if mq else "")
if SALON: sys.exit(0)      # la vue du salon n'a qu'une salle : personne n'a à deviner la suivante
open(os.path.join(ICI, "..", "components", "ferme", "mairieVues.js"), "w", encoding="utf8").write("// FABRIQUÉ par tools/build-mairie-yeux.py : pour chaque lieu de l'hôtel de ville, sa version et les quatre points de vue qui voient le mieux chaque endroit. Ne pas éditer.\nexport const VUES = " + json.dumps(V, separators=(",", ":")) + ";\n")
