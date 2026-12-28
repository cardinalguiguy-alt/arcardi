"""planche.py — LE MAIRE À SON BUREAU, trois dosages de style et huit expressions (2026-12-28, essai à juger par Guillaume ; rien n'est encore branché au jeu).
MPFB 2.0.18 (Blender 5.2, corps et muscles du visage en CC0) donne le corps ; tout le reste (dosage, pose, costume, mèches) est ici. Ordre, dans un dossier PERSO_SORTIE :
  blender -b -P tools/blender/perso/couds.py -- lantier B            le costume, simulation de tissu, 30 s
  blender -b -P tools/blender/perso/planche.py -- final lantier B large
  blender -b -P tools/blender/perso/planche.py -- final lantier B colere,agace,froid,las
(« essai » au lieu de « final » : petites images, pour régler.) ⚠️ Les gestes des sourcils (`EXPR`, 3e colonne) comptent plus que les muscles : sans eux, la colère se lisait comme de la lassitude."""
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import maire as M, scene as N, corps as K, tetes as Q, numpy as np, bpy, math, pickle, time
from mathutils import Vector
S=M.S; ESSAI=quoi_=='essai' if (quoi_:=sys.argv[-4]) else False; qui,dos,quoi=sys.argv[-3:]
# (muscles, tête, sourcils gauche et droit : ce que monte le bout du nez, ce que monte la queue, en mm)
EXPR={"colere":({"browDown":1.5,"noseSneer":1.1,"eyeSquint":.55,"eyeWide":.55,"mouthPress":.8,"mouthFrown":1.3,"cheekSquint":.3},(.10,0,0),((-8,3.5),(-8,3.5))),
"agace":({"browDown":1.0,"eyeSquint":.8,"mouthPress":.7,"mouthDimpleLeft":1.2,"mouthLeft":.8,"mouthFrownRight":.8},(-.02,-.16,.05),((-5,1.),(-5,0))),
"froid":({"eyeBlink":.30,"browDown":.3,"mouthPress":.8,"mouthFrown":.45,"mouthRollLower":.4},(-.11,0,0),((-2,-1),(-2,-1))),
"las":({"eyeBlink":.52,"browInnerUp":1.1,"mouthFrown":1.1,"mouthShrugLower":.5},(.10,.05,-.13),((4.5,-5),(4.5,-5))),
"doute":({"browOuterUpRight":1.7,"browInnerUp":.2,"browDownLeft":1.3,"eyeSquintLeft":.9,"eyeWideRight":.7,"mouthRight":.9,"mouthShrugUpper":.5,"mouthFrownLeft":.9},(-.02,.12,.12),((-6,-1),(4,7.5))),
"ecoute":({"browInnerUp":.7,"browOuterUp":.8,"eyeWide":.65,"mouthSmile":.35},(.05,-.03,-.13),((3,3),(3,3))),
"chaleur":({"mouthSmile":1.35,"cheekSquint":1.0,"eyeSquint":.35,"browOuterUp":.4,"mouthDimple":.4},(.0,.02,.07),((2.5,1),(2.5,1))),
"gagne":({"mouthSmile":1.45,"jawOpen":.62,"mouthUpperUp":.5,"cheekSquint":1.2,"eyeSquint":.3,"browOuterUp":1.0,"browInnerUp":.5},(-.14,0,-.05),((5,5),(5,5)))}
GAIN={"A":.85,"B":1.0,"C":1.15,"D":1.0}
if dos=="D": EXPR["colere"]=({"browDown":1.2,"cheekPuff":.95,"mouthPucker":.45,"mouthFrown":.9,"eyeWide":.45,"eyeSquint":.15},(.08,0,0),((-7,3),(-7,3)))      # il boude, il ne menace pas
if dos=="D": EXPR["gagne"]=({"mouthSmile":1.15,"jawOpen":.42,"cheekSquint":.55,"browOuterUp":.8,"browInnerUp":.7,"eyeWide":.25},(-.08,0,-.05),((4,4),(4,4))); EXPR["chaleur"]=({"mouthSmile":1.05,"cheekSquint":.5,"browInnerUp":.4,"browOuterUp":.4,"eyeWide":.25},(0,.02,.07),((3,1.5),(3,1.5)))
# LE STYLE C, CHOISI PAR GUILLAUME le 2026-12-28 : « écoute est magnifique et douce, mais chaleur est chelou à cause des paupières ». Donc : l'œil reste OUVERT partout (jamais eyeSquint et eyeBlink forts), l'humeur passe par les sourcils, la tête et la bouche
if dos=="C": GAIN["C"]=1.0; EXPR.update({
"colere":({"browDown":1.35,"noseSneer":.35,"eyeWide":.55,"cheekPuff":.55,"mouthPress":.5,"mouthFrown":1.1},(.09,0,0),((-8,3.5),(-8,3.5))),
"agace":({"browDown":.9,"eyeWide":.32,"mouthPress":.5,"mouthLeft":.6,"mouthFrown":1.15,"mouthShrugLower":.4},(-.02,-.15,.06),((-4.5,1),(-3,2.5))),
"froid":({"eyeBlink":.10,"browDown":.25,"mouthPress":.6,"mouthFrown":.5},(-.10,0,0),((-2,-1),(-2,-1))),
"las":({"eyeBlink":.24,"browInnerUp":1.1,"mouthFrown":1.0,"mouthShrugLower":.4},(.08,.05,-.14),((5,-4.5),(5,-4.5))),
"doute":({"browOuterUpRight":1.7,"browInnerUp":.2,"browDownLeft":1.0,"eyeSquintLeft":.35,"eyeWideRight":.75,"mouthRight":.8,"mouthShrugUpper":.4,"mouthFrownLeft":.7},(-.02,.12,.12),((-5,0),(4,8))),
"chaleur":({"browInnerUp":.6,"browOuterUp":.7,"eyeWide":.52,"mouthSmile":.95,"cheekSquint":.18},(.03,.02,.10),((3.5,2.5),(3.5,2.5))),
"gagne":({"browInnerUp":.7,"browOuterUp":.85,"eyeWide":.46,"mouthSmile":1.05,"jawOpen":.44,"cheekSquint":.20},(-.09,0,-.06),((5.5,5),(5.5,5)))})
def boite(x,y,z,l,p,h,m,b=.004):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(l,p,h); bpy.ops.object.transform_apply(scale=True); q=o.modifiers.new("b","BEVEL"); q.width=b; q.segments=3; o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(angle=.6); return o
def cyl(x,y,z,r,h,m,r2=None,b=.002): bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,vertices=48,location=(x,y,z)); o=bpy.context.object; q=o.modifiers.new("b","BEVEL"); q.width=b; q.segments=2; o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(angle=.6); return o
def bois(c,c2,ech=6):
    m=N.mat(c,.38); nt=m.node_tree; b=next(x for x in nt.nodes if x.type=="BSDF_PRINCIPLED"); w=nt.nodes.new("ShaderNodeTexNoise"); w.inputs["Scale"].default_value=ech; w.inputs["Detail"].default_value=6; mp=nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=(1,14,14); tc=nt.nodes.new("ShaderNodeTexCoord"); r=nt.nodes.new("ShaderNodeValToRGB"); l=nt.links; l.new(tc.outputs["Object"],mp.inputs[0]); l.new(mp.outputs[0],w.inputs["Vector"]); l.new(w.outputs[0],r.inputs[0]); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68
    for e,q in zip(r.color_ramp.elements,(c2,c)): e.color=(*Q.lin(q),1)
    l.new(r.outputs[0],b.inputs["Base Color"]); return m
