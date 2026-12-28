"""coiffes.py — ce que `tetes.poils` ne sait pas faire en suivant la peau : des cheveux qui TOMBENT (le carré de Séverine Bonnefoy), une tresse (Ninon Delaunay), une barbe et des lunettes (Basile Toussaint) (2026-12-28).
Tout se calcule sur la tête AU REPOS, déjà dosée (`c.sv`), puis suit l'os de la tête ; la tresse passe peu à peu de la tête à la poitrine (`suivre`). Dehors est +n, le visage regarde vers −y."""
import math, numpy as np, bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import scene as N, habits as V
from corps import liss
def suivre(c,P,w=None):      # w : combien la poitrine l'emporte sur la tête
    P=np.asarray(P); f=lambda b:P@c.M[c.ix[b],:,:3].T+c.M[c.ix[b],:,3]; h=f("head")
    return h if w is None else h*(1-np.asarray(w)[:,None])+f("spine01")*np.asarray(w)[:,None]
def surface(c): b=set(c.g["body"].tolist()); return BVHTree.FromPolygons(c.sv.tolist(),[q for q in c.f if all(k in b for k in q)])
def carre(c,H,col,rg,L2,z,yo):
    """des mèches plates, du haut de l'oreille à la mâchoire, en deux épaisseurs ; elles rentrent un peu au bout"""
    B=surface(c); ec=c.d["tete"]; axe=c.sj[c.ix["head"]]; cr=c.v[c.g["body"]]
    for rang,(n,h0,h1,so) in enumerate(((46,.060,-.088,.0085),(52,.078,-.080,.0135),(44,.092,-.066,.0175))):
        for k in range(n):
            a=-math.pi*.755+2*math.pi*.755*(k+.5+rg.uniform(-.3,.3))/n; d0=Vector((math.sin(a),math.cos(a),0)); o=Vector((0,yo+.085,z+h0)); q=L2.b.ray_cast(o+d0*.3,-d0)[0]
            if q is None: continue
            p=L2.pose([q],so*ec)[0]; av=liss(.55,.75,abs(a)/math.pi); bout=z+h1-.012*av+rg.uniform(-.004,.004); lon=(z+h0-bout)*ec; m=15; pas=lon/(m-1); P=[p]; nn=[np.array([d0.x,d0.y,0])]
            for i in range(m-1):
                t=(i+1)/(m-1); r=np.array([d0.x,d0.y,0]); q=P[-1]+np.array([0,0,-pas])-r*pas*(.05+.50*liss(.62,1,t))+np.array([0,-1,0])*pas*.10*av; g,n_,_,d=B.find_nearest(Vector(q)); g=np.array(g); n_=np.array(n_); s=(q-g)@n_; so2=(so-.002)*ec
                if s<so2 and d<.05: q=q+n_*(so2-s)*np.array([1,1,.2])
                P.append(q); nn.append(r)
            P=V.liss1(np.array(P),2); H.met(*V.meche(suivre(c,P),np.array(nn),.0072*ec*rg.uniform(.8,1.25),.0036*ec),col()*rg.uniform(.9,1.08))
def tresse(c,col,rg,dep,cote=1,couleur=(150,60,46)):
    """trois brins qui se croisent, de la nuque à la poitrine, par-dessus l'épaule ; un ruban, une touffe"""
    B=surface(c); ec=c.d["tete"]; nk=c.sj[c.ix["neck01"]]; ep=c.sj[c.ix["upperarm01.L"]]; X=cote
    dv=lambda x,z_,e:np.array([X*x,B.ray_cast(Vector((X*x,-.6,z_)),Vector((0,1,0)))[0][1]-e,z_])
    K=np.array([dep,dep+np.array([X*.012,-.004,-.030])*ec,[X*.090,nk[1]+.020,nk[2]+.030],[X*.110,nk[1]-.058,nk[2]+.006],dv(.108,nk[2]-.075,.060),dv(.100,nk[2]-.140,.058),dv(.094,nk[2]-.200,.056)]); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; n=150; t=np.linspace(0,u[-1],n); C=V.liss1(np.stack([np.interp(t,u,K[:,i]) for i in range(3)],1),160)
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); g=[B.find_nearest(Vector(p)) for p in C]; Nn=V.liss1(np.array([p-np.array(q[0]) for p,q in zip(C,g)]),40); Nn-=T*(Nn*T).sum(1,keepdims=True); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True); La=np.cross(T,Nn); s=np.linspace(0,1,n); A=.0150*ec*(1-.36*s)*(.55+.45*liss(0,.10,s)); w=liss(.12,.42,s); H=V.Tas()
    for k in range(3):
        ph=2*math.pi*k/3+s*u[-1]*62; P=C+La*(np.sin(ph)*A)[:,None]+Nn*(np.sin(2*ph)*A*.52)[:,None]
        for j,(dx,dz,l) in enumerate(((0,0,1.),(.50,.10,.62),(-.50,.10,.62),(.22,.42,.5),(-.24,.42,.5))):
            i=np.arange(0,n,2); q=P+La*(dx*A*.62)[:,None]+Nn*(dz*A*.62)[:,None]; v,f=V.meche(q[i],Nn[i],1.,1.,7); v=q[i][:,None]+(v.reshape(len(i),7,3)-q[i][:,None])*(A[i]*l*.62)[:,None,None]/1.; H.met(suivre(c,v.reshape(-1,3),np.repeat(w[i],7)),f,col()*rg.uniform(.86,1.12))
    e=C[-1]; 
    for k in range(16): a=rg.uniform(0,2*math.pi); r=.0075*ec*rg.random()**.5; m=np.linspace(0,1,8)[:,None]; q=e+(La[-1]*math.cos(a)+Nn[-1]*math.sin(a))*r*(1+.9*np.sin(m*2.2))+T[-1]*m*.034*ec*rg.uniform(.8,1.15); v,f=V.meche(q,np.tile(Nn[-1],(8,1)),.0042*ec,.0030*ec); H.met(suivre(c,v,np.ones(len(v))),f,col()*rg.uniform(.9,1.1))
    a=np.linspace(0,2*math.pi,20,endpoint=False); b=np.linspace(0,2*math.pi,8,endpoint=False); R=.0102*ec; v=np.concatenate([e-T[-1]*.004+(La[-1]*math.cos(x)+Nn[-1]*math.sin(x)*.8)*(R+np.cos(b)*.0032)[:,None]+T[-1]*(np.sin(b)*.0062)[:,None] for x in a]); N.ajoute("ruban",suivre(c,v,np.ones(len(v))),[(i*8+j,((i+1)%20)*8+j,((i+1)%20)*8+(j+1)%8,i*8+(j+1)%8) for i in range(20) for j in range(8)],N.mat(couleur,.5),1); return H
