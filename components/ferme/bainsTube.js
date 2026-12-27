/* ══════════════════════════════════════════════════════════════════════════
   bainsTube.js — LE TOBOGGAN, VU DE L'INTÉRIEUR, EN PLEINE DÉFINITION (2026-12-24)

   Guillaume, 2026-12-24 : « Super idée le slide mais meilleure définition, c'est trop cheap. » Le premier dessin (`bainsArt.dansTube`) calculait un
   pixel sur quatre au processeur : c'est ce grain qui faisait cheap. Ici la carte graphique calcule CHAQUE pixel : le tube courbe et sa résine que le
   soleil traverse, l'eau qui file (elle réfracte, elle mousse), le dehors vu par le verre (à l'infini : il ne file pas avec les anneaux), et mes jambes en
   volume, au soleil et mouillées. Aucune image, aucune texture : tout est du calcul, donc net à toute taille d'écran.
   ⚠️ LE TRAIT EST CELUI DU JEU (Guillaume, 2026-12-24 : « pareil pour le toboggan et les pieds un peu cheap du personnage », à propos d'un décalage de
   réalisme). Une première version imitait la photo : reflets de Fresnel, bruit, grain. Dedans, des jambes simples paraissaient en plastique ; et la vue
   entière ne ressemblait plus au jeu d'où l'on venait. Tout est donc DESSINÉ, tube et jambes par la même main : quatre paliers de lumière francs
   (`teinte`), un contour sombre (`TRAIT`), l'eau en aplats avec ses filets blancs, la brume par anneau. La définition, elle, reste entière.
   ⚠️ LA RÈGLE N'EST PAS ICI : `bains.js` (`courbe`, `filet`, `pasTube`). L'eau dessinée EST celle de la règle : ce qu'on voit devant soi dit où se pencher.
   ⚠️ Sans WebGL, ou contexte perdu : `dansTube` rend `false`, et l'ancien dessin prend la suite.
   ⚠️ La finesse s'adapte (`Q`) : trois images lentes de suite et le tube se calcule plus petit. Un geste au réflexe se joue d'abord fluide.
   ══════════════════════════════════════════════════════════════════════════ */
import { TUBE, courbe, pente, filet, eauTube } from "./bains";

const N = 44, R = 1.55, OEIL = 0.92, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* 2026-12-27 — la succession suit la chute (mètres) : deux hublots au seuil ; LE VERRE pendant la grande chute, pour voir le sol qui monte ; la torsade dans les virages ; LA NUIT ÉTOILÉE pour la seconde chute, qu'on ne voit donc pas venir ; le verre encore, la façade arrive ; le mur, puis la halle. */
const T1 = 2.5, T2 = 34, T3 = 62, T4 = 104, MUR = TUBE.mur;
/* Le cap du tube, en radians, à `s` mètres : l'intégrale de `courbe` × 0,055. Il tient le ciel en place pendant que le tube tourne. */
const PAS_C = 0.5, CAPS = [0], CHUTES = [0]; for (let s = 0; s < TUBE.long + 4; s += PAS_C) { CAPS.push(CAPS[CAPS.length - 1] + courbe(s) * 0.055 * PAS_C); CHUTES.push(CHUTES[CHUTES.length - 1] + Math.sin(pente(s)) * PAS_C); }
const table = (L, s) => { const u = clamp(s / PAS_C, 0, L.length - 1.001), i = Math.floor(u); return L[i] + (L[i + 1] - L[i]) * (u - i); }, cap = (s) => table(CAPS, s);
/* Ma hauteur au-dessus du sol. La chute entière fait plus de quarante mètres : ramenée à vingt-quatre, elle fait déjà peur et tient encore dans le quartier. */
const BAS = table(CHUTES, TUBE.long), hauteur = (s) => 1.7 + 22.3 * (1 - table(CHUTES, s) / BAS);

const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 uT;uniform vec4 C[${N}];uniform vec4 uE;uniform vec4 uS;uniform vec4 uO;uniform vec4 uL;uniform vec4 uG;uniform vec4 uP;uniform vec3 cA;uniform vec3 cB;uniform vec3 cP;uniform vec3 cM;uniform vec3 cD;
// uE : œil x, y, cos et sin du roulis | uS : mètres, vitesse, mon angle, secondes | uO : nuit, soleil, pluie, neige | uL : la sortie x, y, distance, cap | uG : gouttes sur les yeux, ligne d'horizon, cuisses couvertes, agitation | uP : la focale (elle s'ouvre avec la vitesse), la pente, ma hauteur, l'eau qui freine
const float R=${R.toFixed(2)};
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return no(p)*.55+no(p*2.1+7.)*.30+no(p*4.3+3.)*.15;}
float bande(float d,float l,float a){return 1.-smoothstep(l-a,l+a,abs(d));}   // un trait de demi-largeur l, adouci sur a

float pal(float v,float a,float w){return smoothstep(a-w,a+w,v);}   // un palier franc, adouci sur un pixel ou deux
/* Quatre tons d'une même couleur : l'ombre tire vers le violet, la lumière vers la paille. C'est toute la lumière du toboggan. */
vec3 teinte(vec3 b,float L){vec3 c=mix(b*vec3(.62,.46,.54),b*vec3(.86,.75,.76),pal(L,.30,.012));c=mix(c,b,pal(L,.56,.012));return mix(c,mix(b,vec3(1.,.96,.80),.36),pal(L,.98,.012));}

