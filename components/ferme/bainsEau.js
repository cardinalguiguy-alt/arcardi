/* =============================================================================
   bainsEau.js — L'EAU DE LA PISCINE, UNE VRAIE SURFACE (2026-12-24, lot 2)
   -----------------------------------------------------------------------------
   Guillaume : « reflets plus lents et réalistes dans la piscine, travail sur la qualité de l'eau ». Avant : un filet de lumière en 24 images qui
   se répétait toutes les 2,3 s, posé sur une photo immobile du fond. Maintenant, deux étages :
   1. LA SURFACE (`Bassin`) : une grille de hauteurs par bassin, l'équation des ondes, au processeur (dix mille cases, moins de 0,2 ms par pas).
      Les vagues partent des nageurs, REBONDISSENT sur les murs, se croisent, et les lignes d'eau les cassent, comme de vraies lignes de compétition.
      Les flotteurs, les bouées et les corps lisent la même hauteur (`hauteur`).
   2. LA LUMIÈRE (WebGL) : le fond du bassin (les dalles rendues par Blender) lu À TRAVERS la surface, dévié par sa pente ; les caustiques
      glissent au fond, lentes ; les baies et les globes du mur se reflètent et se défont sur les vagues ; un éclat de soleil sur les crêtes.
   Le tout est calculé au DEMI-PIXEL D'ART, puis agrandi sans lissage : le grain du jeu, pas un filtre par-dessus.
   ⚠️ RIEN NE CIRCULE : chacun simule chez soi à partir des positions. ⚠️ SANS WebGL (`pret()` faux), `bainsArt.eau` peint l'eau d'avant, ralentie.
   ========================================================================== */
import * as B from "./bains";
import * as ET from "./bainsEtages";

const T = 16, N = 4;                                                   // N : cases de grille par case du monde
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ── LA SURFACE ───────────────────────────────────────────────────────────── */
function Bassin(id, x, y, w, h, dedans) {
  const nx = Math.round(w * N) + 2, ny = Math.round(h * N) + 2, S = { id, x, y, w, h, nx, ny, a: new Float32Array(nx * ny), v: new Float32Array(nx * ny), f: new Float32Array(nx * ny), m: new Uint8Array(nx * ny), px: new Uint8Array(nx * ny * 4), reste: 0, vif: 0 };
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) S.m[j * nx + i] = dedans(x + (i - 0.5) / N, y + (j - 0.5) / N) ? 1 : 0;
  // les lignes d'eau : une rangée qui freine (l'onde y perd le quart de son élan à chaque pas)
  if (id === "bassin") for (const c of B.CORDES) { const j = Math.round((c - y) * N + 0.5); for (let i = 1; i < nx - 1; i++) S.m[j * nx + i] = 2; }
  return S;
}
export function creerSurfaces() {
  const R = (id, r) => Bassin(id, r.x, r.y, r.w, r.h, () => true), E = (id, L) => { const x0 = Math.floor(Math.min(...L.map((e) => e[0] - e[2])) - 0.5), x1 = Math.ceil(Math.max(...L.map((e) => e[0] + e[2])) + 0.5), y0 = Math.floor(Math.min(...L.map((e) => e[1] - e[3])) - 0.5), y1 = Math.ceil(Math.max(...L.map((e) => e[1] + e[3])) + 0.5); return Bassin(id, x0, y0, x1 - x0, y1 - y0, (x, y) => (B.eauA(x, y) || {}).id === id); };
  const P = ET.BASSIN_T;
  return [R("bassin", B.BASSIN), R("fosse", B.FOSSE), R("froid", B.FROID), E("lagon", B.LAGON), E("jacuzzi", [B.JACUZZI]), E("etoiles", [ET.ETOILES]), E("pont", [[(P.x0 + P.x1) / 2, P.y, (P.x1 - P.x0) / 2 + P.r, P.r]]), E("crique", ET.CRIQUE), E("etang", ET.ETANG)];
}
/* Pousser l'eau en (x, y) : `k` négatif creuse. `r` : le rayon, en cases. */
export function pousser(L, x, y, k, r = 0.5) {
  for (const S of L) { if (x < S.x - 0.5 || x > S.x + S.w + 0.5 || y < S.y - 0.5 || y > S.y + S.h + 0.5) continue; const ci = (x - S.x) * N + 0.5, cj = (y - S.y) * N + 0.5, q = r * N; S.vif = 6;
    for (let j = Math.max(1, Math.floor(cj - q)); j <= Math.min(S.ny - 2, Math.ceil(cj + q)); j++) for (let i = Math.max(1, Math.floor(ci - q)); i <= Math.min(S.nx - 2, Math.ceil(ci + q)); i++) { const o = j * S.nx + i, d = Math.hypot(i - ci, j - cj) / q; if (S.m[o] && d < 1) S.v[o] += k * (1 - d * d) * (1 - d * d); } }
}
/* 2026-12-24 (Guillaume : « l'onde autour des nageurs est trop cheap, l'écume et les projections doivent être plus jolies ») — L'ÉCUME EST DANS LA SURFACE. Chaque case porte une
   densité (0 à 2) que les mains, les pieds et les gerbes chargent, et qui s'étale et retombe en une seconde et demie. Le dessin (la carte graphique) en fait de la mousse : pleine
   d'abord, puis trouée de bulles, puis une dentelle, puis rien. Avant : six petits carrés blancs au hasard. */
