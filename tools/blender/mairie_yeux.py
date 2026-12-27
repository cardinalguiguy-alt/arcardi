# mairie_yeux.py — LE HALL PAR LES YEUX (2026-12-27) : lu à la fin de `mairie.py` quand on lui demande `pano`, `maille` ou `gens`. Sur le modèle de la chambre des cloches (`clocher.py`), pour le même moteur (`nefMonde.js`).
#   pano[:0+3+7] : le tour complet depuis chaque point de `YEUX` (mairie.js) → pano-y<i>-<passe>.png ;   maille : le volume en triangles et le choix des points de vue → maille.npz, meilleurs.npz ;   gens : la lumière que reçoit quelqu'un → sondes.npz
import numpy as np
CACHES = ("muret_hall", "nord_coupe", "souche", "souches_"); FIXES = [g for g in G if g not in ANTE_ and g not in CACHES]; [voir(g, g in FIXES) for g in G]; YX = [Vector((x, H - y, z)) for x, y, z in PL["YEUX"]]; Q_ = VUES[0].split(":")[0]; QUELS = [int(i) for i in VUES[0].split(":")[1].split("+")] if ":" in VUES[0] else list(range(len(YX)))
if Q_ == "maille":
    from mathutils.bvhtree import BVHTree
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); MES, POSES, PAR = {}, [], {}
    def releve(o): ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); v = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); t = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t); m = (o.data.materials[0] or me.materials[0]).name; l = bool(len(me.polygons)) and me.polygons[0].use_smooth; ev.to_mesh_clear(); return v.reshape(-1, 3), t.reshape(-1, 3), m, l
    for g in FIXES:
        for o in G[g]:
            d = max(o.dimensions)
            if d < .055: continue      # un bouton de porte tient dans l'image peinte ; en triangles, il ne se verrait pas
            [setattr(q, "segments", 1) for q in o.modifiers if q.type == 'BEVEL']; k = o.data.name
            if k not in MES: MES[k] = releve(o)
            if len(MES[k][1]): POSES.append((k, np.array(o.matrix_world, np.float32)[:3])); PAR[g] = PAR.get(g, 0) + len(MES[k][1])
    print("MAILLE triangles", sum(PAR.values()), PAR, "moules", len(MES), "poses", len(POSES), flush=True)
    noms = {k: i for i, k in enumerate(MES)}; np.savez(os.path.join(OUT, "maille.npz"), moules=np.array([(v, t, m, l) for v, t, m, l in MES.values()], dtype=object), poses=np.array([noms[k] for k, _ in POSES]), mat=np.array([q for _, q in POSES]))
    VV, TT, n0 = [], [], 0
    for k, mw in POSES: v, t = MES[k][0], MES[k][1]; VV.append(v @ mw[:, :3].T + mw[:, 3]); TT.append(t + n0); n0 += len(v)
    arbre = BVHTree.FromPolygons(np.concatenate(VV).tolist(), np.concatenate(TT).tolist()); DIRS = [Vector((math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)) for z, a in ((-.95 + 1.9 * (i + .5) / 260, i * 2.399963) for i in range(260))]; GX, GY, C_, bilan = [14 + 2 * i for i in range(9)], [18 + 2 * j for j in range(9)], [], []
    for y in GY:
        for x in GX:
            u, v = x - CX, (H - y) - CY; d = math.hypot(u, v); f = min(1, 8.2 / max(d, .01)); o = Vector((CX + u * f, CY + v * f, 1.9))
            if abs(o.x - CX) < 3.4 and abs(o.y - CY) < 2.6: o = Vector((CX + (3.6 if u >= 0 else -3.6), o.y, 1.9))      # au milieu, c'est la maquette : on n'y est jamais
            B_ = np.zeros((260, len(YX)), np.float32)
            for i, d in enumerate(DIRS):
                P_, N_, _, dist = arbre.ray_cast(o, d)
                if P_ is None or dist < .05: B_[i] = 1; continue
                e = max(.05, abs(N_.dot(d))) / dist ** 2
                for j, q in enumerate(YX):
                    w = P_ - q; l = w.length; c = abs(N_.dot(w)) / l
                    if arbre.ray_cast(q, w / l, l - .08 - .01 * l)[0] is None: B_[i, j] = min(1.0, math.sqrt(max(.02, c) / l ** 2 / e))
            choix, m, V_ = [], np.zeros(260, np.float32), np.where(B_ > 0, .6 + .4 * B_, 0)
            for _ in range(4): g_ = np.maximum(V_, m[:, None]).sum(0); g_[choix] = -1; j = int(np.argmax(g_)); choix.append(j); m = np.maximum(m, V_[:, j])
            C_.append(choix); bilan.append(float((m <= 0).mean()))
    np.savez(os.path.join(OUT, "meilleurs.npz"), gx=GX, gy=GY, c=np.array(C_)); print("REGARD trous : moyenne", round(100 * sum(bilan) / len(bilan), 1), "%, au pire", round(100 * max(bilan), 1), "%", flush=True); sys.exit(0)
if Q_ == "gens":
    GX, GY, GZ = [14 + 1.6 * i for i in range(11)], [18 + 1.6 * j for j in range(11)], [.95, 1.75]; bm = bmesh.new()
    for z in GZ:
        for y in GY:
            for x in GX: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.03, matrix=Matrix.Translation((x, H - y, z)))
    me = bpy.data.meshes.new("sondes"); bm.to_mesh(me); [setattr(q, "use_smooth", True) for q in me.polygons]; so = bpy.data.objects.new("sondes", me); S.objects.link(so); m = bpy.data.materials.new("sonde"); m.use_nodes = True; bs = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (1, 1, 1, 1); bs.inputs['Roughness'].default_value = 1; me.materials.append(m)
    ca = me.color_attributes.new("l", 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = ca; me.attributes.active_color_name = "l"; bpy.ops.object.select_all(action='DESELECT'); so.select_set(True); bpy.context.view_layer.objects.active = so; sc.render.bake.target = 'VERTEX_COLORS'; sc.cycles.samples = 160; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 6; N0 = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("normal", N0); out = {"nor": N0.reshape(-1, 3)[:42], "gx": np.array(GX), "gy": np.array(GY), "gz": np.array(GZ)}
    for passe in ("jour", "nuit"): allume("coupole", passe); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); L_ = np.zeros(len(me.vertices) * 4, np.float32); me.color_attributes["l"].data.foreach_get("color", L_); out[passe] = L_.reshape(-1, 4)[:, :3].reshape(len(GZ), len(GY), len(GX), 42, 3); print("PANO lumière", passe, float(out[passe].mean()), flush=True)
    np.savez(os.path.join(OUT, "sondes.npz"), **out); sys.exit(0)
cd = bpy.data.cameras.new("Pano"); co = bpy.data.objects.new("Pano", cd); S.objects.link(co); sc.camera = co; cd.type = 'PANO'
for q in (cd, getattr(cd, "cycles", None)):
    try: q.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pass
sc.render.film_transparent = False; sc.render.pixel_aspect_x = 1.0; sc.render.resolution_x, sc.render.resolution_y = FIN, FIN // 2; co.rotation_euler = (math.pi / 2, 0, math.radians(-90)); sc.render.use_persistent_data = True      # l'est au milieu de l'image, le sud à sa droite : ce que lit le moteur
for passe in PASSES:
    allume("coupole", passe)
    for i in QUELS: co.location = YX[i]; sc.render.filepath = os.path.join(OUT, f"pano-y{i}-{passe}.png"); bpy.ops.render.render(write_still=True); print("PANO", i, passe, "OK", flush=True)
sys.exit(0)
