/* ══════════════════════════════════════════════════════════════════════════
   bainsTube.js — LE TOBOGGAN, VU DE L'INTÉRIEUR, EN PLEINE DÉFINITION (2026-12-24)

   Guillaume, 2026-12-24 : « Super idée le slide mais meilleure définition, c'est trop cheap. » Le premier dessin (`bainsArt.dansTube`) calculait un
   pixel sur quatre au processeur : c'est ce grain qui faisait cheap. Ici la carte graphique calcule CHAQUE pixel : le tube courbe et sa résine que le
   soleil traverse, l'eau qui file (elle réfracte, elle mousse), le dehors vu par le verre (à l'infini : il ne file pas avec les anneaux), et mes jambes en
   volume, au soleil et mouillées. Aucune image, aucune texture : tout est du calcul, donc net à toute taille d'écran.
   ⚠️ LA RÈGLE N'EST PAS ICI : `bains.js` (`courbe`, `filet`, `pasTube`). L'eau dessinée EST celle de la règle : ce qu'on voit devant soi dit où se pencher.
   ⚠️ Sans WebGL, ou contexte perdu : `dansTube` rend `false`, et l'ancien dessin prend la suite.
   ⚠️ La finesse s'adapte (`Q`) : trois images lentes de suite et le tube se calcule plus petit. Un geste au réflexe se joue d'abord fluide.
   ══════════════════════════════════════════════════════════════════════════ */
import { TUBE, courbe, pente, filet } from "./bains";

const N = 44, R = 1.55, OEIL = 0.92, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* La même succession que l'ancien dessin (mètres) : des hublots, du verre, une torsade, la nuit étoilée, du verre encore, les hublots de l'arrivée. */
const T1 = 16, T2 = 29, T3 = 45, T4 = 61, T5 = 73;
/* Le cap du tube, en radians, à `s` mètres : l'intégrale de `courbe` × 0,055. Il tient le ciel en place pendant que le tube tourne. */
const cap = (s) => { const P = (x) => -0.9 / 0.085 * Math.cos(x * 0.085) - 0.65 / 0.047 * Math.cos(x * 0.047 + 1.3) - 0.25 / 0.19 * Math.cos(x * 0.19 + 0.4); return (P(s) - P(0)) * 0.055; };

const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 uT;uniform vec4 C[${N}];uniform vec4 uE;uniform vec4 uS;uniform vec4 uO;uniform vec4 uL;uniform vec4 uG;uniform vec3 cA;uniform vec3 cB;uniform vec3 cP;uniform vec3 cM;uniform vec3 cD;
// uE : œil x, y, cos et sin du roulis | uS : mètres, vitesse, mon angle, secondes | uO : nuit, soleil, pluie, neige | uL : la sortie x, y, distance, cap | uG : gouttes sur les yeux, ligne d'horizon, cuisses couvertes, agitation
const float R=${R.toFixed(2)};
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return no(p)*.55+no(p*2.1+7.)*.30+no(p*4.3+3.)*.15;}
float bande(float d,float l,float a){return 1.-smoothstep(l-a,l+a,abs(d));}   // un trait de demi-largeur l, adouci sur a

