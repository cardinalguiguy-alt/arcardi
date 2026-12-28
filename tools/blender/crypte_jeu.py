# crypte_jeu.py — LA CRYPTE POUR LE JEU (2026-12-28) : lu à la fin de `crypte.py` quand on lui demande `yeux`, `maille`, `gens` ou `dessus`. Sur le modèle de l'hôtel de ville (`mairie_yeux.py`), pour le même moteur (`nefMonde.js`). Tout est en mètres ; `tools/build-crypte.py` passe en cases.
import os, time, bmesh
from mathutils import Matrix
MS = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials and o not in MOBILE and o.data.materials[0].name != "f"]; YM = [Vector(q) for q in PL["YEUX_M"]]
if VUE == "maille":
    from mathutils.bvhtree import BVHTree
    LOTS, VV, TT, n0 = [], [], [], 0
    for o in MS:
        m = o.data; n = o.data.materials[0].name; m.calc_loop_triangles(); v = np.zeros(len(m.vertices) * 3, np.float32); m.vertices.foreach_get("co", v); v = v.reshape(-1, 3) @ np.array(o.matrix_world, np.float32)[:3, :3].T + np.array(o.matrix_world, np.float32)[:3, 3]; t = np.zeros(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get("vertices", t); t = t.reshape(-1, 3)
        a = np.linalg.norm(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]), axis=1); t = t[a > 1e-7]; VV.append(v); TT.append(t + n0); n0 += len(v); lisse = o.name.split(".")[0] in ("tour", "tube", "voute", "dome", "boyau", "terre", "paroi", "eau", "fond"); c = np.floor((v[t].mean(1)[:, :2] + 40) / (4, 6)).astype(int); c = c[:, 0] * 100 + c[:, 1]
        for q in np.unique(c): f = t[c == q]; u, inv = np.unique(f, return_inverse=True); LOTS.append((v[u], inv.reshape(-1, 3), n, lisse))
    print("MAILLE triangles", sum(len(t) for t in TT), "lots", len(LOTS), {n: sum(len(q[1]) for q in LOTS if q[2] == n) for n in {q[2] for q in LOTS}}, flush=True); np.savez(f"{D}/maille.npz", moules=np.array(LOTS, dtype=object))
    # les cordes, leurs piquets, les échelles : des objets du jeu, éclairés par lui ; ceux qui se touchent n'en font qu'un
    B_ = []
    for o in MOBILE:
        m = o.data; m.calc_loop_triangles(); W_ = np.array(o.matrix_world, np.float32); v = np.zeros(len(m.vertices) * 3, np.float32); m.vertices.foreach_get("co", v); v = v.reshape(-1, 3) @ W_[:3, :3].T + W_[:3, 3]; t = np.zeros(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get("vertices", t); c = (v.min(0) + v.max(0)) / 2; n = o.data.materials[0].name; bois = n == "bois"
        g = next((q for q in B_ if q[1] == bois and math.hypot(q[0][0] - c[0], q[0][1] - c[1]) < (.6 if bois else .06)), None)
        if not g: g = [c, bois, []]; B_.append(g)
        g[2].append((n, v, t))
    np.savez(f"{D}/mobilier.npz", m=np.array([(g[0], g[2]) for g in B_], dtype=object)); print("MOBILIER", len(B_), "objets", sum(len(q[2]) // 3 for g in B_ for q in g[2]), "triangles", flush=True)
    arbre = BVHTree.FromPolygons(np.concatenate(VV).tolist(), np.concatenate(TT).tolist()); DIRS = [Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)) for z, a in ((-.95 + 1.9 * (i + .5) / 260, i * 2.399963) for i in range(260))]; P_ = 1.5; GX, GY, C_, bilan = [.75 + P_ * i for i in range(14)], [6.75 - P_ * j for j in range(17)], [], []
    for y in GY:
        for x in GX:
            u, w = x, y
            if y < -7.4:                                 # la rotonde et son escalier : une place au fond de la grille se rabat dans le rond
                d = math.hypot(x - RO[0], y - RO[1]); f = min(1, 4. / max(d, .01)); u, w = RO[0] + (x - RO[0]) * f, RO[1] + (y - RO[1]) * f
                if math.hypot(u - RO[0], w - RO[1]) < 1.7: a = math.atan2(w - RO[1], u - RO[0]); u, w = RO[0] + 1.8 * math.cos(a), RO[1] + 1.8 * math.sin(a)
            for a, b in COL:                             # jamais dans une pile
                e = 1.25 if (a, b) in FONDS else .45
                if max(abs(u - a), abs(w - b)) < e: u, w = a + (e if u >= a else -e), b + (e if w >= b else -e)
            o = Vector((u, w, 1.6 + (ZR if w < -LY - .3 else niveau(u, w)))); B_ = np.zeros((260, len(YM)), np.float32)
            for i, d in enumerate(DIRS):
                q, N_, _, dist = arbre.ray_cast(o, d)
                if q is None or dist < .05: B_[i] = 1; continue
                e = max(.05, abs(N_.dot(d))) / dist ** 2
                for j, k in enumerate(YM):
                    w_ = q - k; l = w_.length; c = abs(N_.dot(w_)) / max(l, 1e-4)
                    if arbre.ray_cast(k, w_ / l, l - .06 - .01 * l)[0] is None: B_[i, j] = min(1.0, math.sqrt(max(.02, c) / l ** 2 / e))
            choix, m, V_ = [], np.zeros(260, np.float32), np.where(B_ > 0, .6 + .4 * B_, 0)
            for _ in range(4): g_ = np.maximum(V_, m[:, None]).sum(0); g_[choix] = -1; j = int(np.argmax(g_)); choix.append(j); m = np.maximum(m, V_[:, j])
            C_.append(choix); bilan.append(float((m <= 0).mean()))
    np.savez(f"{D}/meilleurs.npz", gx=GX, gy=GY, c=np.array(C_)); print("REGARD trous : moyenne", round(100 * sum(bilan) / len(bilan), 1), "%, au pire", round(100 * max(bilan), 1), "%", flush=True); os._exit(0)
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, "use", d.type != 'CPU') for d in pr.devices]; sc.cycles.device = 'GPU'; sc.cycles.samples = ECH; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 4; sc.cycles.volume_bounces = 0; sc.cycles.transparent_max_bounces = 12; sc.cycles.sample_clamp_indirect = 4; sc.render.use_persistent_data = True; sc.render.film_transparent = False
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 1.32
if VUE == "gens":                                         # la lumière que reçoit quelqu'un, à deux hauteurs, sur toute la salle (comme mairie_yeux.py)
    GX, GY, GZ = [.75 + 1.5 * i for i in range(14)], [6.75 - 1.5 * j for j in range(17)], [.62, 1.42]; bm = bmesh.new()
    for z in GZ:
        for y in GY:
            for x in GX: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.03, matrix=Matrix.Translation((x, y, z + (ZR if y < -LY - .3 else niveau(x, y)))))
    me = bpy.data.meshes.new("sondes"); bm.to_mesh(me); [setattr(q, "use_smooth", True) for q in me.polygons]; so = bpy.data.objects.new("sondes", me); sc.collection.objects.link(so); m = bpy.data.materials.new("sonde"); m.use_nodes = True; bs = m.node_tree.nodes["Principled BSDF"]; bs.inputs['Base Color'].default_value = (1, 1, 1, 1); bs.inputs['Roughness'].default_value = 1; me.materials.append(m)
    ca = me.color_attributes.new("l", 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = ca; bpy.ops.object.select_all(action='DESELECT'); so.select_set(True); bpy.context.view_layer.objects.active = so; sc.render.bake.target = 'VERTEX_COLORS'; sc.cycles.samples = 160; sc.cycles.use_denoising = False; N0 = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("normal", N0)
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); L_ = np.zeros(len(me.vertices) * 4, np.float32); me.color_attributes["l"].data.foreach_get("color", L_); L_ = L_.reshape(-1, 4)[:, :3].reshape(len(GZ), len(GY), len(GX), 42, 3); print("GENS moyenne", float(L_.mean()), flush=True); np.savez(f"{D}/sondes.npz", nor=N0.reshape(-1, 3)[:42], gx=GX, gy=GY, gz=GZ, jour=L_); os._exit(0)
if VUE == "dessus":                                       # la vue du jeu : un point (x, y, z) se voit en (x, y + z). La lumière garde ses voûtes, l'œil ne les voit pas ; un tour de plus à un échantillon donne la place de chaque point
    for o in MS: o.visible_camera = o.name.split(".")[0] not in ("voute", "chaux", "dome", "arcs", "puits", "boyau")
    for o in MS: b_ = [o.matrix_world @ Vector(q) for q in o.bound_box]; z_, y_ = min(q.z for q in b_), max(q.y for q in b_); o.visible_camera = o.visible_camera and not (z_ > 2.4 or (y_ < -9 and z_ > .55))      # la chaux du puits et de la couronne s'appelle « joints », comme celle des murs
    x0, x1, v0, v1 = -1.2, 21.9, -18.6, 11.2; cd.type = 'ORTHO'; cd.sensor_fit = 'HORIZONTAL'; cd.ortho_scale = x1 - x0; cam.rotation_euler = (math.radians(45), 0, 0); cv = (v0 + v1) / 2; cam.location = ((x0 + x1) / 2, cv / 2 - 30, cv / 2 + 30); cd.clip_end = 200; sc.render.pixel_aspect_x = math.sqrt(2); ppm = 1.22 * 64 * LARG / 1000; sc.render.resolution_x, sc.render.resolution_y = round((x1 - x0) * ppm), round((v1 - v0) * ppm); sc.view_settings.exposure = 1.75
    sc.render.use_persistent_data = False; bpy.context.view_layer.use_pass_position = True; bpy.context.view_layer.update()      # avant le premier rendu : demandée après, la passe ne sort pas
    sc.render.filepath = f"{D}/dessus.png"; None if ECH == 1 else bpy.ops.render.render(write_still=True); print("DESSUS", sc.render.resolution_x, sc.render.resolution_y, flush=True)
    sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0; sc.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'; sc.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; sc.render.image_settings.color_depth = '32'; sc.render.image_settings.exr_codec = 'NONE'; sc.render.filepath = f"{D}/dessus.exr"; bpy.ops.render.render(write_still=True); print("CRYPTE OK", flush=True); os._exit(0)
