/* =============================================================================
   crypteEau.js — L'EAU DE LA SOURCE REMUE (2026-12-28)
   -----------------------------------------------------------------------------
   Guillaume : « le puits de la crypte en 3D semble fixe, pas d'eau animée ». La vue en 3D est peinte par Blender : l'eau y était une image, arrêtée. Ici, le programme de la salle (`nefMonde.js`, à travers `crypteLampe.js`) la fait vivre :
   · LA SURFACE : la source qui pousse, deux ondes lentes, et des gouttes tombées du puits de jour, une toutes les deux secondes, dont les ronds s'élargissent. On demande aux panoramas la couleur d'un point un peu à côté, selon la pente : le fond et le reflet des colonnes se déforment avec elle ;
   · LE JOUR D'EN HAUT (la nuit, la lune ; et la torche) y brille par éclats : on n'ajoute que l'ÉCART avec l'eau plate, déjà peinte ;
   · SES REFLETS DANSENT sur les colonnes et la voûte de la rotonde, le jour.
   Tout se déduit de l'heure : rien ne voyage. Vue du dessus : `remous` (les mêmes gouttes).
   ========================================================================== */
import * as K from "./crypte.mjs";
const CX = K.X(K.RO[0]), CY = K.Y(K.RO[1]), ZE = (K.ZR + 0.17) * K.M, RB = 1.30 * K.M, f = (v) => (v < 0 ? `(${v.toFixed(3)})` : v.toFixed(3));      // ⚠️ entre parenthèses : « w.z--1.452 » ne se compile pas, et la vue en 3D ne s'ouvre plus, sans un mot
const NG = 3, TG = 5.6;      // trois gouttes qui se relaient, chacune toutes les 5,6 s
const GLSL = `uniform float tem;
float hg(float a){return fract(sin(a*127.1)*43758.5453);}
float vague(vec2 p){float r=length(p-vec2(.26,-.14)),h=.011*sin(r*21.-tem*3.1)*exp(-r*1.5)+.0042*sin(dot(p,vec2(4.3,2.6))+tem*1.15)+.0036*sin(dot(p,vec2(-3.1,5.2))+tem*.92)+.0016*sin(dot(p,vec2(11.,-7.))+tem*2.3);
for(int i=0;i<${NG};i++){float q=tem/${f(TG)}+float(i)*${f(1 / NG)},n=mod(floor(q),97.)+float(i)*31.,a=fract(q)*${f(TG)},s=length(p-vec2(cos(hg(n)*6.283),sin(hg(n)*6.283))*hg(n+.5)*.85)-a*.46;h+=.017*sin(s*30.)*exp(-s*s*46.)*exp(-a*.75)*smoothstep(0.,.10,a);}return h;}
vec2 pente(vec2 p){float h=vague(p);return vec2(vague(p+vec2(.012,0.))-h,vague(p+vec2(0.,.012))-h)/.012;}
`;
const DEBUT = `vec2 pE=w.xy-vec2(${f(CX)},${f(CY)}),gE=vec2(0.);float rE=length(pE),eau=step(abs(w.z-${f(ZE)}),.045)*step(rE,${f(RB * 1.05)})*step(.8,N.z);vec3 wv=w;if(eau>.5){gE=pente(pE);wv.xy+=gE*.62*(1.-smoothstep(${f(RB * 0.78)},${f(RB)},rE));}`;
/* `ZP` : la bouche du puits de jour, au-dessus ; le rayon renvoyé y passe ou non. */
const ZP = (0.92 + 2.1) * K.M, RP = 0.86 * K.M;
const FIN = `if(eau>.5){vec3 vE=normalize(w-o),nE=normalize(vec3(-gE*1.5,1.)),r1=reflect(vE,nE),r0=vec3(vE.xy,-vE.z);float hE=${f(ZP)}-w.z,F=.05+.95*pow(1.-max(dot(-vE,nE),0.),4.);vec2 a1=pE+r1.xy*hE/max(r1.z,.05),a0=pE+r0.xy*hE/max(r0.z,.05);
float s1=1.-smoothstep(.75,1.35,length(a1)/${f(RP)}),s0=1.-smoothstep(.75,1.35,length(a0)/${f(RP)});R*=1.+clamp(dot(gE,vec2(.55,-.83))*2.6,-.45,.60);R+=mix(vec3(.80,.92,.90)*1.5,vec3(.36,.56,1.)*.45,lam)*(s1-s0)*F;
R+=mix(vec3(.55,.68,.64),vec3(.20,.32,.58),lam)*pow(max(dot(r1,normalize(vec3(-pE,hE))),0.),60.)*.34;if(lam>.5){vec3 l=normalize(lp-w);R+=vec3(1.,.86,.66)*lk*unCone(dot(-l,ld))*pow(max(dot(r1,l),0.),180.)*.8;}R=max(R,vec3(0.));}
else if(rE<5.6&&w.z>${f(ZE)}&&lam<.5){vec2 q=pE*(1.7/(1.+.22*max(w.z-${f(ZE)},0.)))+N.xy*w.z*.9;float t=tem*.8;for(int i=0;i<3;i++)q+=vec2(sin(q.y*1.9+t+float(i)*1.7),cos(q.x*1.7-t*.8+float(i)*2.3))*.42;float c=pow(1.-abs(sin(q.x*1.6+q.y)),5.)+pow(1.-abs(sin(q.y*1.7-q.x*.7)),5.);R*=1.+c*.26*smoothstep(5.6,2.2,rE)*smoothstep(${f(ZE)},${f(ZE + 0.8)},w.z);}
`;
export const avecEau = (F) => F.replace("void main(){vec3 N=normalize(n)", GLSL + "void main(){vec3 N=normalize(n)").replace("N=-N;", "N=-N;" + DEBUT).replace(/vec3 v(\d)=w-y\1\.xyz;/g, "vec3 v$1=wv-y$1.xyz;").replace("gl_FragColor=vec4(R,1.);}", FIN + "gl_FragColor=vec4(R,1.);}");
/* L'heure de l'eau, en secondes. ⚠️ Bornée : un grand nombre perd ses décimales dans la carte graphique, et l'eau avancerait par saccades. */
export const heure = (now = performance.now()) => (now / 1000) % (TG * 97);

