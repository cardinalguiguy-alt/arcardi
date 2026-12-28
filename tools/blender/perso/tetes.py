"""tetes.py — la peau peinte, les yeux, les cheveux, les sourcils et la moustache en mèches sculptées"""
import math, numpy as np, bpy
from mathutils import Vector
import scene as N, habits as V, coiffes as F
from corps import liss
lin=lambda c:(np.array(c)/255.)**2.2
def peau(c,teint=(207,157,116),ombre=.55,cerne=.35,levres=(.62,(176,98,82))):
    v=c.v; y=c.yeux(); z=y[0][0][2]; xo=abs(y[0][0][0]); C=np.tile(lin(teint),(len(v),1)); b=v[c.g["body"]]; av=b[(np.abs(b[:,0])<.004)&(b[:,2]<z)&(b[:,2]>z-.07)]; nez=av[np.argmin(av[:,1])]
    def teinte(w,col): C[:]=C*(1-w[:,None])+lin(col)*w[:,None]
    g=lambda p,r:np.exp(-(((v-p)/np.array(r))**2).sum(1))
    for sg in (1,-1): teinte(.50*g([sg*.043,nez[1]+.035,nez[2]+.004],(.022,.03,.018)),(208,118,92)); teinte(.55*g([sg*.085,nez[1]+.115,z-.02],(.02,.03,.035)),(205,116,92)); teinte(cerne*g([sg*xo,y[0][0][1],z-.002],(.022,.02,.013)),(158,100,78))
    teinte(.45*g(nez,(.018,.02,.016)),(205,112,88)); me=v[(np.abs(v[:,0])<.004)&(v[:,2]<nez[2])&(v[:,2]>nez[2]-.10)]
    d=np.clip((nez[2]-.012-v[:,2])/.02,0,1)*(1-liss(.075,.10,np.abs(v[:,0])))*liss(nez[2]-.125,nez[2]-.085,v[:,2])*(v[:,1]<nez[1]+.105); teinte(.30*ombre*d,(118,98,88))
    w=np.zeros(len(v)); w[c.g["lips"]]=1; teinte(levres[0]*w,levres[1]); w[:]=0; w[c.g["fingernails"]]=1; teinte(.45*w,(236,190,165))
    j=np.zeros(len(v)); j[:]=.18*liss(.0,.03,np.abs(v[:,0])-(abs(c.tete0[c.ix["finger3-1.L"]][0])-.03)); teinte(j,(205,125,98)); return C
def yeux(c,regard=(0,-1,.0),iris=(96,78,52)):
    B=N.mat((226,218,205),.18); I=N.mat(iris,.25); X=N.mat((48,36,26),.3); P=N.mat((8,7,7),.08); i=c.ix["head"]; r0=np.array(regard,float); r0/=np.linalg.norm(r0)
    for ce,r in c.oeil:
        p=c.monde("head",ce); R=np.array(Vector((0,0,1)).rotation_difference(Vector(r0)).to_matrix())
        def cal(a0,a1,dr,m,n=14):
            a=np.linspace(a0,a1,n); t=np.linspace(0,2*math.pi,40,endpoint=False); q=np.stack([np.outer(np.sin(a),np.cos(t)),np.outer(np.sin(a),np.sin(t)),np.outer(np.cos(a),np.ones(40))],2).reshape(-1,3)*(r+dr); N.ajoute("oeil",q@R.T+p,[(i*40+j,(i+1)*40+j,(i+1)*40+(j+1)%40,i*40+(j+1)%40) for i in range(n-1) for j in range(40)],m)
        w=c.d.get("iris",1); cal(.46*w,math.pi,0,B,24); cal(.40*w,.50*w,.00015,X,6); cal(.215*w,.41*w,-.0002,I); cal(0,.225*w*(1.12 if w>1 else 1),-.0001,P)
        # le reflet : toujours là, en haut du côté de la fenêtre ; sans lui le regard s'éteint
        if c.d.get("reflet",1):
            E=N.mat((255,250,240),.3); b=next(x for x in E.node_tree.nodes if x.type=="BSDF_PRINCIPLED"); b.inputs["Emission Color"].default_value=(1,.97,.92,1); b.inputs["Emission Strength"].default_value=1.1; R0=R; d2=R0@np.array([0,0,1.])+np.array([-.17,0,.19])*w; R=np.array(Vector((0,0,1)).rotation_difference(Vector(d2/np.linalg.norm(d2))).to_matrix()); cal(0,.075*w,.0004,E,5); R=R0
