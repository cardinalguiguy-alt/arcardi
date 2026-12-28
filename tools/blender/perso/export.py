"""export.py — LES MAIRES VERS LE JEU (2026-12-28) : un fichier par maire, lu par `components/ferme/maireCorps.js`.
  blender -b -P tools/blender/perso/export.py -- <qui> <fichier de sortie>        (après couds.py, même PERSO_SORTIE)
Le corps est rendu DANS SA POSE ASSISE (la simulation du tissu y a fait ses plis) ; le jeu calcule la pose de repos de ses propres pivots sur les articulations écrites ici.
Contenu : en-tête JSON (articulations, pièces, étages), puis des nombres serrés : positions 16 bits, normales et couleurs 8 bits (ombre de contact calculée par Cycles, dans la couleur), quatre os par sommet,
et pour le visage dix formes (huit humeurs, l'œil fermé, la bouche ouverte), écrites seulement là où elles bougent. Le tout compressé (gzip), défait par le navigateur."""
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
QUI,OU=sys.argv[-2:]; sys.argv[-4:]=["final",QUI,"C","neutre"]
import planche as P, maire as M, scene as N, corps as K, habits as V, tetes as Q, numpy as np, bpy, json, gzip, struct, time
from mathutils import Vector
from mathutils.kdtree import KDTree
T0=time.time(); N.propre(); m0=V.meche; V.meche=lambda P,N_,l,e,nr=5:(lambda i:m0(np.asarray(P)[i],np.asarray(N_)[i],l,e,nr))(np.arange(len(P)) if len(P)>20 or len(P)<7 else np.round(np.linspace(0,len(P)-1,(len(P)+2)//2)).astype(int)); c=M.nait(QUI); n0=M.G.QUI[QUI].get("neutre",M.NEUTRE)
OS=["bassin","torse","cou","tete"]+[x+s for s in "LR" for x in ("bras","avant","tourne","main","d1a","d1b","d2a","d2b","d3a","d3b","d4a","d4b","d5a","d5b","cuisse","mollet")]; IX={n:i for i,n in enumerate(OS)}
def os_de(b):
    s=b[-1] if b[-2:-1]=="." else ""
    if b.startswith("neck"): return "cou"
    if b in("root","spine05") or b.startswith("pelvis"): return "bassin"
    if s and b.startswith("upperarm"): return "bras"+s
    if b.startswith("lowerarm01"): return "avant"+s
    if b.startswith("lowerarm02"): return "tourne"+s
    if b.startswith("finger"): return f"d{b[6]}{'a' if b[8]=='1' or (b[6]=='1' and b[8]=='2') else 'b'}{s}"
    if b.startswith("wrist") or b.startswith("metacarpal"): return "main"+s
    if b.startswith("upperleg"): return "cuisse"+s
    if b.startswith(("lowerleg","foot","toe")): return "mollet"+s
    if b.startswith(("spine","clavicle","shoulder","breast")): return "torse"
    return "tete"
def pieces(ex,te=(0,0,0),so=((0,0),(0,0))):      # tout ce qui est posé dans la scène, en sommets
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    M.fait(c,"C",ex,False,sourcil=so,tete=(0,0,0))
    dg=bpy.context.evaluated_depsgraph_get(); r={}
    for o in bpy.context.scene.collection.objects:
        if o.type!="MESH": continue
        nom=o.name.split(".")[0]
        for m in o.modifiers:
            if m.type=="SUBSURF" and nom not in ("cils",) : m.levels=0
            if m.type=="SOLIDIFY" and nom in("veste","gilet","chemise","pantalon"): m.use_rim_only=True      # l'épaisseur au bord seulement : l'envers se voit par la matière à deux faces
        dg.update(); me=o.evaluated_get(dg).to_mesh(); v=np.array(K.coords(me.vertices)); me.calc_loop_triangles(); t=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get("vertices",t); n=np.empty(len(v)*3); me.vertices.foreach_get("normal",n)
        a=me.color_attributes.get("c"); 
        if a: q=np.empty(len(v)*4,np.float32); a.data.foreach_get("color",q); q=q.reshape(-1,4)[:,:3]
        else: q=np.tile(np.array(next(x for x in o.data.materials[0].node_tree.nodes if x.type=="BSDF_PRINCIPLED").inputs["Base Color"].default_value)[:3],(len(v),1))
        r[o.name]=(v,t.reshape(-1,3),n.reshape(-1,3),q)
    return r
F0=pieces(n0); W0=np.zeros((len(c.sv),len(OS)))
for i,b in enumerate(c.os): W0[:,IX[os_de(b)]]+=c.W[:,i]
# l'ombre de contact : Cycles, par sommet, tout le monde fait de l'ombre à tout le monde
sc=bpy.context.scene; sc.render.engine="CYCLES"; p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="METAL"; p.get_devices(); [setattr(d,"use",True) for d in p.devices]; sc.cycles.device="GPU"; sc.cycles.samples=48; w=bpy.data.worlds.new("w"); sc.world=w; w.light_settings.distance=.22; sc.render.bake.target="VERTEX_COLORS"; AO={}
L_=[k for k in F0 if not k.startswith(("oeil","dents","nacre","boutons"))]; of=np.cumsum([0]+[len(F0[k][0]) for k in L_]); me=bpy.data.meshes.new("ao"); me.from_pydata(np.concatenate([F0[k][0] for k in L_]).tolist(),[],np.concatenate([F0[k][1]+o_ for k,o_ in zip(L_,of)]).tolist()); me.materials.append(N.mat((200,200,200))); me.polygons.foreach_set("use_smooth",np.ones(len(me.polygons),bool))
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
q=bpy.data.objects.new("ao",me); sc.collection.objects.link(q); me.color_attributes.active_color=me.color_attributes.new("ao","FLOAT_COLOR","POINT"); bpy.context.view_layer.objects.active=q; q.select_set(True); bpy.ops.object.bake(type="AO"); b=np.empty(len(me.vertices)*4,np.float32); me.color_attributes["ao"].data.foreach_get("color",b); b=np.clip(b.reshape(-1,4)[:,0],0,1)
AO={k:np.ones(len(F0[k][0])) for k in F0}; AO.update({k:b[a:a+len(F0[k][0])] for k,a in zip(L_,of)})
print("FAIT ombre",round(time.time()-T0,1),flush=True)
# les poids : lus sur le corps posé, au plus près
def poids(nom,v):
    b=nom.split(".")[0]
    if b in("oeil","dents","cils","cheveux","calotte","chignon","sourcils","moustache","barbe","lunettes"): w=np.zeros((len(v),len(OS))); w[:,IX["tete"]]=1; return w
    if b in("tresse","ruban"): nk=c.monde("neck01"); a=K.liss(nk[2]+.09,nk[2]-.04,v[:,2]) if False else 1-K.liss(nk[2]-.04,nk[2]+.09,v[:,2]); w=np.zeros((len(v),len(OS))); w[:,IX["torse"]]=a; w[:,IX["tete"]]=1-a; return w
    # ⚠️ 2026-12-28 — le bas de la veste et le ventre se lisent sur le corps AU REPOS : assis, l'avant-bras passe devant, et la veste partait avec lui dès qu'il croisait les bras
    if b in R0 or b in("reversG","reversD","col","poche","pochette","patte","raies","nacre") or b.startswith(("boutons","cocarde")):
        s_=b if b in R0 else "gilet" if b in("patte","boutons_g") else "chemise" if b in("raies","nacre") else "veste"; k=KDTree(len(R0[s_][1])); [k.insert(Vector(x),i) for i,x in enumerate(R0[s_][1])]; k.balance(); return np.array([REP[s_][k.find(Vector(x))[1]] for x in v])
    G="body" if b=="peau" else "helper-tights"; u=c.g[G]; q=c.peau(c.sv[u],c.W[u]); k=KDTree(len(u)); [k.insert(Vector(x),i) for i,x in enumerate(q)]; k.balance(); n=1 if b=="peau" else 6; w=np.zeros((len(v),len(OS)))
    for i,x in enumerate(v): r=k.find_n(Vector(x),n); g=np.array([1/(d+2e-3)**2 for _,_,d in r]); w[i]=(g[:,None]*W0[u[[j for _,j,_ in r]]]).sum(0)/g.sum()
    if b in("foulard","foulard_n","foulard_p","papillon","noeud","colchemise"): w[:,IX["torse"]]+=w[:,IX["cou"]]*.5+w[:,IX["tete"]]; w[:,IX["cou"]]*=.5; w[:,IX["tete"]]=0
    return w
import pickle; R0={k:p for k,p in pickle.load(open(M.S+f"habit-{QUI}-C.pkl","rb")).items() if not isinstance(p,list) and p[0] is not None}; CO=V.Costume(c); REP={}; COL=np.zeros((len(c.os),len(OS)))
for i,b_ in enumerate(c.os): COL[i,IX[os_de(b_)]]=1
for k,p in R0.items():
    w=CO.poids(p[0])@COL
    if k in("veste","gilet","chemise"):      # debout, les pans de devant suivent un peu la cuisse, le dos reste au bassin (sinon la veste se déchire quand il se lève)
        yh=c.sj[c.ix["upperleg01.L"]][1]; f_=(.55 if k=="veste" else .25)*(1-K.liss(yh-.07,yh+.03,p[0][:,1]))
        for s_ in "LR": j=IX["cuisse"+s_]; w[:,IX["bassin"]]+=w[:,j]*(1-f_)+w[:,IX["mollet"+s_]]; w[:,j]*=f_; w[:,IX["mollet"+s_]]=0
    w=V.adoucit(w,p[2],0 if k=="souliers" else 36 if k=="veste" else 8,.5,bord=False); REP[k]=w/w.sum(1,keepdims=True)
# DEBOUT : une forme de plus, pour l'étoffe. Le tissu a été simulé assis ; déplié par les os seuls, il se déchirait. On le recalcule jambes droites, et on écrit ce que les os doivent trouver pour y arriver
K.assis(c); PEN=[]; 
for s_ in "LR":
    h_,g_=c.monde("upperleg01."+s_),c.monde("lowerleg01."+s_); PEN.append((h_,g_,np.arctan2(g_[2]-h_[2],h_[1]-g_[1])))
OSD={}
for s_,(h_,g_,p_) in zip("LR",PEN): RR=K.rot((1,0,0),np.pi/2+p_); OSD["cuisse"+s_]=(RR,h_-RR@h_); OSD["mollet"+s_]=(np.eye(3),h_-RR@h_+RR@g_-g_)
for s_ in "LR":
    for b_ in("upperleg01.","lowerleg01.","foot."): c.R[b_+s_]=np.eye(3)
c.pose(); TG={}
for k,p in R0.items(): q_=c.peau(p[0],CO.poids(p[0])); m_=1-K.liss(CO.zh+.09,CO.zh+.24,p[0][:,2]); TG[k]=p[1]+(q_-p[1])*m_[:,None]
K.assis(c)
def debout(nom,v,n,w):
    b=nom.split(".")[0]; s_=b if b in R0 else "veste" if b in("col","reversG","reversD","poche","pochette") or b.startswith(("boutons_v","cocarde")) else "gilet" if b in("patte","boutons_g") else "chemise" if b in("raies","nacre") else None
    if s_ is None or s_ not in R0: return v.copy(),n.copy()
    k=KDTree(len(R0[s_][1])); [k.insert(Vector(x),i) for i,x in enumerate(R0[s_][1])]; k.balance(); ix=np.array([k.find(Vector(x))[1] for x in v]); n1=V.normales(TG[s_],R0[s_][2])[ix]; n0=V.normales(R0[s_][1],R0[s_][2])[ix]; T_=TG[s_][ix]+n1*((v-R0[s_][1][ix])*n0).sum(1)[:,None]
    B_=np.zeros((len(v),3,3)); t_=np.zeros((len(v),3))
    for i,o_ in enumerate(OS): R_,d_=OSD.get(o_,(np.eye(3),np.zeros(3))); B_+=w[:,i,None,None]*R_; t_+=w[:,i,None]*d_
    I_=np.linalg.inv(B_); nn=np.einsum("vij,vj->vi",I_,n1*np.sign((n*n0).sum(1))[:,None]); nn/=np.linalg.norm(nn,axis=1,keepdims=True); m=np.abs(T_-v).max(1)>1e-3; return np.where(m[:,None],np.einsum("vij,vj->vi",I_,T_-t_),v),np.where(m[:,None],nn,n)
# les formes du visage
FO={k:P.EXPR[k] for k in ("colere","agace","froid","las","doute","ecoute","chaleur","gagne")}; FORMES=[("angry","colere"),("annoyed","agace"),("cold","froid"),("weary","las"),("doubt","doute"),("listen","ecoute"),("warm","chaleur"),("won","gagne")]
MO={}; TE={}
for cle,k in FORMES: ex,te,so=FO[k]; ex={**ex,"eyeWide":ex.get("eyeWide",0)+M.G.QUI[QUI].get("oeil",0)}; MO[cle]=pieces(ex,so=tuple((a*.001,b*.001) for a,b in so)); TE[cle]=[round(x,3) for x in te]
MO["ferme"]=pieces({**{k:w for k,w in n0.items() if k!="eyeWide"},"eyeBlink":1.05}); MO["parle"]=pieces({**n0,"jawOpen":.55,"mouthFunnel":.25,"mouthSmile":n0.get("mouthSmile",0)*.6})
print("FAIT formes",round(time.time()-T0,1),flush=True)
# matière par pièce : 0 peau, 1 tissu, 2 cheveux, 3 brillant (œil, boutons, monture), 4 reflet de l'œil (toujours clair)
def matiere(b): return 0 if b=="peau" else 2 if b in("cheveux","calotte","chignon","sourcils","moustache","barbe","tresse","cils") else 3 if b in("oeil","lunettes","boutons_g","boutons_v","nacre","souliers","dents") else 1
vis=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1); o0=np.array([0,c.monde("upperleg01.L")[1],0]); BUF=[]; pos_=0
def met(a):
    global pos_
    b=a.tobytes(); b+=b"\0"*(-len(b)%4); BUF.append(b); r=pos_; pos_+=len(b); return r
G_={}      # on rassemble : visage (bouge), reste, yeux
for nom,(v,t,n,q) in F0.items():
    b=nom.split(".")[0]
    if b=="oeil": cle="oeil"+("L" if v[:,0].mean()>c.monde("head")[0] else "R"); mt=4 if q[0].min()>.88 else 3
    else: mt=matiere(b); cle="visage" if b in("peau","sourcils","moustache","barbe","cils","dents") and any(f[nom][0].shape==v.shape and np.abs(f[nom][0]-v).max()>2e-4 for f in MO.values() if nom in f) else "reste"
    bad=[k for k,f in MO.items() if nom not in f or f[nom][0].shape!=v.shape]; assert not bad or cle!="visage",(nom,bad)
    if b=="peau":      # la peau sous le costume et le dos des oreilles restent ; les mains partent avec le reste
        pass
    G_.setdefault(cle,[]).append((nom,v,t,n,q,mt))
E={"qui":QUI,"os":OS,"pieces":[],"tete":TE}
def quant(v,lo,hi): return np.round((v-lo)/(hi-lo)*65535).astype(np.uint16)
for cle,L in G_.items():
    v=np.concatenate([a[1] for a in L]); of=np.cumsum([0]+[len(a[1]) for a in L]); t=np.concatenate([a[2]+k for a,k in zip(L,of)]); n=np.concatenate([a[3] for a in L]); q=np.concatenate([a[4]*((.30+.70*AO[a[0]][:,None]**1.1) if matiere(a[0].split('.')[0])!=1 else (.50+.50*AO[a[0]][:,None])) for a in L]); mt=np.concatenate([np.full(len(a[1]),a[5]) for a in L]); w=np.concatenate([poids(a[0],a[1]) for a in L])
    g=vis(v-o0); lo,hi=g.min(0),g.max(0); hi=np.maximum(hi,lo+1e-4); d={"nom":cle,"n":len(g),"t":len(t),"lo":lo.round(5).tolist(),"hi":hi.round(5).tolist()}
    d["pos"]=met(quant(g,np.array(d["lo"]),np.array(d["hi"]))); d["nor"]=met(np.c_[np.round(vis(n)*127),np.zeros(len(g))].astype(np.int8)); s=np.where(q<=.0031308,q*12.92,1.055*np.clip(q,0,1)**(1/2.4)-.055); d["cou"]=met(np.c_[np.round(np.clip(s,0,1)*255),mt*50].astype(np.uint8)); 
    i=np.argsort(-w,1)[:,:4]; g4=np.take_along_axis(w,i,1); g4/=np.maximum(g4.sum(1,keepdims=True),1e-9); g4=np.round(g4*255); g4[:,0]+=255-g4.sum(1); d["osi"]=met(i.astype(np.uint8)); d["osp"]=met(g4.astype(np.uint8)); d["idx"]=met(t.astype(np.uint32 if len(g)>65535 else np.uint16)); d["i32"]=int(len(g)>65535)
    if cle in("visage","reste"):
        d["formes"]=[]; DE=None if cle=="visage" else [debout(a[0],a[1],a[3],w[o_:o_+len(a[1])]) for a,o_ in zip(L,of)]
        for k,f in (MO.items() if cle=="visage" else [("debout",None)]):
            dv,dn=(vis(np.concatenate([(f[a[0]][z_] if f else DE[i_][z_//2])-a[1 if z_==0 else 3] for i_,a in enumerate(L)])) for z_ in(0,2)); m=np.where(np.abs(dv).max(1)>8e-5)[0]; e=float(np.abs(dv).max()); d["formes"].append({"cle":k,"n":len(m),"e":round(e,6),"i":met(m.astype(np.uint32)),"p":met(np.c_[np.round(dv[m]/e*32767)].astype(np.int16)),"nn":met(np.round(np.clip(dn[m]/2,-1,1)*127).astype(np.int8))})
    E["pieces"].append(d); print("FAIT",cle,len(g),len(t),sorted([(len(a[1]),a[0]) for a in L])[-6:],flush=True)
pt=lambda p:[round(float(x),5) for x in vis((np.asarray(p)-o0)[None])[0]]
A={}
for s in "LR":
    A[s]=dict(epaule=pt(c.monde("upperarm01."+s)),coude=pt(c.monde("lowerarm01."+s)),poignet=pt(c.monde("wrist."+s)),milieu=pt(c.monde("lowerarm02."+s)),hanche=pt(c.monde("upperleg01."+s)),genou=pt(c.monde("lowerleg01."+s)),cheville=pt(c.monde("foot."+s)),doigts=[[pt(c.monde(f"finger{i}-{k}.{s}")) for k in ((1,2,3) if i>1 else (2,3))]+[pt(c.monde(f"finger{i}-3.{s}",c.sb[c.ix[f"finger{i}-3.{s}"]]))] for i in range(1,6)])
E["art"]=A; E["cou"]=pt(c.monde("neck01")); E["tete0"]=pt(c.monde("head")); E["taille"]=pt(c.monde("spine04")); E["yeux"]=[pt(c.monde("head",ce)) for ce,_ in c.oeil]; E["haut"]=round(float(max(p[3][1] if False else 0 for p in []) if False else max(vis(a[1]-o0)[:,1].max() for a in G_["reste"])),4); E["bas"]=round(float(min(vis(a[1]-o0)[:,1].min() for a in G_["reste"])),4)
j=json.dumps(E,separators=(",",":")).encode(); j+=b" "*(-len(j)%4); os.makedirs(os.path.dirname(OU),exist_ok=True); b=gzip.compress(struct.pack("<I",len(j))+j+b"".join(BUF),9,mtime=0); open(OU,"wb").write(b); print("FAIT",QUI,len(b)//1024,"ko",round(time.time()-T0,1),flush=True)