export function mousser(L, x, y, k, r = 0.4) {
  for (const S of L) { if (x < S.x || x > S.x + S.w || y < S.y || y > S.y + S.h) continue; const ci = (x - S.x) * N + 0.5, cj = (y - S.y) * N + 0.5, q = Math.max(1.15, r * N); S.vif = 6;
    for (let j = Math.max(1, Math.floor(cj - q)); j <= Math.min(S.ny - 2, Math.ceil(cj + q)); j++) for (let i = Math.max(1, Math.floor(ci - q)); i <= Math.min(S.nx - 2, Math.ceil(ci + q)); i++) { const o = j * S.nx + i, d = Math.hypot(i - ci, j - cj) / q; if (S.m[o] && d < 1) S.f[o] = Math.min(2, S.f[o] + k * (1 - d * d)); } }
}
/* Un pas de temps, au pas fixe : 1/60 s. L'onde avance d'environ 3,4 cases par seconde : l'allure d'une vraie vague de bassin vue de haut. */
const PAS = 1 / 60, C2 = 0.052, PERTE = 0.9925;
export function avancer(L, dt, vue) {
  for (const S of L) {
    const loin = vue && (S.x + S.w < vue.x0 - 6 || S.x > vue.x1 + 6 || S.y + S.h < vue.y0 - 6 || S.y > vue.y1 + 6); if (loin || S.vif <= 0) { S.reste = 0; continue; }   // un bassin qu'on ne voit pas, ou que rien n'a touché depuis six secondes, dort
    S.vif -= dt; S.reste = Math.min(S.reste + dt, 3 * PAS); const { nx, ny, a, v, f, m } = S;
    while (S.reste >= PAS) { S.reste -= PAS;
      for (let j = 1; j < ny - 1; j++) for (let i = 1, o = j * nx + 1; i < nx - 1; i++, o++) { if (!m[o]) continue; const h = a[o], g = m[o - 1] ? a[o - 1] : h, d = m[o + 1] ? a[o + 1] : h, u = m[o - nx] ? a[o - nx] : h, b = m[o + nx] ? a[o + nx] : h; v[o] += (g + d + u + b - 4 * h) * C2 * 4; v[o] *= m[o] === 2 ? 0.80 : PERTE; if (f[o] > 0.004) { const q = (f[o - 1] + f[o + 1] + f[o - nx] + f[o + nx]) * 0.25; f[o] = (f[o] + (q - f[o]) * 0.035) * 0.9865; } else if (f[o]) f[o] = 0; }
      /* 2026-12-24 — L'EAU GARDE SON VOLUME : une poussée est toujours du même signe, et rien ne ramenait le niveau ; après une arrivée de toboggan, le lagon entier
         montait et blanchissait pour vingt secondes. On retire à chaque pas ce que le bassin a pris ou perdu en moyenne. */
      let sa = 0, sv = 0, n = 0; for (let o = 0; o < a.length; o++) if (m[o]) { a[o] = (a[o] + v[o]) * 0.9992; sa += a[o]; sv += v[o]; n++; }
      if (n) { sa /= n; sv /= n; for (let o = 0; o < a.length; o++) if (m[o]) { a[o] -= sa; v[o] -= sv; } }
    }
  }
}
/* La hauteur de l'eau en un point (≈ −1 à 1), la houle lente comprise : ce que lisent les flotteurs, les bouées et les corps. */
export function hauteur(L, x, y, now) {
  const lente = 0.10 * Math.sin(now / 1700 + x * 0.55 + y * 0.31) + 0.07 * Math.sin(now / 1250 - x * 0.34 + y * 0.72);
  for (const S of L) { if (x < S.x || x >= S.x + S.w || y < S.y || y >= S.y + S.h) continue; return lente + clamp(S.a[Math.floor((y - S.y) * N + 1) * S.nx + Math.floor((x - S.x) * N + 1)], -1, 1); } return lente;
}