/* ── DEHORS : le ciel, la ville, les arbres. À l'infini : seule la direction compte. ── */
vec3 dehors(vec3 d){
  float az=atan(d.x,d.z)+uL.w,el=d.y,n=uO.x,t=uS.w,gris=1.-uO.y;
  vec3 haut=mix(mix(vec3(.16,.50,.86),vec3(.52,.60,.68),gris),vec3(.015,.03,.11),n),bas=mix(mix(vec3(.74,.91,.98),vec3(.78,.81,.84),gris),vec3(.10,.13,.29),n);
  vec3 c=mix(bas,haut,smoothstep(-.02,.62,el));
  float s=dot(normalize(d),normalize(vec3(sin(1.1-uL.w),.62,cos(1.1-uL.w))));
  c+=(1.-gris*.85)*(1.-n)*(vec3(1.,.86,.55)*pow(max(s,0.),7.)*.42+vec3(1.,.96,.84)*smoothstep(.9978,.9986,s)*1.6);
  float nu=smoothstep(.46,.74,fb(vec2(az*2.2+t*.012,el*6.5/(1.+el*2.))*1.5)+gris*.20)*smoothstep(-.02,.16,el);
  c=mix(c,mix(mix(vec3(1.),vec3(.70,.73,.77),gris),vec3(.13,.16,.31),n)*(.86+.18*no(vec2(az*9.,el*22.))),nu*.88);
  if(n>.3&&el>.02){vec2 g=vec2(az*30.,el*34.),i=floor(g),f=fract(g)-.5;float e=h2(i);c+=step(.90,e)*smoothstep(.16,.02,length(f))*(.5+.5*sin(t*3.+e*90.))*n*(1.-nu);float l=length(vec2(az-.35,el-.46));c+=n*(vec3(1.,.97,.86)*smoothstep(.064,.058,l)+vec3(.4,.5,.8)*exp(-l*7.)*.35);}
  // trois plans : les collines, les toits (leurs fenêtres s'allument), les cimes
  float col=.035+.055*no(vec2(az*2.6,1.))+.02*no(vec2(az*9.,4.));c=mix(c,mix(mix(vec3(.45,.62,.66),vec3(.55,.60,.64),gris),vec3(.05,.07,.17),n),smoothstep(col+.004,col-.004,el));
  float q=az*15.,k=floor(q),f=fract(q),ht=-.035+.085*h1(k+3.),pi=ht+(h1(k)>.35?.045*(1.-abs(f-.5)*2.):.008);float mu=smoothstep(pi+.003,pi-.003,el);
  vec3 fa=mix(vec3(.88,.80,.66),vec3(.80,.62,.50),h1(k+9.))*(.78+.3*f),to=mix(vec3(.50,.27,.22),vec3(.30,.36,.44),step(.5,h1(k+5.)));vec3 ma=mix(fa,to,smoothstep(ht-.002,ht+.002,el));ma=mix(ma,mix(ma*vec3(.10,.13,.28),vec3(.03,.04,.10),.4),n);
  vec2 w=vec2(fract(f*3.)-.5,fract((el-ht)*44.)-.5);float fe=step(abs(w.x),.20)*step(abs(w.y),.30)*step(el,ht-.004)*step(abs(f-.5),.44);ma=mix(ma,mix(vec3(.28,.40,.50),h2(vec2(k*3.+floor(f*3.),floor((el-ht)*44.)))>.45?vec3(1.,.76,.36):vec3(.05,.07,.15),n),fe);
  if(uO.w>.1)ma=mix(ma,mix(vec3(.96,.98,1.),vec3(.34,.40,.60),n),smoothstep(pi-.014,pi-.010,el)*step(ht,el+.006));
  c=mix(c,ma,mu);
  float ar=-.10+.055*no(vec2(az*11.,2.))+.035*no(vec2(az*38.,8.));vec3 ve=mix(vec3(.20,.42,.20),vec3(.36,.55,.24),no(vec2(az*50.,el*70.)))*(.65+1.8*clamp(el-ar+.09,0.,.2)*2.);if(uO.w>.1)ve=mix(ve,vec3(.90,.95,1.),.62);c=mix(c,mix(ve,ve*vec3(.08,.13,.24),n),smoothstep(ar+.005,ar-.005,el));
  return c;}

/* ── MES JAMBES, en volume. Repère : x à ma droite, y depuis la paroi, z devant. ── */
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float jambe(vec3 p){
  float s=p.x<0.?-1.:1.;p.x=abs(p.x);float tr=uG.w*(sin(uS.w*13.+s*2.)*.006+sin(uS.w*5.+s)*.008);p.y-=tr*p.z;
  vec3 ge=vec3(.140,.285,.80),ch=vec3(.095,.150,1.36);
  float d=cone(p,vec3(.125,.150,.05),ge,.112,.068);d=sm(d,length(p-ge-vec3(0.,.010,.0))-.067,.05);d=sm(d,cone(p,ge,ch,.060,.041),.05);
  d=sm(d,cone(p,vec3(.155,.220,.92),vec3(.118,.175,1.14),.054,.038),.05);   // le mollet
  vec3 q=p-vec3(.112,.275,1.425);float an=.16;q.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xy;   // le pied, pointe en l'air, un peu ouvert
  float pi=cone(q,vec3(0.,-.125,.006),vec3(-.004,-.02,.020),.036,.034);pi=sm(pi,cone(q*vec3(.72,1.,1.15),vec3(0.,.0,.024),vec3(.002,.090,.034),.034,.040),.05);pi=sm(pi,cone(q,vec3(0.,-.125,-.045),vec3(0.,.045,.004),.030,.022),.05);d=sm(d,pi,.040);
  float o=cone(q,vec3(-.034,.120,.026),vec3(-.036,.160,.018),.019,.0205);o=min(o,cone(q,vec3(-.008,.128,.028),vec3(-.007,.166,.020),.0135,.0140));o=min(o,cone(q,vec3(.014,.124,.028),vec3(.017,.157,.020),.0125,.0128));o=min(o,cone(q,vec3(.033,.114,.028),vec3(.038,.142,.020),.0118,.0118));o=min(o,cone(q,vec3(.049,.098,.028),vec3(.056,.122,.021),.0112,.0110));
  return sm(d,o,.010);}