# LES TOURS COMPLETS : l'est au milieu de l'image, le sud à sa droite (ce que lit le moteur)
cd.type = 'PANO'
for q in (cd, getattr(cd, "cycles", None)):
    try: q.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pass
cam.rotation_euler = (math.pi / 2, 0, math.radians(-90)); sc.render.resolution_x, sc.render.resolution_y = LARG, LARG // 2; [setattr(o, "visible_camera", False) for o in MOBILE]
if NUIT: [bpy.data.objects.remove(o) for o in MOBILE]; sc.cycles.max_bounces = 2; sc.cycles.diffuse_bounces = 0; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0; TORCHE.data.energy = float(os.environ.get("TORCHE", 72)); TORCHE.data.use_shadow = False      # à la main, plus bas que l'œil : le relief se creuse
for i in (QUELS if QUELS is not None else range(len(YM))):
    f = f"{D}/pano-y{i}-{HEURE}.png"
    if os.path.exists(f) and LARG >= 4096: continue      # on reprend où l'on s'était arrêté
    t0 = time.time(); cam.location = YM[i]; sc.render.filepath = f
    if NUIT: TORCHE.location = YM[i] - Vector((0, 0, .55))
    bpy.ops.render.render(write_still=True); print("PANO", i, HEURE, round(time.time() - t0), "s", flush=True)
print("CRYPTE OK", flush=True); os._exit(0)
