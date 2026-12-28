"""scene.py — matières, objets, rendu : la petite boîte à outils de tools/blender/perso (2026-12-28)"""
import bpy, math, numpy as np
from mathutils import Vector
def propre():
    bpy.ops.wm.read_factory_settings(use_empty=False)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    try: bpy.ops.preferences.addon_enable(module="bl_ext.user_default.mpfb")
    except Exception: pass
def mat(c,r=.5,sss=0,attr=None,lustre=0,metal=0,grain=None):
    m=bpy.data.materials.new("m"); m.use_nodes=True; nt=m.node_tree; b=next(x for x in nt.nodes if x.type=="BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value=(*[(x/255)**2.2 for x in c],1); b.inputs["Roughness"].default_value=r; b.inputs["Metallic"].default_value=metal
    if sss: b.inputs["Subsurface Weight"].default_value=sss; b.inputs["Subsurface Radius"].default_value=(1,.35,.2); b.inputs["Subsurface Scale"].default_value=.008
    if lustre: b.inputs["Sheen Weight"].default_value=lustre; b.inputs["Sheen Roughness"].default_value=.4
    if attr: a=nt.nodes.new("ShaderNodeVertexColor"); a.layer_name=attr; nt.links.new(a.outputs[0],b.inputs["Base Color"])
    return m
def ajoute(nom,v,f,m,sub=0,coul=None,ep=0):
    me=bpy.data.meshes.new(nom); me.from_pydata(np.asarray(v).tolist(),[],[tuple(int(i) for i in q) for q in f]); me.materials.append(m); me.polygons.foreach_set("use_smooth",np.ones(len(me.polygons),bool))
    if coul is not None: a=me.color_attributes.new("c","FLOAT_COLOR","POINT"); a.data.foreach_set("color",np.c_[coul,np.ones(len(coul))].ravel())
    o=bpy.data.objects.new(nom,me); bpy.context.scene.collection.objects.link(o)
    if ep: q=o.modifiers.new("e","SOLIDIFY"); q.thickness=ep; q.offset=-1
    if sub: q=o.modifiers.new("s","SUBSURF"); q.levels=q.render_levels=sub
    return o
def rendu(chemin,cam,vise,foc=50,taille=(900,900),ech=24,fond=(.32,.30,.28),lum=None):
    sc=bpy.context.scene; co=bpy.data.objects.new("c",bpy.data.cameras.new("c")); sc.collection.objects.link(co); sc.camera=co; co.data.lens=foc; co.data.clip_start=.02; co.location=cam; co.rotation_euler=(Vector(vise)-Vector(cam)).to_track_quat("-Z","Y").to_euler()
    if not any(o.type=="LIGHT" for o in sc.objects):
        for p,t,e,c in lum or (((-1.6,-1.5,2.3),1.1,62,(1,.93,.84)),((1.7,-1.2,1.5),1.2,14,(.75,.86,1)),((1.0,1.5,2.2),.7,55,(1,.86,.68))):
            q=bpy.data.objects.new("s",bpy.data.lights.new("s","AREA")); q.data.energy=e; q.data.color=c; q.data.size=t; q.location=p; q.rotation_euler=(Vector((0,-.15,1.1))-Vector(p)).to_track_quat("-Z","Y").to_euler(); sc.collection.objects.link(q)
        w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; next(q for q in w.node_tree.nodes if q.type=="BACKGROUND").inputs[0].default_value=(*fond,1)
        sc.render.engine="CYCLES"; sc.cycles.use_denoising=True; p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="METAL"; p.get_devices(); [setattr(d,"use",True) for d in p.devices]; sc.cycles.device="GPU"; sc.view_settings.view_transform="AgX"
    sc.cycles.samples=ech; sc.render.resolution_x,sc.render.resolution_y=taille; sc.render.filepath=chemin; bpy.ops.render.render(write_still=True)