vec3 colore(vec2 q0){
  vec2 d=vec2(q0.x*uE.z+q0.y*uE.w,q0.y*uE.z-q0.x*uE.w);float t=uS.w,n=uO.x,jour=1.-n,r0=0.,D0=0.,z=-1.,eau=C[0].w;vec2 p=uE.xy,p0=uE.xy;float e0=C[0].w;
  for(int i=0;i<${N};i++){vec4 c=C[i];p=uE.xy+d*c.z-c.xy;float r=length(p);if(r>=R){float m=clamp((R-r0)/max(r-r0,1e-4),0.,1.);z=mix(D0,c.z,m);p=mix(p0,p,m);eau=mix(e0,c.w,m);break;}r0=r;D0=c.z;p0=p;e0=c.w;}
  vec3 lueur=mix(cA*1.25+vec3(.10,.08,.04),cA*.16+vec3(.03,.04,.10),n),V=normalize(vec3(d.x,-d.y,1.)),col;
  if(uL.z>0.&&(z<0.||z>uL.z)){                                         // LA SORTIE : le hall, son eau, un rideau qui tombe
    vec2 o=(uE.xy+d*uL.z-uL.xy)/R;float rd=no(vec2(o.x*9.,o.y*1.3-t*5.))*.6+no(vec2(o.x*24.,o.y*2.2-t*9.))*.4;vec3 ha=mix(vec3(.80,.86,.84),vec3(.36,.44,.60),n),ea=mix(vec3(.12,.62,.72),vec3(.05,.30,.48),n);
    col=mix(ha,ea,smoothstep(.10,.22,o.y+.03*sin(o.x*9.+t*3.)));col+=.25*smoothstep(.62,.9,no(vec2(o.x*7.+t,o.y*16.-t*2.)))*step(.16,o.y);col=mix(col,vec3(1.),smoothstep(.52,.80,rd)*.55);return col*mix(1.12,.95,n);}
  if(z<0.)return lueur;
  float S=uS.x+z,up=-p.y/R,co=p.x/R,th=atan(co,up),aS=clamp(z*z/(uT.y*.60*R)*1.2,.004,1.5),aT=z/(uT.y*.60)*1.2,xx=th*R;vec3 nrm=vec3(-co,-up,0.);
  bool gl=false,ver=(S>${T1}.&&S<${T2}.)||(S>${T4}.&&S<${T5}.),tor=S>${T2}.&&S<${T3}.,eto=S>${T3}.&&S<${T4}.;
  // le soleil de dehors TRAVERSE la résine : le côté éclairé change dans les virages
  vec3 so=normalize(vec3(sin(1.1-uL.w-z*.03),.85,.4));float tra=max(0.,co*so.x+up*so.y);float lam=exp(-pow((mod(S+4.,8.)-4.)*.62,2.))*n,L=jour*(.56+.60*tra*(.45+.55*uO.y))+n*.13+lam*(.42+.4*max(up,0.));
  vec3 base=cA;float brill=1.,ecl=0.;vec3 plus=vec3(0.);
  if(tor){float a=th/${TAU.toFixed(5)},f=fract(a*2.+S/9.+40.),w=clamp(aT*.4+aS/9.,.004,.4);float b=bande(f-.5,.17,w),c=bande(f-.5,.215,w);base=mix(mix(cA,vec3(.98,.93,.80),c),cB,b);}
  if(eto){                                                             // LA NUIT ÉTOILÉE : fibres optiques, une nébuleuse, un anneau de néon tous les quatre mètres
    float ne=fb(vec2(th*1.6,S*.35)),nf=fb(vec2(th*2.3+9.,S*.5));base=vec3(.016,.022,.075)+vec3(.20,.05,.30)*smoothstep(.45,.85,ne)*.9+vec3(.02,.20,.32)*smoothstep(.45,.85,nf)*.8;L=.75;
    for(int k=0;k<2;k++){float e=k==0?1.:1.9;vec2 g=vec2(xx*3.1,S*2.7)*e+float(k)*17.,i=floor(g),f=(fract(g)-.5)/e;float r=h2(i);vec2 ps=(vec2(h2(i+3.),h2(i+8.))-.5)*.5/e;float ray=.030+aT*1.1;vec2 dd=(f-ps)/vec2(3.1,2.7);float al=1.+uS.y*.09;
      plus+=step(.42,r)*exp(-dot(dd*vec2(1.,1./al),dd*vec2(1.,1./al))/(ray*ray*.30))*(.45+.55*sin(t*(2.+r*3.)+r*80.))*mix(vec3(.72,.86,1.),vec3(1.,.84,.62),h2(i+5.))*(k==0?1.35:.7)*min(1.,.03/ray+.25);}
    float m=mod(S,4.)-2.,id=mod(floor(S/4.),2.);vec3 ne2=mix(vec3(.15,.95,1.),vec3(1.,.25,.72),id);plus+=ne2*(bande(m,.035,aS*.6+.01)*1.9*min(1.,.05/aS+.3)+exp(-m*m*3.2)*.34+exp(-abs(m)*9.)*.5);}
  float hub=0.;bool vit=false;
  if(!ver&&!tor&&!eto){                                                // LES HUBLOTS : un cerclage de laiton, le ciel, et la tache de soleil qu'ils jettent en face
    float cote=co>0.?2.:0.;vec2 o=vec2((abs(th)-1.02)*R,mod(S+cote,4.)-2.);float r=length(o),a=aT+aS*.35;hub=1.-smoothstep(.50-a,.50+a,r);float ce=bande(r-.60,.10,a);
    base=mix(base,vec3(.86,.62,.26),ce);if(ce>.3){L+=.20*(o.y/.6)+.2*max(0.,-(r-.60)*8.);float bo=atan(o.x,o.y)*8./3.14159;ecl+=.5*bande(fract(bo)-.5,.10,.05)*bande(r-.60,.035,a)*jour;}L*=1.-.20*bande(r-.76,.07,.06);
    vec2 so2=vec2((abs(th)-1.75)*R,mod(S+2.-cote+.9,4.)-2.);L+=jour*uO.y*.95*(1.-smoothstep(.42,.60,length(so2*vec2(.8,1.))));vit=hub>.01;}
  // les brides de la résine : tous les trois mètres, l'ombre du cerclage de dehors, le joint et son reflet
  if(!ver){float j=mod(S+1.5,3.)-1.5;L*=1.-.34*bande(j,.13,aS*.6+.02);L*=1.-.55*bande(j,.018,aS*.5+.004)*min(1.,.03/aS+.1);L+=.22*bande(j-.045,.016,aS*.5+.004)*min(1.,.03/aS+.1);if(!eto)L*=.93+.13*fb(vec2(xx*2.2,S*.8));}
  col=base*L*1.28+plus;
  vec3 mon=vec3(d.x,-d.y,1.);
  gl=ver&&up>-.34;if(gl){                                                    // LE VERRE : le dehors, des arceaux de laiton, deux lisses, le reflet du soleil
    vec3 dh=dehors(mon);float a=mod(S+1.,2.)-1.,ar=bande(a,.062,aS*.6+.006),li=max(bande(xx-R*1.86,.050,aT),bande(xx+R*1.86,.050,aT));li=max(li,bande(xx,.026,aT));
    float fre=pow(1.-abs(dot(V,nrm)),4.);col=mix(dh,lueur*.7+.2,fre*.30)*mix(vec3(.93,1.,.99),vec3(1.),.4);col+=jour*uO.y*.20*smoothstep(.42,.5,sin(th*3.+S*.22+1.))*smoothstep(.3,1.,up);
    if(uO.z>.05){vec2 g=vec2(xx*5.,S*2.+t*(1.+uS.y*.12)*2.);float r=no(vec2(g.x*2.,g.y*.35));col=mix(col,col*1.25+.08,smoothstep(.62,.80,r)*uO.z);}
    if(uO.w>.1){vec2 g=vec2(atan(mon.x,mon.z)*26.+sin(t+mon.y*9.)*.6,mon.y*26.+t*6.),i=floor(g);col=mix(col,vec3(.98)*mix(1.,.6,n),step(.84,h2(i))*smoothstep(.22,.06,length(fract(g)-.5)));}
    vec3 la=vec3(.88,.64,.28)*(jour*(.72+.45*max(0.,up)*(1.-.4*clamp(abs(a)/.062,0.,1.)))+n*.24+lam*.8);col=mix(col,la,max(ar,li));brill=1.-max(ar,li);
  }
  if(vit){vec3 dh=dehors(mon);col=mix(col,dh*(1.02+.1*jour),hub);}
  vec3 rf=reflect(V,nrm);float fr=pow(1.-clamp(abs(dot(V,nrm)),0.,1.),3.);
  if(!gl){float lum=smoothstep(.55,.98,rf.y+.25*up)*(jour*.5+lam*1.1);col+=(vec3(1.,.95,.85)*lum*.42+lueur*fr*.34)*(eto?.45:1.);
    vec2 g=vec2(xx*7.,S*5.),i=floor(g),f=fract(g)-.5;float e=h2(i+31.);vec2 o=(vec2(h2(i+1.),h2(i+2.))-.5)*.5;float go=length((f-o)*vec2(1.,.7)),ra=.07+.13*fract(e*7.);if(e>.74&&z<9.&&!vit){float k=(1.-smoothstep(ra-.03,ra+.03,go))*(1.-z/9.);col=mix(col,col*1.18,k);col+=k*(jour*.55+lam*.6+.12)*smoothstep(ra,.0,length(f-o+vec2(.05,.05)));}}
  // L'EAU : elle monte à l'extérieur du virage (la règle), elle file plus vite que moi, elle tire la couleur de ce qu'elle couvre
  float an=atan(p.x,p.y),de=an-eau;de-=floor(de/${TAU.toFixed(5)}+.5)*${TAU.toFixed(5)};float fl=S-t*5.5,la=.56+.09*sin(S*1.7+t*2.6)+.06*sin(S*3.9-t*4.1)+.05*(no(vec2(fl*2.3,3.))-.5),ad=abs(de),w=aT*.7+.012,nap=1.-smoothstep(la-w,la+w,ad);
  col*=1.-.24*(1.-smoothstep(la,la+.17,ad))*(1.-nap);
  if(nap>.001){float pf=smoothstep(0.,.42,la-ad),et=clamp(1.-aS*.45,0.,1.);vec2 u=vec2(de*5.5,fl*.75);float a=no(u),b=no(u*vec2(2.1,2.4)+vec2(0.,t*1.3)),c=no(u*vec2(4.6,5.)-vec2(0.,t*2.2)),e=.012;float gx=(no(u+vec2(.12,0.))-a)*3.+(no((u+vec2(.12,0.))*vec2(2.1,2.4)+vec2(0.,t*1.3))-b)*2.2;float gz=(no(u+vec2(0.,.12))-a)*2.2+(no((u+vec2(0.,.12))*vec2(2.1,2.4)+vec2(0.,t*1.3))-b)*1.6;
    vec3 ne=normalize(nrm+vec3(gx*-nrm.y,gx*nrm.x,gz)*.55*et),r=reflect(V,ne);float f=.04+.75*pow(1.-clamp(dot(-V,ne),0.,1.),3.2);
    vec3 aig=mix(vec3(.16,.74,.86),vec3(.04,.16,.34),n)*(.55+.45*tra+lam*.8);if(eto)aig=vec3(.04,.14,.34);vec3 fond=mix(col*mix(vec3(.92,1.,1.),vec3(.50,.92,1.),pf),aig,pf*.62);fond+=jour*(.55+.5*tra)*.30*pow(smoothstep(.35,.75,1.-abs(a-b)*2.),3.)*et;   // les moires, au fond
    vec3 ci=ver||S<${T1}.+0.?mix(vec3(.80,.95,1.),vec3(.16,.22,.44),n):eto?vec3(.05,.10,.26)+plus*.3:lueur*1.05+.10;ci+=smoothstep(.55,.95,r.y)*(jour*.55+lam*1.2);
    vec3 ea=mix(fond,ci,clamp(f,0.,.85));ea+=vec3(1.,.98,.92)*pow(max(0.,dot(r,normalize(vec3(so.x*.6,.9,.45)))),42.)*(jour*1.3*(.35+uO.y)+lam*1.6+.10)*et;
    float ec=smoothstep(.10,.0,la-ad)*(.45+.55*c)+smoothstep(.66,.88,b*.55+c*.45)*(.35+.4*smoothstep(8.,17.,uS.y));
    float mo=an-uS.z;mo-=floor(mo/${TAU.toFixed(5)}+.5)*${TAU.toFixed(5)};float si=smoothstep(3.6,1.4,z)*smoothstep(.10,.0,abs(abs(mo)-.10-.12*max(0.,z-1.2))-.05);ec+=si*(.4+.6*c)*smoothstep(5.,12.,uS.y);   // mon sillage
    ea=mix(ea,mix(vec3(.96,1.,1.),vec3(.44,.56,.76),n*(1.-lam*.7))*(eto?.55:1.),clamp(ec,0.,1.)*.86);col=mix(col,ea,nap);}
  float br=1.-exp(-pow(z/30.,2.2));if(ver)br*=.55;if(eto)br*=.35;col=mix(col,lueur,br);
  if(uL.z>0.)col+=mix(vec3(.75,.95,.96),vec3(.2,.32,.5),n)*exp(-(uL.z-z)*.35)*smoothstep(30.,2.,uL.z)*.8;   // le jour qui arrive du bout
  // MES JAMBES : on ne marche dans leur volume que là où elles peuvent être
  float ca=cos(uS.z),sa=sin(uS.z);vec3 rd=vec3(d.x*ca-d.y*sa,-(d.x*sa+d.y*ca),1.);vec2 pb=vec2(p.x*ca-p.y*sa,R-(p.x*sa+p.y*ca));
  col*=1.-.55*smoothstep(1.95,1.0,z)*smoothstep(.42,.05,abs(pb.x))*smoothstep(.5,.0,pb.y);   // leur ombre dans l'eau
  if(rd.y<-.12&&abs(rd.x)<.75){vec3 ro=vec3(0.,${OEIL.toFixed(2)},0.);float l=length(rd);vec3 r=rd/l;float k=.16,m=1.;bool to=false;for(int i=0;i<64;i++){m=jambe(ro+r*k);if(m<.0008+.0012*k){to=true;break;}k+=m*.90;if(k>1.95)break;}
    if(to){vec3 P=ro+r*k;vec2 e=vec2(.0022,0.);vec3 q=normalize(vec3(jambe(P+e.xyy)-jambe(P-e.xyy),jambe(P+e.yxy)-jambe(P-e.yxy),jambe(P+e.yyx)-jambe(P-e.yyx)));
      vec3 lm=normalize(vec3(so.x*ca*.7,.80,-.42));float di=dot(q,lm),ao=smoothstep(.02,.22,P.y)*.45+.55;ao*=.72+.28*smoothstep(.0,.05,jambe(P+q*.06));vec3 pe=cP;float ge=length(P-vec3(sign(P.x)*.14,.36,.79));pe=mix(pe,pe*vec3(1.06,.86,.82),smoothstep(.13,.03,ge)*.5);pe=mix(pe,pe*vec3(1.05,.88,.86),smoothstep(1.36,1.48,P.z)*smoothstep(.34,.44,P.y)*.6);
      float bm=uG.z-.02*sin(P.x*26.),ti=0.;if(P.z<bm){float pl=no(vec2(P.x*34.,P.z*9.));pe=mix(cM,cD,smoothstep(bm-.045,bm-.040,P.z))*(.86+.24*pl);ti=1.;q=normalize(q+vec3((pl-.5)*.35,0.,0.));}
      vec3 lk=eto?vec3(.34,.44,.74):mix(vec3(.92,.88,.80),lueur,.22),am=eto?vec3(.16,.14,.30):mix(lueur*.16+.20,vec3(.16,.18,.30),n*.7);float lz=mix(1.,.30+lam*.9,n);if(eto)lz=.9;
      float og=0.;if(P.z>1.42){vec3 f=vec3(abs(P.x)-.112,P.y-.275,P.z-1.425);f.xy=mat2(cos(.16),-sin(.16),sin(.16),cos(.16))*f.xy;og=smoothstep(.0145,.0115,length((f.xy-vec2(-.036,.163))*vec2(1.,.85)));og=max(og,smoothstep(.0095,.007,length(f.xy-vec2(-.007,.169))));og=max(og,smoothstep(.0085,.006,length(f.xy-vec2(.017,.160))));og=max(og,smoothstep(.0078,.0055,length(f.xy-vec2(.038,.145))));og*=step(q.z,-.2);pe=mix(pe,pe*1.10+vec3(.06,.03,.04),og);}
      vec3 c=pe*(lk*smoothstep(-.35,1.,di)*1.02*lz+am*(.62+.38*q.y)*.95)*ao;c+=pe*vec3(.42,.10,.04)*smoothstep(.5,.0,abs(di))*.22*lz*(1.-ti);
      vec3 hh=normalize(lm-r);float sp=pow(max(0.,dot(q,hh)),ti>.5?14.:58.)*(ti>.5?.10:.62);float rl=pow(1.-max(0.,dot(q,-r)),3.);c+=sp*lk*lz+rl*(ver?vec3(.75,.90,1.)*jour:lueur)*.30;
      vec2 gg=vec2(P.x*60.,P.z*34.+P.y*30.),i=floor(gg);float g=h2(i+5.);if(g>.80&&ti<.5){vec2 f=fract(gg)-.5;float s=smoothstep(.26,.16,length(f));c=mix(c,c*1.10,s);c+=s*.55*lz*smoothstep(.16,.0,length(f+vec2(.08,-.08)));}   // elle perle
      col=mix(c,vec3(.95,1.,1.)*mix(1.,.5,n),smoothstep(.10,.045,P.y+.03*no(vec2(P.x*30.,t*9.)))*.75);}}
  return col;}

