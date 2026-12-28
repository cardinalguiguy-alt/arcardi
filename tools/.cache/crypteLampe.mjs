/* =============================================================================
   crypteLampe.js — LA LAMPE TORCHE, LA NUIT, DANS LA CRYPTE (2026-12-28)
   -----------------------------------------------------------------------------
   Guillaume : « à ce moment là on n'a que notre lampe torche et possibilité de tomber sur des ombres chelous ».
   Partout ailleurs, la lumière de la vue en 3D est PEINTE par Blender : une lampe qu'on porte ne peut pas l'être. Ici, les images de nuit montrent la pierre SEULE (une lampe posée à l'œil, aussi forte de loin que de près, sans ombre :
   `crypte.py`) ; ce fichier dit au programme de la salle (`nefMonde.js`, `lieu.lampe`) ce que NOTRE faisceau y ajoute, à chaque image :
   · LE FAISCEAU : un cœur vif, une couronne, ce qui déborde, et la distance ; un rien de clarté rendue par la pierre qu'on éclaire ;
   · SES OMBRES : la salle vue DE LA LAMPE (une image de distances, refaite quand la lampe bouge). On la tient à la main, plus bas que l'œil et à droite : chaque colonne jette donc son ombre à côté d'elle, et l'ombre tourne quand on marche ;
   · L'OMBRE DE PERSONNE : un corps qui n'est QUE dans cette image de distances. On voit son ombre sur le mur, jamais lui (`S.lampe.corps`, crypteJeu.js) ;
   · LES LAMPES DES AMIS (sans ombre), la lune par le puits de la source et par l'escalier.
   Tout est en lumière linéaire, puis ramené à l'écran. Rien ne voyage de plus : la lampe d'un ami se déduit de sa place et de son cap.
   ========================================================================== */
import * as K from "./crypte.mjs";
import { avecEau, heure } from "./crypteEau.mjs";      // 2026-12-28 : l'eau de la source, qui remue
const v3 = (a) => a.map((q) => q.toFixed(3)).join(",");
const PUITS = [K.X(K.RO[0]), K.Y(K.RO[1]), K.ZR * K.M], ESC = [K.X(K.ES), K.Y(K.LY + 1.6), 2.2];
/* Ce qu'une lampe donne au point `p`, tourné vers `N`. Rend une force, sans couleur. `d` : où elle regarde. */
const GLSL = (leger) => `uniform vec3 lp,ld,la,lb;uniform float lam,lk;uniform vec4 ap[2];uniform vec3 ad[2];
float unCone(float c){return smoothstep(.925,.990,c)*1.35+smoothstep(.80,.955,c)*.24+smoothstep(.35,.90,c)*.030;}
float enOmbre(vec3 p,vec3 N,float l){vec3 q=p-lp;float z=dot(q,ld);if(z<.05)return 0.;vec2 u=vec2(dot(q,la),dot(q,lb))/z*.5+.5;if(u.x<.004||u.y<.004||u.x>.996||u.y>.996)return 1.;float g=.055+l*.012,s=0.,e=${leger ? "1./768." : "1./1280."}*(1.1+.9*step(6.,l));
${(leger ? [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]] : [[-1.4, -.6], [.6, -1.4], [1.4, .6], [-.6, 1.4], [0, 0], [-.3, -2.2], [2.2, -.3], [.3, 2.2], [-2.2, .3]]).map(([a, b]) => `s+=step(l,dot(texture2D(tp,u+vec2(${a.toFixed(2)},${b.toFixed(2)})*e).rgb,vec3(1.,1./255.,1./65025.))*100.+g);`).join("")}return s*${(1 / (leger ? 4 : 9)).toFixed(5)};}
vec3 torche(vec3 p,vec3 N){vec3 q=p-lp;float l=length(q);vec3 v=q/l;float nl=.38+.62*max(dot(N,-v),0.),c=unCone(dot(v,ld));vec3 E=vec3(0.);
if(c>.0005)E+=vec3(1.,.875,.70)*lk*c*nl*13./(l*l*.55+2.6)*enOmbre(p,N,l);
E+=vec3(1.,.80,.58)*lk*.0062*exp(-l*.16);
for(int i=0;i<2;i++){if(ap[i].w>.01){vec3 r=p-ap[i].xyz;float m=length(r);r/=m;E+=vec3(1.,.86,.66)*ap[i].w*(unCone(dot(r,ad[i]))*(.4+.6*max(dot(N,-r),0.))*9./(m*m*.55+2.6)+.05*exp(-m*.5));}}
vec3 a=p-vec3(${v3(PUITS)});float ra=length(a.xy);E+=vec3(.36,.56,1.)*(.55*exp(-ra*ra*1.15)*max(N.z,.15)+.045*exp(-dot(a,a)*.055));
vec3 b=p-vec3(${v3(ESC)});E+=vec3(.34,.50,.92)*.10*exp(-dot(b,b)*.16);return E;}
/* la poussière que le faisceau traverse : l'air s'éclaire dans son axe */
vec3 voile(vec3 v,float l){float c=dot(v,ld);return vec3(1.,.88,.70)*lk*(smoothstep(.90,1.,c)*.017+smoothstep(.62,1.,c)*.006)*(1.-exp(-l*.22));}
`;
export const avecLampe = (F, leger) => avecEau(F.replace("void main(){vec3 N=normalize(n)", GLSL(leger) + "void main(){vec3 N=normalize(n)")
  .replace("float pi=smoothstep(.48,.56,c.b)", "if(lam>.5)F=pow(c*c*.9,vec3(.4545));float pi=smoothstep(.48,.56,c.b)*(1.-lam)")
  .replace("gl_FragColor=vec4(R,1.);}", "if(lam>.5){vec3 q=pow(R,vec3(2.2))*torche(w,N)+voile(normalize(w-o),length(w-o));q=1.-exp(-q*1.75);R=pow(q,vec3(1./2.2));}gl_FragColor=vec4(R,1.);}"));

