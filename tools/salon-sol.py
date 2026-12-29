"""salon-sol.py — LA MOSAÏQUE DU SALON (2026-12-28) : « bleu, or et argent », comme chez le coiffeur Vincent vers 1925. Usage : python3 tools/salon-sol.py <dossier> → salon-sol.png (la couleur), salon-or.png (où c'est du métal)
   Chaque tesselle prend UNE couleur, celle du dessin en son milieu : des rangs droits dans le champ, des rangs tournants dans le soleil."""
import sys, os, json, numpy as np
from PIL import Image
D = sys.argv[1]; PL = json.load(open(os.path.join(D, "plan.json"))); S, C = PL["SALLE"], PL["SOLEIL"]; K = 144; W, H = int(S["w"] * K), int(S["h"] * K); Y, X = np.mgrid[:H, :W].astype(np.float32); X, Y = X / K, Y / K; cx, cy = C["x"] - S["x"], C["y"] - S["y"]; R = C["r"]
rng = np.random.default_rng(4); ALEA = rng.random((4096, 4)).astype(np.float32); col = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
BLEU, NUIT, OR, OR2, CREME, ARGENT, GRIS = map(col, ("#2c4c8f", "#1d3263", "#d9a441", "#b98430", "#efe6d2", "#c9ccca", "#a9b0b2"))
t = .074; rx, ry = X - cx, Y - cy; r = np.hypot(rx, ry); a = np.arctan2(ry, rx); disque = r < R + .02
j = np.floor(Y / t); i = np.floor(X / t + .5 * (j % 2)); mx, my = (i + .5 - .5 * (j % 2)) * t, (j + .5) * t; bord = np.minimum(np.abs((X / t + .5 * (j % 2)) % 1 - .5), np.abs((Y / t) % 1 - .5)); bord = .5 - np.maximum(np.abs((X / t + .5 * (j % 2)) % 1 - .5), np.abs((Y / t) % 1 - .5)); cle = (i * 131 + j * 977).astype(int) % 4096
jr = np.floor(r / t); n = np.maximum(6, np.round(2 * np.pi * (jr + .5))); ia = np.floor(a / (2 * np.pi) * n + .5 * (jr % 2)); ma = (ia + .5 - .5 * (jr % 2)) / n * 2 * np.pi; mr = (jr + .5) * t; b2 = .5 - np.maximum(np.abs((r / t) % 1 - .5), np.abs((a / (2 * np.pi) * n + .5 * (jr % 2)) % 1 - .5))
mx = np.where(disque, cx + mr * np.cos(ma), mx); my = np.where(disque, cy + mr * np.sin(ma), my); bord = np.where(disque, b2, bord); cle = np.where(disque, (ia * 389 + jr * 1511).astype(int) % 4096, cle)
I = np.zeros((H, W, 3), np.float32); M = np.zeros((H, W), np.float32)
def pose(m, c, metal=0): I[m] = c; M[m] = metal
# le champ : des écailles, claires, cernées d'argent
e = 1.68; rang = np.floor(my / (e / 2)); val = np.full(X.shape, 9.0, np.float32)
for k in (2, 1, 0):                                        # chaque écaille, un demi-disque posé la pointe en bas, couvre celles du rang d'après
    rj = rang + k - 1; ox = (rj % 2) * e / 2; ux = (mx - ox) - np.round((mx - ox) / e) * e; d = np.hypot(ux, my - rj * e / 2); val = np.where(d < e / 2, d / (e / 2), val)
CHAMP = col("#a3a9a6"); pose(np.ones(X.shape, bool), CHAMP); pose((val > .60) & (val < .905), CHAMP * .955); pose((val > .905) & (val < 2), BLEU * .30 + CHAMP * .70); pose(val < .10, OR * .8 + CHAMP * .2, .6)      # 2026-12-29 : un gris de marbre, calme, des écailles à peine cernées. Crème, argent et or partout, il mangeait les fauteuils et les gens
# la bordure
d = np.minimum(np.minimum(mx, S["w"] - mx), np.minimum(my, S["h"] - my)); long_ = np.where(np.minimum(mx, S["w"] - mx) < np.minimum(my, S["h"] - my), my, mx); z = np.abs((long_ / .84) % 1 - .5) * 2
pose(d < 1.02, CREME); pose(d < .94, OR, .9); pose(d < .84, BLEU); pose((d < .84) & (d > .26) & (np.abs((d - .30) / .46 - z) < .20), OR, .9); pose((d < .84) & (d > .26) & (np.abs((d - .30) / .46 - z) > .62) & ((d - .30) / .46 < z), ARGENT, .6); pose(d < .26, OR, .9); pose(d < .15, NUIT)
# le soleil
q = np.hypot(mx - cx, my - cy); an = np.arctan2(my - cy, mx - cx); n_ = 12; f = np.abs((an / (2 * np.pi) * n_ + .5) % 1 - .5) * 2; g = np.abs((an / (2 * np.pi) * n_) % 1 - .5) * 2; D_ = disque; u = q / R
pose(D_, BLEU); pose(D_ & (u < .62) & (g < .62 * (1 - u / .66)), ARGENT, .6); pose(D_ & (u < .62) & (g < .62 * (1 - u / .66) - .2), BLEU * .5 + ARGENT * .5)
pose(D_ & (u < .85) & (f < .80 * (1 - u / .90) + .03), OR, .9); pose(D_ & (u < .85) & (f < .80 * (1 - u / .90) - .17), CREME)      # douze grands rayons, comme ceux de la façade ; entre eux, douze petits d'argent
pose(D_ & (q < R * .27), NUIT); pose(D_ & (q < R * .23), OR, .95); pose(D_ & (q < R * .13), CREME); pose(D_ & (q < R * .055), OR, .95)
pose(D_ & (q > R * .865), OR, .9); pose(D_ & (q > R * .895), NUIT); zz = np.abs((an / (2 * np.pi) * 48) % 1 - .5) * 2; pose(D_ & (q > R * .895) & (q < R * .965) & (np.abs((q / R - .905) / .055 - zz) < .32), ARGENT, .6); pose(D_ & (q > R * .968), OR, .9)
v = ALEA[cle]; I = I * (.90 + .17 * v[..., :1]) + (v[..., 1:4] - .5) * 9; joint = np.clip((bord - .035) / .05, 0, 1)[..., None]; I = I * joint + np.array((150, 140, 122), np.float32) * (1 - joint); M *= joint[..., 0] * (.75 + .25 * v[..., 1])
Image.fromarray(np.clip(I, 0, 255).astype(np.uint8)).save(os.path.join(D, "salon-sol.png")); Image.fromarray((M * 255).astype(np.uint8)).save(os.path.join(D, "salon-or.png")); print("mosaïque", W, H)