void main(){
  vec2 px=vec2(gl_FragCoord.x,uT.y-gl_FragCoord.y),q=vec2(px.x-.5*uT.x,px.y-uT.y*uG.y)/(uT.y*.60);
  float ve=0.;if(uG.x>.01){                                            // un rideau d'eau passé : elle coule sur les yeux, l'image ondule, puis se nettoie
    for(int k=0;k<2;k++){vec2 g=vec2(q.x*(4.+3.*float(k)),q.y*(2.6+2.*float(k))-uS.w*.35+float(k)*9.),i=floor(g),f=fract(g)-.5;vec2 o=(vec2(h2(i),h2(i+4.))-.5)*.4;float ra=.38*(.35+.65*uG.x)*(.4+.6*h2(i+7.)),l=length((f-o)*vec2(1.,.8));float m=smoothstep(ra,ra*.55,l)*step(.45,h2(i+13.))*smoothstep(.02,.35,uG.x);q+=(f-o)*m*.40*uG.x;ve=max(ve,m*smoothstep(ra*.45,ra,l));}
    q+=vec2(sin(q.y*21.+uS.w*9.),cos(q.x*17.-uS.w*7.))*.012*uG.x*uG.x;}
  vec3 c=colore(q)+ve*.24*uG.x*uG.x;
  c*=1.-.30*dot(q,q)*.62;c=c*(1.+c*.10)/(1.+c*.24)*1.12;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);
  c+=(h2(px+fract(uS.w)*91.)-.5)*.010;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

