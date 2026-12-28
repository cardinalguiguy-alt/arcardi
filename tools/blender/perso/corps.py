"""corps.py — le corps : MPFB (CC0) -> tableaux numpy, dosage de style, expressions, squelette, pose assise."""
import bpy, os, sys, math, glob
import numpy as np
from mathutils import Vector, Matrix
from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
BASE=os.path.expanduser("~/Library/Application Support/Blender/5.2/extensions/")
EXT=BASE+"user_default/mpfb/data/targets"; FACE=BASE+".user/user_default/mpfb/data/targets/faceunits"
def liss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def coords(d): v=np.empty(len(d)*3); d.foreach_get("co",v); return v.reshape(-1,3)
VISAGE={"head-square":.45,"head-fat-incr":.25,"chin-width-incr":.5,"chin-prominent-incr":.35,"nose-width1-incr":.3,"nose-width2-incr":.4,"nose-width3-incr":.35,"nose-hump-incr":.3,"nose-volume-incr":.45,"nose-scale-vert-incr":.15,"eyebrows-trans-forward":.35,"mouth-scale-horiz-incr":.25,"neck-scale-horiz-incr":.3,"neck-double-incr":.25,"*-ear-scale-incr":.3,"*-eye-bag-incr":.12,"*-eye-scale-incr":.5,"*-eye-height2-incr":.35,"*-eye-corner2-up":.55,"*-eye-eyefold-angle-up":.4,"mouth-angles-up":.25,"*-cheek-volume-incr":.3,"*-cheek-bones-incr":.3}
MACRO=dict(gender=1.0,age=.74,muscle=.58,weight=.76,height=.45,proportions=.45)
class Corps:
    def __init__(s,visage=VISAGE,macro=MACRO,stature=1.74):
        m=T.get_default_macro_info_dict(); m.update(macro); m["race"]={"asian":0.,"caucasian":1.,"african":0.}
        o=H.create_human(mask_helpers=False,detailed_helpers=True,extra_vertex_groups=True,macro_detail_dict=m)
        for n,w in visage.items():
            for q in ([n] if n[0]!="*" else ["l"+n[1:],"r"+n[1:]]): p=glob.glob(f"{EXT}/*/{q}.target.gz"); assert p,q; T.load_target(o,p[0],weight=w,name=q)
        dg=bpy.context.evaluated_depsgraph_get(); dg.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); s.v=coords(me.vertices)
        base=coords(o.data.shape_keys.key_blocks[0].data); s.unites={}
        for p in sorted(glob.glob(FACE+"/*.target*")):
            n=os.path.basename(p).split(".")[0]; avant=set(k.name for k in o.data.shape_keys.key_blocks); T.load_target(o,p,weight=0.,name=n); k=[k for k in o.data.shape_keys.key_blocks if k.name not in avant][0]; s.unites[n]=coords(k.data)-base
        gi={k.index:k.name for k in o.vertex_groups}; s.g={}
        for q in o.data.vertices:
            for k in q.groups: s.g.setdefault(gi[k.group],[]).append(q.index)
        s.g={k:np.array(a) for k,a in s.g.items()}; s.f=[tuple(p.vertices) for p in o.data.polygons]
        arm=H.add_builtin_rig(o,"default"); n=len(s.v); s.os=[b.name for b in arm.data.bones]; s.ix={b:i for i,b in enumerate(s.os)}; s.par=[s.ix[b.parent.name] if b.parent else -1 for b in arm.data.bones]
        s.tete0=np.array([b.head_local for b in arm.data.bones]); s.bout0=np.array([b.tail_local for b in arm.data.bones])
        gi={k.index:k.name for k in o.vertex_groups}; s.W=np.zeros((n,len(s.os)))
        for q in o.data.vertices:
            for k in q.groups:
                if gi[k.group] in s.ix: s.W[q.index,s.ix[gi[k.group]]]=k.weight
        s.W/=np.maximum(s.W.sum(1,keepdims=True),1e-9)
        k=stature/s.v[s.g["body"],2].max(); s.v*=k; s.tete0*=k; s.bout0*=k; s.unites={n:d*k for n,d in s.unites.items()}
        for ob in (o,arm): bpy.data.objects.remove(ob)
    def j(s,b): return s.tete0[s.ix[b]]
    # ---- le dosage : tête, yeux, nez, mains, pieds ; `P` peut être des sommets ou des articulations
    def yeux(s): return [((a.max(0)+a.min(0))/2,(a.max(0)-a.min(0)).max()/2) for a in (s.v[s.g[f"helper-{c}-eye"]] for c in "lr")]
    def deforme(s,P,d):
        P=P.copy()
        for c,r in s.yeux():      # les yeux : un agrandissement local, paupières comprises
            q=P-c; rr=np.sqrt((q[:,0]/1.15)**2+(q[:,1]*.6)**2+q[:,2]**2); w=1-liss(r*1.0,r*3.3,rr); P=c+q*(1+(d["yeux"]-1)*w)[:,None]
        nez=s.v[s.g["body"]]; z0=s.yeux()[0][0][2]; m=nez[(np.abs(nez[:,0])<.004)&(nez[:,2]<z0)&(nez[:,2]>z0-.07)]; bout=m[np.argmin(m[:,1])]; c=bout+[0,.022,.004]
        w=1-liss(.016,.040,np.linalg.norm((P-c)*[1,1,.8],axis=1)); P=c+(P-c)*(1+(d["nez"]-1)*w)[:,None]
        cou=s.j("neck02"); w=liss(cou[2]-.045,cou[2]+.055,P[:,2]+.25*(P[:,1]-cou[1]))*(np.abs(P[:,0])<.2); P=cou+(P-cou)*(1+(d["tete"]-1)*w)[:,None]; P[:,0]*=1+(d.get("large",1)-1)*w*liss(cou[2],cou[2]+.08,P[:,2])
        for c in "LR":
            p=s.j("wrist."+c); sg=np.sign(p[0]); u=s.bout0[s.ix["lowerarm02."+c]]-s.j("lowerarm01."+c); u=u/np.linalg.norm(u); w=liss(-.02,.025,(P-p)@u)*(P[:,0]*sg>0); P=p+(P-p)*(1+(d["main"]-1)*w)[:,None]
        return P
    def style(s,d,expr=None):
        v=s.v.copy()
        for n,w in (expr or {}).items():
            for q in ([n] if n in s.unites else [n+"Left",n+"Right"]): v+=w*s.unites[q]
        s.d=d; v=s.gomme(v,d.get("doux",0)); s.sv=s.deforme(v,d); s.sj=s.deforme(s.tete0,d); s.sb=s.deforme(s.bout0,d); s.oeil=[(s.deforme(c[None],d)[0],r*d["yeux"]*d["tete"]) for c,r in s.yeux()]
        for c,r in s.oeil:      # 2026-12-28 — une paupière plissée passait DERRIÈRE l'œil : le blanc perçait la joue. Tout ce qui y rentre, devant, est reposé dessus
            q=s.sv-c; l=np.linalg.norm(q,axis=1); m=(l<r*1.045)&(q[:,1]<-.15*r); s.sv[m]=c+q[m]*(r*1.045/np.maximum(l[m],1e-9))[:,None]
        return s
    def gomme(s,v,n):      # efface les plis trop vrais (cernes, sillons, plis des paupières) sans toucher au bord des yeux, des lèvres, ni aux oreilles
        if not n: return v
        if not hasattr(s,"_e"):
            b=set(s.g["body"].tolist()); e=np.array([(q[i],q[(i+1)%len(q)]) for q in s.f if all(k in b for k in q) for i in range(len(q))]); s._e=np.unique(np.sort(e,1),axis=0); s._d=np.bincount(s._e.ravel(),minlength=len(s.v))
            z=s.yeux()[0][0][2]; m=liss(z-.13,z-.10,s.v[:,2])*(s.v[:,1]<s.yeux()[0][0][1]+.075); 
            for c,r in s.yeux(): q=(s.v-c)*[1,.5,1.45]; m*=.12+.88*liss(r*.95,r*1.55,np.linalg.norm(q,axis=1))
            for g in ("lips","ears"): m[s.g[g]]=.12 if g=="lips" else 0
            b_=s.v[s.g["body"]]; q=b_[(np.abs(b_[:,0])<.004)&(b_[:,2]<z)&(b_[:,2]>z-.07)]; nz=q[np.argmin(q[:,1])]; s._n=nz; m*=liss(.55,1.25,np.linalg.norm((s.v-nz-[0,.016,.010])/[.022,.040,.034],axis=1))
            s._m=m*(s._d>0)
        v=v.copy(); e=s._e
        for k in range(n*2): t=np.zeros_like(v); np.add.at(t,e[:,0],v[e[:,1]]); np.add.at(t,e[:,1],v[e[:,0]]); v+=(t/np.maximum(s._d,1)[:,None]-v)*(s._m*(.55 if k%2==0 else -.50))[:,None]
        # le bout du nez : une vraie bille (tout ce qui est dedans est repoussé sur la boule), puis un adouci là où elle rejoint la joue
        R=.0158*getattr(s,"bille",1); ce=s._n+(v[np.argmin(((s.v-s._n)**2).sum(1))]-s.v[np.argmin(((s.v-s._n)**2).sum(1))])+np.array([0,R*.62,R*.10+getattr(s,"bille_z",0)]); 
        for k in range(3):
            q=v-ce; r=np.linalg.norm(q,axis=1); w=(1-liss(R*.35,R*.85,q[:,1])); m=.0032; rr=.5*(r+R+np.sqrt((r-R)**2+m*m))-m*.35; prox=1-liss(R*1.0,R*1.7,r); v=ce+q*(1+(rr/np.maximum(r,1e-6)-1)*w*prox)[:,None]
            z_=np.exp(-((r-R*1.25)/(R*.45))**2)
            for _ in range(2): t=np.zeros_like(v); np.add.at(t,e[:,0],v[e[:,1]]); np.add.at(t,e[:,1],v[e[:,0]]); v=v+(t/np.maximum(s._d,1)[:,None]-v)*(.5*z_*(s._d>0))[:,None]
        return v
    # ---- la pose : une rotation par os, en axes du monde
    def debut(s): s.M=[None]*len(s.os); s.R={}; s.dep=np.zeros(3)
    def pose(s):
        n=len(s.os); s.M=np.zeros((n,3,4)); fait=set()
        def un(i):
            if i in fait: return
            p=s.par[i]
            if p>=0: un(p); A,t=s.M[p,:,:3],s.M[p,:,3]
            else: A,t=np.eye(3),s.dep
            R=s.R.get(s.os[i]); 
            if R is None: s.M[i,:,:3],s.M[i,:,3]=A,t
            else: h=s.sj[i]; s.M[i,:,:3]=A@R; s.M[i,:,3]=A@(h-R@h)+t
            fait.add(i)
        for i in range(n): un(i)
    def monde(s,b,p=None): i=s.ix[b]; p=s.sj[i] if p is None else p; return s.M[i,:,:3]@p+s.M[i,:,3]
    def peau(s,P,W): A=np.einsum("vb,bij->vij",W,s.M); return np.einsum("vij,vj->vi",A[:,:,:3],P)+A[:,:,3]
