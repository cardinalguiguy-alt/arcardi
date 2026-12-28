"""
 piscine_mini.py — LA PISCINE DE LA VILLE EN MINIATURE (2026-12-28). Guillaume : « la piscine aussi [doit ressembler] si elle est déjà construite, mais le bâtiment de la piscine est logiquement plus haut que les maisons ».
 Le VRAI bâtiment (`piscine.py`, étape 6), allégé, sa lumière cuite dans une image par jeu de couleurs. Le jeu le pose sur la table (`mairieYeux.js`) quand la piscine est finie, aux couleurs choisies chez le maire.
 USAGE : PISCINE_COULEUR=<rien|corail|minuit> blender -b -P tools/blender/piscine_mini.py -- <dossier>     → mini-<couleur>.png (jour), mini-<couleur>-nuit.png ; et, sans couleur, mini.npz (la forme : en cases, l'origine au coin sud-ouest)
 PUIS : python3 tools/build-piscine-mini.py <dossier>
"""
import sys, os, math, bpy, bmesh, numpy as np
D = sys.argv[sys.argv.index("--") + 1]; ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI); COUL = os.environ.get("PISCINE_COULEUR", "")
sys.argv = sys.argv[:sys.argv.index("--") + 1] + [D, "6", "20", "16"]; import piscine as Q
sc, cam = Q.scene(); Q.MATS.clear(); Q.ID.clear(); [bpy.data.materials.remove(m) for m in list(bpy.data.materials)]; Q.palette(); Q.construire(6)
L = [o for o in sc.objects if o.type in ("MESH", "CURVE", "FONT")]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; [setattr(o.data, "resolution_u", 2) or setattr(o.data, "bevel_resolution", 0) for o in L if o.type == "CURVE"]
bpy.ops.object.convert(target='MESH'); L = [o for o in sc.objects if o.type == "MESH"]
for o in L:      # à cette taille, on ne garde d'une pièce fine que ce qui se voit
    n = len(o.data.polygons); o.data.materials and [setattr(s, "link", 'DATA') for s in o.material_slots]
    if n > 400: m = o.modifiers.new("d", 'DECIMATE'); m.ratio = max(.12, 260 / n)
[o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); ob = bpy.context.object; me = ob.data
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); noms = [m.name if m else "" for m in me.materials]; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if noms[f.material_index].startswith("vitre")], context='FACES'); bm.to_mesh(me); bm.free(); print("FACES", len(me.polygons), noms, flush=True)      # le verre s'enlève : on voit les palmiers dedans
while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
me.uv_layers.new(name="cuit"); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0012); bpy.ops.object.mode_set(mode='OBJECT')
im = bpy.data.images.new("mini", 2048, 2048, float_buffer=True)
for m in me.materials:
    if m: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t
sc.cycles.samples = 48; sc.render.bake.margin = 6; f = sc.render.image_settings; setattr(f, 'media_type', 'IMAGE') if hasattr(f, 'media_type') else None; f.file_format = 'PNG'; f.color_mode = 'RGB'; f.color_depth = '8'; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0
def cuire(nom): bpy.ops.object.bake(type='COMBINED'); im.save_render(os.path.join(D, nom), scene=sc); print("CUIT", nom, "OK", flush=True)
cuire(f"mini-{COUL or 'paquebot'}.png"); Q.nocturne(sc); Q.lustres(sc, 30, (1.0, .72, .38)); cuire(f"mini-{COUL or 'paquebot'}-nuit.png")
if not COUL:
    me.calc_loop_triangles(); T = np.array([t.loops for t in me.loop_triangles]).ravel(); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", v); v = v.reshape(-1, 3); lv = np.empty(len(me.loops), int); me.loops.foreach_get("vertex_index", lv); u = np.empty(len(me.loops) * 2); me.uv_layers["cuit"].data.foreach_get("uv", u); np.savez(os.path.join(D, "mini.npz"), p=v[lv][T], u=u.reshape(-1, 2)[T]); print("FORME", len(T) // 3, v.min(0), v.max(0), flush=True)