/* La pente bascule le regard : en pleine chute, l'horizon est au-dessus de ma tête et c'est le sol que j'ai devant les pieds. */
vec3 monde(vec2 d){float c=cos(uP.y),s=sin(uP.y);return vec3(d.x,-d.y*c-s,-d.y*s+c);}
/* LE SOL, vu d'en haut : des pelouses, une allée, des arbres en boule, un bassin. Il grandit à mesure qu'on tombe : c'est lui qui dit la hauteur. */
vec3 leSol(vec3 d,vec3 loin){
  float k=uP.z/max(-d.y,.03),ca=cos(uL.w),sa=sin(uL.w),n=uO.x;vec2 g=d.xz*k;g=vec2(g.x*ca+g.y*sa,g.y*ca-g.x*sa)+vec2(sa,ca)*uS.x*.45;float w=.004*k+.02;
  vec3 c=mix(vec3(.45,.68,.33),vec3(.37,.60,.30),pal(no(g*.22),.5,.02+w*.2));c=mix(c,vec3(.52,.74,.38),pal(no(g*.6+9.),.66,.02+w*.4));
  float al=g.x+2.2*sin(g.y*.16),br=mod(g.y+1.5*sin(g.x*.2),22.)-11.;float ch=max(bande(al-3.,1.15,w),bande(br,.95,w));c=mix(c,c*.70,max(bande(al-3.,1.35,w),bande(br,1.15,w)));c=mix(c,mix(vec3(.93,.85,.68),vec3(.86,.76,.58),pal(no(g*2.4),.55,.03+w)),ch);
  vec2 bp=vec2(abs(g.x+9.)-4.6,abs(mod(g.y,44.)-22.)-7.);float bd=max(bp.x,bp.y);c=mix(c,vec3(.95,.92,.84),pal(-bd,-.9,w));c=mix(c,mix(vec3(.20,.70,.82),vec3(.42,.84,.90),pal(no(g*1.6+uS.w*.5),.60,.04)),pal(-bd,0.,w));
  for(int q=0;q<2;q++){vec2 e=g/(q==0?6.3:4.1)+float(q)*5.3,i=floor(e),f=(fract(e)-.5)*(q==0?6.3:4.1);float r=h2(i+float(q)*7.),R0=(q==0?1.9:1.2)*(.7+.5*fract(r*7.));vec2 o=(vec2(h2(i+2.),h2(i+6.))-.5)*1.6;f-=o;float ok=step(.52,r)*step(1.8,abs(al-3.))*step(.8,bd);float l=length(f)+.16*sin(atan(f.x,f.y)*7.+r*20.);
    c=mix(c,c*.66,ok*pal(-length(f-vec2(.7,-.5)),-R0,w));c=mix(c,vec3(.13,.24,.15),ok*pal(-l,-R0-.10,w));c=mix(c,vec3(.24,.47,.25),ok*pal(-l,-R0,w));c=mix(c,vec3(.36,.62,.31),ok*pal(-length(f+vec2(.35,-.35))-.12*sin(r*40.+f.x*5.),-R0*.62,w));}
  if(uO.w>.1)c=mix(c,vec3(.93,.96,1.),.72);c=mix(c,c*vec3(.20,.26,.48),n);return mix(c,loin,smoothstep(40.,95.,k));}
/* LA HALLE, une fois le mur passé : ses poutres, ses grandes baies, le bassin et ses lignes d'eau. */
vec3 halle(vec3 d){
  float n=uO.x,l=length(d.xz),el=d.y/max(l,.05),az=atan(d.x,d.z)+uL.w;vec3 mu=mix(vec3(.95,.92,.82),vec3(.62,.54,.50),n),c=mu;
  vec2 b=vec2(fract(az*3.2)-.5,(el-.24)/.30);float ar=max(abs(b.x)/.34,b.y>.45?length(vec2(b.x/.34,(b.y-.45)/.55)):abs(b.y+.1)/1.);vec3 ci=mix(vec3(.66,.88,.95),vec3(.10,.15,.34),n);c=mix(c,mix(vec3(.92,.72,.32),vec3(.50,.38,.30),n),pal(-ar,-1.12,.02));c=mix(c,ci,pal(-ar,-1.,.02)*(1.-max(bande(b.x,.02,.012),bande(b.y,.03,.02))));
  if(el>.62){vec2 p=d.xz/max(d.y,.05)*6.;c=mix(mu*.92,mix(vec3(.66,.44,.27),vec3(.36,.25,.24),n),bande(mod(p.y+uS.x,4.)-2.,.30,.05));c=mix(c,vec3(1.,.93,.70),pal(-length(vec2(p.x,mod(p.y+uS.x+2.,4.)-2.)),-.34,.04)*(.35+.65*n));}
  if(el<-.04){float k=max(uP.z,1.8)/max(-d.y,.03);vec2 g=d.xz*k+vec2(0.,uS.x);float w=.004*k+.02,bd=abs(g.x)-6.;vec3 e=mix(vec3(.18,.68,.80),vec3(.08,.30,.50),n);e=mix(e,mix(vec3(.50,.90,.93),vec3(.24,.52,.74),n),pal(no(g*vec2(1.5,1.)+uS.w*.7),.62,.04));
    float li=bande(mod(g.x+1.,2.)-1.,.07,w);e=mix(e,mix(vec3(.90,.28,.22),vec3(1.),step(.5,fract(g.y*.5))),li);vec3 so=mix(mu,mu*.86,max(bande(fract(g.x)-.5,.02,w),bande(fract(g.y)-.5,.02,w)));c=mix(c,mix(so,e,pal(-bd,0.,w)),smoothstep(-.04,-.07,el));}
  return c;}
