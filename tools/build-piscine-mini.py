#!/usr/bin/env python3
"""build-piscine-mini.py — LA PISCINE DE LA MAQUETTE, DU RENDU AU JEU (2026-12-28). Usage : python3 tools/build-piscine-mini.py <dossier de piscine_mini.py>
   → public/town/mairie/mini-piscine.bin (la forme) et mini-<couleur>[-nuit].webp (la lumière cuite). Le fichier : nombre de points, d'index, coin (3), taille (3), puis par point x y z 0 u v sur seize bits, puis les index."""
import sys, os, numpy as np
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/town/mairie"); Z = np.load(os.path.join(D, "mini.npz")); p, u = Z["p"].astype(np.float32), Z["u"]
a, t = p.min(0), np.ptp(p, 0); q = np.zeros((len(p), 6), np.uint16); q[:, :3] = np.round((p - a) / t * 65535); q[:, 4] = np.round(np.clip(u[:, 0], 0, 1) * 65535); q[:, 5] = np.round((1 - np.clip(u[:, 1], 0, 1)) * 65535)
S, I = np.unique(q, axis=0, return_inverse=True); I = I.ravel().astype(np.uint32)
with open(os.path.join(R, "mini-piscine.bin"), "wb") as f: f.write(np.array([len(S), len(I)], np.uint32).tobytes()); f.write(np.concatenate([a, t]).astype(np.float32).tobytes()); f.write(S.tobytes()); f.write(I.tobytes())
print("forme", len(S), "points", len(I) // 3, "triangles", os.path.getsize(os.path.join(R, "mini-piscine.bin")) // 1024, "Ko")
for c in ("paquebot", "corail", "minuit"):
    for n in ("", "-nuit"):
        f = os.path.join(D, f"mini-{c}{n}.png")
        if os.path.exists(f): o = os.path.join(R, f"mini-{c}{n}.webp"); Image.open(f).convert("RGB").resize((1024, 1024), Image.LANCZOS).save(o, quality=86, method=6); print(c + n, os.path.getsize(o) // 1024, "Ko")
