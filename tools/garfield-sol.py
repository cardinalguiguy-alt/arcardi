"""garfield-sol.py — LE PARQUET DE LA MAISON GARFIELD (2026-12-30) : un point de Hongrie en chêne miel, cerné d'un filet de laiton et d'une frise de noyer. Usage : python3 tools/garfield-sol.py <dossier> → garfield-sol.png, garfield-or.png (où c'est du laiton)"""
import sys, os, json, numpy as np
from PIL import Image
D = sys.argv[1]; S = json.load(open(os.path.join(D, "plan.json")))["SALLE"]; K = 128; W, H = int(S["w"] * K), int(S["h"] * K); Y, X = np.mgrid[:H, :W].astype(np.float32); X, Y = X / K, Y / K
rng = np.random.default_rng(11); AL = rng.random((8192, 4)).astype(np.float32); col = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
L, E = .86, .185                                           # la largeur d'un chevron, l'épaisseur d'une lame, en cases
b = np.floor(X / L); u = X / L - b; s = np.where(b % 2 == 0, u, 1 - u); v = Y + s * L * .78; j = np.floor(v / E); cle = (b * 613 + j * 97).astype(int) % 8192; f = v / E - j
long_ = s * L * 1.27; fil = np.sin((f * 5.1 + AL[cle, 1] * 40 + .35 * np.sin(long_ * 5 + AL[cle, 2] * 30)) * 6.283) * .5 + .5; fin = np.sin((f * 17 + long_ * .7 + AL[cle, 0] * 60) * 6.283) * .5 + .5
C = col("#b98a55") * (1 - AL[cle, :1] * .55) + col("#946236") * AL[cle, :1] * .55; I = C * (.93 + .08 * fil[..., None] + .035 * fin[..., None]) * (.95 + .10 * AL[cle, 3:4])
joint = np.minimum(np.minimum(f, 1 - f) * E, np.minimum(u, 1 - u) * L); I *= np.clip(.62 + joint / .028 * .38, .62, 1)[..., None]; M = np.zeros((H, W), np.float32)
d = np.minimum(np.minimum(X, S["w"] - X), np.minimum(Y, S["h"] - Y)); lg = np.where(np.minimum(X, S["w"] - X) < np.minimum(Y, S["h"] - Y), Y, X); kb = (np.floor(lg / 1.4) * 31).astype(int) % 8192; g = np.sin((d * 26 + .5 * np.sin(lg * 2.2 + AL[kb, 0] * 9)) * 6.283) * .5 + .5
fr = d < .74; I[fr] = (col("#5b3820") * (.9 + .16 * g[..., None]) * (.93 + .14 * AL[kb, 1:2]))[fr]; I[fr & (np.abs((lg / 1.4) % 1 - .5) > .49)] *= .7
for a, c in ((.70, .74), (.16, .19)): m = (d > a) & (d < c); I[m] = col("#d6a64a"); M[m] = .9
Image.fromarray(np.clip(I, 0, 255).astype(np.uint8)).save(os.path.join(D, "garfield-sol.png")); Image.fromarray((M * 255).astype(np.uint8)).save(os.path.join(D, "garfield-or.png")); print("parquet", W, H)