/* ── LA LUMIÈRE ─────────────────────────────────────────────────────────────
   Un seul canevas WebGL, à deux pixels par pixel d'art, de la taille de la vue. Le fond de chaque bassin y est une texture (jour et nuit), découpée une fois
   dans les images de Blender. */
const VS = "attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;gl_Position=vec4(p.x,-p.y,0.,1.);}";
const FS = `precision highp float;
varying vec2 q;uniform vec2 org,dim,boite0,boite1,grille;uniform float t,nuit,soleil,prof,genre,mur,pluie,ech,amp;uniform sampler2D jour,noir,onde;
float H(vec2 u){vec4 c=texture2D(onde,u);return (c.r-0.50196)*2.+(c.g)*2./255.;}
float houle(vec2 w){return .10*sin(t*.59+w.x*.55+w.y*.31)+.07*sin(t*.80-w.x*.34+w.y*.72)+.035*sin(t*1.15+w.x*1.7-w.y*1.1)+.022*sin(t*1.6-w.x*2.6-w.y*2.1);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// les caustiques : la somme de trois plis lents ; là où ils se resserrent, la lumière se concentre
float caus(vec2 w){vec2 p=mod(w*1.55,6.28318)-250.;vec2 i=p;float c=1.;float T=t*.36;for(int n=0;n<4;n++){float u=T*(1.-(3.1/float(n+1)));i=p+vec2(cos(u-i.x)+sin(u+i.y),sin(u-i.y)+cos(u+i.x));c+=1./length(vec2(p.x/(sin(i.x+u)/.0052),p.y/(cos(i.y+u)/.0052)));}c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),6.)*1.15,0.,1.);}
// la mousse : la distance aux bords de cellules qui bougent. 0 sur un bord (la dernière dentelle), grand au coeur d'une bulle (le premier trou).
float bulle(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),z=mod(i+o,vec2(71.,89.));vec2 c=o+.5+.40*sin(t*.8+6.2831*vec2(h2(z),h2(z.yx+17.)))-f;float d=dot(c,c);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
float mousse(vec2 w,float fo){return fo-(.07+.62*smoothstep(.04,.55,bulle(w*vec2(3.1,4.1)))+.34*smoothstep(.05,.6,bulle(w*vec2(7.3,9.1)+3.7)));}
void main(){
  vec2 w=org+floor(q*dim*32.)/32.+1./64.;                       // la case du monde, au demi-pixel d'art
  if(w.x<boite0.x||w.y<boite0.y||w.x>boite1.x||w.y>boite1.y)discard;
  vec2 d=boite1-boite0,g=((w-boite0)*${N}.+1.)/grille,e=1./grille;
  float c=H(g),gx=H(g+vec2(e.x,0.))-H(g-vec2(e.x,0.)),gy=H(g+vec2(0.,e.y))-H(g-vec2(0.,e.y));
  // ech : la finesse du dessin, amp : sa force. Un étang et une crique vus de haut ont des rides, pas les grands plis d'un bassin de 50 m.
  vec2 W=w*ech;float s0=houle(W);vec2 n=vec2(gx,gy)*1.5*mix(1.,amp,.6)+vec2(houle(W+vec2(.12,0.))-s0,houle(W+vec2(0.,.12))-s0)*5.*amp;
  if(genre>3.5)n+=vec2(sin(w.x*7.+w.y*3.+t*.9)+sin(w.x*4.3-w.y*8.-t*.7),cos(w.y*9.-w.x*2.+t*.8))*.012;
  if(genre>.5&&genre<1.5){float b=t*3.;n+=vec2(sin(w.x*9.+b)+sin(w.y*13.-b*1.3),cos(w.y*11.+b*1.1))*.10;}          // le bain bouillonnant
  if(pluie>0.){vec2 z=floor(w*1.6);float r=h2(z+floor(t*1.3+h2(z)*9.));float a=fract(t*1.3+h2(z)*9.);vec2 o=fract(w*1.6)-vec2(.3+.4*r,.3+.4*h2(z+3.));float l=length(o*vec2(1.,1.7));n+=normalize(o+1e-4)*sin((l-a*.45)*42.)*exp(-l*5.)*(1.-a)*.35*pluie*step(r,.55);}
  // le fond, vu à travers : la pente de la surface dévie le regard, d'autant plus que c'est profond
  float bord=min(min(w.x-boite0.x,boite1.x-w.x),min(w.y-boite0.y,boite1.y-w.y));
  vec2 f=w+n*(.30+.34*prof)*smoothstep(0.,.5,bord+.1);f=clamp(f,boite0+.02,boite1-.02);vec2 u=(f-boite0)/d;
  vec2 u0=(w-boite0)/d;if(texture2D(jour,u0).a<.5)discard;vec4 A=texture2D(jour,u),Z=texture2D(noir,u);
  if(A.a<.98){A=texture2D(jour,u0);Z=texture2D(noir,u0);}            // regard dévié hors de l'eau (le bord d'un bassin rond) : on lit tout droit, sinon un liseré noir
  vec3 k=mix(A.rgb,Z.rgb,nuit);
  // l'eau absorbe le rouge : plus c'est profond, plus c'est bleu ; et le fond gagne du contraste
  vec3 abs0=genre>3.5?vec3(.58,.88,.74):genre>2.5?vec3(.44,.58,.98):genre>1.5?vec3(.62,.97,.96):genre>.5?vec3(.80,.99,.98):vec3(.52,.87,.94);k=pow(k,vec3(1.18,1.10,1.06))*mix(vec3(1.),abs0,clamp(.45+prof*.5,0.,1.));
  float pf=clamp(prof,0.,2.4),lum=mix(.62+.38*soleil,.55,nuit),ca=caus((f+n*.8)*ech)+.45*caus(f*ech*.63+7.3);
  float pal=ech>1.2?7.:4.;ca=floor(clamp(ca,0.,1.)*pal+.35)/pal;                             // quatre paliers francs : la peinture du reste du jeu
  k+=mix(vec3(.80,1.,.90),vec3(.35,1.,.92),nuit)*ca*(genre>2.5?.10:ech>1.2?.26:pf>2.?.16:.34)*lum;
  k*=1.-.10*clamp(-c*1.6,0.,1.);
  // le reflet des baies (le jour) et des globes (la nuit), étiré vers nous, défait par les vagues
  if(mur>.5){float y=w.y-boite0.y;vec2 m=w+vec2(n.x*(1.2+y*.42)+sin(w.y*5.5+t*.85)*.05*y*.35,0.);float col=fract((m.x-1.7)/4.8)*4.8;
    float vitre=smoothstep(-.02,.10,col)*smoothstep(3.92,3.80,col)*(1.-.75*step(abs(mod(col,.975)-.02),.045)),v=step(abs(m.y-boite0.y+n.y*2.-3.1),2.9);
    float glb=smoothstep(.34,.05,abs(fract((m.x-1.25+2.4)/4.8)*4.8-2.4));
    float casse=step(.16,h2(vec2(floor(w.x*.8),floor(w.y*16.+n.y*9.)))+.55*smoothstep(4.,0.,y));
    k=mix(k,mix(vec3(.90,1.,.99),vec3(1.,.78,.44),nuit),mix(vitre*v*(.30*(.35+.65*soleil)),glb*.62,nuit)*casse*exp(-y*mix(.34,.30,nuit)));}
  // l'étang : les palmes et la verrière s'y reflètent, défaites par les rides ; et de tout petits éclats
  if(genre>3.5){vec2 m=w+n*2.2;float fe=sin(m.x*1.7+sin(m.y*1.1)*1.9)*sin(m.y*1.5+m.x*.5+1.)+.35*sin(m.x*6.1+m.y*4.7)*sin(m.y*5.3-m.x*2.);
    k=mix(k,mix(vec3(.09,.25,.17),vec3(.03,.10,.13),nuit),.42*smoothstep(.12,.62,fe));k+=mix(vec3(.62,.80,.78),vec3(.16,.30,.42),nuit)*.16*smoothstep(.40,.78,-fe);
    float gr=h2(mod(floor(w*16.),vec2(71.,89.))/7.+floor(mod(t*1.6,23.)));k+=vec3(.85,1.,.92)*step(.9975,gr)*.38*mix(1.,.4,nuit);}
  // l'éclat du soleil et le blanc des crêtes
  float cr=n.x*.55-n.y*.85;k+=vec3(1.,.99,.92)*step(.46,cr)*(.30+.35*soleil)*(1.-.45*nuit);k+=vec3(.55,.95,1.)*step(.24,cr)*.10;k-=vec3(.05,.03,.01)*step(.26,-cr);
  k=mix(k,vec3(.93,1.,.99),smoothstep(.62,1.25,c)*.55*amp);
  // l'écume : son ombre sur l'eau, son bord bleuté, son blanc
  float fo=texture2D(onde,g).b*2.;if(fo>.05){vec2 z=w+n*.9;float m0=mousse(z,fo),m1=mousse(z-vec2(0.,.085),texture2D(onde,g-vec2(0.,.085*${N}.)*e).b*2.);
    if(m0>0.)k=mix(mix(k,vec3(.80,.97,.97),.72),vec3(.97,1.,.99),step(.13,m0))*mix(vec3(1.),vec3(.62,.80,.90),nuit*.8);else if(m1>.05)k*=.86;}
  // l'ourlet clair le long des murs
  k+=vec3(.55,.85,.85)*step(bord+.05*sin(w.x*3.+w.y*4.+t*1.2),.09)*.30;
  gl_FragColor=vec4(clamp(k,0.,1.),1.);}`;

