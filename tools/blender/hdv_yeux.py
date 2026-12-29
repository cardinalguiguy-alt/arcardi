# hdv_yeux.py — L'HÔTEL DE VILLE PAR LES YEUX (2026-12-28) : lu à la fin de `hdv.py` quand on lui demande `oeil:<quoi>[:<lieu>+<lieu>]`. Pour le moteur de la cathédrale (`nefMonde.js`), LIEU PAR LIEU (`REGARDS`, mairie.js) : chacun a son volume et ses points de vue.
#   oeil:vitres[:lieux]   où sont les carreaux, pour les teinter la nuit → vitres-y<i>.png
#   oeil:pano[:lieux]   le tour complet depuis chaque point → pano-y<i>-<passe>.png (i : le rang dans la liste de TOUS les points) ;   oeil:maille[:lieux]   le volume de ce qu'on y voit → maille-<lieu>.npz, meilleurs-<lieu>.npz ;   oeil:gens[:lieux]   la lumière que reçoit quelqu'un → sondes-<lieu>.npz
# ⚠️ Un lieu n'emporte que ce qu'on VOIT depuis ses points (des rayons le disent) : tout le bâtiment pèserait vingt mégaoctets et la vue ramerait.
import numpy as np, time
from mathutils.bvhtree import BVHTree
quoi, _, qui = reste.partition(":"); RG = PL["REGARDS"]; LIEUX_ = qui.split("+") if qui else [l for l in RG if quoi in ("pano", "vitres") or not RG[l].get("de")]; FAUX = ("muret_", "nord_coupe", "souche", "apercu", "tambour_muret", "rien"); OUI = [g for g in G if not g.startswith(FAUX)]
RANG = {}; n_ = 0
for l_, r_ in RG.items(): RANG[l_] = list(range(n_, n_ + len(r_["y"]))); n_ += len(r_["y"])
for g, L in G.items(): [(setattr(o, "hide_render", g not in OUI), setattr(o, "visible_camera", True)) for o in L]
CACHES = set(o for g, L in G.items() for o in L if o.data and getattr(o.data, "materials", None) and o.data.materials and o.data.materials[0] and (o.data.materials[0].name.startswith("rien") or (o.data.materials[0].name == "coupe" and g.startswith(("colonne", "tour_", "haut_", "arcade", "galerie", "fond_", "murs_"))))); [setattr(o, "hide_render", True) for o in CACHES]      # les caches de la vue du dessus trouent l'image : par les yeux, ce serait un mur noir
bpy.context.view_layer.update(); BO = {o: np.array([tuple(o.matrix_world @ Vector(c)) for c in o.bound_box]) for g in OUI for o in G[g] if o not in CACHES}
_vus = {}      # ⚠️ deux objets au même endroit (une colonne bâtie avec son arcade, et une autre pour la vue du dessus) se font de l'ombre l'un à l'autre : leurs faces sortent noires. On n'en garde qu'un.
for o, b in list(BO.items()):
    k = (tuple(np.round(np.concatenate([b.min(0), b.max(0)]), 2)), o.data.materials[0].name if getattr(o.data, "materials", None) and o.data.materials and o.data.materials[0] else "")
    if k in _vus: o.hide_render = True; CACHES.add(o); del BO[o]
    else: _vus[k] = o
print("DOUBLES", len(CACHES), flush=True)
def pres(lieu, marge):                                    # les objets qui touchent le lieu, élargi de `marge`
    x, w, y, h = RG[lieu]["b"]; x0, x1, y0, y1 = x - marge, x + w + marge, H - y - h - marge, H - y + marge; return [o for o, b in BO.items() if b[:, 0].max() > x0 and b[:, 0].min() < x1 and b[:, 1].max() > y0 and b[:, 1].min() < y1]
