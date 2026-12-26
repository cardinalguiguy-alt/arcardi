"""
 tools/blender/statues_visages.py — LA PLANCHE DES VISAGES (2026-12-26 ; Guillaume : « les visages des statues seront à vérifier, ils devront être soignés, pas moches »)
 Chaque statue sculptée (`statues.py`), la tête seule, de face et de trois quarts, peinte comme dans l'église, sous une lumière neutre : on juge un visage ici, pas dans une image de l'église où il fait quarante pixels.
 USAGE : blender -b -P tools/blender/statues_visages.py -- <dossier des statue-*.npz> <image.png> nom,nom,… [côté d'une case, 380]
"""
import bpy, math, os, sys
import numpy as np
from mathutils import Vector
A = sys.argv[sys.argv.index("--") + 1:]; DIR, SORT, NOMS = A[0], A[1], A[2].split(","); C = int(A[3]) if len(A) > 3 else 380
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; TEINTES = [("#f1e8d6",), ("#ecd0b2",), ("#e9e0cf",), ("#355a90",), ("#e2ab3f",), ("#8a6246",), ("#2f2018",), ("#f0e9dc",), ("#c98674",)]
def mat(i, h):
    m = bpy.data.materials.new(str(i)); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value = (*[(int(h[k:k + 2], 16) / 255) ** 2.2 for k in (1, 3, 5)], 1); b.inputs["Roughness"].default_value = .8; return m
MS = [mat(i, t[0]) for i, t in enumerate(TEINTES)]; k = .46
for j, nom in enumerate(NOMS):
    a = np.load(os.path.join(DIR, f"statue-{nom}.npz")); v, t, m = a["hv"], a["ht"], a["hm"]; garde = (v[t][:, :, 2].min(1) > 1.36); t, m = t[garde], m[garde]
    me = bpy.data.meshes.new(nom); me.from_pydata(v.tolist(), [], t.tolist()); [me.materials.append(q) for q in MS]; me.polygons.foreach_set("material_index", m.astype(np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(t), bool)); me.update()
    for l, az in enumerate((0, .65)): o = bpy.data.objects.new(nom, me); o.location = (j * k, 0, -l * k * 1.12); o.rotation_euler = (0, 0, az); sc.collection.objects.link(o)
n = len(NOMS); co = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(co); sc.camera = co; co.data.type = "ORTHO"; co.data.ortho_scale = max(n * k, 2.24 * k); co.location = ((n - 1) / 2 * k, -4, 1.72 - .56 * k); co.rotation_euler = (math.pi / 2, 0, 0)
for d, e, c in (((-.5, .75, -.75), 3.2, (1, .96, .9)), ((.8, .6, -.1), .7, (.8, .88, 1))): q = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); q.data.energy = e; q.data.color = c; q.data.angle = .15; q.rotation_euler = Vector(d).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(q)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; next(q for q in w.node_tree.nodes if q.type == "BACKGROUND").inputs[0].default_value = (.32, .30, .28, 1)
sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.use_denoising = True
try:
    p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "METAL"; p.get_devices(); [setattr(d, "use", True) for d in p.devices]; sc.cycles.device = "GPU"
except Exception: pass
sc.view_settings.view_transform = "Standard"; sc.render.resolution_x, sc.render.resolution_y = n * C, int(2.24 * C); sc.render.filepath = SORT; bpy.ops.render.render(write_still=True); print("VISAGES", n, "OK", flush=True)