/* ── DEHORS : le ciel, la ville, les arbres. À l'infini : seule la direction compte. ── */
vec3 dehors(vec3 d){
  float az=atan(d.x,d.z)+uL.w,el=clamp(d.y/max(length(d.xz),.05),-4.,4.),n=uO.x,t=uS.w,gris=1.-uO.y;
  vec3 haut=mix(mix(vec3(.24,.58,.86),vec3(.56,.64,.70),gris),vec3(.05,.08,.21),n),bas=mix(mix(vec3(.76,.91,.95),vec3(.78,.81,.84),gris),vec3(.16,.21,.42),n);
  vec3 c=mix(bas,haut,floor(smoothstep(-.02,.62,el)*7.+.5)/7.);
  float s=dot(normalize(d),normalize(vec3(sin(1.1-uL.w),.62,cos(1.1-uL.w))));
  c=mix(c,vec3(1.,.95,.74),(1.-gris*.85)*(1.-n)*(.30*pal(s,.955,.0015)+.30*pal(s,.980,.001)));c=mix(c,vec3(1.,.98,.86),pal(s,.9925,.0006)*(1.-gris)*(1.-n));
  float q0=fb(vec2(az*2.2+t*.012,el*6.5/(1.+el*2.))*1.5)+gris*.16;vec3 bl=mix(mix(vec3(1.),vec3(.80,.83,.86),gris),vec3(.25,.30,.50),n);float hc=smoothstep(-.02,.10,el);
  c=mix(c,bl*vec3(.84,.90,.96),pal(q0,.565,.006)*hc);c=mix(c,bl,pal(q0,.615,.006)*hc);
  if(n>.3&&el>.02){vec2 g=vec2(az*30.,el*34.),i=floor(g),f=fract(g)-.5;float e=h2(i);c=mix(c,vec3(1.,.97,.84),step(.90,e)*pal(-length(f),-.10,.03)*(.55+.45*sin(t*3.+e*90.))*n*(1.-pal(q0,.565,.006)));float l=length(vec2(az-.35,el-.46));c=mix(c,mix(vec3(.32,.38,.62),vec3(1.,.96,.82),pal(-l,-.062,.002)),pal(-l,-.105,.002)*n);}
  // trois plans : les collines, les toits (leurs fenêtres s'allument), les cimes
  float col=.035+.055*no(vec2(az*2.6,1.))+.02*no(vec2(az*9.,4.));vec3 co=mix(mix(vec3(.50,.70,.66),vec3(.56,.63,.66),gris),vec3(.10,.14,.30),n);c=mix(c,co*1.10,pal(-el,-col,.002));c=mix(c,co*.90,pal(-el,-col+.022+.03*no(vec2(az*7.,9.)),.002));
  float q=az*15.,k=floor(q),f=fract(q),ht=-.035+.085*h1(k+3.),pi=ht+(h1(k)>.35?.045*(1.-abs(f-.5)*2.):.008);float mu=pal(-el,-pi,.002);
  vec3 fa=mix(vec3(.95,.88,.72),vec3(.88,.68,.54),h1(k+9.))*(f<.62?1.:.80),to=mix(vec3(.72,.34,.24),vec3(.40,.44,.56),step(.5,h1(k+5.)))*(f<.5?1.10:.84);vec3 ma=mix(fa,to,pal(el,ht,.002));ma=mix(ma,ma*vec3(.24,.27,.48),n);
  vec2 w=vec2(fract(f*3.)-.5,fract((el-ht)*44.)-.5);float fe=step(abs(w.x),.20)*step(abs(w.y),.30)*step(el,ht-.004)*step(abs(f-.5),.44);ma=mix(ma,mix(vec3(.28,.42,.54),h2(vec2(k*3.+floor(f*3.),floor((el-ht)*44.)))>.45?vec3(1.,.80,.42):vec3(.10,.13,.26),n),fe);
  if(uO.w>.1)ma=mix(ma,mix(vec3(.96,.98,1.),vec3(.42,.48,.70),n),smoothstep(pi-.014,pi-.010,el)*step(ht,el+.006));
  c=mix(c,vec3(.24,.15,.14)*mix(1.,.5,n),pal(-el,-pi-.006,.002));c=mix(c,ma,mu);
  float ar=-.10+.030*abs(sin(az*24.))+.040*no(vec2(az*11.,2.));vec3 ve=mix(vec3(.36,.60,.30),vec3(.24,.46,.27),pal(-el,-ar+.022+.012*sin(az*61.),.002));if(uO.w>.1)ve=mix(ve,vec3(.90,.95,1.),.62);ve=mix(ve,ve*vec3(.22,.28,.48),n);c=mix(c,ve*.52,pal(-el,-ar-.006,.002));c=mix(c,ve,pal(-el,-ar,.002));
  if(el<-.12)c=mix(c,leSol(d,ve),smoothstep(-.12,-.15,el));
  // LA FAÇADE qui arrive : un plan, à la distance du mur ; ses baies, sa corniche, et le trou rond où le tube s'enfonce
  float zf=${MUR.toFixed(1)}-uS.x;if(uS.x>${(T4 - 6).toFixed(1)}&&zf>.05&&d.z>.05){float k=zf/d.z,hp=uP.z+d.y*k,x=d.x*k,w=.004*k+.015;if(hp<8.6&&hp>-1.){vec3 m=mix(vec3(.96,.90,.76),vec3(.40,.38,.50),n);m=mix(m,m*.80,bande(hp-7.6,.10,w));m=mix(m,mix(vec3(.80,.40,.28),vec3(.34,.20,.26),n),pal(hp,8.0,w));
    vec2 b=vec2(abs(mod(x+1.7,3.4)-1.7),hp-3.4);float a=b.y>1.?length(vec2(b.x,b.y-1.)):b.x;float ba=pal(-a,-.95,w)*step(-2.2,b.y);m=mix(m,vec3(.45,.33,.24),pal(-a,-1.12,w)*step(-2.35,b.y));m=mix(m,mix(vec3(.42,.70,.80),vec3(1.,.83,.48),n),ba*(1.-max(bande(b.x,.05,w),bande(mod(b.y,1.1)-.55,.04,w))));m=mix(m,vec3(.30,.22,.20),bande(length(vec2(x,hp-uP.z))-1.95,.22,w));c=m;}}
  return c;}

/* ── MES JAMBES, en volume. Repère : x à ma droite, y depuis la paroi, z devant.
   ⚠️ Dessinées pour être LUES : des mollets courts, un pied rond un quart plus grand que nature, cinq orteils séparés par un vrai creux (c'est lui que le
   trait suit). Aux proportions justes, à un mètre cinquante, un pied fait soixante pixels : cinq bosses, on n'y voit qu'une patte. ── */
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
const vec3 PIED=vec3(.150,.300,1.225);
vec3 aupied(vec3 p){vec3 q=p-PIED;float an=.24;q.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xy;float b=.20;q.yz=mat2(cos(b),-sin(b),sin(b),cos(b))*q.yz;return q;}   // pointe en l'air, ouvert, un peu couché vers l'avant
float orteils(vec3 q){
  float o=cone(q,vec3(-.040,.128,.004),vec3(-.044,.176,-.004),.0275,.0300);o=min(o,cone(q,vec3(.000,.140,.004),vec3(.002,.180,-.004),.0185,.0205));o=min(o,cone(q,vec3(.030,.132,.004),vec3(.035,.166,-.004),.0170,.0190));
  o=min(o,cone(q,vec3(.056,.116,.004),vec3(.063,.145,-.004),.0155,.0175));return min(o,cone(q,vec3(.077,.094,.004),vec3(.086,.118,-.004),.0145,.0160));}