/* 2026-12-24 (Guillaume : « l'eau de la greenhouse est trop grosse ») — [finesse, force] : tous les bassins partageaient l'échelle du grand. */
const FIN = { crique: [1.8, 0.55], etang: [2.6, 0.22] };
const MURS = { bassin: 1, fosse: 1 }, GENRE = { jacuzzi: 1, lagon: 2, etoiles: 3, crique: 2, etang: 4 }, PROF = { bassin: 1.1, fosse: 2.4, froid: 1.0, lagon: 0.8, jacuzzi: 0.6, etoiles: 1.0, pont: 1.1, crique: 0.9, etang: 0.7 }, RECTS = { bassin: 1, fosse: 1, froid: 1 };
let G = null;                                                          // un seul contexte par page : il survit à la sortie des bains
function ouvrir() {
  if (G !== null) return G; G = false;
  try {
    const c = document.createElement("canvas"), gl = c.getContext("webgl", { alpha: true, antialias: false, depth: false, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); if (!gl) return G;
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const n of ["org", "dim", "boite0", "boite1", "grille", "t", "nuit", "soleil", "prof", "genre", "mur", "pluie", "ech", "amp", "jour", "noir", "onde"]) U[n] = gl.getUniformLocation(p, n); gl.useProgram(p); gl.uniform1i(U.jour, 0); gl.uniform1i(U.noir, 1); gl.uniform1i(U.onde, 2);
    c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); G = false; });   // l'eau d'avant prend la suite, sans un mot
    G = { c, gl, U, tex: new Map() };
  } catch (e) { console.warn("[BAINS] eau sans WebGL :", e && e.message); G = false; }
  return G;
}
function texture(gl, lisse) { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, lisse ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, lisse ? gl.LINEAR : gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; }
/* Le fond d'un bassin, découpé dans les dalles (`fournit(nuit, x, y, w, h)` rend un canevas à deux pixels par pixel d'art, ou null s'il manque une image). Hors de
   l'eau (l'îlot, les coins du lagon), la texture est vide : le jeu garde ce que Blender y a peint. */
