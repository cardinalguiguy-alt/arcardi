#!/usr/bin/env python3
"""build-concert.py — LE CONCERT DE LA CATHÉDRALE : LE SON ET LES GESTES (2026-12-26). Fiche : docs/chantiers/concert.md.
Usage : python3 tools/build-concert.py [dossier des MP3]        (défaut : ~/Downloads ; sans MP3 là-bas, celui de `public/concert/` reste)        puis : node tools/verify-concert.mjs

 · DEUX MORCEAUX (`MORCEAUX`), tous deux de la Passion selon saint Jean dans sa version de 1725 : « Himmel reiße, Welt erbebe » (BWV 245a) et « Ach, windet euch nicht so, geplagte Seelen » (BWV 245c, son orchestration, reçue le 2026-12-26).
 · LE SON est le MP3 de Guillaume, recopié tel quel dans `public/concert/` (« Le son restera le même »). Le peu de pierre qui s'y ajoute vient du jeu (`sonConcert.js`), jamais du fichier.
 · LES GESTES viennent du MIDI de la même partition (`refs/concert/`, le second exporté par MuseScore 4 depuis une copie de sa partition) : `components/ferme/concertGestes.js` (fichier fabriqué : on corrige ICI). Il ne sert qu'à l'image, aucun son n'en sort.
 · LE DÉCALAGE (`decal`) : le MP3 part 0,08 s après le MIDI pour le premier, 0,05 pour le second, sans dériver (mesuré par tranches de dix secondes, hauteurs comprises, d'un bout à l'autre).
 · L'ARCHET DE LA VIOLE (`archets`) : un coup par attaque, et le POUSSÉ sur le premier temps, à l'inverse du violoncelle. Une mesure qui a un nombre impair d'attaques finirait à l'envers : ses deux dernières notes se lient dans le même coup, comme fait un gambiste.
 · ÉCRITURE : des chaînes. Une note = cinq signes (depuis la précédente : 2 ; durée : 2 ; hauteur : 1), au centième de seconde. Un coup d'archet = la même chose, sa hauteur remplacée par son sens.
⚠️ Son `.mscz` ne se touche jamais.
"""
import glob, os, shutil, struct, sys
ICI = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Downloads"); REFS = os.path.join(ICI, "..", "refs", "concert")
# Les parties qui se doublent dans la partition n'en font qu'une ici (hautbois 2 = flûte, basson = violoncelles = viole, contrebasse à l'octave) : `concert.js` dit qui joue quoi. `None` : une portée qu'on ne garde pas.
MORCEAUX = {
    "himmel": dict(mid="himmel-reisse", mp3="j-s-bach-johannes-passion-bwv-245a*", decal=0.08, pistes=["flute1", "flute2", "choeur", "baryton", "positif", "positif", "basse"], archets=["basse"]),
    "ach": dict(mid="ach-windet", mp3="ach-windet-euch-nicht-so*", decal=0.05, pistes=["flute1", "hautbois", None, "choeur", None, None, "altos", "basse", None, None, None], archets=["basse", "altos"]),
}


def lit(f):
    b = open(f, "rb").read(); n, div = struct.unpack(">HH", b[10:14]); p, tempo, pistes = 14, [], []
    def var():
        nonlocal p; v = 0
        while True:
            c = b[p]; p += 1; v = v << 7 | c & 127
            if c < 128: return v
    for _ in range(n):
        fin = p + 8 + struct.unpack(">I", b[p + 4:p + 8])[0]; p += 8; t = st = 0; on, N, nom = {}, [], ""
        while p < fin:
            t += var()
            if b[p] & 128: st = b[p]; p += 1
            if st == 0xff:
                m = b[p]; p += 1; l = var(); q = b[p:p + l]; p += l
                if m == 0x51: tempo.append((t, int.from_bytes(q, "big")))
                if m == 3: nom = q.decode("utf8", "replace")
            elif st in (0xf0, 0xf7): l = var(); p += l
            elif st & 0xf0 in (0xc0, 0xd0): p += 1
            else:
                a, v = b[p], b[p + 1]; p += 2; h = st & 0xf0
                if h == 0x90 and v: on.setdefault(a, []).append(t)
                elif h in (0x80, 0x90) and on.get(a): N.append((on[a].pop(0), t, a))
        pistes.append((nom, sorted(N)))
    return div, tempo, pistes


