"""
 build-nef-gens.py — DE QUOI POSER LES GENS DANS LES VUES DE LA CATHÉDRALE (2026-12-25)
 Lit ce que `GENS=profondeur,lumiere,soleil blender -b -P tools/blender/nef.py -- <dossier> pano 5120 1` a rendu, et écrit dans public/town/nef/ :
   prof-<vue>.webp      à quelle distance de l'œil est chaque point de la vue (rouge et vert : 12 bits, en logarithme de 0,5 à 60 cases) et vers où il est tourné (bleu :
                        5 niveaux par axe). SANS PERTE : ce ne sont pas des couleurs. Coupée en haut (`HAUT`) : personne ne se tient dans les voûtes.
   soleil-gens.webp     les couleurs des vitraux sur un plan à hauteur de poitrine (1,2), vu de dessus : x de 0 à 80, y de 30 à 52.
   lumiere-gens.json    ce que reçoit quelqu'un, selon l'endroit et le côté : neuf harmoniques sphériques par couleur, jour et nuit.
 USAGE : le Python de Blender (il sait lire l'EXR) — /Applications/Blender.app/Contents/Resources/<version>/python/bin/python3.x tools/build-nef-gens.py <dossier>
         puis `python3 tools/build-nef-gens.py <dossier> images` (Pillow écrit le WebP).
"""
import sys, os, json, numpy as np
D = sys.argv[1]; SORTIE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "town", "nef"); HAUT = 0.36; N0, N1 = 0.5, 60.0
def lire(f, fin):
    import OpenImageIO as oiio
    i = oiio.ImageInput.open(f); q = 0
    while i.seek_subimage(q, 0):
        s = i.spec()
        if any(c.endswith(fin) for c in s.channelnames): return i.read_image(q, 0, 0, s.nchannels, oiio.FLOAT).reshape(s.height, s.width, s.nchannels)
        q += 1
    raise SystemExit(f"{f} : pas de {fin}")
if len(sys.argv) < 3:
    for v in ("nef", "choeur", "orgue"):
        f = os.path.join(D, f"prof-{v}.exr"); np.savez(os.path.join(D, f"prof-{v}.npz"), z=lire(f, "Depth.Z")[..., 0].astype(np.float32), n=(lire(f, "Normal.X")[..., :3] * 100).round().astype(np.int8)); print(v, "lu")
    np.save(os.path.join(D, "soleil-gens.npy"), lire(os.path.join(D, "soleil-gens.exr"), "Combined.R")[..., :3])
else:
    from PIL import Image
    ecrit = lambda im, n, **k: (im.save(os.path.join(SORTIE, n), **k), print(n, im.size, os.path.getsize(os.path.join(SORTIE, n)) // 1024, "ko"))
    for v in ("nef", "choeur", "orgue"):
        a = np.load(os.path.join(D, f"prof-{v}.npz")); z, n = a["z"], a["n"].astype(np.float32) / 100; h = int(round(z.shape[0] * (HAUT if v != "orgue" else 0.5))); z, n = z[h:], n[h:]
        q = np.round(np.clip(np.log(np.clip(z, N0, N1) / N0) / np.log(N1 / N0), 0, 1) * 4095).astype(np.uint16); e = np.clip(np.round(n * 2 + 2), 0, 4).astype(np.uint16); b = e[..., 0] * 25 + e[..., 1] * 5 + e[..., 2]
        ecrit(Image.fromarray(np.dstack([(q >> 4).astype(np.uint8), ((q & 15) << 4 | 8).astype(np.uint8), (b * 2).astype(np.uint8)])), f"prof-{v}.webp", lossless=True, quality=90, method=5, exact=True)
    s = np.load(os.path.join(D, "soleil-gens.npy")); fort = float(np.percentile(s.max(axis=2)[s.max(axis=2) > 0.05], 99)); print("soleil", s.shape, "au plus", float(s.max()), "calé sur", fort)
    ecrit(Image.fromarray((np.clip(s / fort, 0, 1) ** (1 / 2.2) * 255).round().astype(np.uint8)), "soleil-gens.webp", quality=88, method=6)
    # Les harmoniques : on cherche les neuf nombres qui rendent au mieux ce que les 42 facettes de chaque boule ont reçu.
    a = np.load(os.path.join(D, "sondes.npz")); nor = a["nor"]; x, y, z = nor[:, 0], -nor[:, 1], nor[:, 2]                                          # le y du jeu descend vers le sud
    B = np.stack([np.ones_like(x), x, y, z, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y], 1); inv = np.linalg.pinv(B); o = {"gx": [int(a["gx"][0]), int(a["gx"][1] - a["gx"][0]), len(a["gx"])], "gy": [float(v) for v in a["gy"]], "gz": [float(v) for v in a["gz"]], "soleil": round(fort, 3)}
    for p in ("jour", "nuit"):
        E = a[p]; m = E.mean(axis=(3, 4)); mort = m < np.median(m) * 0.12                                                                            # une boule prise dans une pile ou un dossier : sa voisine répond pour elle
        for k in range(E.shape[0]):
            for j in range(E.shape[1]):
                for i in range(E.shape[2]):
                    if mort[k, j, i]:
                        c = sorted(((abs(i - u) + 1.2 * abs(j - w), w, u) for w in range(E.shape[1]) for u in range(E.shape[2]) if not mort[k, w, u]))[0]; E[k, j, i] = a[p][k, c[1], c[2]]
        C = np.einsum("bf,kjifc->kjibc", inv, E); r = np.einsum("fb,kjibc->kjifc", B, C); print(p, "boules mortes", int(mort.sum()), "/", mort.size, "écart moyen de l'ajustement", round(float(np.abs(r - E).mean() / E.mean()), 3), "moyenne", round(float(E.mean()), 3)); f = float(np.abs(C).max()); o[p] = {"k": round(f / 2000, 7), "c": np.round(C / f * 2000).astype(int).ravel().tolist()}
    f = os.path.join(SORTIE, "lumiere-gens.json"); json.dump(o, open(f, "w"), separators=(",", ":")); print("lumiere-gens.json", os.path.getsize(f) // 1024, "ko")