function fondDe(S, cle, fournit) {
  const k = cle + ":" + S.id; let q = G.tex.get(k); if (q) return q; const { gl } = G, L = [];
  for (const nuit of [false, true]) { const c = fournit(nuit, S.x, S.y, S.w, S.h); if (!c) return null; L.push(c); }
  if (!RECTS[S.id]) for (const c of L) { const g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, c.height); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if ((B.eauA(S.x + (x + 0.5) / 32, S.y + (y + 0.5) / 32) || {}).id !== S.id) im.data[(y * c.width + x) * 4 + 3] = 0; g.putImageData(im, 0, 0); }
  q = L.map((c) => { const x = texture(gl, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); return x; }); q.onde = texture(gl, true); G.tex.set(k, q); return q;
}
/* Peindre l'eau de tous les bassins visibles, juste après le fond. Rend faux s'il faut l'eau de secours. */
export function peindre(ctx, L, now, vue, o) {
  if (!ouvrir()) return false; const { c, gl, U } = G, V = L.filter((S) => S.x < vue.x1 && S.x + S.w > vue.x0 && S.y < vue.y1 && S.y + S.h > vue.y0); if (!V.length) return true;
  const T0 = V.map((S) => [S, fondDe(S, o.cle || "", o.fournit)]); if (T0.some((q) => !q[1])) return false;
  const x0 = Math.floor(vue.x0 * 32) / 32, y0 = Math.floor(vue.y0 * 32) / 32, w = Math.min(4096, Math.ceil((vue.x1 - x0) * 32) + 1), h = Math.min(4096, Math.ceil((vue.y1 - y0) * 32) + 1); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
  gl.uniform2f(U.org, x0, y0); gl.uniform2f(U.dim, w / 32, h / 32); gl.uniform1f(U.t, (now / 1000) % 3600); gl.uniform1f(U.nuit, o.nuit); gl.uniform1f(U.soleil, o.soleil); gl.uniform1f(U.pluie, o.pluie || 0);
  for (const [S, X] of T0) {
    const a = S.a, p = S.px; for (let i = 0, k = 0; i < a.length; i++, k += 4) { const v = clamp((a[i] * 0.5 + 0.50196) * 255, 0, 254.999), e = v | 0; p[k] = e; p[k + 1] = (v - e) * 255; p[k + 2] = Math.min(255, S.f[i] * 127.5); p[k + 3] = 255; }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, X[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, X[1]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, X.onde); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S.nx, S.ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, p);
    gl.uniform2f(U.boite0, S.x, S.y); gl.uniform2f(U.boite1, S.x + S.w, S.y + S.h); gl.uniform2f(U.grille, S.nx, S.ny); gl.uniform1f(U.prof, PROF[S.id]); gl.uniform1f(U.genre, GENRE[S.id] || 0); gl.uniform1f(U.mur, MURS[S.id] || 0); gl.uniform1f(U.ech, FIN[S.id] ? FIN[S.id][0] : 1); gl.uniform1f(U.amp, FIN[S.id] ? FIN[S.id][1] : 1);
    const sx = clamp(Math.floor((S.x - x0) * 32), 0, w), sy = clamp(Math.floor((S.y - y0) * 32), 0, h), ex = clamp(Math.ceil((S.x + S.w - x0) * 32), 0, w), ey = clamp(Math.ceil((S.y + S.h - y0) * 32), 0, h); gl.scissor(sx, h - ey, Math.max(0, ex - sx), Math.max(0, ey - sy)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.disable(gl.SCISSOR_TEST); const s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x0 * T, y0 * T, w / 2, h / 2); ctx.imageSmoothingEnabled = s; return true;
}
export const pret = () => !!ouvrir();