/* Ce qu'une lampe donne à quelqu'un, ou à un objet posé en (x, y, z) : neuf harmoniques, au format de `lumiereA` (nefFigures.js). */
const cone = (c) => { const s = (a, b) => { const u = Math.max(0, Math.min(1, (c - a) / (b - a))); return u * u * (3 - 2 * u); }; return s(0.925, 0.990) * 1.35 + s(0.80, 0.955) * 0.24 + s(0.35, 0.90) * 0.030; };
export function lampeSH(L, x, y, z = 1.2) {
  const o = new Float32Array(54), met = (p, d, k, c) => { const q = [x - p[0], y - p[1], z - p[2]], l = Math.hypot(...q) || 1, v = q.map((a) => a / l), f = k * cone(v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) * 13 / (l * l * 0.55 + 2.6) * 1.5; for (let e = 0; e < 2; e++) for (let i = 0; i < 3; i++) { const b = e * 27 + i; o[b] += f * 0.34 * c[i]; for (let a = 0; a < 3; a++) o[b + (a + 1) * 3] -= f * 0.52 * v[a] * c[i]; } };
  met(L.o, L.d, L.k, [1, 0.875, 0.70]); for (const a of L.amis || []) met(a.o, a.d, a.k, [1, 0.86, 0.66]);
  const dp = (x - PUITS[0]) ** 2 + (y - PUITS[1]) ** 2, m = 0.05 * Math.exp(-dp * 0.05); for (let e = 0; e < 2; e++) for (let i = 0; i < 3; i++) o[e * 27 + i] += [0.006, 0.0055, 0.005][i] * L.k + m * [0.36, 0.56, 1][i]; return o;
}