def eclaire(lieu, passe):
    d = RG[lieu]["d"]; lumiere(d, passe, lieu); [(bpy.data.objects.remove(o, do_unlink=True), LJ.remove(o)) for o in [o for o in LJ if o.data.type == 'AREA']]; nuit = passe == "nuit"; x, w, y, h = RG[lieu]["b"]; z = RG[lieu]["z"]
    e = RG[lieu].get("n" if nuit else "e", 1.0)
    if d not in ("jardin", "galerie"): o = lum('AREA', x + w / 2, H - y - h / 2, z + (13.6 if lieu == "hall" else RG[lieu].get("h", 6.2)), (w * h) * (1.1 if nuit else 5.2) * e, (1.0, .74, .46) if nuit else (1.0, .95, .87), shape='RECTANGLE', size=w * .7, size_y=h * .7)      # le jour qui tombe du plafond : ce que les fenêtres donneraient, sans leur grain
    if lieu == "hall": lum('AREA', 38, H - 119.8, 6.0, 126 * (1.0 if nuit else 3.6), (1.0, .74, .46) if nuit else (1.0, .95, .87), shape='RECTANGLE', size=9, size_y=5)      # 2026-12-29 — LE VESTIBULE, portes closes, n'avait aucune lumière : en 3D on entrait dans le noir en plein jour
    for v, (nx, ny) in {"hall": (38, 98), "escalier": (38, 72), "mariages": (10.75, 98), "conseil": (65.25, 98), "plans": (11, 72), "archives": (65, 72)}.items():      # les pièces d'à côté restent éclairées : par la porte, on voyait du noir
        if v != lieu and (v, lieu) != ("hall", "balcon") and abs(nx - x - w / 2) < 40 and abs(ny - y - h / 2) < 42: q = lum('AREA', nx, H - ny, 13.2 if v == "hall" else 14.4 if v == "escalier" else 6.4, RG[v]["b"][1] * RG[v]["b"][3] * (1.0 if nuit else 4.0) * RG[v].get("e", 1.0), (1.0, .74, .46) if nuit else (1.0, .95, .87), shape='RECTANGLE', size=RG[v]["b"][1] * .7, size_y=RG[v]["b"][3] * .7)
