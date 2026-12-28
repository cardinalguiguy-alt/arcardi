# bureau_cuire.py — LA CUISSON DU BUREAU DU MAIRE (2026-12-28), lu par `bureau.py`. Deux planches : « salle » et « meubles ». Pour chacune, trois images : la couleur des matières (nette), la lumière (à demi-taille, longue), ce qui luit.
#   Séparées, la lumière se lisse sans salir le bois ni les livres ; `build-bureau.py` les réunit. ⚠️ Un métal cuit est noir (il n'a pas de couleur diffuse) : ici tout est mat, et c'est le jeu qui rend le poli.
def _fondre(noms, sortie):
    objs = [(n, o) for n in noms for o in G[n]]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for _, o in objs]; bpy.context.view_layer.objects.active = objs[0][1]
    bpy.ops.object.convert(target='MESH'); objs = [(n, o) for n in noms for o in G[n]]
    for n, o in objs:
        me = o.data; at = me.attributes.new("part", 'INT', 'FACE'); at.data.foreach_set("value", [sortie.index(n) if n in sortie else 0] * len(me.polygons))
        if not me.uv_layers: me.uv_layers.new(name="uv")
        me.uv_layers[0].name = "uv"
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for _, o in objs]; bpy.context.view_layer.objects.active = objs[0][1]; bpy.ops.object.join(); ob = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return ob
PLANCHES = {"salle": ["salle"], "meubles": ["meubles", "porte", "lampe", "tel", "dossiers", "visite"]}; SORTIE = ["salle", "meubles", "porte", "lampe", "tel", "dossiers", "visite"]; DATA = {}
#   ce qu'on voit de près prend plus de place sur la planche
PRES = {"salle": lambda c: 1.55 if c.y > 4.2 and abs(c.x) < 2.6 else (.62 if c.z > 3.6 or c.y < -1.6 else 1.0), "meubles": lambda c: 1.9 if abs(c.x) < 1.35 and 1.6 < c.y < 3.6 else (.85 if c.y < .3 else 1.0)}
OBS = {k: _fondre(v, SORTIE) for k, v in PLANCHES.items()}; sc.render.bake.margin = 3; sc.render.bake.use_clear = True; mats = {m for ob in OBS.values() for m in ob.data.materials}
for m in mats: b = m.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 0; [m.node_tree.links.remove(l) for l in list(b.inputs['Metallic'].links)]
def ranger(me, u, pres):
    # ⚠️ 2026-12-28 — LE RANGEMENT EST FAIT ICI, PAS PAR `pack_islands` : après nos changements d'échelle, il superposait des morceaux (400 000 points disputés : une porte tachée de rideau).
    #   Chaque morceau à l'échelle de sa vraie taille (× `pres`), jamais plus mince que 4 points (sinon une moulure sort noire), posé sur la grille, 2 points entre voisins ; en rangées, du plus haut au plus bas.
    n = len(u); lv = np.empty(n, int); me.loops.foreach_get("vertex_index", lv); np_ = len(me.polygons); st, nb = np.empty(np_, int), np.empty(np_, int); me.polygons.foreach_get("loop_start", st); me.polygons.foreach_get("loop_total", nb); ar = np.empty(np_); me.polygons.foreach_get("area", ar); ce = np.empty(np_ * 3); me.polygons.foreach_get("center", ce); ce = ce.reshape(-1, 3); fa = np.empty(n, int)
    for f in range(np_): fa[st[f]:st[f] + nb[f]] = f
    par = np.arange(np_); cle = {}
    def rac(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    q = np.round(u * 1e5).astype(np.int64)
    for f in range(np_):      # deux faces font un morceau si elles partagent une arête à la même place sur la planche
        a, m = st[f], nb[f]
        for i in range(m):
            x, y = a + i, a + (i + 1) % m; c = tuple(sorted(((lv[x], q[x, 0], q[x, 1]), (lv[y], q[y, 0], q[y, 1]))))
            if c in cle: par[rac(f)] = rac(cle[c])
            else: cle[c] = f
    R = np.array([rac(f) for f in range(np_)]); _, R = np.unique(R, return_inverse=True); K = R.max() + 1; I = R[fa]; x, y = u[:, 0], u[:, 1]; nx = np.arange(n) + 1; nx[st + nb - 1] = st; af = np.abs(np.bincount(fa, x * y[nx] - x[nx] * y, np_)) / 2
    A3, A2 = np.bincount(R, ar, K), np.bincount(R, af, K); C3 = np.stack([np.bincount(R, ar * ce[:, i], K) for i in range(3)], -1) / np.maximum(A3, 1e-12)[:, None]; e = np.sqrt(A3 / np.maximum(A2, 1e-14)) * np.array([pres(Vector(c)) for c in C3]); lo = np.full((K, 2), 1e9); hi = -lo; np.minimum.at(lo, I, u); np.maximum.at(hi, I, u); d = (hi - lo) * e[:, None]; t = d[:, 0] > d[:, 1]; w0, h0 = np.where(t, d[:, 1], d[:, 0]), np.where(t, d[:, 0], d[:, 1])
    def poser(S):
        w, h = np.maximum(np.ceil(w0 * S), 4).astype(int), np.maximum(np.ceil(h0 * S), 4).astype(int); X, Y = np.empty(K, int), np.empty(K, int); cx, cy, r = 2, 2, 0
        if w.max() > TAILLE - 4 or h.max() > TAILLE - 4: return None
        for i in np.lexsort((-w, -h)):
            if cx + w[i] > TAILLE - 2: cx = 2; cy += r + 2; r = 0
            if cy + h[i] > TAILLE - 2: return None
            X[i], Y[i] = cx, cy; r = max(r, h[i]); cx += w[i] + 2
        return X, Y, w, h
    a, b = 1.0, 3000.0
    for _ in range(18): m = (a + b) / 2; a, b = (m, b) if poser(m) else (a, m)
    X, Y, w, h = poser(a); v = (u - lo[I]) / np.maximum(hi - lo, 1e-9)[I]; v = np.where(t[I][:, None], np.stack([v[:, 1], 1 - v[:, 0]], -1), v); print("RANGÉ", K, "morceaux", round(1000 / a, 2), "mm par point", flush=True)
    return np.stack([(X[I] + v[:, 0] * w[I]) / TAILLE, (Y[I] + v[:, 1] * h[I]) / TAILLE], -1)
for k, ob in OBS.items():
    me = ob.data; print("PLANCHE", k, len(me.polygons), "faces", flush=True); me.uv_layers.new(name="cuit"); me.uv_layers["uv"].active_render = True; me.uv_layers.active = me.uv_layers["cuit"]
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.002); bpy.ops.object.mode_set(mode='OBJECT')
    n = len(me.loops); u = np.empty(n * 2); lay = me.uv_layers["cuit"].data; lay.foreach_get("uv", u); u = ranger(me, u.reshape(-1, 2), PRES[k]); lay.foreach_set("uv", u.ravel()); me.update(); lv = np.empty(n, int); me.loops.foreach_get("vertex_index", lv)
    # la forme : position, normale, place sur la planche, morceau, poli
    me.calc_loop_triangles(); T = np.array([t.loops[:] for t in me.loop_triangles]).ravel(); F = np.repeat([t.polygon_index for t in me.loop_triangles], 3); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", co); no = np.empty(n * 3); me.corner_normals.foreach_get("vector", no); uv = np.empty(n * 2); me.uv_layers["cuit"].data.foreach_get("uv", uv)
    mi = np.empty(len(me.polygons), int); me.polygons.foreach_get("material_index", mi); pa = np.empty(len(me.polygons), int); me.attributes["part"].data.foreach_get("value", pa); po = np.array([POLI.get(m.name, 0) for m in me.materials])
    DATA.update({k + "_p": co.reshape(-1, 3)[lv][T], k + "_n": no.reshape(-1, 3)[T], k + "_u": uv.reshape(-1, 2)[T], k + "_part": pa[F], k + "_poli": po[mi[F]]}); uvs = uv.reshape(-1, 2); ar = 0
    print("PLACE", k, float(uvs.min()), float(uvs.max()), "triangles", len(T) // 3, flush=True)
np.savez(os.path.join(OUT, "bureau.npz"), sortie=np.array(SORTIE), ancres=np.array([PARTS.get(s, (0, 0, 0)) for s in SORTIE], float), **DATA)
f = sc.render.image_settings; hasattr(f, "media_type") and setattr(f, "media_type", 'IMAGE')
def cuire(k, nom, t, spp, type_, **o):
    ob = OBS[k]; im = bpy.data.images.new(k + nom, t, t, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    for m in ob.data.materials: q = m.node_tree.nodes.get("CUIT") or m.node_tree.nodes.new('ShaderNodeTexImage'); q.name = "CUIT"; q.image = im; m.node_tree.nodes.active = q
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; ob.data.uv_layers.active = ob.data.uv_layers["cuit"]; sc.cycles.samples = spp; bpy.ops.object.bake(type=type_, uv_layer="cuit", **o); a = np.empty(t * t * 4, np.float32); im.pixels.foreach_get(a); np.save(os.path.join(OUT, f"{k}-{nom}.npy"), a.reshape(t, t, 4)[::-1, :, :3].astype(np.float16)); bpy.data.images.remove(im); print("CUIT", k, nom, "OK", flush=True)
for k in OBS: cuire(k, "couleur", TAILLE, 6, 'DIFFUSE', pass_filter={'COLOR'}); cuire(k, "luit", TAILLE, 1, 'EMIT'); cuire(k, "lumiere", TAILLE // 2, SPP, 'DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
