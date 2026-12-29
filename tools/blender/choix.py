# choix.py — lu par tools/mairie-choix.mjs : pour chaque place, les quatre points de vue qui voient le mieux ce qu'on en voit (le calcul de `hdv_yeux.py`, `maille`, à la vraie hauteur). Repère du jeu.
import sys, os, json, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D = sys.argv[-1]; Q = json.load(open(os.path.join(D, "q.json"))); P = np.fromfile(os.path.join(D, "tri.bin"), np.float32).reshape(-1, 3); arbre = BVHTree.FromPolygons(P.tolist(), np.arange(len(P)).reshape(-1, 3).tolist()); YX = [Vector(y) for y in Q["yeux"]]; N = 400
DIRS = [Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)) for z, a in ((-.97 + 1.94 * (i + .5) / N, i * 2.399963) for i in range(N))]; out, trous = [], []
for o in Q["ou"]:
    o = Vector(o); B = np.zeros((N, len(YX)), np.float32)
    for i, d in enumerate(DIRS):
        p, n, _, dist = arbre.ray_cast(o, d)
        if p is None or dist < .05: B[i] = 1; continue
        e = max(.05, abs(n.dot(d))) / dist ** 2
        for j, q in enumerate(YX):
            v = p - q; l = v.length; c = abs(n.dot(v)) / l
            if arbre.ray_cast(q, v / l, l - .08 - .01 * l)[0] is None: B[i, j] = min(1.0, math.sqrt(max(.02, c) / l ** 2 / e))
    V = np.where(B > 0, .6 + .4 * B, 0); choix, m = [], np.zeros(N, np.float32)
    for _ in range(4): g = np.maximum(V, m[:, None]).sum(0); g[choix] = -1; j = int(np.argmax(g)); choix.append(j); m = np.maximum(m, V[:, j])
    out += [Q["rangs"][j] for j in choix]; trous.append(float((m <= 0).mean()))
json.dump({"c": out, "avant": f"{100 * sum(trous) / len(trous):.1f} % en moyenne, {100 * max(trous):.0f} % au pire"}, open(os.path.join(D, "r.json"), "w"))
