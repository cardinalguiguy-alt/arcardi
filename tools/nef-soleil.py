"""
 tools/nef-soleil.py — LA LUMIÈRE DES VITRAUX, DU RENDU À L'IMAGE QU'ON AJOUTE (2026-12-25)
 `nef.py soleil` écrit à part ce qui vient droit du soleil à travers le verre (la tache) et ce qui rebondit (la lueur). La tache garde sa couleur : on la sature et on ne
 la laisse jamais blanchir ; la lueur reste douce. Le jeu peint l'image en « lighter », par-dessus la pierre et les gens. USAGE : Blender -b -P tools/nef-soleil.py -- <dossier>
"""
import sys, os, numpy as np, OpenImageIO as oiio
D = sys.argv[sys.argv.index("--") + 1]


def lire(p):
    i = oiio.ImageInput.open(p); T, n, k = [], [], 0
    while i.seek_subimage(k, 0):
        sp = i.spec(); T.append(np.array(i.read_image(k, 0, 0, sp.nchannels, oiio.FLOAT)).reshape(sp.height, sp.width, sp.nchannels)); n += list(sp.channelnames); k += 1
    i.close(); return np.concatenate(T, axis=2), n


for k in range(7):
    p = os.path.join(D, f"soleil-{k}.exr")
    if not os.path.exists(p): continue
    a, n = lire(p); P = {q: np.dstack([a[:, :, next(i for i, c in enumerate(n) if q in c and c.endswith("." + v))] for v in "RGB"]) for q in ("Diffuse Direct", "Diffuse Indirect", "Diffuse Color")} if any("Diffuse Direct" in c for c in n) else {q2: np.dstack([a[:, :, next(i for i, c in enumerate(n) if q in c and c.endswith("." + v))] for v in "RGB"]) for q, q2 in (("DiffDir", "Diffuse Direct"), ("DiffInd", "Diffuse Indirect"), ("DiffCol", "Diffuse Color"))}
    d, ind, col = P["Diffuse Direct"], P["Diffuse Indirect"], P["Diffuse Color"]
    clair = np.clip(col.mean(axis=2, keepdims=True) * 1.5, 0.12, 1)                 # la pierre sombre en renvoie moins, mais elle ne la reteint pas
    v = d.max(axis=2) > 0.25; w = d[v].mean(axis=0) if v.sum() > 50 else np.ones(3); d = d / (w / w.max()) ** 0.85        # le verre laisse surtout passer le rouge et l'or : sans cette balance, toute la nef virait à l'orange
    m = d.max(axis=2, keepdims=True); t = d / np.maximum(m, 1e-5); t = np.clip(t, 0, 1) ** 1.9                    # la teinte seule, poussée
    f = 1 - np.exp(-m * 1.15); tache = t * f * clair * 0.92
    l = ind.mean(axis=2, keepdims=True); lueur = np.clip(1 - np.exp(-(l + (ind - l) * 0.6) * col * 1.1), 0, 1)
    x = np.clip(tache ** (1 / 1.7) * 0.92 + lueur ** (1 / 1.9) * 0.34, 0, 1); b = (x * 255 + 0.5).astype(np.uint8)
    o = oiio.ImageOutput.create(p); q = p[:-4] + ".png"; o = oiio.ImageOutput.create(q); o.open(q, oiio.ImageSpec(b.shape[1], b.shape[0], 3, oiio.UINT8)); o.write_image(np.ascontiguousarray(b)); o.close(); print("lumière", k)
