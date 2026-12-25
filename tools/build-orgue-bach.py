#!/usr/bin/env python3
"""build-orgue-bach.py — LES BACH DU CAHIER DE L'ORGUE (2026-12-25) : des MIDI de Tobis Notenarchiv (`refs/orgue/`) à la petite écriture de
`components/ferme/orguePartition.js`, dans `components/ferme/orguePiecesBach.js` (fichier fabriqué : on corrige ICI, jamais là-bas).
Usage : python3 tools/build-orgue-bach.py        puis : node tools/verify-orgue.mjs

Ce qu'un MIDI ne dit pas, et comment on le retrouve :
 · LES DURÉES : le logiciel d'origine écourte chaque note de 5 %, et dans une note liée la dernière seulement ; `nominal` refait le calcul à l'envers.
 · LES TRILLES sont écrits note à note : une suite de triples croches entre deux voisines redevient une note et son ornement ("t").
 · LES MAINS des deux fugues sont mêlées sur une piste : on sépare trois voix (au plus près de la note d'avant), puis on donne celle du milieu à la main qui l'atteint.
 · LES FAUTES : la sonate n° 1 existe en deux copies. Leurs désaccords ont été tranchés à la main, un par un, d'après l'harmonie (`sonate1`).
 · DEUX NOTES RESTENT DOUTEUSES, laissées comme la source les écrit, à vérifier sur une partition : BWV 525, Adagio, mesure 33 (reprises dépliées ; 21 sur une édition), pédale, la
   deuxième croche du deuxième temps (sol ; l'autre copie écrit do) ; BWV 578, mesure 26, main gauche, la deuxième double croche du quatrième temps (ré ; les deux passages semblables feraient attendre la).
 · LA FUGUE BWV 849 vient d'ailleurs : la partition en texte de Mutopia (`bwv849b.ly`, d'après Breitkopf 1866, DOMAINE PUBLIC), où les cinq voix et chaque altération sont écrites :
   rien à deviner que les mains. Comparée le 2026-12-25 à la copie de Tobis Notenarchiv : cinq désaccords sur 1 309 notes. Mesure 8, l'entrée du sujet (mi à l'octave du dessus)
   donne raison à Mutopia ; mesure 104, son troisième thème (trois notes répétées) aussi. DEUX RESTENT DOUTEUSES, laissées comme chez Mutopia : mesure 59, main gauche, quatrième temps,
   si bécarre (Tobis : si dièse) ; mesure 70, troisième temps, Tobis ajoute un ré dièse grave d'une blanche, absent ici.
"""
import collections, itertools, os, re, struct, sys
ICI = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ICI, "..", "refs", "orgue"); SORTIE = os.path.join(ICI, "..", "components", "ferme", "orguePiecesBach.js")
Q = 384                                                      # battues par noire dans ces fichiers

def lit(nom):
    b = open(os.path.join(SRC, nom), "rb").read(); assert b[:4] == b"MThd"; nt = struct.unpack(">H", b[10:12])[0]; o, T = 14, []
    while o < len(b) and len(T) < nt:
        n = struct.unpack(">I", b[o + 4:o + 8])[0]; e, i, t, st, N, ouv = o + 8 + n, o + 8, 0, 0, [], {}
        def vl():
            nonlocal i; v = 0
            while True:
                c = b[i]; i += 1; v = v << 7 | c & 127
                if not c & 128: return v
        while i < e:
            t += vl(); c = b[i]
            if c & 128:
                i += 1; st = c if c < 240 else st
            else: c = st
            if c == 255: i += 1; l = vl(); i += l
            elif c in (240, 247): l = vl(); i += l
            else:
                h, a = c & 240, b[i]; i += 1; v = 0
                if h not in (192, 208): v = b[i]; i += 1
                if h == 144 and v: ouv.setdefault(a, []).append(t)
                elif h in (128, 144) and ouv.get(a): s = ouv[a].pop(0); N.append((s, t - s, a))
        o = e; T.append(sorted(N))
    return T[1:]