/* Les couleurs du bâtiment (`piscineProjet.COULEURS`) : la résine, la rayure de la torsade. */
const TEINTES = { "": [[0.93, 0.56, 0.15], [0.85, 0.28, 0.20]], corail: [[0.93, 0.45, 0.50], [0.33, 0.70, 0.57]], minuit: [[0.80, 0.20, 0.15], [0.20, 0.33, 0.66]] };
const rvb = (c, d) => { const h = /^#?([0-9a-f]{6})$/i.exec(c || ""); if (h) { const n = parseInt(h[1], 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; } const m = /rgb\((\d+), ?(\d+), ?(\d+)/.exec(c || ""); return m ? [m[1] / 255, m[2] / 255, m[3] / 255] : d; };
let G = null, Q = 1, lent = 0, avant = 0, goutte = 0, zone = -1;
const TAMPON = new Float32Array(N * 4);
function ouvrir() {
  if (G !== null) return G; G = false;
  try {
    const c = document.createElement("canvas"), gl = c.getContext("webgl", { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); if (!gl) return G;
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.useProgram(p);
    const U = {}; for (const n of ["uT", "C", "uE", "uS", "uO", "uL", "uG", "cA", "cB", "cP", "cM", "cD"]) U[n] = gl.getUniformLocation(p, n);
    c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); G = false; });
    G = { c, gl, U };
  } catch (e) { console.warn("[BAINS] toboggan sans WebGL :", e && e.message); G = false; }
  return G;
}
/* Compilé dès la montée de l'escalier : le premier virage ne doit pas attendre le compilateur. */
export const preparer = () => !!ouvrir();