float jambe(vec3 p){
  float s=p.x<0.?-1.:1.;p.x=abs(p.x);float tr=uG.w*(sin(uS.w*13.+s*2.)*.006+sin(uS.w*5.+s)*.010);p.y-=tr*p.z;
  vec3 ge=vec3(.165,.345,.76),ch=vec3(.140,.175,1.185);
  float d=cone(p,vec3(.140,.170,.05),ge,.128,.084);d=sm(d,length(p-ge-vec3(0.,.012,.0))-.082,.05);d=sm(d,cone(p,ge,ch,.072,.047),.05);d=sm(d,cone(p,vec3(.176,.262,.87),vec3(.156,.205,1.04),.066,.048),.05);   // le mollet
  vec3 q=aupied(p);float pi=cone(q*vec3(.80,1.,1.),vec3(.004,-.095,.0),vec3(.010,.066,.004),.047,.062);pi=sm(pi,length((q-vec3(-.012,.095,.004))*vec3(.80,1.,1.05))-.058,.03);d=sm(d,pi,.055);
  d=sm(d,length(p-ch-vec3(-.044,.012,.012))-.017,.014);                      // la malléole
  return sm(d,orteils(q),.007);}

vec3 colore(vec2 q0){
  vec2 d=vec2(q0.x*uE.z+q0.y*uE.w,q0.y*uE.z-q0.x*uE.w);float t=uS.w,n=uO.x,jour=1.-n,r0=0.,D0=0.,z=-1.,eau=C[0].w;vec2 p=uE.xy,p0=uE.xy;float e0=C[0].w;
  for(int i=0;i<${N};i++){vec4 c=C[i];p=uE.xy+d*c.z-c.xy;float r=length(p);if(r>=R){float m=clamp((R-r0)/max(r-r0,1e-4),0.,1.);z=mix(D0,c.z,m);p=mix(p0,p,m);eau=mix(e0,c.w,m);break;}r0=r;D0=c.z;p0=p;e0=c.w;}
  vec3 lueur=mix(mix(cA,vec3(1.,.95,.80),.45),mix(cA*.30,vec3(.12,.16,.36),.6),n),col;
  if(uL.z>0.&&(z<0.||z>uL.z)){                                         // LA SORTIE : le hall, son eau, un rideau qui tombe
    vec2 o=(uE.xy+d*uL.z-uL.xy)/R;float rd=no(vec2(o.x*9.,o.y*1.3-t*5.))*.6+no(vec2(o.x*24.,o.y*2.2-t*9.))*.4;vec3 ha=mix(vec3(.93,.93,.84),vec3(.36,.44,.60),n),ea=mix(vec3(.20,.72,.82),vec3(.10,.34,.56),n);
    col=mix(ha,ea,pal(o.y+.03*sin(o.x*9.+t*3.),.16,.01));col=mix(col,vec3(.90,1.,1.),pal(no(vec2(o.x*7.+t,o.y*16.-t*2.)),.74,.02)*step(.18,o.y));return mix(col,mix(vec3(1.),vec3(.66,.78,.94),n),pal(rd,.60,.02)*.72);}
  if(z<0.)return lueur;
  float S=uS.x+z,up=-p.y/R,co=p.x/R,th=atan(co,up),aS=clamp(z*z/(uT.y*uP.x*R)*1.2,.004,1.5),aT=z/(uT.y*uP.x)*1.2,xx=th*R;
  bool gl=false,ver=(S>${T1.toFixed(1)}&&S<${T2}.)||S>${T4}.,tor=S>${T2}.&&S<${T3}.,eto=S>${T3}.&&S<${T4}.;
  // le soleil de dehors TRAVERSE la résine : le côté éclairé change dans les virages, par bandes franches
  float zc=max(0.,floor((S+1.5)/3.)*3.-uS.x);vec3 so=normalize(vec3(sin(1.1-uL.w-zc*.03),.85,.4));float tra=max(0.,co*so.x+up*so.y),lam=exp(-pow((mod(S+4.,8.)-4.)*.62,2.))*n,L=.40+jour*.84*tra*(.55+.45*uO.y)+lam*(.42+.4*max(up,0.));
  vec3 base=cA,plus=vec3(0.);float trait=0.,clair=0.;
  if(tor){float a=th/${TAU.toFixed(5)},f=fract(a*2.+S/9.+40.),w=clamp(aT*.4+aS/9.,.003,.4);float b=bande(f-.5,.17,w),c=bande(f-.5,.215,w);base=mix(mix(cA,vec3(1.,.95,.80),c),cB,b);trait=max(bande(abs(f-.5)-.17,.006,w),bande(abs(f-.5)-.215,.006,w))*.55;}
  float hub=0.;bool vit=false;
  if(!ver&&!tor&&!eto){                                                // LES HUBLOTS : un cerclage de laiton, le ciel, et la tache de soleil qu'ils jettent en face
    float cote=co>0.?2.:0.;vec2 o=vec2((abs(th)-1.02)*R,mod(S+cote,4.)-2.);float r=length(o),a=aT+aS*.35;hub=1.-smoothstep(.50-a,.50+a,r);float ce=bande(r-.61,.11,a);
    vec2 so2=vec2((abs(th)-1.75)*R,mod(S+2.-cote+.9,4.)-2.);L+=jour*uO.y*.95*(1.-smoothstep(.50-a,.50+a,length(so2*vec2(.8,1.))));
    base=mix(base,vec3(.93,.72,.32),ce);if(ce>.3){L=.42+.34*n+jour*.62*pal(o.y/.6-.5*(r-.61)*8.,.05,.04);float bo=atan(o.x,o.y)*8./3.14159;clair=max(clair,bande(fract(bo)-.5,.12,.05)*bande(r-.61,.035,a));}trait=max(trait,max(bande(r-.505,.018,a),bande(r-.725,.018,a)));vit=hub>.01;}
  // les brides de la résine, tous les trois mètres : un trait, et son liseré de lumière ; puis le long reflet peint, coupé à chaque bride
  if(!ver&&!eto){float j=mod(S+1.5,3.)-1.5;trait=max(trait,bande(j,.028,aS*.5+.004)*min(1.,.05/aS+.25));L-=.26*bande(j+.13,.10,aS*.4+.004)*min(1.,.12/aS);clair=max(clair,bande(j-.055,.020,aS*.5+.004)*min(1.,.04/aS+.1)*.8);
    float r1=th-so.x*.95,lo=pal(1.18-abs(j),.06,.03);clair=max(clair,max(bande(r1,.040,aT/R)*lo,bande(r1-.105,.014,aT/R)*pal(.72-abs(j+.2),.05,.03))*(jour*.85*(.35+.65*uO.y)+lam*.8));}
  base=mix(base,base*vec3(.50,.50,.74),n*(1.-lam*.75));col=teinte(base,L);col=mix(col,mix(base,vec3(1.,.98,.88),.72),clair);
  vec3 TRAIT=mix(cA*.30,vec3(.10,.07,.16),.35);col=mix(col,TRAIT,trait*.85);
  if(eto){                                                             // LA NUIT ÉTOILÉE : une nébuleuse en papier découpé, des étoiles, un anneau de néon tous les quatre mètres
    float ne=fb(vec2(th*1.6,S*.35)),nf=fb(vec2(th*2.3+9.,S*.5));col=vec3(.055,.065,.20);col=mix(col,vec3(.07,.15,.34),pal(nf,.50,.008));col=mix(col,vec3(.08,.25,.44),pal(nf,.60,.008));col=mix(col,vec3(.20,.10,.38),pal(ne,.52,.008));col=mix(col,vec3(.36,.14,.50),pal(ne,.62,.008));
    for(int k=0;k<2;k++){float e=k==0?1.:1.9;vec2 g=vec2(xx*2.4,S*2.1)*e+float(k)*17.,i=floor(g),f=(fract(g)-.5)/e;float r=h2(i);vec2 ps=(vec2(h2(i+3.),h2(i+8.))-.5)*.5/e,dd=abs((f-ps)/vec2(2.4,2.1));dd.y/=1.+uS.y*.10;
      float ta=(k==0?.052:.026)*(.6+.8*fract(r*9.))*(.75+.25*sin(t*(2.+r*3.)+r*80.)),br=sqrt(dd.x)+sqrt(dd.y),w=.5*aT/max(ta,.004)+.05;   // une étoile à quatre branches
      col=mix(col,mix(vec3(.78,.93,1.),vec3(1.,.90,.62),step(.5,h2(i+5.))),step(.45,r)*pal(-br/sqrt(ta),-1.,w)*min(1.,ta/aT*.9+.25));}
    float m=mod(S,4.)-2.,id=mod(floor(S/4.),2.);vec3 ne2=mix(vec3(.25,.95,1.),vec3(1.,.38,.76),id);col=mix(col,col*.6+ne2*.34,.75*(bande(m,.42,aS*.4+.006)*.45+bande(m,.20,aS*.4+.006)*.55));col=mix(col,ne2,bande(m,.070,aS*.5+.006)*min(1.,.10/aS+.3));col=mix(col,vec3(1.),bande(m,.026,aS*.5+.004)*min(1.,.04/aS+.1));}
  vec3 mon=monde(d);
  gl=ver&&up>-.34;if(gl){                                                    // LE VERRE : le dehors, des arceaux de laiton, deux lisses, deux éclats obliques
    vec3 dh=S>${MUR.toFixed(1)}?halle(mon):dehors(mon);float a=mod(S+1.,2.)-1.,w1=aS*.5+.004,ar=bande(a,.075,w1),li=max(bande(xx-R*1.86,.055,aT),bande(xx+R*1.86,.055,aT));li=max(li,bande(xx,.030,aT));float tr=max(bande(a,.105,w1)*min(1.,.10/aS+.2),max(max(bande(xx-R*1.86,.080,aT),bande(xx+R*1.86,.080,aT)),bande(xx,.048,aT)));
    float ec=sin(th*3.+S*.22+1.);col=mix(dh,vec3(1.),(pal(ec,.93,.01)+.6*pal(-abs(ec-.80),-.03,.008))*pal(up,.30,.02)*(jour*.24+.05));
    if(uO.z>.05&&S<${MUR.toFixed(1)}){vec2 g=vec2(xx*5.,S*2.+t*(1.+uS.y*.12)*2.);float r=no(vec2(g.x*2.,g.y*.35));col=mix(col,col*1.10+.10,pal(r,.70,.02)*uO.z);}
    if(uO.w>.1&&S<${MUR.toFixed(1)}){vec2 g=vec2(atan(mon.x,mon.z)*26.+sin(t+mon.y*9.)*.6,mon.y*26.+t*6.),i=floor(g);col=mix(col,vec3(.98)*mix(1.,.6,n),step(.84,h2(i))*pal(-length(fract(g)-.5),-.16,.04));}
    col=mix(col,TRAIT,tr);col=mix(col,teinte(vec3(.93,.72,.32)*mix(vec3(1.),vec3(.52,.52,.76),n*(1.-lam)),.30+.5*pal(a,-.02,aS*.4+.004)+.55*jour*pal(up,.45,.02)),max(ar,li));
  }
  if(ver){float m=S-${MUR.toFixed(1)};col=mix(col,TRAIT,bande(m,.62,aS*.5+.004));col=mix(col,mix(vec3(.74,.66,.54),vec3(.34,.31,.42),n)*(.86+.14*pal(no(vec2(xx*3.,S*6.)),.5,.06)),bande(m,.54,aS*.5+.004));}      // l'épaisseur du mur
  if(vit){vec3 dh=dehors(mon);col=mix(col,dh,hub);}
  if(!gl&&!vit&&!eto&&z<8.){vec2 g=vec2(xx*4.2,S*2.6),i=floor(g),f=fract(g)-.5;float e=h2(i+31.);vec2 o=(vec2(h2(i+1.),h2(i+2.))-.5)*.5;float go=length((f-o)*vec2(1.,.62)),ra=.08+.12*fract(e*7.);if(e>.88){float k=1.-z/8.;col=mix(col,col*.80,k*pal(-go,-ra-.025,.01));col=mix(col,mix(col*1.3,vec3(.92,1.,1.),.30),k*pal(-go,-ra,.01));col=mix(col,vec3(1.),k*pal(-length(f-o+vec2(.05,.06)),-ra*.34,.01));}}   // l'eau qui perle
  // L'EAU : elle monte à l'extérieur du virage (la règle), elle file plus vite que moi. Des aplats : l'écume du bord, une bande claire, le bleu, le profond.
  float an=atan(p.x,p.y),de=an-eau;de-=floor(de/${TAU.toFixed(5)}+.5)*${TAU.toFixed(5)};float fl=S-t*5.5,la=.57+.07*sin(S*1.7+t*2.6)+.05*sin(S*3.9-t*4.1)+.022*sin(fl*7.)+uP.w*(.62+.10*sin(S*2.3-t*7.)),ad=abs(de),w=aT*.7+.008,nap=1.-smoothstep(la-w,la+w,ad);
  col=mix(col,col*vec3(.70,.66,.76),(1.-smoothstep(la+.10-w,la+.10+w,ad))*(1.-nap));
  if(nap>.001){float pf=la-ad,et=clamp(1.-aS*.55,0.,1.),nn=eto?1.:n*(1.-lam*.5);vec3 pr=mix(vec3(.10,.55,.74),vec3(.06,.17,.42),nn),mi=mix(vec3(.18,.70,.84),vec3(.10,.27,.56),nn),cl=mix(vec3(.50,.89,.92),vec3(.22,.48,.76),nn),ecu=mix(vec3(.97,1.,1.),vec3(.62,.78,.96),nn);
    float on=.035*sin(fl*2.3)+.025*sin(fl*4.1+1.);vec3 ea=mix(mi,pr,pal(pf,.31+on,w+.004));ea=mix(ea,cl,1.-pal(pf,.155+on*.7,w+.004));ea=mix(ea,col,.10);
    for(int k=0;k<2;k++){float e=k==0?1.:1.8;vec2 u=vec2(de*5.2,fl*.62)*e+float(k)*7.3,i;i.x=floor(u.x);u.y+=h1(i.x+float(k)*31.)*7.;i.y=floor(u.y);vec2 f=fract(u)-.5;float r=h2(i+float(k)*13.),x=f.x-(h2(i+4.)-.5)*.5-.10*sin(f.y*5.+r*9.);float tr=bande(x,.055*(1.-4.*f.y*f.y*1.2),aT*5.2*e/R+.012)*step(abs(f.y),.40);ea=mix(ea,k==0?cl:ecu,step(k==0?.34:.62,r)*tr*et*(k==0?.95:.85));}   // les filets qui courent
    float a1=no(vec2(de*7.,fl*1.5)),a2=no(vec2(de*7.+5.,fl*1.5+t*1.2));ea=mix(ea,cl,bande(a1-a2,.030,.012+aT*.6)*.55*et*pal(pf,.17,.03));
    float bo=uP.w*(.10+.16*no(vec2(de*6.,fl*2.)))+.060+.022*sin(fl*5.2)+.016*sin(fl*11.+de*9.);ea=mix(ea,ecu,1.-smoothstep(bo-w,bo+w,pf));
    float mo=an-uS.z;mo-=floor(mo/${TAU.toFixed(5)}+.5)*${TAU.toFixed(5)};float si=abs(abs(mo)-.13-.13*max(0.,z-1.1)-.012*sin(z*9.-t*22.));ea=mix(ea,ecu,pal(-si,-.030*smoothstep(3.4,1.2,z),.008)*step(1.,z)*step(z,3.4)*smoothstep(4.,9.,uS.y));   // mon sillage
    col=mix(col,ea,nap);}
  float zb=eto?z:zc,br=1.-exp(-pow(zb/30.,2.));if(ver)br*=.5;if(eto)br*=.35;col=mix(col,lueur,br);
  if(uL.z>0.)col=mix(col,mix(vec3(.90,1.,.98),vec3(.42,.58,.82),n),exp(-(uL.z-z)*.35)*smoothstep(30.,2.,uL.z)*.6);   // le jour qui arrive du bout
  // MES JAMBES : on ne marche dans leur volume que là où elles peuvent être
  float ca=cos(uS.z),sa=sin(uS.z);vec3 rd=vec3(d.x*ca-d.y*sa,-(d.x*sa+d.y*ca),1.);vec2 pb=vec2(p.x*ca-p.y*sa,R-(p.x*sa+p.y*ca));
  col=mix(col,col*vec3(.62,.62,.72),pal(-length(vec2(pb.x/.34,(z-1.05)/.62)),-1.,.02)*step(pb.y,.5));   // leur ombre dans l'eau
  if(rd.y<-.05&&abs(rd.x)<.75){vec3 ro=vec3(0.,${OEIL.toFixed(2)},0.);float l=length(rd);vec3 r=rd/l;float k=.16,m=1.,mp=9.,bord=9.,fin=1./(uT.y*uP.x);bool to=false;for(int i=0;i<60;i++){m=jambe(ro+r*k);if(m<.0006+.0008*k){to=true;break;}if(m/k>mp)bord=min(bord,mp);mp=m/k;k+=m*.88;if(k>1.75)break;}   // 'bord' : le plus près qu'on soit passé d'une forme qu'on a DÉPASSÉE (le genou devant le pied)
    vec3 enc=mix(cP*vec3(.34,.22,.24),vec3(.14,.07,.10),.35)*mix(1.,.72,n);float lo=max(.0052,fin*2.2);
    if(to){vec3 P=ro+r*k;vec2 e=vec2(.0018,0.);vec3 q=normalize(vec3(jambe(P+e.xyy)-jambe(P-e.xyy),jambe(P+e.yxy)-jambe(P-e.yxy),jambe(P+e.yyx)-jambe(P-e.yyx)));vec3 A=vec3(abs(P.x),P.yz),f=aupied(A);
      vec3 lm=normalize(vec3(.42+so.x*ca*.4,.78,-.46));float di=dot(q,lm),lz=eto?.55:mix(1.,.55+lam*.4,n);vec3 pe=cP;
      float bm=uG.z-.012*sin(P.x*26.),ti=0.,tr=0.;if(P.z<bm){pe=mix(cM,cD,pal(P.z,bm-.050,.002));ti=1.;}if(uG.z>.01)tr=max(pal(-abs(P.z-bm),-.006,.002),pal(-abs(P.z-bm+.050),-.003,.0015));
      if(ti<.5){pe=mix(pe,pe*vec3(1.04,.86,.82),pal(-length((A-vec3(.165,.425,.755))*vec3(1.,1.,.8)),-.050,.004)*.32);pe=mix(pe,pe*vec3(1.05,.86,.84),pal(f.y,.118,.004)*.60);}   // le genou et les orteils rosissent
      vec3 nu=pe*mix(vec3(1.),eto?vec3(.62,.66,1.06):vec3(.58,.60,.92),1.-lz);vec3 c=mix(nu*vec3(.66,.50,.52),nu*vec3(.86,.75,.74),pal(di,-.10,.015));c=mix(c,nu,pal(di,.30,.012));c=mix(c,mix(nu,vec3(1.,.97,.88),.38),pal(di,.86,.010));
      // les ongles : cinq pastilles claires, face à nous
      if(ti<.5){float og=pal(-length((f.xy-vec2(-.044,.184))*vec2(1.,.86)),-.0155,.0012);og=max(og,pal(-length(f.xy-vec2(.002,.186)),-.0098,.0010));og=max(og,pal(-length(f.xy-vec2(.035,.171)),-.0090,.0010));og=max(og,pal(-length(f.xy-vec2(.063,.150)),-.0082,.0010));og=max(og,pal(-length(f.xy-vec2(.086,.122)),-.0074,.0010));og*=step(q.z,-.30);c=mix(c,mix(nu,vec3(1.,.93,.88),.62),og);}
      // l'éclat de la peau mouillée, une virgule franche ; trois gouttes ; puis le trait, dans les creux et sur la tranche
      vec3 hh=normalize(lm-r);if(ti<.5){c=mix(c,vec3(1.,.99,.94),pal(dot(q,hh),.985,.003)*.80*lz);vec2 gg=vec2(P.x*22.,P.z*13.+P.y*11.),i=floor(gg);float g=h2(i+5.);if(g>.90&&f.y<.06){vec2 h=fract(gg)-.5;h.y*=.75;float s=length(h);c=mix(c,nu*vec3(.80,.72,.74),pal(-s,-.17,.03));c=mix(c,mix(nu,vec3(.90,1.,1.),.60),pal(-s,-.13,.03));c=mix(c,vec3(1.),pal(-length(h+vec2(.05,.05)),-.055,.02));}}
      float cr=jambe(P+q*.013);tr=max(tr,pal(-cr,-.0072,.0016)*step(.08,f.y));
      // ⚠️ LA TRANCHE NE SE LIT PAS SUR L'ANGLE ('dot(q,-r)') : un tibia vu en enfilade est rasant sur toute sa longueur, et le trait le remplissait. On fait un pas d'un pixel vers le dehors : s'il n'y a plus de jambe devant, on est au bord.
      vec3 u=q-r*dot(q,r);u/=max(length(u),1e-3);float av=9.;for(int j=0;j<7;j++)av=min(av,jambe(P+u*fin*k*1.3+r*(float(j)*.026)));tr=max(tr,clamp(av/(fin*k*1.1),0.,1.));c=mix(c,enc,tr);
      col=mix(c,mix(vec3(.97,1.,1.),vec3(.62,.78,.96),eto?1.:n),pal(-(P.y+.018*sin(P.x*40.+t*11.)+.012*sin(P.z*31.-t*17.)),-.085,.004));}   // l'écume où elles touchent l'eau
    col=mix(col,enc,1.-smoothstep(lo-fin*1.2,lo+fin*.4,bord));}                                    // le contour
  return col;}

