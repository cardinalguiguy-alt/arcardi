"""
 tools/blender/piscine_image.py — DU RENDU À LA PEINTURE (2026-12-22)
 Lit les etape-N.exr / nuit-N.exr de `piscine.py` et écrit, à la même taille : jour-N.png (le trait et les paliers d'un dessin),
 lueur-N.png (la nuit : ce qui éclaire), dessus-N.png (ce qui regarde le ciel : la neige s'y pose).
 ⚠️ LE TRAIT SE TIRE DES PASSES (matière, profondeur, normale), pas des couleurs : un trait par arête du modèle, jamais sur une tache.
 USAGE : Blender -b -P tools/blender/piscine_image.py -- <dossier> <étapes, ou noms des abords> [bains]
"""
import sys, os, json, numpy as np, OpenImageIO as oiio
A = sys.argv[sys.argv.index("--") + 1:]; DIR = A[0]; BAINS = len(A) > 2 and A[2] == "bains"      # l'intérieur (`bains.py`) : les pièces d'une même scène, leurs numéros de matière en commun
ET = [("jour-" + v, v, "ancres-bains.json") if BAINS else ("etape-" + v if v.isdigit() else v, v, f"ancres-{v}.json") for v in A[1].split(",")]


def lire(p):
    """Toutes les passes d'un EXR (une « sous-image » par passe), collées canal après canal."""
    i = oiio.ImageInput.open(p); T, n, k = [], [], 0
    while i.seek_subimage(k, 0):
        sp = i.spec(); T.append(np.array(i.read_image(k, 0, 0, sp.nchannels, oiio.FLOAT)).reshape(sp.height, sp.width, sp.nchannels)); n += list(sp.channelnames); k += 1
    i.close(); return np.concatenate(T, axis=2), n


def canal(a, n, fin):
    k = [i for i, c in enumerate(n) if c.endswith(fin)]
    if not k:
        raise KeyError(fin + " dans " + ", ".join(n))
    return a[:, :, k[0]]


def srgb(v):
    v = np.clip(v, 0, 1); return np.where(v <= 0.0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - 0.055)


def ecrire(p, rgb, al):
    b = (np.clip(np.dstack([rgb, al]), 0, 1) * 255 + 0.5).astype(np.uint8); o = oiio.ImageOutput.create(p); o.open(p, oiio.ImageSpec(b.shape[1], b.shape[0], 4, oiio.UINT8)); o.write_image(np.ascontiguousarray(b)); o.close()


def peint(col):
    # les paliers : la clarté se range sur seize marches, la teinte reste — ce qui fait lire un rendu comme une peinture
    L = col.mean(axis=2, keepdims=True); q = np.round(L * 18) / 18; col = np.clip(col * (0.45 + 0.55 * (q + 1e-3) / (L + 1e-3)), 0, 1)
    # un peu de vif : les images de la ville sont saturées
    g = col.mean(axis=2, keepdims=True); return np.clip(g + (col - g) * 1.12, 0, 1)


def rallume(c, M, noir, bon):
    """2026-12-24 — LES PIXELS ÉTEINTS : une plante qui traverse sa voisine, rendue à part. La caméra ne voit plus la voisine, mais ce qui est DEDANS reste enfermé
    et ne reçoit aucune lumière : des trous noirs dans les massifs. Chacun reprend l'ombre de sa propre matière (la moyenne de son tiers le plus sombre)."""
    L = c.mean(axis=2); c = c.copy()
    for m in np.unique(M[noir]):
        ref = bon & ~noir & (M == m)
        if ref.sum() > 40:
            v, l = c[ref], L[ref]; c[noir & (M == m)] = v[l <= np.quantile(l, 0.33)].mean(axis=0)
    return c