/* Un corps fait au tour : un capuchon, des épaules, une robe jusqu'à terre. Il ne sert qu'à faire de l'ombre. */
const PROF = [[0.30, 0], [0.27, 0.4], [0.21, 0.92], [0.225, 1.2], [0.235, 1.33], [0.20, 1.42], [0.135, 1.49], [0.118, 1.55], [0.125, 1.62], [0.112, 1.71], [0.07, 1.78], [0.004, 1.81]].map((q) => q.map((v) => v * K.M));
function corps(S, { x, y, z, f = 0, h = 1, pli = 0 }) {      // `f` : son cap ; `pli` : de combien il se penche ; `h` : sa taille
  const n = 12, c = Math.cos(f), s = Math.sin(f), P = (i, j) => { const [r, q] = PROF[i], a = j / n * 6.28319, u = r * 0.62 * Math.cos(a) + pli * q * q * 0.16, v = r * Math.sin(a); return [x + c * u - s * v, y + s * u + c * v, z + q * h * (1 - 0.06 * pli)]; };
  for (let i = 0; i + 1 < PROF.length; i++) for (let j = 0; j < n; j++) { const a = P(i, j), b = P(i, j + 1), d = P(i + 1, j), e = P(i + 1, j + 1); S.push(...a, ...b, ...e, ...a, ...e, ...d); }
}
/* La salle vue de la lampe. `Di` : le programme des distances (nefMonde.js), une face de cube ; ici elle regarde où l'on éclaire. */
export function creerOmbres(gl, X, leger) {
  const N = leger ? 768 : 1280; let t = null, fb = null, rb = null, b = null, cle = "";
  const base = (d) => { const n = Math.hypot(d[0], d[1]) || 1e-3, a = [-d[1] / n, d[0] / n, 0]; return [a, [-d[2] * d[0] / n, -d[2] * d[1] / n, n]]; };
  function regarder(L, Di, vbo, vol) {
    if (!t) { t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); fb = gl.createFramebuffer(); rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, N, N); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null); b = gl.createBuffer(); }
    const [A, B] = base(L.d), C = L.corps || [], k = [...L.o, ...L.d].map((v) => v.toFixed(3)).join() + C.map((q) => [q.x, q.y, q.z, q.f || 0, q.pli || 0].map((v) => v.toFixed(2)).join()).join(";"); L.a = A; L.b = B; if (k === cle) return t; cle = k;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, N, N); gl.clearColor(1, 1, 1, 1); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(Di.P); gl.uniform3fv(Di.U.o, L.o); gl.uniform3fv(Di.U.A, A); gl.uniform3fv(Di.U.B, B); gl.uniform3fv(Di.U.C, L.d); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); X.eteindre(); gl.enableVertexAttribArray(Di.A.P); gl.vertexAttribPointer(Di.A.P, 3, gl.FLOAT, false, 20, 0);
    for (const q of vol.lots) { const r = Math.hypot(...[0, 1, 2].map((i) => (q.max[i] - q.min[i]) / 2)), z = [0, 1, 2].reduce((s, i) => s + ((q.min[i] + q.max[i]) / 2 - L.o[i]) * L.d[i], 0); if (z > -r) gl.drawArrays(gl.TRIANGLES, q.de, q.n); }
    if (C.length) { const S = []; for (const q of C) corps(S, q); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(S), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(Di.A.P, 3, gl.FLOAT, false, 12, 0); gl.drawArrays(gl.TRIANGLES, 0, S.length / 3); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return t;
  }
  /* Les réglages du programme de la salle. Sans lampe (le jour), `lam` vaut zéro et rien ne change. */
  function regler(U, L) {
    gl.uniform1f(U.lam, L ? 1 : 0); gl.uniform1f(U.tem, heure()); if (!L) return; gl.uniform3fv(U.lp, L.o); gl.uniform3fv(U.ld, L.d); gl.uniform3fv(U.la, L.a); gl.uniform3fv(U.lb, L.b); gl.uniform1f(U.lk, L.k); const A = L.amis || [], P = new Float32Array(8), D = new Float32Array(6); A.slice(0, 2).forEach((q, i) => { P.set([...q.o, q.k], i * 4); D.set(q.d, i * 3); }); gl.uniform4fv(U.ap, P); gl.uniform3fv(U.ad, D);
  }
  function lacher() { if (t) { gl.deleteTexture(t); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(rb); gl.deleteBuffer(b); } t = null; cle = ""; }
  return { regarder, regler, lacher };
}