def decor():
    B=bois((104,64,40),(66,38,24)); B2=bois((84,52,34),(54,32,21)); V=N.mat((52,92,74),.8); OR=N.mat((196,152,78),.32,metal=.9); CU=N.mat((74,40,28),.42); CV=N.mat((34,70,54),.5); PA=N.mat((238,230,210),.8); LT=N.mat((198,160,88),.25,metal=1)
    boite(0,1.35,1.6,6,.05,3.2,V,.001); boite(0,1.31,.5,6,.05,1.0,B2,.001); boite(0,1.29,1.02,6,.10,.05,B,.012)
    for x in np.arange(-2.6,2.7,.74): boite(x,1.28,.52,.52,.03,.62,B,.012)
    for x in np.arange(-2.6,2.7,1.04):
        for a,b,l,h in ((0,2.75,.80,.022),(0,1.25,.80,.022),(-.39,2.0,.022,1.52),(.39,2.0,.022,1.52)): boite(x+.52+a,1.315,b,l,.02,h,OR,.007)
    # le fauteuil : cuir capitonné, bois autour
    o=boite(0,.40,1.02,.62,.10,.86,CU,.05); boite(0,.455,1.02,.70,.05,.95,B,.03); boite(0,.10,.44,.62,.62,.12,CU,.04)
    for i in range(3):
        for j in range(4): bpy.ops.mesh.primitive_uv_sphere_add(radius=.011,location=((i-1)*.17,.352,.74+j*.18)); bpy.context.object.data.materials.append(LT)
    for sg in (1,-1): boite(sg*.36,.12,.68,.07,.50,.045,B,.02)
    # le bureau
    boite(0,-.60,.744,1.95,.86,.042,B,.010); boite(0,-.60,.40,1.75,.74,.64,B2,.006); boite(0,-.62,.7665,.98,.56,.004,CV,.002); 
    for a,b,l,p in ((0,-.905,.98,.006),(0,-.335,.98,.006),(.49,-.62,.006,.57),(-.49,-.62,.006,.57)): boite(a,b,.7675,l,p,.004,OR,.001)
    for i in range(5): o=boite(.60+.004*math.sin(i*2),-.62,.769+i*.003,.21,.297,.0026,PA,.0005); o.rotation_euler.z=.18+.05*math.sin(i*3)
    o=boite(-.02,-.78,.7705,.21,.297,.0015,PA,.0003); o.rotation_euler.z=-.06
    cyl(.60,-.60,.800,.030,.030,B); cyl(.60,-.60,.835,.013,.045,B); bpy.ops.mesh.primitive_uv_sphere_add(radius=.021,location=(.60,-.60,.868)); bpy.context.object.data.materials.append(B)
    # la lampe de banquier
    x,y=-.66,-.52; cyl(x,y,.776,.085,.022,LT,.075); cyl(x,y,.93,.009,.30,LT); VE=N.mat((24,92,62),.15); b=next(q for q in VE.node_tree.nodes if q.type=="BSDF_PRINCIPLED"); b.inputs["Emission Color"].default_value=(.05,.32,.16,1); b.inputs["Emission Strength"].default_value=.5
    a=np.linspace(-.1,math.pi+.1,24); L=[]; 
    for u in np.linspace(-1,1,16): r=.062*(1-.22*abs(u)**3); L.append(np.stack([np.full(24,x+u*.135),y-np.cos(a)*r,1.075+np.sin(a)*r*.75],1))
    import habits as H; N.ajoute("abat",np.concatenate(L),H.grille(16,24),VE,1,ep=.004)
    q=bpy.data.objects.new("lampe",bpy.data.lights.new("lampe","AREA")); q.data.energy=3.2; q.data.color=(1,.80,.52); q.data.shape="RECTANGLE"; q.data.size=.22; q.data.size_y=.07; q.location=(x,y,1.07); bpy.context.scene.collection.objects.link(q)
    # la lumière : une fenêtre à gauche, un reflet de la pièce, un liseré derrière
    for p,v,t,e,c in (((-2.3,-1.3,2.0),(0,-.1,1.15),1.3,95,(1,.945,.86)),((2.3,-1.6,1.6),(0,-.1,1.1),1.8,17,(.74,.86,1)),((1.5,1.15,2.5),(0,0,1.3),.6,42,(1,.84,.62)),((-1.0,-.2,2.9),(-.3,1.35,1.7),.9,26,(1,.88,.68))):
        q=bpy.data.objects.new("s",bpy.data.lights.new("s","AREA")); q.data.energy=e; q.data.color=c; q.data.size=t; q.location=p; q.rotation_euler=(Vector(v)-Vector(p)).to_track_quat("-Z","Y").to_euler(); bpy.context.scene.collection.objects.link(q)
    w=bpy.data.worlds.new("w"); sc=bpy.context.scene; sc.world=w; w.use_nodes=True; next(q for q in w.node_tree.nodes if q.type=="BACKGROUND").inputs[0].default_value=(.10,.095,.09,1)
    sc.render.engine="CYCLES"; sc.cycles.use_denoising=True; p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="METAL"; p.get_devices(); [setattr(d,"use",True) for d in p.devices]; sc.cycles.device="GPU"; sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Medium High Contrast"; sc.view_settings.exposure=.35; sc.render.use_persistent_data=True