/* ── LES LIGNES D'EAU ET LES FANIONS : DES CORDES ───────────────────────────
   Guillaume : « les boudins de couloirs bougent et ralentissent quand on veut les traverser », « guirlandes qui doivent pas être fixes mais s'animer en
   oscillant naturellement ». Une corde = une rangée de nœuds, tendue à ses deux bouts, qui a une position et une vitesse en travers.
   · Une ligne d'eau suit la hauteur des vagues, et le VENTRE du nageur la pousse devant lui ; à une demi-case de flèche, elle lui passe par-dessus et claque.
   · Un fil de fanions reçoit un souffle lent (la salle respire), et un coup quand un corps tombe à l'eau (`souffle`). Chaque fanion suit avec retard. */
const DN = 0.5;                                                        // un nœud tous les demi-mètres
export function creerCordes() {
  const n = Math.round(B.BASSIN.w / DN) + 1; return { eau: B.CORDES.map((y) => ({ y, n, d: new Float32Array(n), v: new Float32Array(n) })), fil: B.FANIONS.map((x, k) => { const m = 42; return { x, k, n: m, d: new Float32Array(m), v: new Float32Array(m), f: new Float32Array(m) }; }), vent: 0 };
}
export const souffle = (R, k) => { R.vent = Math.min(2.5, R.vent + k); };
export function avancerCordes(R, L, dt, corps, now) {
  dt = Math.min(dt, 0.04); const pas = 2, h = dt / pas;
  for (const c of R.eau) for (let q = 0; q < pas; q++) {
    for (let i = 1; i < c.n - 1; i++) { c.v[i] += ((c.d[i - 1] + c.d[i + 1] - 2 * c.d[i]) * 95 - c.d[i] * 5.5 - c.v[i] * 2.1) * h; }
    for (const p of corps) { const e = p.y - c.y; if (Math.abs(e) > 1.1) continue; const i0 = Math.max(1, Math.floor((p.x - B.BASSIN.x) / DN) - 1); for (let i = i0; i < Math.min(c.n - 1, i0 + 4); i++) { const prox = 1 - Math.abs(B.BASSIN.x + i * DN - p.x) / 1.0; if (prox <= 0 || !p.vy) continue; const sens = Math.sign(p.vy), devant = (c.y + c.d[i] - p.y) * sens; if (devant > -0.30 && devant < 0.42 && Math.abs(c.d[i]) < 0.62) c.v[i] += (sens * 0.62 - c.d[i]) * 60 * prox * h; } }
    for (let i = 1; i < c.n - 1; i++) c.d[i] = clamp(c.d[i] + c.v[i] * h, -0.8, 0.8);
  }
  R.vent *= Math.exp(-dt * 0.9);
  for (const c of R.fil) for (let q = 0; q < pas; q++) {
    for (let i = 1; i < c.n - 1; i++) { const u = i / (c.n - 1), brise = 0.55 * Math.sin(now / 1900 + u * 2.6 + c.k * 2) + 0.30 * Math.sin(now / 830 - u * 7 + c.k) + R.vent * 2.4 * Math.sin(now / 210 + u * 9); c.v[i] += ((c.d[i - 1] + c.d[i + 1] - 2 * c.d[i]) * 150 - c.d[i] * 2.2 + brise * Math.sin(u * Math.PI) - c.v[i] * 0.9) * h; }
    for (let i = 1; i < c.n - 1; i++) { c.d[i] = clamp(c.d[i] + c.v[i] * h, -1.2, 1.2); c.f[i] += (c.v[i] * 0.30 + 0.16 * Math.sin(now / 520 + i * 1.9) - c.f[i]) * Math.min(1, h * 6); }
  }
}
/* Une ligne d'eau : ses flotteurs, l'ombre au fond, le trait d'eau. `x0`–`x1` : ce qu'on voit. */
export function dessinerLigne(ctx, R, k, L, now, x0, x1, nk) {
  const c = R.eau[k], a = Math.max(B.BASSIN.x + 0.12, x0 - 0.5), b = Math.min(B.BASSIN.x + B.BASSIN.w - 0.12, x1 + 0.5), P = 0.28, A = nk > 0.5 ? { r: ["#a8332c", "#d8604e", "#6d1f24"], b: ["#c9cfd6", "#eef3f4", "#7f8fa0"], v: ["#1d6f7c", "#3aa3a8", "#0f4553"] } : { r: ["#d8402f", "#ff8268", "#93261f"], b: ["#ece4d2", "#ffffff", "#a99f8c"], v: ["#2a8f94", "#66cfc9", "#165a66"] };
  if (b <= a) return; const pos = (x) => { const u = (x - B.BASSIN.x) / DN, i = Math.min(c.n - 2, Math.floor(u)), f = u - i; return c.y + c.d[i] * (1 - f) + c.d[i + 1] * f; };
  ctx.fillStyle = "rgba(6,52,80,0.20)"; for (let q = Math.floor((a - B.BASSIN.x) / P); q * P + B.BASSIN.x < b; q++) { const x = B.BASSIN.x + 0.12 + q * P; ctx.fillRect(x * T - 2, (pos(x) + 0.55) * T, 4, 2); }
  for (let q = Math.floor((a - B.BASSIN.x) / P); q * P + B.BASSIN.x < b; q++) {
    const x = B.BASSIN.x + 0.12 + q * P, y = pos(x) * T - hauteur(L, x, c.y, now) * 5, C = x < B.BASSIN.x + 5 || x > B.BASSIN.x + B.BASSIN.w - 5 ? A.r : (q >> 3) & 1 ? A.v : A.b, X = Math.round(x * T * 2) / 2, Y = Math.round(y * 2) / 2;
    ctx.fillStyle = C[0]; ctx.fillRect(X - 1.75, Y - 1.5, 3.5, 3); ctx.fillStyle = C[1]; ctx.fillRect(X - 1.25, Y - 1.5, 2.5, 0.75); ctx.fillStyle = C[2]; ctx.fillRect(X - 1.75, Y + 0.75, 3.5, 0.75);
    if ((q + (now >> 9)) % 5 === 0) { ctx.fillStyle = "rgba(240,255,253,0.7)"; ctx.fillRect(X - 2.5, Y + 1.75, 5, 0.5); }
  }
}
/* Un fil de fanions, d'un mât à l'autre : il pend, il penche, et chaque toile tourne autour du fil. */
const TOILES = [["#d2483a", "#a5332a"], ["#eeb52e", "#c08a1c"], ["#2f8f8d", "#1f6a6c"], ["#f4ead2", "#cfc3a4"]];
export function dessinerFanions(ctx, R, k) {
  const c = R.fil[k], y0 = B.BASSIN.y - 1.3, y1 = B.BASSIN.y + B.BASSIN.h + 1.3, pt = (i) => { const u = i / (c.n - 1), z = 2.92 - 0.62 * (1 - (2 * u - 1) ** 2) + Math.abs(c.d[i]) * 0.18; return [(c.x + c.d[i]) * T, (y0 + (y1 - y0) * u - z) * T]; };
  for (let i = 0; i < c.n - 1; i++) { const [xa, ya] = pt(i), [xb, yb] = pt(i + 1), C = TOILES[i % 4], w = c.f[i] * 16, X = xa + 7.5 - Math.abs(w) * 0.25, Y = (ya + yb) / 2 + 1.5 + w * 0.7, m = 0.8; ctx.fillStyle = C[0]; ctx.beginPath(); ctx.moveTo(xa, ya + m); ctx.lineTo(xb, yb - m); ctx.lineTo(X, Y); ctx.fill(); ctx.fillStyle = C[1]; ctx.beginPath(); ctx.moveTo(xb, yb - m); ctx.lineTo(X, Y); ctx.lineTo(xa + (xb - xa) * 0.55, ya + (yb - ya) * 0.62); ctx.fill(); }
  ctx.strokeStyle = "#f7f3e6"; ctx.lineWidth = 0.75; ctx.beginPath(); for (let i = 0; i < c.n; i++) { const [x, y] = pt(i); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
}