/* La vue du dessus : les ronds des mêmes gouttes, et un éclat qui passe. */
const T = 16, hg = (a) => { const s = Math.sin(a * 127.1) * 43758.5453; return s - Math.floor(s); };
export function remous(ctx, now, vue) {
  const x = CX * T, y = (CY - ZE) * T, r = RB * T * 0.93; if (CX < vue.x0 - 2 || CX > vue.x1 + 2 || CY - ZE < vue.y0 - 2 || CY - ZE > vue.y1 + 2) return; const t = heure(now);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.lineWidth = 0.55;
  for (let i = 0; i < NG; i++) { const q = t / TG + i / NG, n = (Math.floor(q) % 97) + i * 31, a = (q - Math.floor(q)) * TG, b = hg(n) * 6.283, d = hg(n + 0.5) * 0.85 * T; for (let k = 0; k < 3; k++) { const s = (a * 0.46 - k * 0.21) * T, f_ = Math.exp(-a * 0.75) * (1 - k * 0.28); if (s < 0.4 || f_ < 0.03) continue; ctx.strokeStyle = `rgba(196,232,222,${0.55 * f_})`; ctx.beginPath(); ctx.arc(x + Math.cos(b) * d, y + Math.sin(b) * d, s, 0, 7); ctx.stroke(); } }
  for (let k = 0; k < 5; k++) { const a = 0.07 + 0.06 * Math.sin(t * 0.9 + k * 1.9); ctx.fillStyle = `rgba(206,238,228,${a})`; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 0.31 + k * 2.1) * r * 0.55, y + Math.cos(t * 0.23 + k * 1.3) * r * 0.55, 4.2 + Math.sin(t * 0.7 + k), 0.8, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