sc.render.film_transparent = False
if quoi == "maille":
    dg = bpy.context.evaluated_depsgraph_get()
    for o in BO: [setattr(q, "segments", 1) for q in o.modifiers if q.type == 'BEVEL']
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); MES = {}
    def releve(o): ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); v = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); t = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); m = o.data.materials[0].name if o.data.materials and o.data.materials[0] else "creme"; l = bool(len(me.polygons)) and me.polygons[0].use_smooth; ev.to_mesh_clear(); return v.reshape(-1, 3), t.reshape(-1, 3), m, l
    for lieu in LIEUX_:
        t0 = time.time(); R0 = RG[lieu]; O_ = []
        # 2026-12-28 : du palier on regarde l'escalier d'en bas, de la galerie le jardin, du balcon le hall : leurs points de vue servent aussi, sinon la rampe d'en haut se peignait sur le sol d'en bas
        AUSSI = {"palier": ["escalier", "volees"], "escalier": ["palier", "volees"], "galerie": ["jardin"], "balcon": ["hall"]}.get(lieu, []); YX = [Vector((x, H - y, z)) for l_ in [lieu] + AUSSI for x, y, z in RG[l_]["y"]]; RANGS = [i for l_ in [lieu] + AUSSI for i in RANG[l_]]; NP = len(R0["y"])
        for o in pres(lieu, 26):
            if max(o.dimensions) < .055: continue
            k = o.data.name
            if k not in MES: MES[k] = releve(o)
            if len(MES[k][1]): O_.append(o)
        VV, TT, QUI, n0 = [], [], [], 0
        for i, o in enumerate(O_): v, t = MES[o.data.name][:2]; w = np.array(o.matrix_world, np.float32); VV.append(v @ w[:3, :3].T + w[:3, 3]); TT.append(t + n0); QUI.append(np.full(len(t), i, np.int32)); n0 += len(v)
        QUI = np.concatenate(QUI); arbre = BVHTree.FromPolygons(np.concatenate(VV).tolist(), np.concatenate(TT).tolist()); vus = np.zeros(len(O_), np.int32); N_ = 9000
        for o in YX:
            for i in range(N_):
                z = -1 + 2 * (i + .5) / N_; a = i * 2.399963; s = math.sqrt(1 - z * z); f = arbre.ray_cast(o, Vector((math.cos(a) * s, math.sin(a) * s, z)))[2]
                if f is not None: vus[QUI[f]] += 1
        # 2026-12-28 : et ce qu'on voit en MARCHANT : par une porte, d'un pas de côté, un mur qu'aucun point de vue n'avait vu manquait, et l'on voyait le vide, brun
        for gx_ in np.arange(R0["b"][0] + 1, R0["b"][0] + R0["b"][1], 2.0):
            for gy_ in np.arange(R0["b"][2] + 1, R0["b"][2] + R0["b"][3], 2.0):
                o = Vector((gx_, H - gy_, R0["z"] + 1.95))
                for i in range(1400):
                    z = -1 + 2 * (i + .5) / 1400; a = i * 2.399963 + gx_ * 1.7 + gy_ * 2.3; s = math.sqrt(1 - z * z); f = arbre.ray_cast(o, Vector((math.cos(a) * s, math.sin(a) * s, z)))[2]
                    if f is not None: vus[QUI[f]] += 1
        for i, o in enumerate(O_):      # un petit objet proche peut passer entre les rayons : on le vise
            if vus[i]: continue
            c = Vector(BO[o].mean(0))
            for q in YX:
                w = c - q; l = w.length
                if l < 22 and max(o.dimensions) / l > .012:
                    h_ = arbre.ray_cast(q, w / l, l + .5)
                    if h_[2] is not None and (QUI[h_[2]] == i or h_[3] > l - max(o.dimensions) * .6): vus[i] = 1; break
        G_ = [o for i, o in enumerate(O_) if vus[i]]; K = list(dict.fromkeys(o.data.name for o in G_)); noms = {k: i for i, k in enumerate(K)}
        np.savez(os.path.join(OUT, f"maille-{lieu}.npz"), moules=np.array([MES[k] for k in K], dtype=object), poses=np.array([noms[o.data.name] for o in G_]), mat=np.array([np.array(o.matrix_world, np.float32)[:3] for o in G_]))
        DIRS = [Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)) for z, a in ((-.95 + 1.9 * (i + .5) / 200, i * 2.399963) for i in range(200))]; x, w, y, h = R0["b"]; pas = 2; GX, GY = [x + 1 + pas * i for i in range(max(1, int(w // pas)))], [y + 1 + pas * j for j in range(max(1, int(h // pas)))]; C_, bilan = [], []; z0 = R0["z"]
        for y_ in GY:
            for x_ in GX:
                o = Vector((x_, H - y_, z0 + 1.95)); B_ = np.zeros((200, len(YX)), np.float32)
                for i, d in enumerate(DIRS):
                    P_, Nn, _, dist = arbre.ray_cast(o, d)
                    if P_ is None or dist < .05: B_[i] = 1; continue
                    e = max(.05, abs(Nn.dot(d))) / dist ** 2
                    for j, q in enumerate(YX):
                        v = P_ - q; l = v.length; c = abs(Nn.dot(v)) / l
                        if arbre.ray_cast(q, v / l, l - .08 - .01 * l)[0] is None: B_[i, j] = min(1.0, math.sqrt(max(.02, c) / l ** 2 / e))
                choix, m, V_ = [], np.zeros(200, np.float32), np.where(B_ > 0, .6 + .4 * B_, 0); V_[:, NP:] *= .8
                for _ in range(4):
                    g_ = np.maximum(V_, m[:, None]).sum(0); g_[choix] = -1; j = int(np.argmax(g_)); choix.append(j if len(choix) < len(YX) else choix[0]); m = np.maximum(m, V_[:, j])
                C_.append([RANGS[j] for j in choix]); bilan.append(float((m <= 0).mean()))
        np.savez(os.path.join(OUT, f"meilleurs-{lieu}.npz"), gx=GX, gy=GY, c=np.array(C_)); print("MAILLE", lieu, "OK triangles", sum(len(MES[o.data.name][1]) for o in G_), "objets", len(G_), "/", len(O_), "moules", len(K), "trous", round(100 * sum(bilan) / len(bilan), 1), "% au pire", round(100 * max(bilan), 1), "%", round(time.time() - t0), "s", flush=True)
    sys.exit(0)
if quoi == "gens":
    for lieu in LIEUX_:
        x, w, y, h = RG[lieu]["b"]; z0 = RG[lieu]["z"]; nx, ny = max(2, round(w / 2)), max(2, round(h / 2)); GX, GY, GZ = [x + w * (i + .5) / nx for i in range(nx)], [y + h * (j + .5) / ny for j in range(ny)], [z0 + .95, z0 + 1.75]; bm = bmesh.new()
        for z in GZ:
            for q in GY:
                for p in GX: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.03, matrix=Matrix.Translation((p, H - q, z)))
        me = bpy.data.meshes.new("sondes"); bm.to_mesh(me); [setattr(q, "use_smooth", True) for q in me.polygons]; so = bpy.data.objects.new("sondes", me); S.objects.link(so); m = bpy.data.materials.new("sonde"); m.use_nodes = True; bs = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (1, 1, 1, 1); bs.inputs['Roughness'].default_value = 1; me.materials.append(m)
        ca = me.color_attributes.new("l", 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = ca; me.attributes.active_color_name = "l"; bpy.ops.object.select_all(action='DESELECT'); so.select_set(True); bpy.context.view_layer.objects.active = so; sc.render.bake.target = 'VERTEX_COLORS'; sc.cycles.samples = 128; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 6; N0 = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("normal", N0); out = {"nor": N0.reshape(-1, 3)[:42], "gx": np.array(GX), "gy": np.array(GY), "gz": np.array(GZ)}
        for passe in ("jour", "nuit"): eclaire(lieu, passe); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); L_ = np.zeros(len(me.vertices) * 4, np.float32); me.color_attributes["l"].data.foreach_get("color", L_); out[passe] = L_.reshape(-1, 4)[:, :3].reshape(len(GZ), len(GY), len(GX), 42, 3); print("GENS", lieu, passe, "OK", float(out[passe].mean()), flush=True)
        np.savez(os.path.join(OUT, f"sondes-{lieu}.npz"), **out); bpy.data.objects.remove(so, do_unlink=True)
    sys.exit(0)
if quoi == "toit":      # 2026-12-28 : LA VILLE EN MINIATURE VUE D'APLOMB. Les panoramas ne la voient que de biais : ses pelouses et ses rues se lisaient en stries. → mini-ville.npz (tout ce qui y regarde vers le haut), mini-ville-<passe>.png ; puis `tools/build-mini-ville.py`
    MQ = PL["MAQUETTE"]; x0, y0, zt = MQ["x"] - MQ["l"] / 2, MQ["y"] - MQ["p"] / 2, MQ["z"]; dg = bpy.context.evaluated_depsgraph_get(); PT_ = []
    for o, b in BO.items():
        if b[:, 0].min() < x0 - .4 or b[:, 0].max() > x0 + MQ["l"] + .4 or H - b[:, 1].max() < y0 - .4 or H - b[:, 1].min() > y0 + MQ["p"] + .4 or b[:, 2].max() < zt or b[:, 2].min() > zt + 1: continue
        ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); v = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); t = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); ev.to_mesh_clear(); m = np.array(o.matrix_world, np.float32); w = v.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]; q = w[t.reshape(-1, 3)]; n = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        c = q.mean(1); r = (np.abs(n[:, 2]) > .25) & (n[:, 2] > 0) & (c[:, 2] > zt - .02) & (c[:, 0] > x0 + .03) & (c[:, 0] < x0 + MQ["l"] - .03) & (H - c[:, 1] > y0 + .03) & (H - c[:, 1] < y0 + MQ["p"] - .03); q = q[r].copy(); q[..., 1] = H - q[..., 1]; PT_.append(q)
    q = np.concatenate(PT_); np.savez(os.path.join(OUT, "mini-ville.npz"), p=q, cadre=np.array([x0, y0, MQ["l"], MQ["p"]])); print("TOIT triangles", len(q), "OK", flush=True)
    cd = bpy.data.cameras.new("Aplomb"); co = bpy.data.objects.new("Aplomb", cd); S.objects.link(co); sc.camera = co; cd.type = 'ORTHO'; cd.ortho_scale = MQ["l"]; cd.clip_start = .01; cd.clip_end = 5; co.location = (MQ["x"], H - MQ["y"], zt + 1.2); co.rotation_euler = (0, 0, 0); cd.shift_x = cd.shift_y = 0; sc.render.pixel_aspect_x = sc.render.pixel_aspect_y = 1.0; sc.render.resolution_x, sc.render.resolution_y = FIN, round(FIN * MQ["p"] / MQ["l"])
    for o, b in BO.items():      # la rampe dorée et ses montants : d'aplomb, ils s'imprimaient en double sur le bord
        if b[:, 0].min() > x0 - .4 and b[:, 0].max() < x0 + MQ["l"] + .4 and H - b[:, 1].max() > y0 - .4 and H - b[:, 1].min() < y0 + MQ["p"] + .4 and b[:, 2].max() > zt + .02 and (min(b[:, 0].max() - x0, x0 + MQ["l"] - b[:, 0].min(), H - b[:, 1].min() - y0, y0 + MQ["p"] - H + b[:, 1].max()) < .14 and (np.ptp(b, 0)[:2].max() > 2 or np.ptp(b, 0)[2] > .1) and o.data.materials and o.data.materials[0].name.startswith(("or", "laiton", "bois", "vitre", "verre"))): o.hide_render = True; print("RAMPE", o.name, o.data.materials[0].name, np.ptp(b, 0).round(2).tolist(), flush=True)
    for passe in PASSES: eclaire("hall", passe); sc.render.filepath = os.path.join(OUT, f"mini-ville-{passe}.png"); bpy.ops.render.render(write_still=True); print("TOIT", passe, "OK", flush=True)
    sys.exit(0)