SIMPLES = [32, 48, 64, 96, 128, 144, 192, 288, 384, 576, 768, 1152, 1536, 2304]
def nominal(d):
    """Une valeur simple x est rendue par ⌈0,95 x⌉ ; une note liée, par la somme de ses morceaux entiers et du dernier, écourté. None : un ornement ou un accident."""
    court = lambda x: -(-95 * x // 100)
    for x in SIMPLES:
        if d in (x, court(x)): return x
    for x in SIMPLES:
        n = d + x - court(x)
        if n > x and (n % 48 == 0 if x % 48 == 0 else d < 200 and n % 32 == 0): return n
    return None

def voix(nom, piste, dec=0):
    L = []
    for s, d, p in lit(nom)[piste]:
        n = nominal(d) or int(d / 96 + 0.5) * 96; L.append([s - dec, n, p, None])
    return L

def trilles(L):
    """Une note, puis au moins quatre triples croches qui alternent avec sa voisine du dessus : la note entière et « t »."""
    R, i = [], 0
    while i < len(L):
        n = L[i]; j = i + 1; k = 0
        while j < len(L) and L[j][1] == 48 and L[j - 1][0] + L[j - 1][1] == L[j][0] and (L[j][2] == n[2] if k % 2 else 0 < L[j][2] - n[2] <= 2 and (k == 0 or L[j][2] == L[j - 2][2])): j += 1; k += 1
        if k >= 4 and k % 2 == 0: fin = L[j - 1][0] + 48; n = [n[0], fin - n[0], n[2], "t"]; i = j
        elif k >= 5: fin = L[j - 2][0] + 48; n = [n[0], fin - n[0], n[2], "t"]; i = j - 1
        else: i += 1
        R.append(n)
    return R

def separer(L):
    """Trois voix d'une piste mêlée : le chemin qui bouge le moins, cherché de bout en bout (on garde les 160 meilleurs à chaque attaque). Reprendre une
    voix qui s'est tue coûte ; laisser deux voix se croiser aussi. Sans regarder plus loin que la note, un sujet joué seul sautait d'une main à l'autre."""
    T = collections.OrderedDict()
    for n in L: T.setdefault(n[0], []).append(n)
    E = [(0.0, (None, None, None), None)]                    # coût, (fin, hauteur) de chaque voix, (choix, précédent)
    for t, G in T.items():
        G.sort(key=lambda n: -n[2]); S = {}
        for cout, V, avant in E:
            libres = [v for v in range(3) if V[v] is None or V[v][0] <= t]
            for A in itertools.permutations(libres, min(len(G), len(libres))):
                c, W = cout, list(V)
                for n, v in zip(G, A):
                    if V[v] is None: c += 9 + abs(n[2] - (74, 65, 56)[v]) * 0.5
                    else: g = (t - V[v][0]) / Q; c += abs(n[2] - V[v][1]) * (1 if g < 4 else 0.5) + (0 if g == 0 else 3 if g <= 0.5 else 5 if g <= 1 else 9)
                    W[v] = (t + n[1], n[2])
                K = [W[v][1] for v in range(3) if W[v] and W[v][0] > t]; c += sum(6 for x, y in zip(K, K[1:]) if x < y)
                cle = tuple(W)
                if cle not in S or c < S[cle][0]: S[cle] = (c, cle, (A, avant))
        E = sorted(S.values(), key=lambda e: e[0])[:160]
    choix, z = [], E[0][2]
    while z: choix.append(z[0]); z = z[1]
    V = [[], [], []]
    for G, A in zip(T.values(), reversed(choix)):
        for n, v in zip(G, A): V[v].append(n)
        for n in G[len(A):]: V[2].append(n)                  # un accord de quatre sons (la Gigue, trois fois) : la main gauche en prend deux
    return V

def mains(V):
    """La voix du milieu va à la main qui l'atteint sans s'ouvrir au-delà de l'octave ; elle ne change de main que s'il le faut."""
    def ou(v, t):
        for n in V[v]:
            if n[0] <= t < n[0] + n[1]: return n[2]
        return None
    md, mg, cote = [list(V[0]), []], [list(V[2]), []], 1
    L = [(n, ou(0, n[0]), ou(2, n[0])) for n in V[1]]; i = 0
    while i < len(L):
        n, h, b = L[i]; j = i + 1
        if h is None and b is None:                          # une phrase jouée seule reste entière dans une main, celle de sa hauteur moyenne
            while j < len(L) and L[j][1] is None and L[j][2] is None and L[j][0][0] - L[j - 1][0][0] - L[j - 1][0][1] <= Q: j += 1
            cote = 0 if sum(x[0][2] for x in L[i:j]) / (j - i) >= 62 else 1
        else:
            dh, db = (h - n[2] if h is not None else 0), (n[2] - b if b is not None else 0)
            if cote == 0 and dh > 12 and db <= 14: cote = 1
            elif cote == 1 and db > 12 and dh <= 14: cote = 0
            elif h is None: cote = 0
            elif b is None: cote = 1
        (md if cote == 0 else mg)[1].extend(x[0] for x in L[i:j]); i = j
    return md, mg

NOMS = "c c# d eb e f f# g ab a bb b".split()
def nom_de(n):
    """Le nom d'une note : celui de la partition (n[4], sa place sur la ligne des quintes, do = 0) si elle le donne, sinon un nom simple."""
    if len(n) < 5: k, o = orthographe(n[2], 0); return k, o
    a, l = divmod(n[4] + 1, 7); return "fcgdaeb"[l] + {-2: "bb", -1: "b", 0: "", 1: "#", 2: "##"}[a], (n[2] - a) // 12 - 1
def orthographe(k, f):
    """La même règle que `orgueGravure.epeler` : la ligne des quintes, une fenêtre de douze autour de l'armure. On n'écrit ici que des noms simples."""
    return NOMS[k % 12], k // 12 - 1
VALEURS = [(1536, "1"), (1152, "2."), (768, "2"), (576, "4."), (384, "4"), (288, "8."), (192, "8"), (144, "16."), (96, "16"), (48, "32"), (128, "8t"), (64, "16t"), (32, "32t")]
def morceaux(d):
    if d % 48:                                               # du ternaire
        for v, s in VALEURS[10:]:
            if d % v == 0 and d // v <= 3 and v % 48: return [s] * (d // v)
        raise SystemExit(f"durée {d}")
    R = []
    for v, s in VALEURS[:10]:
        while d >= v: R.append(s); d -= v
    return R

def ecrire(L, mesure, t0, fin, ton):
    """Une voix → la petite écriture, avec ses barres : `t0`, la première barre (tout ce qui est avant est la levée)."""
    acc = collections.OrderedDict()
    for n in L: acc.setdefault(n[0], []).append(n)
    ev, t = [], t0
    for s, G in acc.items():
        if s > t: ev.append((t, s - t, None, None))
        d = min(n[1] for n in G); ev.append((s, d, sorted(G, key=lambda n: n[2]), G[0][3])); t = s + d
    if t < fin: ev.append((t, fin - t, None, None))
    out, oct_, dur = [], None, None
    for s, d, K, orn in ev:
        lie = False
        while d > 0:
            barre = t0 + ((s - t0) // mesure + 1) * mesure; x = min(d, barre - s)
            for m in morceaux(x):
                noms = []
                for k in K or []:
                    nn, o = nom_de(k); noms.append(nn + (str(o) if o != oct_ else "")); oct_ = o
                if lie: out.append("~")
                txt = ("<" + " ".join(noms) + ">" if len(noms) > 1 else noms[0]) if K else "r"
                out.append(txt + (":" + m if m != dur else "") + ("!" + orn if orn and not lie else "")); dur = m; lie = bool(K)
            s += x; d -= x
            if (s - t0) % mesure == 0: out.append("|")
    return " ".join(out)

# ── UNE PARTITION EN TEXTE (LilyPond, noms italiens, hauteurs relatives) ──
LETTRES, DEMIS, QUINTE = {"do": 0, "re": 1, "mi": 2, "fa": 3, "sol": 4, "la": 5, "si": 6}, [0, 2, 4, 5, 7, 9, 11], [0, 2, 4, -1, 1, 3, 5]
def voix_ly(src, nom):
    """Une voix : [départ, durée, touche, ornement, quinte]. Un silence placé à une hauteur (« fa2\\rest ») compte pour la hauteur relative de la suite. Tout signe inconnu arrête."""
    i = src.index(nom + " = \\relative"); j = src.index("{", i); a = re.match(r"\s*do([',]*)", src[i + len(nom + " = \\relative"):]).group(1); k, niv = j + 1, 1
    while niv: niv += {"{": 1, "}": -1}.get(src[k], 0); k += 1
    x = re.sub(r"%[^\n]*", "", src[j + 1:k - 1]); x = re.sub(r"\\[a-zA-Z]+", " ", x.replace("\\rest", " @ ")); x = re.sub(r"[()|]", " ", x)
    pas, d, t, N, lie = 7 * (3 + a.count("'") - a.count(",")), Q * 4, 0, [], False; duree = lambda n, p: 2 * (Q * 4 // int(n)) - (Q * 4 // int(n) >> len(p))
    for m in re.finditer(r"(do|re|mi|fa|sol|la|si)(dd|bb|d|b)?!?([',]*)(\d*)(\.*)|([rs])(\d*)(\.*)(?:\*(\d+))?|(~)|(@)|(\d+)(\.*)|(\S)", x):
        if m[14]: raise SystemExit(f"{nom} : « {m[14]} » à {t / Q}")
        if m[1]:
            l = LETTRES[m[1]]; b = pas - pas % 7 + l; pas = min((b - 7, b, b + 7), key=lambda y: abs(y - pas)) + 7 * (m[3].count("'") - m[3].count(",")); alt = {"d": 1, "dd": 2, "b": -1, "bb": -2, None: 0}[m[2]]; h = 12 * (pas // 7 + 1) + DEMIS[l] + alt
            if m[4]: d = duree(m[4], m[5])
            if lie and N[-1][2] == h and N[-1][0] + N[-1][1] == t: N[-1][1] += d
            else: N.append([t, d, h, None, QUINTE[l] + 7 * alt])
            t += d; lie = False
        elif m[6]:
            if m[7]: d = duree(m[7], m[8])
            t += d * int(m[9] or 1); lie = False
        elif m[10]: lie = True
        elif m[11]: N.pop()
        else: n = duree(m[12], m[13]); N[-1][1] += n - d; t += n - d; d = n      # une durée écrite à part (« sid 2 »)
    return N, t

def deux_mains(V):
    """Quatre voix pour deux mains : le partage qui garde chaque main dans l'octave, les voix dans leur ordre, et change le moins de main. Cherché de bout en bout."""
    T = sorted({n[0] for v in V for n in v}); D = [{n[0]: n for n in v} for v in V]; GOUT = [(0, 9), (0, 2), (2, 0), (9, 0)]
    E = {((None,) * 4, (0, 0, 1, 1)): (0.0, None)}           # (ce que chaque voix tient : fin, hauteur, main), (la dernière main de chaque voix)
    for t in T:
        S = {}; neuf = [v for v in range(4) if t in D[v]]
        for (H, M), (c0, av) in E.items():
            for A in itertools.product((0, 1), repeat=len(neuf)):
                h = [x if x and x[0] > t else None for x in H]; m = list(M); c = c0
                for v, a in zip(neuf, A): n = D[v][t]; h[v] = (t + n[1], n[2], a); c += GOUT[v][a] * n[1] / Q * 0.3 + (2.2 if m[v] != a else 0); m[v] = a
                for a in (0, 1):
                    K = [x[1] for x in h if x and x[2] == a]; e = max(K) - min(K) if K else 0; c += 0 if e <= 12 else 6 if e <= 14 else 25 + e; c += 6 if len(K) > 3 else 0
                d, g = [x[1] for x in h if x and x[2] == 0], [x[1] for x in h if x and x[2] == 1]; c += 8 if d and g and min(d) < max(g) else 0
                cle = (tuple(h), tuple(m))
                if cle not in S or c < S[cle][0]: S[cle] = (c, (list(zip(neuf, A)), av))
        E = dict(sorted(S.items(), key=lambda e: e[1][0])[:240])
    z = min(E.values(), key=lambda e: e[0])[1]; R = [[[] for _ in V], [[] for _ in V]]; pile = []
    while z: pile.append(z[0]); z = z[1]
    for t, L in zip(T, reversed(pile)):
        for v, a in L: R[a][v].append(D[v][t])
    return [[v for v in r if v] for r in R]

# ── LES PIÈCES ─────────────────────────────────────────────────────────────
def fendre(L, a, b): return [[n[0] - a, *n[1:]] for n in L if a <= n[0] < b]
def change(L, t, **k):
    for n in L:
        if n[0] == round(t * Q):
            if "h" in k: n[2] = k["h"]
            if "d" in k: n[1] = round(k["d"] * Q)
            if "o" in k: n[3] = k["o"]
            return
    raise SystemExit(f"rien à {t}")
def ote(L, *T):
    for t in T:
        i = next(i for i, n in enumerate(L) if n[0] == round(t * Q)); del L[i]
def lier(A, B):
    """Une liaison qu'une des deux copies a perdue : note répétée ici, tenue là-bas."""
    D = {(n[0], n[2]): n[1] for n in B}; i = 0
    while i + 1 < len(A):
        a, b = A[i], A[i + 1]
        if a[2] == b[2] and a[0] + a[1] == b[0] and D.get((a[0], a[2])) == a[1] + b[1]: a[1] += b[1]; del A[i + 1]
        else: i += 1

def sonate1():
    A = [voix("BWV_0525_1_1.mid", k) for k in range(3)]; B = [voix("BWV_0525_1_2.mid", k, 2 * Q) for k in range(3)]
    # le mordant du sujet, écrit en triples croches (la♭ si♭ la♭) : une croche ornée. La copie 2 l'écrit simple.
    for t in (5.5, 37.5, 218.0, 219.0, 225.5, 30.0, 31.0):
        k = next(i for i, n in enumerate(A[1]) if n[0] == round(t * Q)); n = A[1][k]; n[1] = A[1][k + 2][0] + A[1][k + 2][1] - n[0]; n[3] = "p"; del A[1][k + 1:k + 3]
    # la fin : deux appoggiatures longues sur la tonique (copie 2), que la copie 1 joue avant le temps.
    A[0] = [n for n in A[0] if n[0] < 229.5 * Q] + [[int(229.5 * Q), 192, 74, None], [230 * Q, 384, 74, None], [231 * Q, 384, 75, None]]
    A[1] = [n for n in A[1] if n[0] < 229.75 * Q] + [[int(229.75 * Q), 96, 70, None], [230 * Q, 384, 68, None], [231 * Q, 384, 67, None]]; A[2][-1][1] = 768
    yield dict(id="bwv525a", titre="Sonate en trio nº 1 en mi bémol majeur, I. Allegro moderato", en="Trio Sonata No. 1 in E-flat major, I. Allegro moderato", cat="BWV 525", mesure=(4, 4), ton=-3, tempo=76, reg="trio", V=A, fin=232 * Q)
    A = [voix("BWV_0525_2_1.mid", k, int(5.5 * Q)) for k in range(3)]; B = [voix("BWV_0525_2_2.mid", k, int(5.5 * Q)) for k in range(3)]
    for k in range(3): lier(A[k], B[k])
    for u in (0, 72):                                        # le trille du sujet et sa terminaison
        for k, t in ((0, 0.5), (1, 12.5)): change(A[k], t + u, d=1, o="t"); ote(A[k], t + u + 0.75, t + u + 0.875)
    yield dict(id="bwv525b", titre="Sonate en trio nº 1 en mi bémol majeur, II. Adagio", en="Trio Sonata No. 1 in E-flat major, II. Adagio", cat="BWV 525", mesure=(12, 8), ton=-3, tempo=54, reg="fonds", V=A, levee=192, fin=int(336.5 * Q))   # la dernière mesure, écourtée de la levée, est tenue jusqu'au bout
    A = [voix("BWV_0525_3_1.mid", k) for k in range(3)]
    for u in (0, 96): change(A[0], 76.75 + u, h=74)          # ré, comme la copie 2 : la note de l'accord, et la descente mi♭ ré do
    yield dict(id="bwv525c", titre="Sonate en trio nº 1 en mi bémol majeur, III. Allegro", en="Trio Sonata No. 1 in E-flat major, III. Allegro", cat="BWV 525", mesure=(3, 4), ton=-3, tempo=104, reg="trio", V=A, fin=384 * Q)

def toutes():
    yield from sonate1()
    vivace = [voix("BWV_0526_1.mid", k) for k in range(3)]; change(vivace[2], 118.5, h=43)   # la source écrit un sol 0, sous le dernier do du pédalier : le sol de l'octave du dessus
    yield dict(id="bwv526a", titre="Sonate en trio nº 2 en ut mineur, I. Vivace", en="Trio Sonata No. 2 in C minor, I. Vivace", cat="BWV 526", mesure=(4, 4), ton=-3, tempo=84, reg="trio", V=vivace, fin=312 * Q)
    yield dict(id="bwv526b", titre="Sonate en trio nº 2 en ut mineur, II. Largo", en="Trio Sonata No. 2 in C minor, II. Largo", cat="BWV 526", mesure=(3, 4), ton=-3, tempo=46, reg="fonds", V=[voix("BWV_0526_2.mid", k) for k in range(3)], fin=144 * Q)
    yield dict(id="bwv526c", titre="Sonate en trio nº 2 en ut mineur, III. Allegro", en="Trio Sonata No. 2 in C minor, III. Allegro", cat="BWV 526", mesure=(2, 2), ton=-3, tempo=168, reg="trio", V=[voix("BWV_0526_3.mid", k, Q // 2) for k in range(3)], fin=688 * Q)
    for id_, nom, titre, en, mesure, ton, tempo, fin in (("bwv577", "BWV_0577.mid", "Fugue en sol majeur, « la Gigue »", "Fugue in G major, “Jig”", (12, 8), 1, 160, 516), ("bwv578", "BWV_0578.mid", "Fugue en sol mineur, « la Petite »", "Fugue in G minor, “Little”", (4, 4), -2, 76, 272)):
        md, mg = mains(separer(voix(nom, 0))); yield dict(id=id_, titre=titre, en=en, cat=id_.upper().replace("BWV", "BWV "), mesure=mesure, ton=ton, tempo=tempo, reg="plein", V=[md, mg, voix(nom, 1)], fin=fin * Q)
    src = open(os.path.join(SRC, "bwv849b.ly"), encoding="utf8").read(); V = [voix_ly(src, n) for n in ("soprano", "alto", "tenor", "bariton", "bass")]; assert all(t == 460 * Q for _, t in V)
    yield dict(id="bwv849", titre="Fugue en ut dièse mineur", en="Fugue in C-sharp minor", cat="BWV 849", mesure=(2, 2), ton=4, tempo=108, reg="plein", ecrit=True, V=[*deux_mains([v for v, _ in V[:4]]), V[4][0]], fin=460 * Q)

if __name__ == "__main__":
    pieces = []
    for P in toutes():
        long = Q * 4 * P["mesure"][0] // P["mesure"][1]; lev = P.get("levee", 0); vx, nb = [], 0
        for p, v in enumerate(P["V"]):
            sous = v if v and v[0] and isinstance(v[0][0], list) else [v]
            for r, L in enumerate(sous):
                if not L: continue
                L = trilles(sorted(L, key=lambda n: (n[0], n[2]))); nb += len(L); av = [n for n in L if n[0] < lev]; ap = [n for n in L if n[0] >= lev]
                if av: vx.append((p, r, ecrire(av, long, 0, lev, P["ton"]), 0))
                vx.append((p, r, ecrire(ap, long, lev, P["fin"], P["ton"]), lev / Q))
        print(f'{P["id"]:9} {nb} notes, {(P["fin"] - lev) / long:g} mesures, {P["fin"] / Q / P["tempo"]:.2f} min, {sum(len(x[2]) for x in vx)} signes'); pieces.append((P, vx, lev, nb))
    T = ['''/* =============================================================================
   orguePiecesBach.js — LES BACH DE GUILLAUME DANS LE CAHIER DE L'ORGUE (2026-12-25). ⚠️ FICHIER FABRIQUÉ par `tools/build-orgue-bach.py` : on corrige là-bas.
   La musique est du domaine public. La gravure vient de Tobis Notenarchiv, sous licence CC BY-NC-SA 4.0. Quelle: www.tobis-notenarchiv.de
   ⚠️ NON COMMERCIAL : si Arcardi devient payant un jour, ces huit pièces sont à refaire depuis une autre source. LA NEUVIÈME, BWV 849, est libre : gravure de Mutopia
   (D. Castellone, d'après Breitkopf 1866), domaine public. `ecrit` : ses dièses et bémols sont ceux de la partition, on ne les devine pas.
   Chaque ligne : la portée (0 main droite, 1 main gauche, 2 pédale), la voix, la petite écriture de `orguePartition.js`, le départ en noires.
   Rien n'est lu au chargement : `orguePieces.js` déplie une pièce la première fois qu'on l'ouvre.
   ========================================================================== */
export const SOURCE_BACH = "Tobis Notenarchiv, www.tobis-notenarchiv.de, CC BY-NC-SA 4.0";
export const BACH = [''']
    for P, vx, lev, nb in pieces:
        T.append(f'  {{ id: "{P["id"]}", titre: "{P["titre"]}", en: "{P["en"]}", auteur: "J.-S. Bach", cat: "{P["cat"]}", reg: "{P["reg"]}", mesure: [{P["mesure"][0]}, {P["mesure"][1]}], levee: {lev / Q:g}, ton: {P["ton"]}, tempo: {P["tempo"]}, fin: {P["fin"] / Q:g}, n: {nb},{" ecrit: true," if P.get("ecrit") else ""} voix: [')
        for p, r, s, t0 in vx: T.append(f'    [{p}, {r}, "{s}"{f", {t0:g}" if t0 else ""}],')
        T.append("  ] },")
    T.append("];\n"); open(SORTIE, "w", encoding="utf8").write("\n".join(T)); print(os.path.getsize(SORTIE), "octets")
