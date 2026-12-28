#!/usr/bin/env python3
"""build-bureau.py — LE BUREAU DU MAIRE, DES PEINTURES AU JEU (2026-12-28).
   python3 tools/build-bureau.py <dossier> sols     avant Blender : parquet, tapis, mappemonde, cadran, cuir ; et le ciel de la fenêtre quand vue.png est là
   python3 tools/build-bureau.py <dossier>          après la cuisson → public/town/mairie/bureau.bin, bureau-salle.webp, bureau-meubles.webp, bureau-vue.webp (et -m : à demi-taille, pour les tablettes)"""
import sys, os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/town/mairie"); g = np.random.default_rng(3); TAU = 2 * math.pi
def flou(a, k): return np.asarray(Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(k)), float) / 255
if len(sys.argv) > 2:
    # Le parquet : point de Hongrie, des lames de chêne à 45°, chacune sa teinte et son fil
    W, H = 2048, 2162; ppm = W / 7.2; y, x = np.mgrid[0:H, 0:W] / ppm; l, e = .62, .092; c = np.floor(x / l); u = x - c * l; v = y + np.where(c % 2 == 0, u, l - u); n = np.floor(v / e); w = v - n * e; h = ((c * 73856093).astype(np.int64) ^ (n * 19349663).astype(np.int64)) % 997 / 997
    t = np.stack([np.interp(h, [0, .5, 1], q) for q in ((128, 158, 184), (82, 106, 128), (44, 60, 78))], -1); fil = flou(g.random((H, W)), 1); f2 = np.sin((w * 210 + h * 40) + 3 * np.sin(u * 9 + h * 20) + fil * 5); t *= (1 + .045 * f2 + .10 * (fil - .5))[..., None]; j = np.minimum(np.minimum(w, e - w), np.minimum(u, l - u)); t *= np.clip(.42 + j / .0035, .42, 1)[..., None]; Image.fromarray(np.clip(t, 0, 255).astype(np.uint8)).save(D + "/b-parquet.png")
    # Le tapis : bleu nuit, une large bordure d'or et de vert, la lyre au milieu
    K = 2; W, H = 1500 * K, 1320 * K; im = Image.new("RGB", (W, H), "#24407a"); d = ImageDraw.Draw(im); P = lambda q: int(q * W / 5.0); cad = lambda m, c, k: d.rectangle([P(m), P(m), W - P(m), H - P(m)], outline=c, width=P(k))
    d.rectangle([0, 0, W, H], fill="#1c3363"); cad(.07, "#d6a748", .035); d.rectangle([P(.15), P(.15), W - P(.15), H - P(.15)], fill="#2e5f50"); cad(.52, "#d6a748", .03); d.rectangle([P(.56), P(.56), W - P(.56), H - P(.56)], fill="#27437a"); cad(.62, "#e8d6a2", .012)
    def feuille(cx, cy, a, l, c):
        q = [(cx + math.cos(a) * l * t + math.cos(a + math.pi / 2) * s * l * .26 * math.sin(math.pi * t), cy + math.sin(a) * l * t + math.sin(a + math.pi / 2) * s * l * .26 * math.sin(math.pi * t)) for s in (1, -1) for t in ([i / 9 for i in range(10)] if s == 1 else [1 - i / 9 for i in range(10)])]; d.polygon(q, fill=c)
    def frise(x0, y0, x1, y1, n):
        for i in range(n):
            t = (i + .5) / n; x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; a = math.atan2(y1 - y0, x1 - x0); [feuille(x, y, a + b, P(.13), "#d6a748") for b in (.75, -.75, math.pi + .75, math.pi - .75)]; r = P(.032); d.ellipse([x - r, y - r, x + r, y + r], fill="#efe0b4"); i < n - 1 and feuille(x + math.cos(a) * P(.12), y + math.sin(a) * P(.12), a, P(.14), "#8fb59c")
    m = P(.335); frise(m, m, W - m, m, 15); frise(m, H - m, W - m, H - m, 15); frise(m, m + P(.25), m, H - m - P(.25), 12); frise(W - m, m + P(.25), W - m, H - m - P(.25), 12); cx, cy = W / 2, H / 2
    for r, c in ((.98, "#d6a748"), (.94, "#1f386c"), (.80, "#d6a748"), (.785, "#24407a")): d.ellipse([cx - P(r), cy - P(r), cx + P(r), cy + P(r)], fill=c)
    [feuille(cx + math.cos(a) * P(.80), cy + math.sin(a) * P(.80), a, P(.13), "#e8d6a2") for a in np.arange(28) * TAU / 28]
    q = lambda *L: d.line([(cx + P(a), cy + P(b)) for a, b in L], fill="#e2b553", width=P(.045), joint="curve"); lis = lambda s: [(s * (.10 + .27 * math.sin(math.pi * min(1, t * 1.25)) - .02 * t + (.10 * max(0, t - .8) * 5)), .42 - .86 * t) for t in np.arange(25) / 24]; q(*lis(-1)); q(*lis(1)); q((-.24, .44), (.24, .44)); q((-.33, -.26), (.33, -.26)); [d.line([(cx + P(a), cy - P(.26)), (cx + P(a * .7), cy + P(.42))], fill="#e8d6a2", width=P(.010)) for a in (-.14, -.05, .05, .14)]
    for sx in (0, 1):
        for sy in (0, 1): X, Y = (P(1.05) if not sx else W - P(1.05)), (P(1.05) if not sy else H - P(1.05)); [feuille(X, Y, k * TAU / 8 + .2, P(.24 if k % 2 else .32), "#d6a748" if k % 2 else "#8fb59c") for k in range(8)]
    a = np.asarray(im.resize((1500, 1320), Image.LANCZOS), float); a *= (1 + .16 * (flou(g.random(a.shape[:2]), .7) - .5) + .05 * np.sin(np.arange(a.shape[0]) * 1.6)[:, None])[..., None]; Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(D + "/b-tapis.png")
    # La mappemonde : des terres inventées, aux tons de carte ancienne
    h, w = 512, 1024; b = sum(flou(np.tile(g.random((h, w)), 1), k) * p for k, p in ((60, 9), (26, 3.2), (10, 1), (4, .35))); b = (b - b.min()) / np.ptp(b); s = np.quantile(b, .62); z = np.where((b > s)[..., None], np.stack([np.interp(b, [s, s + .16, 1], q) for q in ((196, 170, 128), (182, 160, 104), (128, 142, 86))], -1), np.stack([np.interp(b, [0, s], q) for q in ((58, 120), (112, 168), (140, 176))], -1)); z[(np.abs(b - s) < .006)] = (110, 84, 52); z[::64, :] *= .86; z[:, ::64] *= .86; Image.fromarray(np.clip(z, 0, 255).astype(np.uint8)).save(D + "/b-mappe.png")
    im = Image.new("RGB", (512, 512), "#f7f0dc"); d = ImageDraw.Draw(im); [d.line([(256 + 226 * math.sin(k * TAU / 60), 256 - 226 * math.cos(k * TAU / 60)), (256 + (184 if k % 5 == 0 else 212) * math.sin(k * TAU / 60), 256 - (184 if k % 5 == 0 else 212) * math.cos(k * TAU / 60))], fill="#2a2320", width=12 if k % 5 == 0 else 3) for k in range(60)]; d.line([(256, 256), (256 + 100 * math.sin(5.2), 256 - 100 * math.cos(5.2))], fill="#2a2320", width=17); d.line([(256, 256), (256 + 165 * math.sin(1.05), 256 - 165 * math.cos(1.05))], fill="#2a2320", width=11); d.ellipse([240, 240, 272, 272], fill="#b8862c"); im.save(D + "/b-cadran.png")
    im = Image.new("RGB", (1440, 720), "#2c6248"); d = ImageDraw.Draw(im); [d.rectangle([m, m, 1439 - m, 719 - m], outline=c, width=k) for m, c, k in ((16, "#d2a64c", 5), (28, "#d2a64c", 2), (52, "#c49a44", 2))]; [d.ellipse([x - 5, y - 5, x + 5, y + 5], fill="#d2a64c") for x in range(60, 1400, 30) for y in (40, 680)]; a = np.asarray(im, float); r = flou(g.random((720, 1440)), 1.4); a *= (1 + .55 * (r - .5))[..., None]; Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(D + "/b-cuir.png")
    def ciel(n, o, bas):
        im = Image.open(D + "/" + n).convert("RGBA"); W, H = im.size; t = np.linspace(0, 1, H)[:, None]; c = np.stack([np.interp(t * H, [0, bas * H], q) * np.ones((1, W)) for q in ((112, 222), (170, 236), (226, 246))], -1); s = Image.fromarray(c.astype(np.uint8)).convert("RGBA"); k = random.Random(5)
        for _ in range(9):      # des cumulus ronds, à la mode du jeu
            x, y, l = k.uniform(0, W), k.uniform(.05, bas * .80) * H, k.uniform(.05, .11) * W; v = Image.new("L", (W, H), 0); d = ImageDraw.Draw(v); [d.ellipse([x + dx * l - r * l, y - dy * l - r * l * .8, x + dx * l + r * l, y - dy * l + r * l * .8], fill=235) for dx, dy, r in ((-1, 0, .38), (-.45, .20, .52), (.12, .34, .62), (.66, .14, .46), (1.12, 0, .30), (0, 0, .6))]; ImageDraw.Draw(v).rectangle([0, y + .28 * l, W, y + 2 * l], fill=0); v = v.filter(ImageFilter.GaussianBlur(5)); o_ = Image.new("RGBA", (W, H), (255, 255, 255, 255)); m = np.asarray(v, float)[..., None] / 255; q = np.clip((np.arange(H)[:, None, None] - (y - .7 * l)) / l, 0, 1); q = np.array([255, 255, 255]) * (1 - q) + np.array([206, 222, 240]) * q; b = np.asarray(s.convert("RGB"), float); s = Image.fromarray((b * (1 - m) + q * m).astype(np.uint8)).convert("RGBA")
        s.alpha_composite(im); s.convert("RGB").save(D + "/" + o)
    for n, o, b in (("vue.png", "vue-ciel.png", .60), ("tableau.png", "tableau.png", .55)):
        if os.path.exists(D + "/" + n): ciel(n, o, b)
    print("sols OK"); sys.exit(0)