void main(){
  vec2 px=vec2(gl_FragCoord.x,uT.y-gl_FragCoord.y),q=vec2(px.x-.5*uT.x,px.y-uT.y*uG.y)/(uT.y*uP.x);
  float ve=0.;if(uG.x>.01){                                            // un rideau d'eau passé : elle coule sur les yeux, l'image ondule, puis se nettoie
    for(int k=0;k<2;k++){vec2 g=vec2(q.x*(4.+3.*float(k)),q.y*(2.6+2.*float(k))-uS.w*.35+float(k)*9.),i=floor(g),f=fract(g)-.5;vec2 o=(vec2(h2(i),h2(i+4.))-.5)*.4;float ra=.38*(.35+.65*uG.x)*(.4+.6*h2(i+7.)),l=length((f-o)*vec2(1.,.8));float m=smoothstep(ra,ra*.80,l)*step(.45,h2(i+13.))*smoothstep(.02,.35,uG.x);q+=(f-o)*m*.40*uG.x;ve=max(ve,m*smoothstep(ra*.62,ra*.80,l));}
    q+=vec2(sin(q.y*21.+uS.w*9.),cos(q.x*17.-uS.w*7.))*.012*uG.x*uG.x;}
  vec3 c=colore(q);c=mix(c,vec3(.92,1.,1.),ve*.55*uG.x);
  c*=1.-.10*dot(q,q);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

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
    const U = {}; for (const n of ["uT", "C", "uE", "uS", "uO", "uL", "uG", "uP", "cA", "cB", "cP", "cM", "cD"]) U[n] = gl.getUniformLocation(p, n);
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
  const s0 = q.s, p0 = pente(s0); let hx = 0, hy = 0, x = 0, y = 0, d = 0, D = 0.30, i = 0, sx = 0, sy = 0; const e = 0.2, fin = TUBE.long - s0, A = TAMPON;
  while (i < N) { while (i < N && D <= d + e) { A[i * 4] = x + hx * (D - d); A[i * 4 + 1] = y + hy * (D - d); A[i * 4 + 2] = D; A[i * 4 + 3] = filet(s0 + D, q.v); i++; D = D * 1.105 + 0.06; } if (fin >= d && fin < d + e) { sx = x; sy = y; } hx += courbe(s0 + d) * 0.055 * e; hy = Math.tan(clamp(pente(s0 + d) - p0, -1.05, 1.05)); x += hx * e; y += hy * e; d += e; }
  const z = s0 < T1 ? 0 : s0 < T2 ? 1 : s0 < T3 ? 2 : s0 < T4 ? 3 : s0 < MUR ? 4 : 5; if (z !== zone) { if (zone === 1 || zone === 3 || zone === 4) goutte = 1; zone = z; } goutte *= Math.exp(-Math.min(ecart, 60) / 620);   // en quittant le verre et les étoiles, on traverse un rideau d'eau
  const vit = q.v / 10, sec = now / 1000, r = q.a * 0.62 + Math.sin(now / 47) * 0.0024 * vit + Math.sin(now / 23) * 0.0012 * vit, exx = Math.sin(q.a) * (R - OEIL), ey = Math.cos(q.a) * (R - OEIL), amb = o.amb || {}, T = TEINTES[o.coul] || TEINTES[""], cuisse = o.mail ? CUISSE[o.mail.coupe] || 0 : 0;
  gl.viewport(0, 0, w, h); gl.uniform2f(U.uT, w, h); gl.uniform4fv(U.C, A); gl.uniform4f(U.uE, exx, ey, Math.cos(r), Math.sin(r)); gl.uniform4f(U.uS, s0, q.v, q.a, sec % 1000); gl.uniform4f(U.uO, nk, amb.soleil == null ? 1 : amb.soleil, amb.pluie || 0, amb.neige || 0);
  gl.uniform4f(U.uL, sx, sy, fin < 40 ? Math.max(0.05, fin) : -1, cap(s0)); /* 2026-12-27 — le regard plonge quand le tube bascule devant les pieds ; le champ s'ouvre avec la vitesse (c'est l'effet le mieux établi : Springer, 2017 ; un flou fort, lui, fait paraître plus lent) */
  const plonge = clamp(pente(s0 + 3.5) - p0, -0.5, 1), frein = eauTube(s0) * clamp(q.v / 9, 0, 1), ouvre = clamp((q.v - 5) / 19, 0, 1), foc = 0.64 - 0.24 * ouvre * ouvre * (3 - 2 * ouvre);
  gl.uniform4f(U.uP, foc, p0, hauteur(s0), eauTube(s0) * 0.9); gl.uniform4f(U.uG, goutte, 0.50 - 0.20 * plonge + Math.sin(now / 61) * 0.0016 * vit * vit, cuisse, vit); gl.uniform3fv(U.cA, T[0]); gl.uniform3fv(U.cB, T[1]); gl.uniform3fv(U.cP, rvb(o.peau, [0.93, 0.76, 0.60])); gl.uniform3fv(U.cM, rvb(o.mail && o.mail.c, [0.2, 0.3, 0.5])); gl.uniform3fv(U.cD, rvb(o.mail && o.mail.d, [0.9, 0.9, 0.85]));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.setTransform(1, 0, 0, 1, 0, 0); const li = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, W, H);
  // PAR-DESSUS : ce que mes talons soulèvent, et le vent de la vitesse. Des gouttes rondes, chacune son arc.
  const h1 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, dedans = 1 - clamp(Math.abs(q.a - filet(s0, q.v)) / 0.75, 0, 1), px = W / 2 + Math.sin(q.a * 0.38) * H * 0.16, py = H * 0.80;
  ctx.fillStyle = nk > 0.5 ? "#c4d6ee" : "#f6ffff";
  for (let n = 0, nb = Math.round((q.v * 2.4) * dedans + frein * 90); n < nb; n++) { const v = now / (300 + 240 * h1(n, 1)) + h1(n, 2), u = v % 1, g2 = h1(n, Math.floor(v)), cc = n & 1 ? 1 : -1, X = px + cc * H * (0.06 + (0.10 + 0.42 * g2) * u), Y = py - Math.sin(u * 2.7) * H * (0.07 + 0.22 * h1(n + 9, Math.floor(v))) + u * u * H * 0.16; ctx.globalAlpha = (1 - u) * 0.80; ctx.beginPath(); ctx.ellipse(X, Y, H * (0.0016 + 0.0042 * u) * (1 + frein), H * (0.0016 + 0.0056 * u) * (1 + frein), cc * 0.5, 0, TAU); ctx.fill(); }
  if (q.v > 11) { ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round"; for (let n = 0; n < (q.v - 11) * 3; n++) { const v = now / 300 + h1(n, 11), u = v % 1, a = h1(n, Math.floor(v)) * TAU, r1 = H * (0.46 + 0.6 * u), l = H * (0.02 + 0.09 * u); ctx.globalAlpha = 0.04 + 0.12 * u; ctx.lineWidth = H * 0.0022; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r1 * 1.3, H * 0.5 + Math.sin(a) * r1); ctx.lineTo(W / 2 + Math.cos(a) * (r1 * 1.3 + l), H * 0.5 + Math.sin(a) * (r1 + l)); ctx.stroke(); } }
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = li;
  if (fin < 3) { ctx.globalAlpha = clamp(1 - fin / 3, 0, 1); ctx.fillStyle = "#f0fffd"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  return true;
}
export const finesse = () => Q;
