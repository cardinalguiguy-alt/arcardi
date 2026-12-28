"""crypte_porte.py — LA PORTE DE LA CRYPTE, DANS L'ÉGLISE (2026-12-28) : un petit arc plus vieux que le mur où il est pris, des marches qui descendent, une grille.
  Blender -b -P tools/blender/crypte_porte.py -- <dossier> <jour|nuit> <1 : brouillon, 0 : fini>
Rend `porte-<heure>.png` (la baie SANS sa grille, vue d'UN point : le jeu la reprojette sur un couloir simple, `cryptePorte.js`, et les marches tournent quand on marche) et `porte2d-<heure>.png` (la vue du jeu, grille comprise).
⚠️ `OEIL`, `TX`, `TY`, `VERS`, `RB`, `ZB`, `MARCHE`, `FOND` sont les mêmes dans `cryptePorte.js` : changer l'un sans l'autre fait glisser la pierre sur le volume.
Les pierres et les matières sont celles de `crypte.py`, dont on lit le début."""
import os, sys
_a = sys.argv[sys.argv.index("--") + 1:]; _d, _h, _b = _a[0], _a[1], len(_a) > 2 and _a[2] == "1"; sys.argv = sys.argv[:sys.argv.index("--") + 1] + [_d, _h, "64", "1", "salle"]
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "crypte.py")).read(); exec(compile(_s[:_s.index("# ── LE PLAN")], "crypte.py", "exec"))
OEIL_P, VERS, TX, TY = (0, -1.75, 1.55), (0, 0, 1.28), .50, .74; RB, ZB, MARCHE, FOND = .475, 1.40, (.30, .19), 3.30      # la baie : demi-largeur, naissance de l'arc ; la marche : profondeur, hauteur
OEIL = np.array([OEIL_P]); T = Tas(); G = Tas()
def bas(y): return 0. if y < .34 else -MARCHE[1] * (1 + math.floor((y - .34) / MARCHE[0]))
# l'encadrement : des piédroits de grosses pierres inégales, un arc de claveaux, à cinq centimètres du mur
for s in (-1, 1):
    z = 0
    while z < ZB - .02: h = min(R.uniform(.20, .37), ZB - z); h = ZB - z if ZB - z - h < .12 else h; l = R.choice((.17, .20, .25, .28)); G.bloc((s * (RB + l / 2), .12, z + h / 2), (l, .34 + R.uniform(-.012, .012), h - R.uniform(.012, .024)), (R.gauss(0, .008), R.gauss(0, .008), R.gauss(0, .012)), .022, .013, 1.2, fin=20); z += h
arc(G, (0, .12), 0, RB, ZB, .34, .23, 11); G.bloc((0, -.02, -.045), (1.42, .50, .12), usure=.05, bosse=.02, fin=20); G.pose("cadre", GROS)
# le passage : deux murs, des marches creusées par les pieds, une voûte qui descend avec elles
trou = lambda y, z: z < bas(y) - .35 or z > ZB + .1 - max(0, y - .3) * .55
for s in (-1, 1): mur(T, (s * (RB + .13), .27), (s * (RB + .13), FOND), -2.6, ZB + .15, .26, .20, .34, lambda u, z: trou(u + .27, z), vus=(1 if s > 0 else -1,), enduit=.9)
y = .34
while y < FOND: z = bas(y + .01); T.bloc((R.uniform(-.01, .01), y + MARCHE[0] / 2 + .02, z - .09), (RB * 2 + .06, MARCHE[0] + .05, .19), (R.gauss(0, .012), R.gauss(0, .014), 0), .045, .02, 1.3, fin=20); y += MARCHE[0]
y = .45
while y < FOND: arc(T, (0, y), 0, RB, ZB - max(0, y - .3) * .55, .33, .20, 9); y += .31
mur(T, (-.8, FOND), (.8, FOND), -2.6, 1.2, .3, .24, .40, None, vus=(-1,)); T.pose("pierres", PIERRE)
# la grille : du fer forgé à la main, donc jamais droit
def fer(p, q, r, n=10, k=7):
    p, q = np.array(p, float), np.array(q, float); t = np.linspace(0, 1, n + 1)[:, None]; P = p + (q - p) * t; P = P + np.stack([bruit(P, 2.2, 3), bruit(P, 2.2, 4), 0 * P[:, 0]], 1) * .005; d = (q - p) / np.linalg.norm(q - p); a = np.cross(d, (0, 1, 0) if abs(d[1]) < .8 else (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(d, a); V = []
    for i, c in enumerate(P): V += [c + (a * math.cos(2 * math.pi * j / k) + b * math.sin(2 * math.pi * j / k)) * r * (1 + .12 * fb(c[None], 20, 5)[0]) for j in range(k)]
    F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n) for j in range(k)]; GR.append(maille("fer", V, F, FER))
