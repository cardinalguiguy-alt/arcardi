"""habits.py — le costume : coupé sur le corps au repos, posé par le squelette, puis détendu par la simulation de tissu (la forme au repos garde la longueur du drap : les plis viennent seuls au coude et au ventre)."""
import bpy, bmesh, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
import scene as N
from corps import liss, coords
def normales(v,f): me=bpy.data.meshes.new("n"); me.from_pydata(v.tolist(),[],[tuple(q) for q in f]); me.update(); n=np.empty(len(v)*3); me.vertices.foreach_get("normal",n); bpy.data.meshes.remove(me); return n.reshape(-1,3)
def compacte(v,f): u=np.unique(np.concatenate([np.array(q) for q in f])); m=-np.ones(len(v),int); m[u]=np.arange(len(u)); return v[u],[tuple(int(m[i]) for i in q) for q in f],u
def fin(v,f,n=1):
    me=bpy.data.meshes.new("s"); me.from_pydata(v.tolist(),[],f); o=bpy.data.objects.new("s",me); bpy.context.scene.collection.objects.link(o); q=o.modifiers.new("s","SUBSURF"); q.levels=n; dg=bpy.context.evaluated_depsgraph_get(); dg.update(); m2=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); r=coords(m2.vertices),[tuple(p.vertices) for p in m2.polygons]; bpy.data.objects.remove(o); return r
def voisins(n,f): e=np.array([(q[i],q[(i+1)%len(q)]) for q in f for i in range(len(q))]); return np.unique(np.sort(e,1),axis=0)
def adoucit(v,f,n,w=.5,masque=None,bord=True):
    e=voisins(len(v),f); d=np.bincount(e.ravel(),minlength=len(v)); w=np.full(len(v),w) if masque is None else w*masque
    if bord:
        c={}
        for q in f:
            for i in range(len(q)): k=tuple(sorted((q[i],q[(i+1)%len(q)]))); c[k]=c.get(k,0)+1
        b=np.array([k for k,x in c.items() if x==1]).ravel(); w=w.copy(); w[b]=0
    for _ in range(n):
        s=np.zeros_like(v); np.add.at(s,e[:,0],v[e[:,1]]); np.add.at(s,e[:,1],v[e[:,0]]); v=v+(s/np.maximum(d,1)[:,None]-v)*w[:,None]
    return v
class Lien:      # attache un objet à une surface : trouvé sur la forme au repos, rendu sur la forme finale
    def __init__(s,v0,f,v1): s.t=[(q[0],q[i],q[i+1]) for q in f for i in range(1,len(q)-1)]; s.v0,s.v1=v0,v1; s.b=BVHTree.FromPolygons(v0.tolist(),s.t); s.n0,s.n1=normales(v0,f),normales(v1,f)
    def pose(s,P,h=0.,garde=False):
        r=np.empty((len(P),3)); h=np.broadcast_to(h,len(P))
        for i,p in enumerate(np.asarray(P)):
            q,n,k,d=s.b.find_nearest(Vector(p)); a,b,c=s.t[k]; A,B,C=s.v0[a],s.v0[b],s.v0[c]; q=np.array(q); M=np.stack([B-A,C-A],1); uv=np.linalg.lstsq(M,q-A,rcond=None)[0]; w=np.array([1-uv.sum(),*uv]); nn=w@s.n1[[a,b,c]]; nn/=np.linalg.norm(nn)
            e=((np.asarray(p)-q)@(w@s.n0[[a,b,c]]) if garde else 0)+h[i]; r[i]=w@s.v1[[a,b,c]]+nn*e
        return r
