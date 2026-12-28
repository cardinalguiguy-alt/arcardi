"""maire.py — Marceau Lantier : les trois dosages (`DOS`) et l'assemblage corps, costume, tête (2026-12-28)"""
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import scene as N
import pickle, gens as G, corps as K, habits as V, tetes as Q, numpy as np, time, bpy
S=os.path.join(os.environ.get("PERSO_SORTIE","/tmp/perso"),""); os.makedirs(S,exist_ok=True)
DOS={"A":dict(tete=1.05,yeux=1.0,nez=1.0,main=1.0),"B":dict(tete=1.20,yeux=1.12,nez=1.08,main=1.08),"C":dict(tete=1.38,yeux=1.26,nez=1.12,main=1.20,large=1.07),
# D, 2026-12-28 : « ça doit pas faire peur, l'uncanny valley peut impressionner les enfants » (Guillaume). Des yeux grands et simples, des traits ronds, les plis réalistes gommés
"D":dict(tete=1.32,yeux=1.46,nez=1.06,main=1.14,large=1.06,iris=1.30,doux=9)}
NEUTRE={"eyeWide":.34,"browDown":.22,"mouthSmile":.22}
def dosage(qui,dos): return {**DOS[dos],**(G.QUI[qui].get("plus",{}) if dos=="C" else {})}
def nait(qui): q=G.QUI[qui]; c=K.Corps(q["visage"],q["macro"],q["stature"]); c.qui=qui; c.bille=q.get("bille",1); c.bille_z=q.get("bille_z",0); return c
def fait(c,dos,expr=None,sim=True,regard=(0,-1,0),sourcil=((0,0),(0,0)),**pose):
    q_=G.QUI[c.qui]; expr=q_.get("neutre",NEUTRE) if expr is None else expr; h_=pose.pop("humeur",""); expr={**expr,**({k:max(w,expr.get(k,0)) for k,w in {"mouthSmile":.42,"cheekSquint":.22,"eyeWide":.50}.items()} if dos=="D" and h_ else {})}; c.style(dosage(c.qui,dos),expr); K.assis(c,**pose); q=c.peau(c.sv,c.W); fc=S+f"habit-{c.qui}-{dos}.pkl"
    if sim: R=V.costume(c,q_["habit"],True); pickle.dump(R,open(fc,"wb"))
    else: R=pickle.load(open(fc,"rb"))
    b=set(c.g["body"].tolist()); xp=abs(c.sj[c.ix["wrist.L"]][0]); zc=c.sj[c.ix["neck01"]][2]; k=(np.abs(c.sv[:,0])>xp-.02)|(c.sv[:,2]>zc-.035); pg=set(np.where(k)[0].tolist())
    N.ajoute("peau",q,[a for a in c.f if all(j in b and j in pg for j in a)],N.mat((207,157,116),.58,.18,attr="c"),2,coul=Q.peau(c,**q_["peau"])); Q.yeux(c,regard,q_.get("iris",(96,78,52))); Q.dents(c); Q.poils(c,q,**{"sourcil":sourcil,**q_["poils"],**({"ep_sourcil":max(.66,q_["poils"].get("ep_sourcil",1)*.92)} if dos=="D" else {})})
    if q_["macro"]["gender"]<.5: Q.cils(c,q,(92,66,50) if dos in "CD" else (40,30,26))
    T=q_["teintes"]; LA=N.mat(T["veste"],.86,lustre=.25); GI=N.mat(T["gilet"],.86,lustre=.2); CH=N.mat(T["chemise"],.75); CR=N.mat(T["cravate"],.5,lustre=.3); BO=N.mat((30,26,24),.3); PO=N.mat((236,232,222),.7)
    M=dict(veste=LA,reversG=LA,reversD=LA,col=LA,poche=LA,gilet=GI,patte=GI,chemise=CH,colchemise=CH,cravate=CR,noeud=CR,foulard=CR,foulard_n=CR,foulard_p=CR,boutons_g=BO,nacre=N.mat((226,214,190),.18),raies=N.mat(T.get("raies",(44,62,96)),.75),papillon=CR,cocarde0=N.mat((178,40,48),.6),cocarde1=N.mat((240,238,230),.6),cocarde2=N.mat((38,72,140),.6),pantalon=N.mat(T.get("pantalon",[x*.82 for x in T["veste"]]),.86,lustre=.2),souliers=N.mat((44,32,28),.35),boutons_v=BO,pochette=PO)
    for nom,p in R.items():
        if isinstance(p,list):
            for a,f in p: N.ajoute(nom,a,f,M[nom],1,ep=.0016 if nom=="foulard_p" else 0)
        else: N.ajoute(nom,p[1],p[2],M[nom],1,ep=p[3])
def bureau(l=3.2): bpy.ops.mesh.primitive_cube_add(size=1,location=(0,-.62,.745)); o=bpy.context.object; o.scale=(l,.62,.04); m=o.modifiers.new("b","BEVEL"); m.width=.004; o.data.materials.append(N.mat((92,58,38),.35))