div = tempo = None; DECAL = 0
def sec(t):                                                                  # un tic en secondes, d'après les changements d'allure
    s, a, v = 0.0, 0, 500000
    for q, w in tempo:
        if q >= t: break
        s += (q - a) * v / div / 1e6; a, v = q, w
    return s + (t - a) * v / div / 1e6
MES = 480 * 4                                                                # quatre temps
A85 = [chr(c) for c in range(35, 127) if chr(c) not in '\\`"$']; B = len(A85)
deux = lambda v: A85[v // B] + A85[v % B]
def code(L):
    o, av = [], 0
    for a, b, h in L: a, b = round(a * 100), round(b * 100); d = max(1, b - a); assert 0 <= a - av < B * B and d < B * B and 0 <= h < B, (a, av, d, h); o.append(deux(a - av) + deux(d) + A85[h]); av = a
    return "".join(o)
S = lambda t: sec(t) + DECAL
def attaques(N, aigu=True):                                                  # les notes frappées ensemble n'en font qu'une : la plus haute (la ligne) ou toutes (l'accord)
    R = {}
    for a, b, h in N: q = R.setdefault(a, [b, []]); q[0] = max(q[0], b); q[1].append(h)
    return [(a, q[0], q[1]) for a, q in sorted(R.items())]
def archets(L):                                                              # [début, fin, sens (1 : poussé)] ; `L` : les attaques, en tics
    R, i = [], 0
    while i < len(L):
        m = L[i][0] // MES; j = i
        while j < len(L) and L[j][0] // MES == m: j += 1
        G = [[k] for k in range(i, j)]; fort = L[i][0] % MES < 5
        if j < len(L) and len(G) > 1 and (len(G) % 2 == 1) == fort: G[-2:] = [G[-2] + G[-1]]        # sans cela, la mesure d'après commencerait à l'envers
        s = 1 if fort else (1 if len(G) % 2 == 0 else 0)
        for g in G: R.append([L[g[0]][0], max(L[k][1] for k in g), s]); s = 1 - s
        i = j
    for k in range(len(R) - 1): R[k][1] = min(R[k][1], R[k + 1][0])
    return R


f = os.path.join(ICI, "..", "public", "concert"); os.makedirs(f, exist_ok=True); sortie = []
for nom, q in MORCEAUX.items():
    div, tempo, pistes = lit(os.path.join(REFS, q["mid"] + ".mid")); DECAL = q["decal"]; assert div == 480 and len(pistes) == len(q["pistes"]), [p[0] for p in pistes]; P, O = {}, {}
    for cle, (_, N) in zip(q["pistes"], pistes):
        if cle: P[cle] = P.get(cle, []) + N
    for cle, N in P.items():
        L = attaques(N); O[cle] = [(S(a), S(b), max(0, min(85, (sum(h) // len(h) if cle in ("positif", "altos") else max(h)) - 24))) for a, b, h in L]
        if cle in q["archets"]: O["archet_" + cle] = [(S(a), S(b), s) for a, b, s in archets(L)]
    fin = max(b for L in O.values() for _, b, _ in L); g = sorted(glob.glob(os.path.join(D, q["mp3"] + ".mp3")))
    if g: shutil.copyfile(g[0], os.path.join(f, q["mid"] + ".mp3"))
    sortie.append(f'  {nom}: {{ fin: {fin:.2f}, parties: {{' + "".join(f'\n    {n}: "{code(L)}",' for n, L in O.items()) + "\n  } },")
    print(nom, {n: len(L) for n, L in O.items()}, "fin", round(fin, 2), "coups d'archet de suite du même côté :", {n: sum(a[2] == b[2] for a, b in zip(L, L[1:])) for n, L in O.items() if n.startswith("archet")})
s = ['/* ÉCRIT PAR tools/build-concert.py — ne pas modifier à la main. Les gestes du concert, lus dans le MIDI des partitions (aucun son n\'en sort). Une note = cinq signes : depuis la précédente (2), durée (2), hauteur moins 24 (1), au centième de seconde.',
     '   `archet_…` : les coups d\'archet, le dernier signe est le sens (1 : poussé, le temps fort). Relu par `concert.js`. */', "export const SIGNES = " + "'" + "".join(A85).replace("'", "\\'") + "';", "export const PARTITIONS = {"] + sortie + ["};", ""]
c = os.path.join(ICI, "..", "components", "ferme", "concertGestes.js"); open(c, "w").write("\n".join(s)); print("concertGestes.js :", os.path.getsize(c), "octets")