if __name__=="__main__":
    N.propre(); t=time.time(); c=M.nait(qui); decor(); fixe=set(bpy.data.objects)
    L=[("neutre",(M.G.QUI[qui].get('neutre',M.NEUTRE),(0,0,0),((0,0),(0,0))))] if quoi=="large" else [(k,EXPR[k]) for k in quoi.split(",")]
    for nom,(ex,te,so) in L:
        G=GAIN[dos]; ex={**ex,"eyeWide":ex.get("eyeWide",0)+(M.G.QUI[qui].get("oeil",0) if quoi!="large" else 0)}; ex={k:w*(G if quoi!='large' else 1) for k,w in ex.items()}; so=tuple((a*.001*G,b*.001*G) for a,b in so)
        for o in set(bpy.data.objects)-fixe: bpy.data.objects.remove(o)
        c.style(M.dosage(qui,dos),ex); K.assis(c,tete=te); o0=c.monde("head",(c.oeil[0][0]+c.oeil[1][0])/2)
        h=float(o0[2]); dt=M.DOS[dos]["tete"]; cam=np.array([.30,-1.45,h+.03]) ; v=cam-o0; v/=np.linalg.norm(v)
        if dos in "CD": v=v*[.75 if dos=="C" else .55,1,1]
        if nom in("agace",): v=v+np.array([-.45,0,-.06])
        if nom=="las": v=v+np.array([.1,0,-.22])
        M.fait(c,dos,ex,False,**({'humeur':'neutre'} if nom=='neutre' else {}),tete=te,regard=tuple(v),sourcil=so)
        if quoi=="large": 
            N.rendu(S+f"{qui}-{dos}-large.png",(.42,-2.75,1.40),(0,-.10,1.045),62,(1400,1050),40); N.rendu(S+f"{qui}-{dos}-portrait.png",tuple(cam),(float(o0[0]),float(o0[1]),h-.045*dt),72/dt**.8,(900,900),40)
        else: N.rendu(S+f"{qui}-{dos}-{nom}.png",tuple(cam),(float(o0[0]),float(o0[1]),h-.010*dt),(165 if not ESSAI else 165)/dt**.9,(320,320) if ESSAI else (560,560),10 if ESSAI else 24)
    print("RENDU",dos,round(time.time()-t,1),flush=True)
