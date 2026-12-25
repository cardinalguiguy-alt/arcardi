"""build-console.py — DES RENDUS DE LA CONSOLE AUX IMAGES DU JEU (2026-12-25). Le repos entier, et trois bandes par famille mobile (touches, pédales) plus
les deux gradins tirés : le jeu ne télécharge que ce qui bouge. Écrit `public/orgue/*.webp` et `components/ferme/orgueConsoleCadres.js`.
Usage : python3 tools/build-console.py <dossier des rendus>"""
import json, os, sys
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); OUT = os.path.join(R, "public/orgue"); os.makedirs(OUT, exist_ok=True)
J = {v: json.load(open(os.path.join(D, v + ".json"))) for v in ("repos", "t0", "t1", "t2")}; W, H = J["repos"]["w"], J["repos"]["h"]; I = {v: Image.open(os.path.join(D, v + ".png")).convert("RGB") for v in J}
def boite(L, m=6):
    x = [p[0] for q in L for p in q]; y = [p[1] for q in L for p in q]; return [max(0, int(min(x) * W) - m), max(0, int(min(y) * H) - m), min(W, int(max(x) * W) + m), min(H, int(max(y) * H) + m)]
def garde(im, nom, q=86): im.save(os.path.join(OUT, nom), "WEBP", quality=q, method=6); print(nom, im.size, os.path.getsize(os.path.join(OUT, nom)) // 1024, "Ko")
garde(I["repos"], "console.webp", 88); I["repos"].resize((W // 2, H // 2), Image.LANCZOS).save(os.path.join(OUT, "console-petite.webp"), "WEBP", quality=84, method=6)
C = {}
for nom, cle in (("touches", "touches"), ("pedales", "pedales")):
    b = boite([q for v in J for q in J[v][cle].values()]); w, h = b[2] - b[0], b[3] - b[1]; a = Image.new("RGB", (w, 3 * h))
    for g in range(3): a.paste(I[f"t{g}"].crop(b), (0, g * h))
    garde(a, nom + ".webp"); C[nom] = b
K = J["repos"]["tirants"]; g = [q for q in K.values() if q[0] < 0.5]; d = [q for q in K.values() if q[0] > 0.5]
def bt(L): return boite([[[q[0] - q[2] * 1.9, q[1] - q[3] * 1.9], [q[0] + q[2] * 1.9, q[1] + q[3] * 2.1]] for q in L], 0)
bg, bd = bt(g), bt(d); a = Image.new("RGB", (bg[2] - bg[0] + bd[2] - bd[0], max(bg[3] - bg[1], bd[3] - bd[1]))); a.paste(I["t1"].crop(bg), (0, 0)); a.paste(I["t1"].crop(bd), (bg[2] - bg[0], 0)); garde(a, "tirants.webp", 88); C["tirants"] = [bg, bd]
def joint(a, b):   # l'enveloppe commune du repos et de l'enfoncé : ce qu'on découpe
    P = sorted(set(map(tuple, a + b))); cr = lambda o, p, q: (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]); r = []
    for S in (P, P[::-1]):
        k = []
        for q in S:
            while len(k) > 1 and cr(k[-2], k[-1], q) <= 0: k.pop()
            k.append(q)
        r += k[:-1]
    return [round(v, 4) for q in r for v in q]
T = {n: joint(q, J[f"t{(int(n.split('_')[1]) - 36) % 3}"]["touches"][n]) for n, q in J["repos"]["touches"].items()}; P = {n: joint(q, J[f"t{(int(n) - 36) % 3}"]["pedales"][n]) for n, q in J["repos"]["pedales"].items()}
o = {"W": W, "H": H, "boites": C, "touches": T, "pedales": P, "tirants": K, "pistons": J["repos"]["pistons"], "pages": J["repos"]["pages"], "miroir": J["repos"]["miroir"], "expression": [round(v, 4) for q in J["repos"]["expression"] for v in q], "flammes": J["repos"]["flammes"]}
open(os.path.join(R, "components/ferme/orgueConsoleCadres.js"), "w").write("/* ÉCRIT PAR tools/build-console.py — ne pas modifier à la main. Où tombe chaque pièce de la console dans son image (0 à 1 ; `boites` : en pixels). */\nexport const CONSOLE = " + json.dumps(o, separators=(",", ":"), ensure_ascii=False) + ";\n")