def grille(nu,nv): return [(a*nv+b,a*nv+b+1,(a+1)*nv+b+1,(a+1)*nv+b) for a in range(nu-1) for b in range(nv-1)]
def tissu(v0,v1,f,epingle,obstacles,im=36,raide=2.5,masse=.35,frott=8,retrait=0.):
    me=bpy.data.meshes.new("t"); me.from_pydata(v1.tolist(),[],f); o=bpy.data.objects.new("t",me); bpy.context.scene.collection.objects.link(o); o.shape_key_add(name="Basis"); k=o.shape_key_add(name="repos"); k.data.foreach_set("co",v0.ravel()); k.value=0
    g=o.vertex_groups.new(name="e"); [g.add([i],float(w),"REPLACE") for i,w in enumerate(epingle) if w>.01]
    obs=[]
    for a,b in obstacles: q=N.ajoute("c",a,b,bpy.data.materials.new("x")); q.modifiers.new("c","COLLISION"); q.collision.thickness_outer=.003; q.collision.cloth_friction=frott; obs.append(q)
    m=o.modifiers.new("t","CLOTH"); c=m.settings; c.quality=8; c.mass=masse; c.tension_stiffness=c.compression_stiffness=25; c.shear_stiffness=12; c.bending_stiffness=raide; c.vertex_group_mass="e"; c.pin_stiffness=1; c.rest_shape_key=k; c.air_damping=3; c.shrink_min=retrait; m.collision_settings.distance_min=.003; m.collision_settings.use_self_collision=True; m.collision_settings.self_distance_min=.003; m.point_cache.frame_end=im
    sc=bpy.context.scene
    for i in range(1,im+1): sc.frame_set(i)
    dg=bpy.context.evaluated_depsgraph_get(); r=coords(o.evaluated_get(dg).to_mesh().vertices).copy(); sc.frame_set(1); [bpy.data.objects.remove(q) for q in [o]+obs]; return r
def bords(f):
    c={}
    for q in f:
        for i in range(len(q)): a,b=q[i],q[(i+1)%len(q)]; c.setdefault((min(a,b),max(a,b)),[]).append((a,b))
    s={x[0][0]:x[0][1] for x in c.values() if len(x)==1}; L=[]
    while s:
        a=next(iter(s)); l=[a]; b=s.pop(a)
        while b in s: l.append(b); b=s.pop(b)
        L.append(l)
    return L
class Costume:
    def __init__(s,c,plis=1.):
        s.c=c; tg=set(c.g["helper-tights"].tolist()); f=[q for q in c.f if all(k in tg for k in q)]; v,f,u=compacte(c.sv,f); s.tv,s.tf,s.tu=v,f,u
        k=KDTree(len(u)); [k.insert(Vector(p),i) for i,p in enumerate(v)]; k.balance(); s.kd=k; s.TW=c.W[u]
        s.zc=c.sj[c.ix["neck01"]][2]; s.ze=c.sj[c.ix["upperarm01.L"]][2]; s.xe=c.sj[c.ix["upperarm01.L"]][0]; s.zh=c.sj[c.ix["upperleg01.L"]][2]; s.zf=v[(np.abs(v[:,0])<.01)][:,2].min(); s.xp=abs(c.sj[c.ix["wrist.L"]][0]); s.corps=set(c.g["body"].tolist())
    def poids(s,P):
        W=np.zeros((len(P),s.TW.shape[1]))
        for i,p in enumerate(P):
            r=s.kd.find_n(Vector(p),4); w=np.array([1/(d+1e-4)**2 for _,_,d in r]); W[i]=(w[:,None]*s.TW[[j for _,j,_ in r]]).sum(0)/w.sum()
        return W
    def pose(s,P): return s.c.peau(P,s.poids(P))
    def bras_t(s,P):      # où l'on est le long du bras : 0 à l'épaule, 1 au poignet
        a=np.array([s.xe,s.ze]); w=s.c.sj[s.c.ix["wrist.L"]][[0,2]]; d=w-a; q=np.c_[np.abs(P[:,0]),P[:,2]]-a; l=np.linalg.norm(d); sous=(q@np.array([d[1],-d[0]]))/l; return (q@d)/(d@d)*(1-liss(.080,.105,sous))
    def coque(s,garde,ep,lisse_n=12,sub=1,bouche=None):
        v,f=s.tv,s.tf; ce=np.array([v[list(q)].mean(0) for q in f]); f=[q for q,k in zip(f,garde(ce)) if k]; v,f,_=compacte(v,f); v,f=fin(v,f,sub); buste=1-liss(-.02,.10,s.bras_t(v)); v=adoucit(v,f,lisse_n,.5,.25+.75*buste); n=normales(v,f); n=adoucit(n,f,4); v=v+n*ep(v)[:,None]; return v,f
    def ouvre(s,v,f,e,zb,zcol):      # l'ouverture : |x| < e(z) devant, et le trou du cou ; les sommets voisins glissent sur le trait
        v=v.copy(); dev=v[:,1]<s.c.sj[s.c.ix["neck01"]][1]+.01; F=np.abs(v[:,0])-e(v[:,2]); pas=.011; m=dev&(np.abs(F)<pas)&(v[:,2]<zcol(v)); v[m,0]=np.where(v[m,0]>=0,1,-1)*e(v[m,2])
        h=v[:,2]-zcol(v); m=np.abs(h)<pas*.8; v[m,2]-=h[m]
        def k(q): p=v[list(q)].mean(0)[None]; return not ((p[0,1]<s.c.sj[s.c.ix["neck01"]][1]+.01 and abs(p[0,0])<e(p[:,2])[0]-1e-4) or p[0,2]>zcol(p)[0]+1e-4)
        f=[q for q in f if k(q)]; v,f,_=compacte(v,f); return v,f