for src, e, anc in ET:
    a, n = lire(os.path.join(DIR, src + ".exr"))
    R, G, B, Al = (canal(a, n, "Combined." + c) for c in "RGBA")
    Z = canal(a, n, "Depth.Z") if any(c.endswith("Depth.Z") for c in n) else canal(a, n, "Z.Z") if any(c.endswith("Z.Z") for c in n) else canal(a, n, ".V")
    M = [i for i, c in enumerate(n) if "Material" in c or "IndexMA" in c]; M = a[:, :, M[0]]
    N = np.dstack([canal(a, n, "Normal." + c) for c in "XYZ"])
    al = np.clip(Al, 0, 1); rgb = np.dstack([R, G, B]) / np.maximum(al, 1e-4)[..., None]; col = srgb(rgb)
    # ⚠️ le verre écrit sa matière dans quelques pixels TIRÉS AU HASARD (Cycles, un verre à 5 %) : un trait autour de chacun, des points noirs
    # dans toutes les baies. Chaque pixel de verre reprend ce qu'on voit au travers, chez son voisin.
    ids = json.load(open(os.path.join(DIR, anc)))["mats"]; vitre = np.isin(M, [v for k, v in ids.items() if k.startswith("vitre")])
    Z, M = Z.copy(), M.copy()
    for _ in range(6):
        if not vitre.any():
            break
        for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
            v2 = np.roll(vitre, d, ax); ok = vitre & ~v2
            Z[ok] = np.roll(Z, d, ax)[ok]; M[ok] = np.roll(M, d, ax)[ok]; N[ok] = np.roll(N, d, ax)[ok]; vitre = vitre & ~ok
    noir = (al > 0.5) & (rgb.max(axis=2) < 0.006) if BAINS else None
    if BAINS and noir.any():
        col = srgb(rallume(rgb, M, noir, al > 0.9))
    # les traits
    Zc = np.minimum(Z, 1e3); tr = np.zeros(al.shape, np.float32)
    for ax in (0, 1):
        dM = np.abs(np.diff(M, axis=ax)) > 0.5; dZ = np.abs(np.diff(Zc, axis=ax)); dN = 1 - np.sum(np.take(N, range(1, N.shape[ax]), ax) * np.take(N, range(0, N.shape[ax] - 1), ax), axis=2)
        t = np.where(dZ > 0.30, 1.0, np.where(dM & (dZ > 0.03), 0.75, np.where(dM, 0.42, np.where(dN > 0.45, 0.34, 0.0)))).astype(np.float32)
        s = [slice(None), slice(None)]; s[ax] = slice(0, -1); tr[tuple(s)] = np.maximum(tr[tuple(s)], t)
        s[ax] = slice(1, None); tr[tuple(s)] = np.maximum(tr[tuple(s)], t * 0.9)
    k = tr[..., None]; encre = np.array([0.13, 0.10, 0.12])
    col = col * (1 - k) + (col * 0.22 + encre * 0.55) * k
    ecrire(os.path.join(DIR, f"jour-{e}.png"), peint(col), al)
    if BAINS:                                # la nuit des bains est une image entière, au même trait, et non une lueur
        p = os.path.join(DIR, f"nuit-{e}.exr")
        if os.path.exists(p):
            b, nb = lire(p); aN = np.clip(canal(b, nb, "Combined.A"), 0, 1); c = np.dstack([canal(b, nb, "Combined." + q) for q in "RGB"]) / np.maximum(aN, 1e-4)[..., None]; c = srgb(rallume(c, M, noir, aN > 0.9))
            ecrire(os.path.join(DIR, f"nuit-{e}.png"), peint(c * (1 - k) + (c * 0.25 + encre * 0.18) * k), aN)
        print("image", e, col.shape); continue
    haut = np.clip((N[..., 2] - 0.55) / 0.3, 0, 1) * (al > 0.5) * (M != ids.get("eau", -1));   # la neige ne tient pas sur un bassin chauffé (celui de la terrasse)
    ecrire(os.path.join(DIR, f"dessus-{e}.png"), np.ones_like(col), haut * al)
    p = os.path.join(DIR, f"nuit-{e}.exr")
    if os.path.exists(p):
        b, nb = lire(p); c = np.dstack([canal(b, nb, "Combined." + q) for q in "RGB"]); c = srgb(c * 1.15); f = c.max(axis=2)
        ecrire(os.path.join(DIR, f"lueur-{e}.png"), np.clip(c / np.maximum(f, 1e-3)[..., None], 0, 1) * np.clip(f, 0, 1)[..., None] ** 0.25, np.clip(f * 1.05 - 0.05, 0, 1) * (al > 0.02))
    print("image", e, col.shape)