const CUISSE = { short: 0.40, retro: 0.34, boxer: 0.30 };              // jusqu'où le maillot couvre la cuisse, en mètres ; les autres coupes laissent la jambe nue
/* `o` : { peau, mail, coul, amb } (`mail` : la fiche du maillot). Rend `false` si la carte graphique ne suit pas : l'appelant garde l'ancien dessin. */
export function dansTube(ctx, W, H, q, now, nk, o) {
  const g = ouvrir(); if (!g) return false; const { c, gl, U } = g;
  /* La finesse. ⚠️ `gl` rend la main avant d'avoir fini : c'est l'écart entre deux images qui dit la vérité, pas le temps passé ici. */
  const ecart = now - avant; avant = now; if (ecart > 400) { goutte = 0; zone = -1; lent = 0; } else { lent = Math.max(0, lent + (ecart > 25 ? 1 : -0.25)); if (lent > 6 && Q > 0.45) { Q *= 0.8; lent = 0; } }
  const k = Math.min(1, Math.sqrt(1.15e6 / (W * H))) * Q, w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  // l'axe du tube devant moi : le virage, la pente, et où court l'eau
  const s0 = q.s; let hx = 0, hy = 0, x = 0, y = 0, d = 0, D = 0.30, i = 0, sx = 0, sy = 0; const e = 0.2, fin = TUBE.long - s0, A = TAMPON;
  while (i < N) { while (i < N && D <= d + e) { A[i * 4] = x + hx * (D - d); A[i * 4 + 1] = y + hy * (D - d); A[i * 4 + 2] = D; A[i * 4 + 3] = filet(s0 + D, q.v); i++; D = D * 1.105 + 0.06; } if (fin >= d && fin < d + e) { sx = x; sy = y; } hx += courbe(s0 + d) * 0.055 * e; hy += (0.5 - pente(s0 + d)) * 0.035 * e; x += hx * e; y += hy * e; d += e; }
  const z = s0 < T1 ? 0 : s0 < T2 ? 1 : s0 < T3 ? 2 : s0 < T4 ? 3 : s0 < T5 ? 4 : 5; if (z !== zone) { if (zone === 1 || zone === 3 || zone === 4) goutte = 1; zone = z; } goutte *= Math.exp(-Math.min(ecart, 60) / 620);   // en quittant le verre et les étoiles, on traverse un rideau d'eau
  const vit = q.v / 10, sec = now / 1000, r = q.a * 0.62 + Math.sin(now / 47) * 0.0024 * vit + Math.sin(now / 23) * 0.0012 * vit, exx = Math.sin(q.a) * (R - OEIL), ey = Math.cos(q.a) * (R - OEIL), amb = o.amb || {}, T = TEINTES[o.coul] || TEINTES[""], cuisse = o.mail ? CUISSE[o.mail.coupe] || 0 : 0;
  gl.viewport(0, 0, w, h); gl.uniform2f(U.uT, w, h); gl.uniform4fv(U.C, A); gl.uniform4f(U.uE, exx, ey, Math.cos(r), Math.sin(r)); gl.uniform4f(U.uS, s0, q.v, q.a, sec % 1000); gl.uniform4f(U.uO, nk, amb.soleil == null ? 1 : amb.soleil, amb.pluie || 0, amb.neige || 0);
  gl.uniform4f(U.uL, sx, sy, fin < 40 ? Math.max(0.05, fin) : -1, cap(s0)); gl.uniform4f(U.uG, goutte, 0.50 + Math.sin(now / 61) * 0.0016 * vit, cuisse, vit); gl.uniform3fv(U.cA, T[0]); gl.uniform3fv(U.cB, T[1]); gl.uniform3fv(U.cP, rvb(o.peau, [0.93, 0.76, 0.60])); gl.uniform3fv(U.cM, rvb(o.mail && o.mail.c, [0.2, 0.3, 0.5])); gl.uniform3fv(U.cD, rvb(o.mail && o.mail.d, [0.9, 0.9, 0.85]));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.setTransform(1, 0, 0, 1, 0, 0); const li = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, W, H);
  // PAR-DESSUS : ce que mes talons soulèvent, et le vent de la vitesse. Des gouttes rondes, chacune son arc.
  const h1 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, dedans = 1 - clamp(Math.abs(q.a - filet(s0, q.v)) / 0.75, 0, 1), px = W / 2 + Math.sin(q.a * 0.38) * H * 0.16, py = H * 0.80;
  ctx.fillStyle = nk > 0.5 ? "#c4d6ee" : "#f6ffff";
  for (let n = 0, nb = Math.round((6 + q.v * 3.2) * dedans); n < nb; n++) { const v = now / (300 + 240 * h1(n, 1)) + h1(n, 2), u = v % 1, g2 = h1(n, Math.floor(v)), cc = n & 1 ? 1 : -1, X = px + cc * H * (0.06 + (0.10 + 0.42 * g2) * u), Y = py - Math.sin(u * 2.7) * H * (0.07 + 0.22 * h1(n + 9, Math.floor(v))) + u * u * H * 0.16; ctx.globalAlpha = (1 - u) * 0.80; ctx.beginPath(); ctx.ellipse(X, Y, H * (0.0016 + 0.0042 * u), H * (0.0016 + 0.0056 * u), cc * 0.5, 0, TAU); ctx.fill(); }
  if (q.v > 11) { ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round"; for (let n = 0; n < (q.v - 11) * 4; n++) { const v = now / 300 + h1(n, 11), u = v % 1, a = h1(n, Math.floor(v)) * TAU, r1 = H * (0.46 + 0.6 * u), l = H * (0.02 + 0.09 * u); ctx.globalAlpha = 0.04 + 0.12 * u; ctx.lineWidth = H * 0.0022; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r1 * 1.3, H * 0.5 + Math.sin(a) * r1); ctx.lineTo(W / 2 + Math.cos(a) * (r1 * 1.3 + l), H * 0.5 + Math.sin(a) * (r1 + l)); ctx.stroke(); } }
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = li;
  if (fin < 3) { ctx.globalAlpha = clamp(1 - fin / 3, 0, 1); ctx.fillStyle = "#f0fffd"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  return true;
}
export const finesse = () => Q;