def coupe(v,f,F,colle=.0045):      # découpe franche le long de F=0 (on garde F>0) ; les sommets trop proches glissent d'abord sur le trait
    v=v.copy(); h=1e-4; f0=F(v); G=np.stack([(F(v+h*np.eye(3)[i])-f0)/h for i in range(3)],1); g2=(G*G).sum(1); m=(np.abs(f0)<colle*np.sqrt(g2))&(g2>.05); v[m]-=(f0/np.maximum(g2,1e-9))[m,None]*G[m]; f0=F(v); f0[m]=0; f0[np.abs(f0)<1e-7]=0
    V=list(v); ar={}; r=[]
    def mi(a,b):
        k=(min(a,b),max(a,b))
        if k not in ar: t=f0[a]/(f0[a]-f0[b]); ar[k]=len(V); V.append(v[a]+(v[b]-v[a])*t)
        return ar[k]
    for q in f:
        s=[f0[i] for i in q]
        if max(s)<=0: continue
        if min(s)>=0: r.append(tuple(q)); continue
        p=[]
        for i in range(len(q)):
            a,b=q[i],q[(i+1)%len(q)]
            if f0[a]>=0: p.append(a)
            if f0[a]*f0[b]<0: p.append(mi(a,b))
        if len(p)>=3: r.append(tuple(p))
    v,f,_=compacte(np.array(V),r); return v,f
def reech(P,n,ferme=False): d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; t=np.linspace(0,d[-1],n); return np.stack([np.interp(t,d,P[:,i]) for i in range(3)],1)
def liss1(P,n): 
    P=P.copy()
    for _ in range(n): P[1:-1]=.5*P[1:-1]+.25*(P[:-2]+P[2:])
    return P
def rev(Q,n): return [tuple(a[::-1]) for a in grille(Q,n)]
def disque(c,n,r,ep):      # un bouton : bourrelet, cuvette
    n=n/np.linalg.norm(n); a=np.cross(n,[0,0,1.]); a/=np.linalg.norm(a); b=np.cross(n,a); L=[]
    for rr,h in ((1,0),(1.03,.45),(.93,.95),(.74,.80),(.5,.60),(.02,.60)): t=np.linspace(0,2*math.pi,20,endpoint=False); L.append(c+n*ep*h+(np.cos(t)[:,None]*a+np.sin(t)[:,None]*b)*r*rr)
    v=np.concatenate(L); return v,[(i*20+j,i*20+(j+1)%20,(i+1)*20+(j+1)%20,(i+1)*20+j) for i in range(5) for j in range(20)]
def meche(P,N_,l,e,nr=8):      # une mèche : un fuseau plat le long de P, large de l, épais de e
    n=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); B=np.cross(T,N_); B/=np.linalg.norm(B,axis=1,keepdims=True); t=np.linspace(0,1,n); w=np.clip(np.minimum(1,(t/.18+.25))*np.sqrt(np.clip(1-t**2.6,0,1)),.03,1); a=np.linspace(0,2*math.pi,nr,endpoint=False)
    v=(P[:,None]+(np.cos(a)[None,:,None]*B[:,None]*l+np.sin(a)[None,:,None]*N_[:,None]*e)*w[:,None,None]).reshape(-1,3); f=[(i*nr+j,i*nr+(j+1)%nr,(i+1)*nr+(j+1)%nr,(i+1)*nr+j) for i in range(n-1) for j in range(nr)]+[tuple(range(nr))[::-1],tuple((n-1)*nr+j for j in range(nr))]; return v,f