# ── LA RÉUNION : couleur × lumière + ce qui luit
Z = np.load(D + "/bureau.npz"); srgb = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.power(np.maximum(a, 1e-6), 1 / 2.4) - .055)
def lisser(L, plein, k=2):      # la lumière se lisse sur ses voisins de la même valeur (à 18 % près) ; jamais par-dessus le vide ni une arête d'ombre
    for _ in range(k):
        s, p = L.copy(), np.ones(L.shape[:2]); m = L.mean(-1)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)): V = np.roll(L, (dy, dx), (0, 1)); o = np.roll(plein, (dy, dx), (0, 1)) & plein; q = np.exp(-((V.mean(-1) - m) / (.18 * m + .015)) ** 2) * o; s += V * q[..., None]; p += q
        L = s / p[..., None]
    return L
def reparer(k, L, C):      # 2026-12-28 — les moulures plus fines qu'un point de la planche, ou collées à une autre pièce, sortent NOIRES : elles prennent la lumière de leurs voisines de même orientation, à douze centimètres au plus
    U = Z[k + "_u"].reshape(-1, 3, 2); P = Z[k + "_p"].reshape(-1, 3, 3).mean(1); N = Z[k + "_n"].reshape(-1, 3, 3).mean(1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; T = L.shape[0]; c = U.mean(1); y, x = np.clip(((1 - c[:, 1]) * T).astype(int), 0, T - 1), np.clip((c[:, 0] * T).astype(int), 0, T - 1); s, co = L[y, x], C[y, x]; m = s.mean(-1)
    ar = np.abs((U[:, 1, 0] - U[:, 0, 0]) * (U[:, 2, 1] - U[:, 0, 1]) - (U[:, 2, 0] - U[:, 0, 0]) * (U[:, 1, 1] - U[:, 0, 1])) / 2 * T * T; bon = (m > .014) & (co.max(-1) > 0); doute = (~bon & (ar < 90)) | (ar < 6)      # une grande face sombre l'est pour de vrai : le plateau du bureau, sous la lampe, y perdait son bois
    G = np.floor(P / .12).astype(int); case = {}
    for i in np.nonzero(bon)[0]: case.setdefault(tuple(G[i]), []).append(i)
    case = {q: np.array(v) for q, v in case.items()}; V = {}
    def autour(q):
        if q not in V: r = [case[t] for t in ((q[0] + a, q[1] + b, q[2] + d) for a in (-1, 0, 1) for b in (-1, 0, 1) for d in (-1, 0, 1)) if t in case]; V[q] = np.concatenate(r) if r else np.empty(0, int)
        return V[q]
    I = [Image.fromarray(L[..., i].astype(np.float32), "F") for i in range(3)]; J = [Image.fromarray(C[..., i].astype(np.float32), "F") for i in range(3)]; dl, dc = [ImageDraw.Draw(q) for q in I], [ImageDraw.Draw(q) for q in J]; n = 0; pts = U.copy(); pts[..., 0] *= T; pts[..., 1] = (1 - pts[..., 1]) * T; pts -= .5
    for i in np.nonzero(doute)[0]:
        v = autour(tuple(G[i])); v = v[(N[v] @ N[i]) > .8] if len(v) else v
        if not len(v): continue
        w = np.exp(-((P[v] - P[i]) ** 2).sum(1) / .0025) * np.minimum(ar[v], 40) + 1e-9; o = np.argsort(m[v]); q = np.cumsum(w[o]); h = v[o][np.searchsorted(q, q[-1] * .5)]      # la médiane : une voisine en plein soleil ne compte pas plus qu'une autre
        if m[i] >= .55 * m[h]: continue
        t = [tuple(z) for z in pts[i]]; [d.polygon(t, fill=float(L_), outline=float(L_)) for d, L_ in zip(dl, s[h])]; n += 1
        if co[i].max() == 0: [d.polygon(t, fill=float(L_), outline=float(L_)) for d, L_ in zip(dc, co[h])]
    print(k, "réparés", n, "sur", len(U)); return np.stack([np.asarray(q) for q in I], -1), np.stack([np.asarray(q) for q in J], -1)
PO = {k: Z[k + "_poli"].copy() for k in ("salle", "meubles")}
def plan(k, C):      # le cadre du mur de la porte : un vieux plan de la ville, à l'encre sur parchemin (le vrai sol de Valley Town)
    P = Z[k + "_p"]; m = (P[:, 0] > 3.45) & (np.abs(P[:, 1] + 1.55) < .335) & (P[:, 2] > 1.605) & (P[:, 2] < 2.535) & (np.abs(Z[k + "_poli"] - 1) < .01)
    if m.sum() < 3: return C
    PO[k][m] = .22; T = C.shape[0]; U = Z[k + "_u"][m]; U = np.stack([U[:, 0] * T - .5, (1 - U[:, 1]) * T - .5], -1); q = np.stack([(P[m][:, 1] + 1.88) / .66, (2.53 - P[m][:, 2]) / .92], -1); A = np.linalg.lstsq(np.c_[U, np.ones(len(U))], q, rcond=None)[0]; x0, y0 = np.floor(U.min(0)).astype(int) - 2; x1, y1 = np.ceil(U.max(0)).astype(int) + 3
    v = np.asarray(Image.open(D + "/ville-sol.png").convert("L").crop((620, 0, 1590, 1344)).filter(ImageFilter.UnsharpMask(3, 160, 2)), float) / 255; v = np.clip((v - np.quantile(v, .03)) / (np.quantile(v, .97) - np.quantile(v, .03)), 0, 1); h, w = v.shape; yy, xx = np.mgrid[y0:y1, x0:x1]; r = np.stack([xx, yy, np.ones_like(xx)], -1) @ A; a, b = 1 - r[..., 0], r[..., 1]; ii, jj = (b - .07) / .86, (a - .08) / .84; e = v[np.clip((ii * h).astype(int), 0, h - 1), np.clip((jj * w).astype(int), 0, w - 1)][..., None]
    o = np.array([.60, .44, .24]) * e + np.array([.13, .065, .025]) * (1 - e); hors = (ii < 0) | (ii > 1) | (jj < 0) | (jj > 1); o[hors] = (.66, .50, .29); o[np.minimum(np.minimum(np.abs(ii), np.abs(ii - 1)) * .86, np.minimum(np.abs(jj), np.abs(jj - 1)) * .60) < .005] = (.13, .065, .025); C = C.copy(); C[y0:y1, x0:x1] = o; print("plan ancien", k, x1 - x0, y1 - y0); return C
def sous_les_objets(k, L):      # la lampe, le téléphone et les dossiers se déplacent (dossier de la piscine) : le bois dessous, cuit dans le noir, prend la lumière de son tour
    P = Z[k + "_p"].reshape(-1, 3, 3); N = Z[k + "_n"].reshape(-1, 3, 3).mean(1); U = Z[k + "_u"].reshape(-1, 3, 2); T = L.shape[0]; top = Z["ancres"][[str(q) for q in Z["sortie"]].index("tel")][2]; n = 0
    for x, y, a, b in ((-.92, 2.0, .20, .17), (-.82, 2.40, .16, .16), (.72, 2.48, .215, .165)):
        for i in np.nonzero((N[:, 2] > .9) & (np.abs(P[:, :, 2].mean(1) - top) < .02) & (P[:, :, 0].min(1) < x + a) & (P[:, :, 0].max(1) > x - a) & (P[:, :, 1].min(1) < y + b) & (P[:, :, 1].max(1) > y - b))[0]:
            u = np.stack([U[i][:, 0] * T - .5, (1 - U[i][:, 1]) * T - .5], -1); A = np.linalg.lstsq(np.c_[P[i][:, :2], np.ones(3)], u, rcond=None)[0]; c = np.array([[x + s_ * a, y + t_ * b, 1] for s_, t_ in ((-1, -1), (1, -1), (1, 1), (-1, 1))]) @ A
            g_ = Image.new("L", (T, T), 0); ImageDraw.Draw(g_).polygon([tuple(q) for q in c], fill=1); f = Image.new("L", (T, T), 0); ImageDraw.Draw(f).polygon([tuple(q) for q in u], fill=1); m = (np.asarray(g_) & np.asarray(f)).astype(bool); f = np.asarray(f).astype(bool)
            if not m.any(): continue
            yy, xx = np.nonzero(m); s0, s1 = slice(yy.min() - 2, yy.max() + 3), slice(xx.min() - 2, xx.max() + 3); q, z, v = L[s0, s1].copy(), m[s0, s1], f[s0, s1]
            if not (v & ~z).any(): continue
            q[z] = np.median(q[v & ~z], 0)
            for _ in range(500):
                w, p = np.zeros_like(q), np.zeros(z.shape)
                for d in ((0, 1), (0, -1), (1, 0), (-1, 0)): o = np.roll(v, d, (0, 1)); w += np.roll(q, d, (0, 1)) * o[..., None]; p += o
                q[z] = (w / np.maximum(p, 1)[..., None])[z]
            L[s0, s1] = q; n += 1
    print(k, "bois éclairci sous", n, "objets"); return L
EXPO = float(os.environ.get("EXPO", "1.0"))
for k in ("salle", "meubles"):
    C, E, L = (np.load(f"{D}/{k}-{n}.npy").astype(np.float32) for n in ("couleur", "luit", "lumiere")); T = C.shape[0]; L = lisser(L, L.max(-1) > 0); L = sous_les_objets(k, L) if k == "meubles" else L; L = np.stack([np.asarray(Image.fromarray(L[..., i]).resize((T, T), Image.BICUBIC)) for i in range(3)], -1); C = plan(k, C); L, C = reparer(k, L, C); o = C * np.maximum(L, 0) * EXPO + E
    o = np.where(o > .72, .72 + .28 * (1 - np.exp(-(o - .72) / .28)), o)      # les blancs brûlés s'arrondissent
    im = Image.fromarray(np.clip(srgb(o) * 255 + .5, 0, 255).astype(np.uint8)); [im.resize((q, q), Image.LANCZOS).save(f"{R}/bureau-{k}{s}.webp", quality=88, method=5) for q, s in ((T, ""), (T // 2, "-m"))]; print(k, T, os.path.getsize(f"{R}/bureau-{k}.webp") // 1024, "Ko")
Image.open(D + "/vue-ciel.png").save(R + "/bureau-vue.webp", quality=88, method=5)
import json, struct
so = [str(s) for s in Z["sortie"]]; blocs, tete = [], {"parts": []}; pos = 0; AX = np.array([1, 1, -1.0])
for k in ("salle", "meubles"):
    for i, n in enumerate(so):
        m = Z[k + "_part"] == i
        if not m.any(): continue
        an = Z["ancres"][i]; p = Z[k + "_p"][m] - an; p = np.stack([p[:, 0], p[:, 2], -p[:, 1]], -1); no = Z[k + "_n"][m]; no = np.stack([no[:, 0], no[:, 2], -no[:, 1]], -1); u = Z[k + "_u"][m]; a, t = p.min(0), np.maximum(np.ptp(p, 0), 1e-6)
        q = np.zeros((len(p), 8), np.int32); q[:, :3] = np.round((p - a) / t * 65535); q[:, 3] = np.round(PO[k][m] * 255); q[:, 4] = np.round(np.clip(u[:, 0], 0, 1) * 65535); q[:, 5] = np.round(np.clip(u[:, 1], 0, 1) * 65535); nn = np.round(np.clip(no, -1, 1) * 127).astype(np.int32) & 255; q[:, 6] = nn[:, 0] | nn[:, 1] << 8; q[:, 7] = nn[:, 2]; S, I = np.unique(q, axis=0, return_inverse=True); b = S.astype(np.uint16).tobytes() + I.ravel().astype(np.uint32).tobytes(); tete["parts"].append(dict(n=n, planche=k, a=a.tolist(), t=t.tolist(), nv=len(S), ni=len(I), off=pos)); blocs.append(b); pos += len(b); print(n, len(S), "points", len(I) // 3, "triangles")
j = json.dumps(tete).encode(); j += b" " * (-(len(j) + 4) % 4); import gzip
open(R + "/bureau.bin", "wb").write(gzip.compress(struct.pack("<I", len(j)) + j + b"".join(blocs), 9)); print("bureau.bin", os.path.getsize(R + "/bureau.bin") // 1024, "Ko")
