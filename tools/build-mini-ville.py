#!/usr/bin/env python3
"""build-mini-ville.py — LA VILLE EN MINIATURE VUE D'APLOMB, DU RENDU AU JEU (2026-12-28)
   Usage : blender -b -P tools/blender/hdv.py -- <dossier> 2048 64 oeil:toit jour,nuit ; python3 tools/build-mini-ville.py <dossier>
   → public/town/mairie/mini-ville.bin (ce qui, dans la miniature, regarde vers le haut ; même fichier que mini-piscine.bin) et mini-ville[-nuit].webp"""
import sys, os, numpy as np
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/town/mairie"); Z = np.load(os.path.join(D, "mini-ville.npz")); p = Z["p"].reshape(-1, 3).astype(np.float64); x0, y0, l, h = Z["cadre"]
a, t = p.min(0), np.ptp(p, 0); q = np.zeros((len(p), 6), np.uint16); q[:, :3] = np.round((p - a) / t * 65535); q[:, 4] = np.round(np.clip((p[:, 0] - x0) / l, 0, 1) * 65535); q[:, 5] = np.round(np.clip((p[:, 1] - y0) / h, 0, 1) * 65535)
def bord(i, m=9):      # la rampe dorée passe au-dessus du bord et s'y imprimait : le pourtour prolonge l'herbe et l'eau d'à côté
    a = np.asarray(i.convert("RGB")).copy(); a[:m] = a[m:2 * m][::-1]; a[-m:] = a[-2 * m:-m][::-1]; a[:, :m] = a[:, m:2 * m][:, ::-1]; a[:, -m:] = a[:, -2 * m:-m][:, ::-1]; return Image.fromarray(a)
S, I = np.unique(q, axis=0, return_inverse=True); I = I.ravel().astype(np.uint32); f = os.path.join(R, "mini-ville.bin")
with open(f, "wb") as o: o.write(np.array([len(S), len(I)], np.uint32).tobytes()); o.write(np.concatenate([a, t]).astype(np.float32).tobytes()); o.write(S.tobytes()); o.write(I.tobytes())
print("forme", len(S), "points", len(I) // 3, "triangles", os.path.getsize(f) // 1024, "Ko")
for n, e in (("jour", ""), ("nuit", "-nuit")):
    s = os.path.join(D, f"mini-ville-{n}.png")
    if os.path.exists(s): o = os.path.join(R, f"mini-ville{e}.webp"); bord(Image.open(s)).resize((2048, 1024), Image.LANCZOS).point([round(255 * (v / 255) ** (1.22 if n == "jour" else 1.0) * (.93 if n == "jour" else 1)) for v in range(256)] * 3).save(o, quality=88, method=6); print(n, os.path.getsize(o) // 1024, "Ko")