class Tas:
    def __init__(s): s.v,s.f,s.c,s.n=[],[],[],0
    def met(s,v,f,c=None): s.v.append(v); s.f+=[tuple(i+s.n for i in q) for q in f]; s.n+=len(v); s.c.append(np.broadcast_to(np.zeros(3) if c is None else c,(len(v),3)))
    def objet(s,nom,m,**k): return N.ajoute(nom,np.concatenate(s.v),s.f,m,coul=np.concatenate(s.c),**k)
def costume(c,quoi=None,sim=True):
    """rend les pièces : nom -> (sommets, faces, épaisseur)"""
    o_={"gilet":True,"cravate":True,"foulard":False,"ferme":False,"pochette":True,"papillon":False,"raies":False,"enc":.092,"mont":0.,**(quoi or {})}; s=Costume(c); R={}; yc=c.sj[c.ix["neck01"]][1]; zc,ze,zh,zf=s.zc,s.ze,s.zh,s.zf; devant=lambda p:p[:,1]-(yc+.012); t=lambda p:s.bras_t(p); zcol=lambda p,dz=0: zc+dz+.42*np.clip(p[:,1]-yc,-.05,.04)+.010
    # chemise : le buste et les manches, au plus près
    v,f=s.coque(lambda p:(p[:,2]>zh-.05)&(np.abs(p[:,0])<s.xp+.09),lambda p:.0045+.006*liss(.5,1,t(p)),10 if o_["gilet"] else 45,1); v,f=coupe(v,f,lambda p:np.minimum.reduce([1.075-t(p),zcol(p,.012)-p[:,2],np.maximum.reduce([t(p)-.45,(.095 if o_["gilet"] else .135)-np.abs(p[:,0])-9*np.maximum(devant(p)+(0 if o_["gilet"] else .02),0),p[:,2]-(zc-.050)])])); v,f=(v,f) if o_["gilet"] else coupe(v,f,lambda p:np.where(np.abs(p[:,0])<s.xe+.02,p[:,2]-(zh+.040),.1)); R["chemise"]=(v,s.pose(v),f,.0015); chem=(v,f)      # rentrée dans la ceinture
    # gilet : cinq boutons, encolure en V, deux pointes
    ev=lambda z:.010+.066*liss(ze-.150,zc,z)**.8; bas=lambda p:zh+.028-.040*np.exp(-((np.abs(p[:,0])-.045)/.045)**2)*(p[:,1]<yc)
    v,f=s.coque(lambda p:(p[:,2]>zf)&(t(p)<.12),lambda p:.0145+.0026*np.sin(p[:,2]*95+p[:,0]*6)*np.exp(-((p[:,2]-(zh+.10))/.05)**2)*(p[:,1]<yc),40,1)
    v,f=coupe(v,f,lambda p:np.minimum.reduce([np.where(devant(p)>0,.1,np.hypot(np.maximum(np.abs(p[:,0])-ev(p[:,2]),-1),0)*np.sign(np.abs(p[:,0])-ev(p[:,2])))+0*(p[:,2]),zcol(p,-.010)-p[:,2],.055-t(p),p[:,2]-bas(p)]) if False else np.minimum.reduce([np.where((devant(p)>0),.1,np.where(p[:,2]>ze-.150,np.abs(p[:,0])-ev(p[:,2]),.1)),zcol(p,-.010)-p[:,2],.055-t(p),p[:,2]-bas(p)]))
    gp=s.pose(v); R["gilet"]=(v,gp,f,.003); G=Lien(v,f,gp); y0=v[:,1].min()-.05
    z=np.linspace(ze-.148,zh+.020,40); Q=np.concatenate([np.stack([x+0*z,y0+0*z,z],1) for x in (.013,.009,-.016,-.019)]); R["patte"]=(None,G.pose(np.stack([Q[:,0],[G.b.ray_cast(Vector(q),Vector((0,1,0)))[0][1] if G.b.ray_cast(Vector(q),Vector((0,1,0)))[0] else -.1 for q in Q],Q[:,2]],1),np.repeat([.0005,.0032,.0032,.0002],40)),rev(4,40),0)
    R["boutons_g"]=[]; 
    for zz in np.linspace(ze-.172,zh+.060,5):
        q=G.b.ray_cast(Vector((-.001,y0,zz)),Vector((0,1,0)))[0]; a,b=G.pose([q,q],[.003,.013]); R["boutons_g"].append(disque(a,b-a,.0072,.0032))
    # veste : ouverte (on la déboutonne pour s'asseoir), épaules montées
    zb=zh+.17; e0=.0015 if o_["ferme"] else .040; e=lambda z: np.where(z>zb,e0+(o_["enc"]-e0)*liss(zb,zc+.01,z)**.9,e0+.075*liss(zb-.02*o_["ferme"],zb-.30,z)**1.4)
    ep=lambda p:.0215-.0075*liss(.12,.40,t(p))-.0100*liss(zc-.045,zc,p[:,2])+.006*np.exp(-((t(p)-.03)/.10)**2)*liss(ze-.02,ze+.03,p[:,2])-.0022*np.exp(-((t(p)-.045)/.012)**2)+.004*liss(.35,1,t(p))+.010*liss(ze-.1,zh,p[:,2])
    v,f=s.coque(lambda p:(p[:,2]>zf-.002)&(np.abs(p[:,0])<s.xp+.05),ep,22,2)
    Fo=lambda p:np.where(devant(p)>0,.1,np.abs(p[:,0])-e(p[:,2])); v,f=coupe(v,f,lambda p:np.minimum.reduce([Fo(p),zcol(p,-.004+o_["mont"])-p[:,2],.985-t(p)]),.003); p1=s.pose(v)
    n=normales(s.tv,s.tf); ob=[(s.pose(s.tv+n*.0165),s.tf)]; epi=np.clip(liss(ze-.085,ze-.03,v[:,2])*(1-liss(.02,.12,t(v))),0,1); epi=np.maximum(epi,.6*liss(.92,.97,t(v))); epi=np.maximum(epi,o_["ferme"]*np.exp(-((v[:,0]/.035)**2+((v[:,2]-zb)/.03)**2))*(v[:,1]<yc))
    fin_=tissu(v,p1,f,epi,ob,24) if sim else p1; fin_=adoucit(fin_,f,2,.4); R["veste"]=(v,fin_,f,.0042); J=Lien(v,f,fin_)
    # revers et col : le long du bord coupé
    L=max([l for l in bords(f) if abs(v[l][:,0].mean())<.1],key=lambda l:v[l][:,2].max()); P=v[L]; i=int(np.argmin(P[:,2]-3*(P[:,1]>yc)*.3)); P=np.roll(P,-i,0); k=np.where((P[:,2]>zb)&((np.abs(Fo(P))<.004)|(np.abs(zcol(P,-.004+o_["mont"])-P[:,2])<.004)))[0]; E=reech(liss1(P[k.min():k.max()+1],6),241); E=liss1(E,8)
    T=np.gradient(E,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); nn=np.array([(J.pose([q],0),J.b.find_nearest(Vector(q))[1])[1] for q in E]); D=np.cross(nn,T); Ff=lambda p:np.minimum(Fo(p),zcol(p,-.004+o_["mont"])-p[:,2]); 
    if np.median(Ff(E+.01*D)-Ff(E))<0: D=-D
    D=liss1(D,10); D/=np.linalg.norm(D,axis=1,keepdims=True); x=np.linspace(0,1,241); tau=1-np.abs(2*x-1); up=np.where(x<.5,1,-1)[:,None]*T; tg=tau[np.where((E[:,2]>zc-.052)&(E[:,1]<yc))[0].min()]; print("GORGE",round(float(tg),3),flush=True)
    U=np.array([0,.03,.09,.2,.4,.62,.82,.95,1.]); hau=lambda u:.0015+.0105*np.sin(np.clip(u/.18,0,1)*math.pi/2)-.0045*liss(.2,1,u)
    def bande(m,larg,cis): 
        I=np.where(m)[0]; q=[]; h=[]
        for i in I:
            for u in U: q.append(E[i]+D[i]*u*larg(tau[i])+up[i]*cis(tau[i])*u); h.append(hau(u))
        return J.pose(q,h),rev(len(I),len(U)),.0026
    for nom,m in (("reversG",x<.5),("reversD",x>=.5)): a,b,z_=bande(m&(tau<=tg),lambda q:.006+.094*(q/tg)**.55,lambda q:.012*liss(tg*.70,tg,q)); R[nom]=(None,a,b,z_)
    a,b,z_=bande(tau>=tg+.004,lambda q:.050+.008*(1-liss(tg,tg+.25,q)),lambda q:.034*(1-liss(tg,tg+.10,q))); R["col"]=(None,a,b,z_)
    # pochette, poche poitrine
    zz=ze-.125; xs=np.linspace(.128,.206,14); ray=lambda x,z_,B=J: (B.b.ray_cast(Vector((x,-.6,z_)),Vector((0,1,0)))[0] or Vector((x,-.1,z_)))
    Q=[ray(x,zz+.010*(x-.128)/.08+dz) for dz in (0,.001,.020,.021) for x in xs]; R["poche"]=(None,J.pose(Q,np.repeat([.0002,.0030,.0030,.0002],14)),rev(4,14),0)
    R["pochette"]=[]
    for x,hh,l in ((.142,.026,.016),(.158,.036,.018),(.174,.030,.017),(.190,.021,.013)): q=np.array([ray(x+.10*(k*.018)*(1 if x<.16 else -.5),zz+.016+k*hh) for k in np.linspace(0,1,8)]); a=J.pose(q,.003); b=J.pose(q,.013); R["pochette"].append(meche(a+(b-a)*.25,(b-a)/.01,l*.62,.0034))
    # boutons de manche, bouton de veste
    R["boutons_v"]=[]; W=c.sj[c.ix["wrist.L"]]; 
    for sg in (1,-1):
        A=np.array([s.xe,ze]); w=W[[0,2]]
        for k in range(3): q=A+(w-A)*(.955-.030*k); q=J.b.find_nearest(Vector((sg*q[0],W[1]+.075,q[1]-.02)))[0]; a,b=J.pose([q,q],[.001,.011]); R["boutons_v"].append(disque(a,b-a,.0066,.0030))
    for zz in (zb-.015,): q=ray(-(float(e(np.array([zz]))[0])+.020),zz); a,b=J.pose([q,q],[.002,.012]); R["boutons_v"].append(disque(a,b-a,.0100,.0040))
    # la cocarde de la commune, au revers : l'écharpe de l'ancien maire, en plus discret (2026-12-28)
    q=BVHTree.FromPolygons(R["reversD"][1].tolist(),R["reversD"][2]); m_=int(np.argmin(np.abs(R["reversD"][1][4::9,2]-(c.monde("upperarm01.L")[2]-.055))))*9+4; a,n_,_,_=q.find_nearest(Vector(R["reversD"][1][m_])); n_=np.array(n_); n_=n_ if n_[1]<0 else -n_; a=np.array(a)
    for i_,(r_,h_) in enumerate(((.0175,.0040),(.0122,.0052),(.0066,.0064))): R[f"cocarde{i_}"]=[disque(a+n_*.001,n_,r_,h_)]
    # col de chemise : un pied, un tombant, deux pointes
    B=BVHTree.FromPolygons(np.concatenate([c.sv,chem[0]]).tolist(),[q for q in c.f if q[0] in s.corps]+[tuple(i+len(c.sv) for i in q) for q in chem[1]]); ph=np.linspace(.10,2*math.pi-.10,97); V=[]; m=np.minimum(ph,2*math.pi-ph)
    def rayon(phi,z_): o=Vector((0,yc+.004,z_)); d=Vector((math.sin(phi),-math.cos(phi),0)); L=[]; h=B.ray_cast(o+d*.25,-d,.25)[0]; return (h-o).length if h else .07
    z0=zc-.012+.030*liss(.3,2.6,m)-.012*np.exp(-(m/.5)**2); pt=.036*np.clip(1-(m-.10)/.75,0,1)**1.15; ro=[(0*m,.003+0*m),(.018+0*m,.004+0*m),(.034-.004*np.exp(-(m/.5)**2),.0045+0*m),(.0375-.004*np.exp(-(m/.5)**2),.0075+0*m),(.033-.004*np.exp(-(m/.5)**2),.0115+0*m),(.012-.4*pt,.0135+0*m),(-.008-pt,.0125+.004*pt/.034)]; lat=[0,0,0,0,.02,.10,.20]
    for (dz,dr),la in zip(ro,lat):
        phi=ph+np.where(ph<math.pi,1,-1)*la*pt/.034
        raw=np.array([rayon(p_,z_) for p_,z_ in zip(phi,z0+dz)]); r=np.convolve(np.pad(raw,3,mode="edge"),np.ones(7)/7,"valid")+dr; V.append(np.stack([np.sin(phi)*r,yc+.004-np.cos(phi)*r,z0+dz],1))
    V=np.concatenate(V); R["colchemise"]=(None,s.pose(V),rev(len(ro),97),.0022)
    if o_["cravate"]:
        # cravate : le nœud, puis le pan qui plonge sous le gilet
        Cz=lambda z_:-(rayon(0,z_)-(yc+.004)); zt=float(z0[0])+.026; Z=np.linspace(0,1,9); V=[]
        for k,q in enumerate(Z):
            z_=zt-.046*q; l=(.0205-.0085*q)*(1 if 0<k<8 else .82); a=np.linspace(0,2*math.pi,20,endpoint=False); y=Cz(z_)-.010-.004*math.sin(q*math.pi); V.append(np.stack([np.sign(np.cos(a))*np.abs(np.cos(a))**.7*l,y+np.sin(a)*(.0115-.002*q),z_+.003*np.cos(a)**2*(1-q)*1.5],1))
        V=np.concatenate(V); R["noeud"]=(None,s.pose(V),[(i*20+j,(i+1)*20+j,(i+1)*20+(j+1)%20,i*20+(j+1)%20) for i in range(8) for j in range(20)]+[tuple(range(20)),tuple(range(160,180))[::-1]],0)
        z=np.linspace(zt-.040,ze-.165,30); y=np.convolve(np.pad([Cz(q) for q in z],4,mode="edge"),np.ones(9)/9,"valid"); q=np.linspace(0,1,30); l=.0135+.021*q**.75; V=[np.stack([w_*l,y-.0045-b_*(.0030+.0055*np.exp(-(q/.12)**2)),z],1) for w_,b_ in ((-1,0),(-.96,.6),(-.6,1.),(-.18,1.05),(0,.55*0+.75),(.18,1.05),(.6,1.),(.96,.6),(1,0))]; R["cravate"]=(None,s.pose(np.concatenate(V)),grille(9,30),.0015)
    if o_["raies"]:      # une marinière : des bandes découpées dans le tissu même, un encolure ronde
        R.pop("colchemise",0); v,f=chem; R["raies"]=[]
        for k in range(14):
            z1=ze+.030-k*.034; F_=lambda p:np.minimum(p[:,2]-z1+.0065,z1+.0065-p[:,2])
            a,g=coupe(v,f,lambda p:np.minimum(F_(p),.10-t(p)),.002)
            if len(g)>8: nn_=normales(a,g); R["raies"].append((s.pose(a+nn_*.0020),g))
    if o_["papillon"]:      # un nœud papillon : deux ailes pincées, un nœud
        zt=float(z0[0])+.010; y=yc+.004-rayon(0,zt)-.012; P0=[]
        for sg in (1,-1):
            a=np.linspace(0,2*math.pi,20,endpoint=False); V=[]
            for k in np.linspace(0,1,10): h=.0085+.0165*k**.75-.003*(k>.95); e_=.0060+.0045*math.sin(k*math.pi)-.004*(k>.95); V.append(np.stack([sg*(.005+.043*k)+0*a,y+.012*k**2+np.sin(a)*e_*(1+.35*np.cos(a*2+k*3)),zt+np.sign(np.cos(a))*np.abs(np.cos(a))**.8*h],1))
            f_=[(i*20+j,i*20+(j+1)%20,(i+1)*20+(j+1)%20,(i+1)*20+j)[::-sg] for i in range(9) for j in range(20)]+[tuple(range(180,200))[::-sg]]; P0.append((s.pose(np.concatenate(V)),f_))
        q=np.array([[0,y-.004,zt+h] for h in np.linspace(-.013,.013,7)]); v_,f_=meche(q,np.tile([0,-1.,0],(7,1)),.0085,.0085,12); P0.append((s.pose(v_),f_)); R["papillon"]=P0
    if o_["foulard"]:      # un carré noué : un bourrelet plissé autour du cou, un nœud, deux pans courts
        R.pop("colchemise"); th=np.linspace(0,2*math.pi,72,endpoint=False); a=np.linspace(0,2*math.pi,18,endpoint=False); V=[]
        for p_ in th:
            m_=min(p_,2*math.pi-p_); zz=zc+.012+.026*float(liss(.3,2.6,m_))-.012*math.exp(-(m_/.55)**2); r=min(rayon(p_,zz),rayon(p_,zz+.022)+.004)+.0045; g_=.0125*(1+.10*np.sin(a*5+p_*3)); V.append(np.stack([np.sin(p_)*(r+np.cos(a)*g_*.62),yc+.004-np.cos(p_)*(r+np.cos(a)*g_*.62),zz+np.sin(a)*g_*1.25],1))
        n_=len(th); R["foulard"]=(None,s.pose(np.concatenate(V)),[(i*18+j,((i+1)%n_)*18+j,((i+1)%n_)*18+(j+1)%18,i*18+(j+1)%18) for i in range(n_) for j in range(18)],0); zz=zc-.004; y=yc+.004-rayon(0,zz)-.013; L=[]
        q=np.array([[x,y-.004,zz-.006*abs(x)/.012] for x in np.linspace(-.013,.013,7)]); L.append(meche(q,np.tile([0,-1.,0],(7,1)),.0135,.0095,12)); P0=[]
        for sg,lo in ((1,.085),(-1,.070)):
            k=np.linspace(0,1,12); q=np.stack([sg*(.004+.036*k),0*k,zz-.004-lo*k],1); q[:,1]=[yc+.004-rayon(math.atan2(x,.09),z_)*math.cos(math.atan2(x,.09))-.0085-.004*math.sin(u*9) for (x,_,z_),u in zip(q,k)]; l=.007+.019*k**.8; cs=np.linspace(-1,1,9); V=np.concatenate([q+np.stack([cs_*l,-.0022*np.cos(cs_*7)*(1+k),sg*.010*cs_*k],1) for cs_ in cs]); P0.append((s.pose(V),grille(9,12)))
        R["foulard_n"]=[(s.pose(v_),f_) for v_,f_ in L]; R["foulard_p"]=P0
    if not o_["gilet"] and not o_["raies"]:      # la patte du chemisier et ses boutons de nacre
        C_=Lien(v:=R["chemise"][0],R["chemise"][2],R["chemise"][1]); R["nacre"]=[]
        for zz in np.linspace(ze-.075,zh+.07,6):
            q=C_.b.ray_cast(Vector((0,-.6,zz)),Vector((0,1,0)))[0]
            if q: a,b=C_.pose([q,q],[.001,.011]); R["nacre"].append(disque(a,b-a,.0058,.0026))
    # le bas : un pantalon au large, des souliers à semelle plate (on ne les voit que debout ou de côté)
    v,f=s.coque(lambda p:(p[:,2]<zh+.10)&(np.abs(p[:,0])<s.xe+.05),lambda p:.011+.016*liss(zh-.10,.10,p[:,2])*(1-liss(zh,zh+.05,p[:,2])),30,0); v,f=coupe(v,f,lambda p:np.minimum(p[:,2]-.055*c.sj[c.ix["foot.L"]][2]/.09,zh+.075-p[:,2])); R["pantalon"]=(v,s.pose(v),f,.002)
    v,f=s.coque(lambda p:p[:,2]<.13,lambda p:np.full(len(p),.007),14,0); zs=v[:,2].min(); v[:,2]=np.maximum(v[:,2],zs+.004); v,f=coupe(v,f,lambda p:.095-p[:,2]); R["souliers"]=(v,s.pose(v),f,0)
    if not o_["gilet"]: [R.pop(k) for k in ("gilet","patte","boutons_g")]
    if not o_["pochette"]: [R.pop(k) for k in ("pochette","poche")]
    return R
