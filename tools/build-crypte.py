"""
 build-crypte.py — LA CRYPTE, DES RENDUS AU JEU (2026-12-28)
 Des sorties de `tools/blender/crypte.py` (en mètres) aux fichiers du jeu (en cases, `M` par mètre), préfixe `cr-`, pour le moteur de la cathédrale (`nefMonde.js`) :
   public/town/nef/cr-monde.json, cr-lumiere-gens.json, cr-oeil-<i>-<jour|nuit>.webp ; la grille dans l'église : cr-porte-<jour|nuit>.webp, cr-grille.webp ;
   la vue du dessus : cr-dessus.webp (toute la salle), cr-debout.webp (ce derrière quoi l'on passe, découpé dans la même image) et components/ferme/crypteCadres.js
 USAGE, dans l'ordre : python3 tools/blender/crypte_reliefs.py <dossier> ; node tools/crypte-plan.mjs <dossier> ; puis Blender -b -P tools/blender/crypte.py -- <dossier> jour 64 1 maille ; … jour 64 1 gens ; … nuit 4096 16 yeux ; … jour 4096 28 yeux ; … jour 1000 64 dessus
   puis python3 tools/build-crypte.py <dossier> [maille] [gens] [vues] [porte] [dessus]
"""
import sys, os, re, json, gzip, math, hashlib, numpy as np
D = sys.argv[1]; QUOI = sys.argv[2:] or ["maille", "gens", "vues"]; ICI = os.path.dirname(os.path.abspath(__file__)); NEF = os.path.join(ICI, "..", "public", "town", "nef"); F = os.path.join(NEF, "cr-monde.json"); PL = json.load(open(os.path.join(D, "crypte.json"))); M, X0, YC, H = PL["M"], PL["X0"], PL["YC"], PL["H"]; PAS = 200
if "maille" in QUOI:
    a = np.load(os.path.join(D, "maille.npz"), allow_pickle=True); src = open(os.path.join(ICI, "blender", "crypte.py"), encoding="utf8").read(); coul = {}
    for n, c in re.findall(r'mat\("(\w+)", (\[[^\]]*\]|CALC)', src): c = [(.40, .33, .24)] if c == "CALC" else eval(c); coul[n] = [round(sum(q[k] for q in c) / len(c) * .8, 3) for k in range(3)]
    coul.update(eau=[.03, .07, .06], mosa=[.45, .36, .26]); PIERRES = ("pierre", "gros", "sol", "mortier", "marbre", "rose", "gris", "cuve", "brute", "romain", "terre"); nom = lambda m: "pierre_" + m if m in PIERRES else m      # la nature d'une matière se lit dans son nom (`natureDe`, nefEffets.js)
    noms, lots, Vx, T = [], [], [[], [], []], []
    for v, t, m, l in a["moules"]:
        v = np.stack([X0 + v[:, 0] * M, H - YC + v[:, 1] * M, v[:, 2] * M], 1); q = np.round(v * PAS).astype(np.int64); _, prem, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); ordre = np.argsort(prem); rang = np.empty_like(ordre); rang[ordre] = np.arange(len(ordre)); q = q[prem[ordre]]; t = rang[inv.reshape(-1)[t]]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
        if not len(t): continue
        if m not in noms: noms.append(m)
        lots.append([len(q), len(t), noms.index(m), int(l)]); [Vx[k].extend(np.diff(q[:, k], prepend=0).tolist()) for k in range(3)]; T += np.diff(t.ravel(), prepend=0).tolist()
    MB, OU = {}, []                                     # un objet : ses sommets en millièmes de case autour de son pied, dans le repère gauche du jeu
    for i, (c, L) in enumerate(np.load(os.path.join(D, "mobilier.npz"), allow_pickle=True)["m"]):
        z0 = min(float(v[:, 2].min()) for _, v, _ in L); MB[f"m{i}"] = [{"v": np.round(np.stack([(v[:, 0] - c[0]) * M, -(v[:, 1] - c[1]) * M, (v[:, 2] - z0) * M], 1) * 1000).astype(int).ravel().tolist(), "t": t.tolist(), "c": coul.get(n, [.3, .2, .1]), "m": n, "l": 1} for n, v, t in L]; OU.append([f"m{i}", [round(X0 + float(c[0]) * M, 3), round(YC - float(c[1]) * M, 3), round(z0 * M, 3)]])
    b = np.load(os.path.join(D, "meilleurs.npz")); pas = float(b["gx"][1] - b["gx"][0]) * M
    o = {"H": H, "pas": PAS, "mats": [coul.get(n, [.4, .33, .24]) for n in noms], "noms": [nom(n) for n in noms], "lots": lots, "V": Vx, "T": T, "M": [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]], "P": [q for i in range(len(lots)) for q in (i, 0)], "choix": {"x0": X0 + float(b["gx"][0]) * M, "y0": YC - float(b["gy"][0]) * M, "pas": pas, "nx": len(b["gx"]), "ny": len(b["gy"]), "c": b["c"].ravel().tolist()}, "mobilier": MB, "ou": OU}
    json.dump(o, open(F, "w"), separators=(",", ":")); print("cr-monde.json", os.path.getsize(F) // 1024, "ko,", len(gzip.compress(open(F, "rb").read())) // 1024, "ko sur le réseau,", sum(q[1] for q in lots), "triangles", {n: coul.get(n) for n in noms})
if "gens" in QUOI:                                      # comme build-mairie-yeux.py ; la nuit n'est pas relevée : il n'y a que la lampe de chacun
    a = np.load(os.path.join(D, "sondes.npz")); nor = a["nor"]; x, y, z = nor[:, 0], -nor[:, 1], nor[:, 2]; B = np.stack([np.ones_like(x), x, y, z, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y], 1); inv = np.linalg.pinv(B); gx = X0 + a["gx"] * M; o = {"gx": [float(gx[0]), float(gx[1] - gx[0]), len(gx)], "gy": [float(YC - v * M) for v in a["gy"]], "gz": [float(v * M) for v in a["gz"]], "soleil": 0}
    E = a["jour"].copy(); m = E.mean(axis=(3, 4)); mort = m < np.median(m) * .22
    for k, j, i in zip(*np.nonzero(mort)): c = sorted(((abs(i - u) + 1.2 * abs(j - w), w, u) for w in range(E.shape[1]) for u in range(E.shape[2]) if not mort[k, w, u]))[0]; E[k, j, i] = a["jour"][k, c[1], c[2]]
    for p, g in (("jour", 1.), ("nuit", .02)): C = np.einsum("bf,kjifc->kjibc", inv, E * g); f = float(np.abs(C).max()); o[p] = {"k": round(f / 2000, 7), "c": np.round(C / f * 2000).astype(int).ravel().tolist()}
    print("boules mortes", int(mort.sum()), "/", mort.size, "moyenne", round(float(E.mean()), 3)); json.dump(o, open(os.path.join(NEF, "cr-lumiere-gens.json"), "w"), separators=(",", ":"))
if "vues" in QUOI:
    from PIL import Image
    from concurrent.futures import ThreadPoolExecutor
    def vue(f):
        m = re.match(r"pano-y(\d+)-(jour|nuit)\.png$", f); p = os.path.join(D, f)
        if not m: return
        s = os.path.join(NEF, f"cr-oeil-{m[1]}-{m[2]}.webp")
        if os.path.exists(s) and os.path.getmtime(s) > os.path.getmtime(p): return
        Image.open(p).convert("RGB").save(s, "WEBP", quality=54, method=5); print(os.path.basename(s), os.path.getsize(s) // 1024, "ko", flush=True)
    with ThreadPoolExecutor(3) as ex: list(ex.map(vue, sorted(os.listdir(D))))
if "porte" in QUOI:                                     # la grille dans l'église (`crypte_porte.py`) : deux images pour la vue en 3D, une planche (jour, nuit) pour la vue du dessus
    from PIL import Image, ImageDraw
    for h in ("jour", "nuit"): Image.open(os.path.join(D, f"porte-{h}.png")).save(os.path.join(NEF, f"cr-porte-{h}.webp"), "WEBP", quality=72, method=5)
    m = Image.open(os.path.join(D, "porte2d-masque.png")).split()[3]; w, h = m.size; e = w / 1.7; d = ImageDraw.Draw(m); X_ = lambda x: (x + .85) * e; Y_ = lambda v: (2.30 - v) * e; r = .50; d.rectangle((X_(-r), Y_(1.38), X_(r), Y_(-.08)), fill=255); d.ellipse((X_(-r), Y_(1.38 + r), X_(r), Y_(1.38 - r)), fill=255); o = Image.new("RGBA", (2 * w, h))
    for i, k in enumerate(("jour", "nuit")): g = Image.open(os.path.join(D, f"porte2d-{k}.png")).convert("RGBA"); g2 = Image.new("RGB", g.size, (8, 6, 6)); g2.paste(g.convert("RGB"), (0, 0), g.split()[3]); g2 = g2 if i else Image.merge("RGB", [c.point(lambda v, f=f: min(255, int(v * f))) for c, f in zip(g2.split(), (1.12, 1.0, .82))]); g2.putalpha(m); o.paste(g2, (i * w, 0))
    o.save(os.path.join(NEF, "cr-grille.webp"), "WEBP", quality=80, method=5, exact=True); print("porte", [os.path.getsize(os.path.join(NEF, n)) // 1024 for n in ("cr-porte-jour.webp", "cr-porte-nuit.webp", "cr-grille.webp")], "ko")
def exr(f):                                             # un petit lecteur d'EXR sans compression, en plusieurs parties (celui que `crypte_jeu.py` écrit) : la passe de position, point par point
    b = open(f, "rb").read(); p = 8; tetes = []
    while b[p]:
        H_ = {}
        while b[p]: e = b.index(b"\0", p); n = b[p:e].decode(); p = b.index(b"\0", e + 1) + 1; l = int.from_bytes(b[p:p + 4], "little"); H_[n] = b[p + 4:p + 4 + l]; p += 4 + l
        p += 1; tetes.append(H_)
    p += 1
    for H_ in tetes:
        n = int.from_bytes(H_["chunkCount"], "little"); o = np.frombuffer(b, "<u8", n, p); p += 8 * n; c, C, q = H_["channels"], [], 0
        while c[q]: e = c.index(b"\0", q); C.append((c[q:e].decode(), int.from_bytes(c[e + 1:e + 5], "little"))); q = e + 17
        if not any(".Position." in n_ for n_, _ in C): continue
        assert H_["compression"][0] == 0, "l'EXR doit être sans compression"; x0, y0, x1, y1 = np.frombuffer(H_["dataWindow"], "<i4"); w = x1 - x0 + 1; dec, R_ = 0, {}
        for n_, t in C: R_[n_[-1]] = np.stack([np.frombuffer(b, "<f4" if t == 2 else "<f2", w, int(a) + 12 + dec) for a in o]); dec += (4 if t != 1 else 2) * w
        return np.stack([R_[k] for k in "XYZ"], -1).astype(np.float32)
    raise SystemExit("pas de passe de position")
if "releves" in QUOI:                                   # les fiches montrent un frottage au fusain des reliefs usés : le papier posé sur la pierre, comme le font les archéologues
    from PIL import Image, ImageFilter
    for n, f in (("oiseaux", "chancel"), ("poisson", "poisson"), ("chrisme", "chrisme"), ("rinceaux", "cuve")):
        g = Image.open(os.path.join(D, f + ".png")).convert("L"); g.thumbnail((760, 420)); w, h = g.size; m = 26; r = np.random.default_rng(7); a = np.zeros((h + 2 * m, w + 2 * m), np.float32); a[m:-m, m:-m] = np.asarray(g, np.float32) / 255; W_, H_ = a.shape[::-1]
        grain = r.random((H_, W_)); strie = np.asarray(Image.fromarray((r.random((H_ // 2, W_ // 9)) * 255).astype(np.uint8)).resize((W_ * 2, H_ * 2), Image.BICUBIC).rotate(24, Image.BICUBIC).crop((W_ // 2, H_ // 2, W_ // 2 + W_, H_ // 2 + H_)), np.float32) / 255
        bord = np.asarray(Image.fromarray(np.pad(np.full((h, w), 255, np.uint8), m)).filter(ImageFilter.GaussianBlur(9)), np.float32) / 255; bord = np.clip(bord + (strie - .5) * .9 * (bord < .98), 0, 1); k = np.clip((.16 + .84 * np.clip((a - .18) / .6, 0, 1)) * (.52 + .62 * strie) * (.62 + .55 * grain) * bord * 1.05, 0, .9)[..., None]
        pap = np.array((232, 219, 190), np.float32) * (1 - .05 * grain[..., None]); o = Image.fromarray(np.clip(pap * (1 - k) + np.array((38, 33, 31)) * k, 0, 255).astype(np.uint8)); s_ = os.path.join(NEF, f"cr-releve-{n}.webp"); o.save(s_, "WEBP", quality=70, method=5); print(n, o.size, os.path.getsize(s_) // 1024, "ko")
if "dessus" in QUOI:                                    # ce qui est debout se découpe : un morceau par colonne, par tombeau, par bout de mur ou de corde ; il se trie par son pied
    from PIL import Image
    import subprocess
    im = np.asarray(Image.open(os.path.join(D, "dessus.png")).convert("RGB")); P_ = exr(os.path.join(D, "dessus.exr")); h, w = im.shape[:2]; assert P_.shape[:2] == (h, w), (P_.shape, im.shape); x, y, z = P_[..., 0], P_[..., 1], P_[..., 2]; PPC = w / (23.1 * M); CX, CY = X0 - 1.2 * M, YC - 11.2 * M
    im = im.astype(np.float32)
    J = json.loads(subprocess.run(["node", "--no-warnings", "-e", 'import(process.argv[1]).then((m)=>console.log(JSON.stringify([m.COL,m.FONDS,m.COLR,[...m.TOMBES,...m.VIEUX],m.CORDES])))', os.path.join(ICI, ".cache", "crypte.mjs")], capture_output=True, text=True, check=True).stdout); LY = 7.5
    # la coupe : le dessus des fûts est un trou noir, celui des piles est bleu de jour ; on y remet de la pierre dans l'ombre, comme la tranche d'un plan
    gris = im.mean(-1); g_ = np.random.default_rng(3).normal(0, 1, (h, w)); g_ = (g_ + np.roll(g_, 1, 0) + np.roll(g_, 1, 1)) * 1.6
    for a, b in J[0] + J[2]: m = (np.hypot(x - a, y - b) < .62) & (gris < 26) & (z > .1); im[m] = np.array((58, 47, 37)) + g_[m][:, None]
    for a, b in J[1]: m = (np.maximum(abs(x - a), abs(y - b)) < 1.16) & (z > 1.6) & (im[..., 2] >= im[..., 0] - 3); im[m] = np.minimum(gris[m][:, None] * (.62, .54, .44) + np.array((40, 33, 26)), 150)
    l_ = im.max(-1, keepdims=True); im = np.clip(im * np.where(l_ > 170, (170 + (l_ - 170) * .55) / np.maximum(l_, 1), 1) * np.where(l_ > 170, (1., .965, .90), 1), 0, 255).astype(np.uint8)      # le jour de l'escalier, moins cru et un peu doré
    n1 = np.floor((-y - LY - .72 + .15) / .29); n2 = np.floor((y - LY - .24) / .30); sol = np.where(y < -LY - .3, np.maximum(-1.36, -.17 * np.clip(n1 + 1, 0, 8)), np.where(y > LY + .24, np.clip(n2 + 1, 0, 12) * .185, -.17 * ((x > 15.2) * 1 + (x > 15.62) + (x > 16.04)))); sol = np.where((np.hypot(x - 13.5, y + 13.1) < 4.4) & (y < -9.9), -1.36, sol); haut = (z > sol + .20) & (np.abs(P_).sum(-1) > 0); qui = np.zeros((h, w), np.int32); S_, k = [], 0
    def objet(m):
        global k
        m = m & haut & (qui == 0); k += 1; qui[m] = k
    for a, b in J[0]: objet(np.hypot(x - a, y - b) < .60)
    for a, b in J[1]: objet(np.maximum(abs(x - a), abs(y - b)) < 1.16)
    for a, b in J[2]: objet(np.hypot(x - a, y - b) < .46)
    for a, b, t, l, e in J[3]: c, s = math.cos(t), math.sin(t); u, v = x - a, y - b; objet((abs(u * c + v * s) < l / 2 + .14) & (abs(-u * s + v * c) < e / 2 + .14))
    r = haut & (qui == 0); g = (np.floor(x / 1.) * 1000 + np.floor(y / .4)).astype(np.int64)      # les murs, les cordes, les pierres : par carrés, chacun trié par son propre pied
    for q in np.unique(g[r]): k += 1; qui[r & (g == q)] = k
    morceaux = []
    for i in range(1, k + 1):
        m = qui == i
        if m.sum() < 60: continue
        ys, xs = np.nonzero(m); a0, a1, b0, b1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; pied = YC - float(np.percentile(y[m], 3)) * M; morceaux.append((int(b1 - b0), int(a1 - a0), int(a0), int(b0), pied, np.dstack([im[b0:b1, a0:a1], m[b0:b1, a0:a1] * 255]).astype(np.uint8)))
    morceaux.sort(key=lambda q: -q[0]); W_, cx, cy, lh, PLACE = 2048, 0, 0, 0, []
    for q in morceaux:
        if cx + q[1] + 2 > W_: cx, cy, lh = 0, cy + lh + 2, 0
        PLACE.append((cx, cy)); lh = max(lh, q[0]); cx += q[1] + 2
    o = np.zeros((cy + lh, W_, 4), np.uint8)
    for q, (a, b) in zip(morceaux, PLACE): o[b:b + q[0], a:a + q[1]] = q[5]
    Image.fromarray(im).save(os.path.join(NEF, "cr-dessus.webp"), "WEBP", quality=80, method=5); Image.fromarray(o).save(os.path.join(NEF, "cr-debout.webp"), "WEBP", quality=80, method=5); L_ = [[a, b, q[1], q[0], round(CX + q[2] / PPC, 3), round(CY + q[3] / PPC, 3), round(q[4], 2)] for q, (a, b) in zip(morceaux, PLACE)]
    open(os.path.join(ICI, "..", "components", "ferme", "crypteCadres.js"), "w").write("/* FABRIQUÉ par tools/build-crypte.py dessus (2026-12-28) : ne pas éditer. CADRE : la salle vue du dessus, en cases, `ppc` points par case. DEBOUT : [x, y, l, h] dans cr-debout.webp, puis où le poser (cases) et le pied qui le trie. POSES : les cordes et les échelles de la vue en 3D. */\n" + f"export const CADRE = {json.dumps(dict(x=round(CX, 3), y=round(CY, 3), w=round(w / PPC, 3), h=round(h / PPC, 3), ppc=round(PPC, 3)))};\nexport const DEBOUT = {json.dumps(L_, separators=(',', ':'))};\nexport const POSES = {json.dumps([[n, c, 0] for n, c in json.load(open(F))['ou']], separators=(',', ':'))};\n")
    print("dessus", im.shape, "morceaux", len(L_), "planche", o.shape, [os.path.getsize(os.path.join(NEF, n)) // 1024 for n in ("cr-dessus.webp", "cr-debout.webp")], "ko")
if os.path.exists(F): o = json.load(open(F)); o["version"] = hashlib.md5(b"".join(open(os.path.join(NEF, n), "rb").read() for n in sorted(os.listdir(NEF)) if n.startswith("cr-oeil-"))).hexdigest()[:8]; json.dump(o, open(F, "w"), separators=(",", ":")); print("version", o["version"])