def lunettes(c,couleur=(46,38,34),rx=1.36,rz=1.22,carre_=2.,ep=.0021,metal=0):
    """deux cercles (ou deux carrés adoucis), un pont, deux branches jusqu'aux oreilles"""
    B=surface(c); ec=c.d["tete"]; (cg,r),(cd,_)=c.oeil; m=N.mat(couleur,.25,metal=metal); T=V.Tas(); a=np.linspace(0,2*math.pi,40,endpoint=False); e=ep*ec
    def tube(P,ferme=False,r_=e):
        P=np.array(P); n=len(P); t=np.roll(P,-1,0)-np.roll(P,1,0) if ferme else np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); u=np.cross(t,[0,1.,.02]); u/=np.linalg.norm(u,axis=1,keepdims=True); w=np.cross(t,u); b=np.linspace(0,2*math.pi,8,endpoint=False); v=(P[:,None]+(np.cos(b)[None,:,None]*u[:,None]+np.sin(b)[None,:,None]*w[:,None])*r_).reshape(-1,3); T.met(suivre(c,v),[(i*8+j,((i+1)%n)*8+j,((i+1)%n)*8+(j+1)%8,i*8+(j+1)%8) for i in range(n if ferme else n-1) for j in range(8)])
    f=lambda x:np.sign(x)*np.abs(x)**(2/carre_); y=min(cg[1],cd[1])-r*1.30; bords_=[]
    for ce,sg in ((cg,1),(cd,-1)):
        P=np.stack([ce[0]+sg*.10*r+f(np.cos(a))*r*rx,y+.16*np.abs(ce[0]+f(np.cos(a))*r*rx),ce[2]-.10*r+f(np.sin(a))*r*rz],1); 
        g=B.find_nearest; k=max([0]+[(.003*ec-(np.array(p)-np.array(q[0]))@np.array(q[1])) for p in P for q in [g(Vector(p))] if q[3]<.03]); P[:,1]-=min(k,.020); tube(P,True); bords_.append((P,sg))
    p0,p1=(P[np.argmin(np.abs(P[:,0])-.0*P[:,2]+np.abs(P[:,2]-cg[2]-.15*r)*.6)] for P,_ in bords_); s=np.linspace(0,1,12)[:,None]; q=p0+(p1-p0)*s; q[:,2]+=np.sin(s[:,0]*math.pi)*.10*r; q[:,1]-=np.sin(s[:,0]*math.pi)*.20*r+.0045*ec; tube(q,r_=e*1.05)
    o=c.sv[c.g["ears"]]
    for P,sg in bords_:
        i=int(np.argmax(sg*P[:,0]-.4*np.abs(P[:,2]-cg[2]-.35*r))); h=o[o[:,0]*sg>0]; at=h[np.argmax(h[:,2]-1.2*h[:,1])]; b=np.array([at[0]+sg*.001,at[1]+.004,at[2]+.0015]); s=np.linspace(0,1,22)[:,None]; q=P[i]+(b-P[i])*s; q[:,0]+=sg*np.sin(s[:,0]*math.pi)*.006*ec
        for k in range(1,22):
            g,n,_,d=B.find_nearest(Vector(q[k])); l=(q[k]-np.array(g))@np.array(n)
            if l<.0025*ec: q[k,0]+=sg*(.0025*ec-l)
        tube(q,r_=e*.85)
    T.objet("lunettes",m); return T