cd = bpy.data.cameras.new("Pano"); co = bpy.data.objects.new("Pano", cd); S.objects.link(co); sc.camera = co; cd.type = 'PANO'
for q in (cd, getattr(cd, "cycles", None)):
    try: q.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pass
sc.render.pixel_aspect_x = 1.0; sc.render.resolution_x, sc.render.resolution_y = FIN, FIN // 2; co.rotation_euler = (math.pi / 2, 0, math.radians(-90)); sc.render.use_persistent_data = True      # l'est au milieu de l'image, le sud à sa droite : ce que lit le moteur
CHOIX = os.environ.get("POINTS", "").split()      # POINTS="39 45" : ces points-là seulement
UN = quoi == "un"                                          # `oeil:un:<lieux>` : le premier point seulement, pour juger la lumière
if quoi == "vitres":      # 2026-12-28 : OÙ SONT LES CARREAUX. Éclairées du dedans, les vitres claires restaient blanches en pleine nuit. Un tour de repérage, sans lumière (deux secondes par point) : rouge = la vitre donne dehors, vert = elle donne sur le jardin allumé ; `tools/build-mairie-yeux.py` teinte. → vitres-y<i>.png
    def uni(n, c): m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*c, 1); t.links.new(e.outputs[0], t.nodes.new("ShaderNodeOutputMaterial").inputs[0]); return m
    U_ = {"dehors": uni("u_dehors", (1, 0, 0)), "jardin": uni("u_jardin", (0, 1, 0)), "": uni("u_", (0, 0, 0))}; [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if o.type == 'LIGHT']; LJ.clear()
    for o, b in BO.items():
        if not getattr(o.data, "materials", None) or not o.data.materials: continue
        n = o.data.materials[0].name if o.data.materials[0] else ""; k = "" if not n.startswith(("vitre", "ciel_j", "verre_t")) and n != "ciel" else "jardin" if n == "ciel_j" and 60 < H - b[:, 1].mean() < 66 else "dehors"
        while len(o.material_slots) and o.material_slots[0].link != 'OBJECT': o.material_slots[0].link = 'OBJECT'      # deux objets peuvent partager un moule : la matière se pose sur l'objet
        o.material_slots[0].material = U_[k]
    sc.world.use_nodes = True; [setattr(q.inputs[1], "default_value", 0) for q in sc.world.node_tree.nodes if q.type == 'BACKGROUND']; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0; sc.view_settings.gamma = 1; sc.cycles.samples = 4; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; sc.render.film_transparent = False
    for lieu in LIEUX_:
        for i, (x, y, z) in zip(RANG[lieu], RG[lieu]["y"]):
            if CHOIX and str(i) not in CHOIX: continue
            co.location = (x, H - y, z); sc.render.filepath = os.path.join(OUT, f"vitres-y{i}.png"); bpy.ops.render.render(write_still=True); print("VITRES", i, "OK", flush=True)
    sys.exit(0)
for lieu in LIEUX_:
    for passe in PASSES:
        eclaire(lieu, passe)
        for i, (x, y, z) in list(zip(RANG[lieu], RG[lieu]["y"]))[:1 if UN and not CHOIX else None]:
            if CHOIX and str(i) not in CHOIX: continue
            f = os.path.join(OUT, f"{'essai' if UN else 'pano'}-y{i}-{passe}.png")
            if not UN and os.path.exists(f) and os.path.getsize(f) > 9999: continue
            co.location = (x, H - y, z); sc.render.filepath = f; bpy.ops.render.render(write_still=True); print("PANO", lieu, i, passe, "OK", flush=True)
sys.exit(0)