GR = []; YG = .10
for i in range(8): x = -RB + .055 + i * (2 * RB - .11) / 7; h = ZB + math.sqrt(max(0, RB ** 2 - x * x)) - .02; fer((x, YG, .03), (x, YG, h), .0125)
for z in (.12, .82, ZB): fer((-RB, YG - .012, z), (RB, YG - .012, z), .017)
GR.append(Tas()); GR[-1].bloc((RB - .15, YG - .035, .92), (.15, .05, .20), usure=.008, bosse=.004); GR[-1] = GR[-1].pose("serrure", FER)
def lum(ty, p, w, c, taille, vers=None): l = bpy.data.lights.new("l", ty); l.energy = w; l.color = c; (setattr(l, "size", taille) if ty == 'AREA' else setattr(l, "shadow_soft_size", taille)); o = bpy.data.objects.new("l", l); o.location = p; sc.collection.objects.link(o); (setattr(o, "rotation_euler", (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()) if vers else None)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
if NUIT: lum('AREA', (-1.6, -2.6, 2.4), 26, (1, .66, .36), 1.4, (0, 0, 1.1)); lum('POINT', (.3, 2.9, -1.1), 1.1, (.45, .60, 1.), .2)      # la nef et ses cierges devant ; au fond, presque rien
else: lum('AREA', (-1.3, -3.0, 3.6), 92, (1, .93, .82), 2.2, (0, 0, 1.0)); lum('POINT', (.24, 1.35, .95), 7.5, (1, .62, .28), .05); lum('POINT', (-.1, 2.85, -.55), 8, (1, .60, .26), .08)      # une lampe dans le passage, et la lueur de la salle, plus bas
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, "use", d.type != 'CPU') for d in pr.devices]; sc.cycles.device = 'GPU'; sc.cycles.samples = 24 if _b else 96; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.sample_clamp_indirect = 4; sc.render.film_transparent = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .6
cd = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", cd); sc.collection.objects.link(cam); sc.camera = cam; e = .5 if _b else 1; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
[setattr(o, "hide_render", True) for o in GR]; cam.location = OEIL_P; cam.rotation_euler = (Vector(VERS) - Vector(OEIL_P)).to_track_quat('-Z', 'Y').to_euler(); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.lens = 12 / TY; cd.clip_start = .02; sc.render.resolution_x, sc.render.resolution_y = int(1024 * e), int(2048 * e); sc.render.pixel_aspect_x = TX / TY * 2; sc.render.filepath = f"{D}/porte-{HEURE}.png"; bpy.ops.render.render(write_still=True)
# la vue du jeu : un point (x, y, z) se voit en (x, y + z), 96 points par case
[setattr(o, "hide_render", False) for o in GR]; ppm = 1.22 * 96 * e; cd.type = 'ORTHO'; cd.sensor_fit = 'HORIZONTAL'; cd.ortho_scale = 1.7; cam.rotation_euler = (math.radians(45), 0, 0); cam.location = (0, 1.05 / 2 - 6, 1.05 / 2 + 6); sc.render.resolution_x, sc.render.resolution_y = round(1.7 * ppm), round(2.5 * ppm); sc.render.pixel_aspect_x = math.sqrt(2); sc.render.filepath = f"{D}/porte2d-{HEURE}.png"; bpy.ops.render.render(write_still=True)
[setattr(o, "hide_render", not o.name.startswith("cadre")) for o in bpy.data.objects if o.type == 'MESH']; sc.cycles.samples = 8; sc.render.filepath = f"{D}/porte2d-masque.png"; bpy.ops.render.render(write_still=True); print("PORTE OK", flush=True); os._exit(0)