def rot(axe,a): return np.array(Matrix.Rotation(a,3,Vector(axe)))
def aligne(a,b): return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())
def base(u,n): u=u/np.linalg.norm(u); n=n-u*(n@u); n/=np.linalg.norm(n); return np.stack([u,n,np.cross(u,n)],1)
def bras(s,c,cible,coude,main,paume,plis=.25,pouce=.1,ecart=0.):      # bras en deux os : la cible du poignet, le côté où sort le coude, la direction et le dos de la main
    s.pose(); A,B,C=(s.sj[s.ix[b+c]] for b in ("upperarm01.","lowerarm01.","wrist.")); par=s.M[s.par[s.ix["upperarm01."+c]],:,:3]
    E=s.monde("upperarm01."+c); l1,l2=np.linalg.norm(B-A),np.linalg.norm(C-B); d=np.array(cible,float)-E; L=min(np.linalg.norm(d),(l1+l2)*.985); d/=np.linalg.norm(d)
    a=(l1*l1-l2*l2+L*L)/(2*L); h=math.sqrt(max(l1*l1-a*a,0)); k=np.array(coude,float); k-=d*(k@d); k/=np.linalg.norm(k); K=E+d*a+k*h; P=E+d*L
    # l'orientation autour de l'os suit le plan du coude
    n0=np.cross(B-A,C-B); n1=np.cross(K-E,P-K); 
    if n0@n0<1e-7: n0=np.array([0,0,1.])
    R1=base(K-E,n1)@base(B-A,n0).T; s.R["upperarm01."+c]=par.T@R1; R2=base(P-K,n1)@base(C-B,n0).T; s.R["lowerarm01."+c]=R1.T@R2
    f=lambda i:s.sj[s.ix[f"finger{i}-1.{c}"]]; u0=f(3)-C; lat=f(2)-f(5); sg=1 if c=="L" else -1; nn=np.cross(u0,lat)*sg; nn*=np.sign(nn@np.array([0,0,1.])) or 1
    R3=base(np.array(main,float),np.array(paume,float))@base(u0,nn).T; tw=R2.T@R3; ax=(C-B)/l2; q=Matrix(tw).to_quaternion(); ang=2*math.atan2(np.array([q.x,q.y,q.z])@ax,q.w); ang=(ang+math.pi)%(2*math.pi)-math.pi; Rt=rot(ax,ang*.6); s.R["lowerarm02."+c]=Rt; s.R["wrist."+c]=Rt.T@tw
    axe=lat/np.linalg.norm(lat)
    for i in range(2,6):
        for k,p in ((1,.8),(2,1.1),(3,.7)):
            t=f(3)-C; e=rot(axe,0); an=(plis if np.isscalar(plis) else plis[i-2])*p; r=rot(axe,an); 
            if (r@u0)@nn>0: r=rot(axe,-an)
            if k==1: r=rot(nn,ecart*(i-3.4)*sg)@r
            s.R[f"finger{i}-{k}.{c}"]=r
    for k in (2,3): s.R[f"finger1-{k}.{c}"]=rot(nn/np.linalg.norm(nn),-pouce*sg)
    s.pose(); return K,P