def poils(c,qf,couleur,gris,coupe_="crop",graine=3,sourcil=((0,0),(0,0)),moustache=True,ep_sourcil=1.,cou_sourcil=.72,barbe=False,lunettes=None,ruban=(150,60,46),vieux=(188,182,172)):
    rg=np.random.default_rng(graine); corps=set(c.g["body"].tolist()); z=c.yeux()[0][0][2]; f=[q for q in c.f if all(k in corps for k in q) and c.v[list(q),2].min()>z-.16]; vv,ff,u=V.compacte(c.v,f); L=V.Lien(vv,ff,qf[u]); y=c.yeux(); xo=abs(y[0][0][0]); yo=y[0][0][1]; ec=c.d["tete"]; som=c.v[c.g["body"],2].max()
    col=lambda: lin(couleur)*(1-(k:=np.clip(rg.normal(gris,.22),0,1)))+lin(vieux)*k
    def trace(p,dir_,lon,n,soul):      # une mèche marche sur la peau, dans le sens de la pousse
        p=np.array(L.b.find_nearest(Vector(p))[0]); P=[p]; 
        for i in range(n-1):
            q,nn,_,_=L.b.find_nearest(Vector(P[-1])); nn=np.array(nn); d=np.array(dir_(P[-1]),float); d-=nn*(d@nn); d/=np.linalg.norm(d)+1e-9; P.append(np.array(L.b.find_nearest(Vector(P[-1]+d*lon/(n-1)))[0]))
        P=np.array(P); t=np.linspace(0,1,n); a=L.pose(P,0); b=L.pose(P,.01); nn=(b-a)/.01; return a+nn*(soul(t)*ec)[:,None],nn
    H=V.Tas(); rai=.030      # cheveux : ligne d'implantation, puis des mèches en tuiles, de la nuque au front
    dv=lambda p:(p[1]-yo)       # profondeur derrière l'œil
    def dedans(p): 
        x,d,h=abs(p[0]),dv(p),p[2]-z; front=h>.068-.010*liss(.0,.05,x)+.020*np.exp(-((x-.046)/.016)**2)-.9*max(0,d-.035)*(d>.035); tempe=d>.052 and h>-.004-.30*max(0,d-.075)*(d>.075); nuque=d>.110 and h>-.052; oreille=not(d<.108 and h<.022 and x>.060 and d>.066); return (front and h>.02) or (tempe and oreille) or nuque
    CH=np.array([0,yo+.142,z+.104]); chi=coupe_=="chignon"; tre=coupe_=="tresse"; car=coupe_=="carre"; nu=coupe_=="chauve"; L2=V.Lien(vv,ff,c.sv[u]); RAIE=.024
    if tre: CH=np.array([.040,yo+.128,z-.030])
    if chi:
        def dedans(p):
            x,d,h=abs(p[0]),dv(p),p[2]-z; front=h>.062-.022*(x/.055)**2-.85*max(0,d-.030)*(d>.030) and h>.018; tempe=d>.050 and h>-.004-.25*max(0,d-.075)*(d>.075); return front or (tempe and not(d<.108 and h<.022 and x>.060 and d>.066)) or (d>.110 and h>-.050)
    if tre or car:
        def dedans(p):
            x,d,h=abs(p[0]),dv(p),p[2]-z; front=h>.066-.020*(x/.055)**2-.85*max(0,d-.030)*(d>.030) and h>.018; tempe=d>.050 and h>-.004-.25*max(0,d-.075)*(d>.075); return front or (tempe and not(d<.108 and h<.022 and x>.060 and d>.066)) or (d>.110 and h>-.050)
    if nu:
        def dedans(p):
            x,d,h=abs(p[0]),dv(p),p[2]-z; haut=.046+.010*liss(.10,.15,d); return h<haut+.006*math.sin(p[1]*160+p[0]*90) and ((d>.056 and h>-.004-.25*max(0,d-.075)*(d>.075) and not(d<.108 and h<.022 and x>.060 and d>.066)) or (d>.110 and h>-.052))
    def sens(p):
        if tre:
            q=CH-np.array(p); l=np.linalg.norm(q); a=1-liss(-.01,.055,dv(p)); q=q/max(l,.02); sg=1 if p[0]>0 else -1; return (q*(1-.75*a)+np.array([sg*.95,.25,.12])*a)*3 if l>.022 else np.array([.3,1.,-.2])
        if car: sg=1 if p[0]>RAIE else -1; a=liss(0,.045,abs(p[0]-RAIE)); return np.array([sg*(1.-.45*a),.22-.35*(1-liss(-.01,.04,dv(p)))*(sg<0),-(.95 if sg>0 else .95-.62*(1-liss(-.005,.045,dv(p))))*a])
        if nu: return np.array([0,.75,-.65])
        if chi: q=CH-np.array(p); l=np.linalg.norm(q); return q/max(l,.02)*4 if l>.03 else np.array([.3,1.,.2])
        return coupe_sens(p)
    def coupe_sens(p): x,d,h=p[0],dv(p),p[2]-z; ha=liss(.045,.085,h) if d>.05 else liss(.030,.056,h); return ha*np.array([-.55 if x<.028 else .5,.95,.0])+(1-ha)*np.array([0,.55,-.95])
    ce=np.array([vv[list(q)].mean(0) for q in ff]); ar=np.array([np.linalg.norm(np.cross(vv[q[1]]-vv[q[0]],vv[q[2]]-vv[q[0]])) for q in ff]); ok=np.array([dedans(p) for p in ce]); pr=ar*ok; pts=[]; 
    for i in rg.choice(len(ff),9000,p=pr/pr.sum()):
        w=rg.dirichlet(np.ones(len(ff[i])))*1.; p=(w[:,None]*vv[list(ff[i])]).sum(0)
        if dedans(p) and all((p-q)@(p-q)>.0062**2 for q in pts): pts.append(p)
    ligne=[]
    for x in np.linspace(-.062,.062,44):
        for h in np.arange(.045,.10,.0012):
            q=L.b.ray_cast(Vector((x,-.4,z+h)),Vector((0,1,0)))[0]
            if q is not None and dedans(np.array(q)): ligne.append(np.array(q)); break
    if nu: ligne=[]
    if tre or car:
        for d_ in np.linspace(-.035,.125,34):
            for sg in (1,-1):
                q=L.b.ray_cast(Vector(((RAIE if car else 0)+sg*.0016,yo+d_,z+.4)),Vector((0,0,-1)))[0]
                if q is not None and dedans(np.array(q)): ligne.append(np.array(q))
    pts+=ligne
    pts.sort(key=lambda p:(p[2]-z)*.6+(-dv(p))*.8)
    for p in pts:
        h=p[2]-z; bord=1-liss(0,.03,h-.058)*(dv(p)<.03); tir=chi or tre; lo=(.034+(.040 if not tir else .050)*liss(.0 if tir else .03,.09,h))*(.62 if nu else (1.25 if dv(p)>.04 or p[0]>RAIE else .80) if car else 1); ht=(.0016+(.0065 if not (tir or car) else .0042)*liss(.0,.08,h))+(.0016 if nu else 0); P_,n_=trace(p,(lambda p_,a_=rg.normal(0,.16): sens(p_)+np.array([a_,0,a_*.4])),lo*rg.uniform(.85,1.2),12,lambda t,k=rg.uniform(0,.0022):ht*(.45+.75*np.sin(np.clip(t*1.05,0,1)*math.pi*.86))+k); H.met(*V.meche(P_,n_,.0048*ec*rg.uniform(.7,1.3),.0030*ec),col()*rg.uniform(.9,1.1))
    calotte=[q for q,k,p in zip(ff,ok,ce) if k and dedans(p-np.array([0,0 if dv(p)>.045 else .012,.012 if dv(p)<.06 else 0]))]; cv,cf,_=V.compacte(vv,calotte); cp=L.pose(cv,.0022*ec)
    if chi:      # le chignon : des mèches enroulées en spirale sur une boule, une épingle
        c0=L.pose([CH],.024)[0]; v0=L.pose([CH],.034)[0]-c0; ax=v0/np.linalg.norm(v0); u1=np.cross(ax,[1.,0,0]); u1/=np.linalg.norm(u1); u2=np.cross(ax,u1); ry=.034*ec
        for k in range(46):
            a0=rg.uniform(0,2*math.pi); la=rg.uniform(-.15,1.25); tt=np.linspace(0,1.7,14); lat=la+tt*.16; P_=np.stack([c0+(np.cos(l_)*(math.cos(a0+q_)*u1+math.sin(a0+q_)*u2)+np.sin(l_)*ax*.80)*ry for q_,l_ in zip(tt,lat)]); n_=P_-c0; n_/=np.linalg.norm(n_,axis=1,keepdims=True); H.met(*V.meche(P_,n_,.0062*ec,.0040*ec),col()*rg.uniform(.88,1.1))
        t_=np.linspace(0,2*math.pi,24,endpoint=False); la=np.linspace(-math.pi/2,math.pi/2,12); B_=np.concatenate([c0+(math.cos(l_)*(np.cos(t_)[:,None]*u1+np.sin(t_)[:,None]*u2)+math.sin(l_)*ax*.80)*ry*.97 for l_ in la]); N.ajoute("chignon",B_,[(i*24+j,i*24+(j+1)%24,(i+1)*24+(j+1)%24,(i+1)*24+j) for i in range(11) for j in range(24)],N.mat([x*.7 for x in couleur],.8))
    if car: F.carre(c,H,col,rg,L2,z,yo)
    if tre:
        o_=F.tresse(c,col,rg,L2.pose([CH],.006)[0],1,ruban); o_.objet("tresse",N.mat((90,80,70),.55,attr="c"),sub=1)
    if lunettes: F.lunettes(c,**lunettes)
    S=V.Tas()      # sourcils
    b=c.v[c.g["body"]]
    for sg,(di,de) in zip((1,-1),sourcil):
        for k in range(17):
            a=k/16; x=xo*(.42+1.22*a); zz=z+.0165+.0058*math.sin(min(a*1.25,1)*math.pi*.62)-.0075*max(0,a-.62)*2+di*(1-a)**1.2+de*a; 
            for r in range(2): q=L.b.ray_cast(Vector((sg*x,-.4,zz+(r-.5)*.0042+rg.normal(0,.0006))),Vector((0,1,0)))[0]; P_,n_=trace(q,lambda p_:np.array([sg*(.45+.6*a),0,((.75-1.25*a)*(.5 if c.d.get('iris') else 1))+(de-di)*14]),.0135,6,lambda t:.0014+.0022*np.sin(t*math.pi*.9)); S.met(*V.meche(P_,n_,.0021*ec*ep_sourcil,.0017*ec*ep_sourcil),lin(couleur)*cou_sourcil*rg.uniform(.85,1.15))
    M=V.Tas(); av=b[(np.abs(b[:,0])<.004)&(b[:,2]<z)&(b[:,2]>z-.07)]; nez=av[np.argmin(av[:,1])]; ba=b[c_:=(np.abs(b[:,0])<.004)&(b[:,2]<nez[2]-.008)&(b[:,2]>nez[2]-.05)]; lev=c.v[c.g["lips"]]; zh=lev[np.abs(lev[:,0])<.004][:,2].max(); hz=nez[2]-.0135
    for rang,(zz,lo) in enumerate(((zh+.0025,.013),(zh+.0065,.016),(hz-.0005,.019))):
        for sg in (1,-1):
            n=13-rang*2
            for k in range(n):
                a=(k+.3)/n; x=.001+.0305*a*(1-.16*rang); zz2=zz-.0085*a**2.2; q=L.b.ray_cast(Vector((sg*x,-.4,zz2)),Vector((0,1,0)))[0]
                if q is None: continue
                P_,n_=trace(q,lambda p_:np.array([sg*(.30+1.0*a),0,-1.+.25*a]),lo*rg.uniform(.9,1.1)*(1-.15*a),7,lambda t:.0020+.0044*np.sin(np.clip(t*1.1,0,1)*math.pi*.85)*(1-.35*a)); M.met(*V.meche(P_,n_,.0031*ec,.0026*ec),(lin(couleur)*.9 if rg.random()>gris else lin((122,112,101)))*rg.uniform(.85,1.15))
    if barbe:      # une barbe courte : du bas des favoris au menton, la bouche libre
        W_=V.Tas(); zb=lev[:,2].min(); xb=np.abs(lev[:,0]).max(); zm=(zh+zb)/2; zc_=b[(np.abs(b[:,0])<.004)&(b[:,1]<nez[1]+.075)&(b[:,2]<zb)&(b[:,2]>z-.15)][:,2].min(); Q_=[]
        def poil(p):
            x,d,zz=abs(p[0]),dv(p),p[2]; bas_=zz>zc_-.010+.10*max(0,d-.045); joue=zz<zm+.003+.62*max(0,d+.004) if x>xb*.9 else zz<zb-.0035-.004*(x<.010); return bas_ and joue and d<.074 and zz<z-.012 and (d<.066 or zz<z-.02)
        ok2=np.array([poil(p) for p in ce]); pr2=ar*ok2
        for i in rg.choice(len(ff),9000,p=pr2/pr2.sum()):
            w=rg.dirichlet(np.ones(len(ff[i]))); p=(w[:,None]*vv[list(ff[i])]).sum(0)
            if poil(p) and all((p-q)@(p-q)>.0046**2 for q in Q_): Q_.append(p)
        Q_.sort(key=lambda p:p[2])
        for p in Q_: P_,n_=trace(p,lambda p_:np.array([-.25*np.sign(p[0])*(abs(p[0])>.012),-.25,-1.]),.019*rg.uniform(.8,1.2),7,lambda t:.0016+.0046*np.sin(np.clip(t*1.05,0,1)*math.pi*.8)); W_.met(*V.meche(P_,n_,.0036*ec,.0026*ec,6),col()*rg.uniform(.92,1.12))
        W_.objet("barbe",N.mat((90,80,70),.62,attr="c"),sub=1)
    m=N.mat((90,80,70),.62,attr="c"); H.objet("cheveux",m,sub=1); S.objet("sourcils",m,sub=1); moustache and M.objet("moustache",m,sub=1); N.ajoute("calotte",cp,cf,N.mat([x*.62 for x in couleur],.8),1); print("MECHES",len(pts),flush=True)

def dents(c):
    q=c.peau(c.sv,c.W)
    for g,m in (("helper-upper-teeth",(224,214,194)),("helper-lower-teeth",(214,203,182)),("helper-tongue",(150,72,66))): b=set(c.g[g].tolist()); v,f,_=V.compacte(q,[a for a in c.f if all(k in b for k in a)]); N.ajoute("dents",v,f,N.mat(m,.3),1)

def cils(c,qf,col=(40,30,26)):      # une ligne de cils sculptée, au bord de la paupière du haut
    m=N.mat(col,.6); from mathutils.bvhtree import BVHTree; b=set(c.g['body'].tolist()); B=BVHTree.FromPolygons(qf.tolist(),[q for q in c.f if all(k in b for k in q)])
    for g in ("helper-l-eyelashes-2","helper-r-eyelashes-2"): b=set(c.g[g].tolist()); v,f,_=V.compacte(qf,[a for a in c.f if all(k in b for k in a)]); v=np.array([p+(np.array(B.find_nearest(Vector(p))[0])-p)*(.55 if c.d.get('iris') else .2) for p in v]); N.ajoute("cils",v,f,m,1,ep=.0006)