ASSISE=.47
def assis(s,penche=.06,tete=(0,0,0),table=.765,mainG=None,mainD=None):
    s.debut(); r=s.sj[s.ix["upperleg01.L"]]
    # les pieds au sol quelle que soit la taille : la cuisse monte ou descend de ce qu'il faut
    ge,ch=(s.sj[s.ix[b]] for b in ("lowerleg01.L","foot.L")); cu=np.linalg.norm(ge-r); pente=math.asin(max(-.35,min(.35,((ge[2]-ch[2])+ch[2]-s.sv[s.g["body"],2].min()+.012-(ASSISE+.085))/cu)))
    for c,sg in (("L",1),("R",-1)): s.R["upperleg01."+c]=rot((0,0,1),sg*.10)@rot((1,0,0),-math.pi/2-pente); s.R["lowerleg01."+c]=rot((1,0,0),math.pi/2+pente); s.R["foot."+c]=rot((1,0,0),0)
    for b,k in (("spine05",.1),("spine04",.3),("spine03",.3),("spine02",.3)): s.R[b]=rot((1,0,0),penche*k)
    for b in ("neck01","neck02","neck03","head"): s.R[b]=rot((0,0,1),tete[1]/4)@rot((1,0,0),(tete[0]-penche*.8-.05)/4)@rot((0,1,0),tete[2]/4)
    s.dep=np.array([0,0,ASSISE+.085-r[2]]); s.pose()
    k=s.d["main"]; 
    # 2026-12-28, Guillaume : « la position des bras est peu naturelle par rapport au tronc et à la table ». Les bras étaient tendus vers l'avant, coudes en l'air. On s'assoit PRÈS : le coude pend, l'avant-bras repose sur le plateau, les mains se rejoignent presque
    e=s.sj[s.ix["upperarm01.L"]][0]; bras(s,"L",(mainG or (e-.035,-.385,table+.040*k)),(.42,.10,-1),(-.62,-.78,-.05),(0,.05,1),plis=(.16,.20,.24,.30),pouce=.08,ecart=.03)
    bras(s,"R",(mainD or (-e+.030,-.400,table+.042*k)),(-.42,.10,-1),(.72,-.69,-.05),(0,.05,1),plis=(.20,.26,.31,.38),pouce=.10,ecart=.02)
def exemple():
    pass
