"use client";
/* =============================================================================
   cryptePorte.js — LA GRILLE DE LA CRYPTE, DANS L'ÉGLISE (2026-12-28)
   -----------------------------------------------------------------------------
   Un petit arc plus vieux que le mur où il est pris, à gauche de la grande horloge. Le jour, une lumière chaude remonte des marches ; la nuit, un trou noir.
   · VUE EN 3D (`decor`) : la baie se marque au pochoir et la profondeur y est remise à l'infini (comme un miroir, `nefMiroir.js`), puis un couloir tout simple se dessine derrière le mur. Sa pierre est une image de Blender prise d'UN point (`OEIL`) et reprojetée : on marche devant, et les marches tournent comme des vraies.
     ⚠️ Les nombres de `P3` sont ceux de `tools/blender/crypte_porte.py`, en mètres : changer l'un sans l'autre fait glisser la pierre sur le volume.
     Les barreaux, eux, sont de vrais petits volumes, sans quoi ils se peindraient sur les marches. Ils tremblent quand on les pousse.
   · VUE DU DESSUS (`debout`) : `cr-grille.webp`, la même porte vue comme le jeu voit les murs ; à gauche le jour, à droite la nuit.
   ========================================================================== */
import { GRILLE as G, M as K } from "./crypte";
import { image } from "./nefArt";
/* `MUR` : le mur en 3D (relevé sur monde.json : 28,00, et 28,12 pour son pied) ; `PIED` : là où le même mur touche le sol, vu du dessus. */
const pret = (i) => i.complete && i.naturalWidth > 0, T = 16, MUR = 28.12, PIED = G.y, P3 = { oeil: [0, -1.75, 1.55], vers: 1.28, tx: 0.50, ty: 0.74, rb: 0.475, zb: 1.40, pp: 0.30, hm: 0.19, fond: 3.30, sail: -0.05 };

/* ── LE COULOIR ── en mètres : x le long du mur, y dans le mur, z en haut. */
const UV = (() => { const [ex, ey, ez] = P3.oeil, dy = -ey, dz = P3.vers - ez, n = Math.hypot(dy, dz), c = dy / n, s = dz / n; return (x, y, z) => { const b = y - ey, h = z - ez, d = b * c + h * s, v = h * c - b * s; return [(x - ex) / P3.tx * 0.5 + d * 0.5, v / P3.ty * 0.5 + d * 0.5, d]; }; })();
const bas = (y) => (y < 0.34 ? 0 : -P3.hm * (1 + Math.floor((y - 0.34) / P3.pp + 1e-6)));
let FORME = null;
function formes() {
  if (FORME) return FORME; const { rb, zb, fond, sail } = P3, C = [], F = [], B = [], N = 14, at = (S, p) => S.push((G.x + p[0] * K), (MUR - p[1] * K), p[2] * K, ...UV(...p)), q = (S, a, b, c, d) => { for (const p of [a, b, c, a, c, d]) at(S, p); };
  const zv = (y) => zb - Math.max(0, y - 0.3) * 0.55, Y = [sail, 0.3, 0.8, 1.4, 2.0, 2.6, fond], an = (i) => Math.PI * i / N;
  for (let j = 0; j < Y.length - 1; j++) { const a = Y[j], b = Y[j + 1]; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const l = (y, u) => bas(fond) - 0.1 + (zv(y) - bas(fond) + 0.1) * u; q(C, [s * rb, a, l(a, k / 4)], [s * rb, b, l(b, k / 4)], [s * rb, b, l(b, (k + 1) / 4)], [s * rb, a, l(a, (k + 1) / 4)]); } for (let i = 0; i < N; i++) { const p = (y, t) => [Math.cos(t) * rb, y, zv(y) + Math.sin(t) * rb]; q(C, p(a, an(i)), p(b, an(i)), p(b, an(i + 1)), p(a, an(i + 1))); } }
  q(C, [-rb, sail - 0.2, 0.012], [rb, sail - 0.2, 0.012], [rb, 0.34, 0.012], [-rb, 0.34, 0.012]); for (let y = 0.34; y < fond; y += P3.pp) { const z = bas(y + 0.01); q(C, [-rb, y, z], [rb, y, z], [rb, y + P3.pp, z], [-rb, y + P3.pp, z]); q(C, [-rb, y, z], [rb, y, z], [rb, y, z + P3.hm], [-rb, y, z + P3.hm]); } q(C, [-rb, fond, -2.4], [rb, fond, -2.4], [rb, fond, zb], [-rb, fond, zb]);
  /* la baie (le pochoir), et ce qui l'entoure à fleur de mur */
  const O = [], e = 0.36, by = sail; q(O, [-rb, by, 0], [rb, by, 0], [rb, by, zb], [-rb, by, zb]); for (let i = 0; i < N; i++) for (const p of [[0, by, zb], [Math.cos(an(i)) * rb, by, zb + Math.sin(an(i)) * rb], [Math.cos(an(i + 1)) * rb, by, zb + Math.sin(an(i + 1)) * rb]]) at(O, p);
  for (const s of [-1, 1]) q(F, [s * rb, by, 0], [s * (rb + e), by, 0], [s * (rb + e), by, zb], [s * rb, by, zb]); for (let i = 0; i < N; i++) { const p = (r, t) => [Math.cos(t) * r, by, zb + Math.sin(t) * r]; q(F, p(rb, an(i)), p(rb + e, an(i)), p(rb + e, an(i + 1)), p(rb, an(i + 1))); }
  /* les barreaux : huit pans chacun, clairs du côté de la nef */
  const barre = (a, b, r) => { const v = Math.abs(b[2] - a[2]) > 0.1, n = 8, R = (o, t) => (v ? [o[0] + Math.cos(t) * r, o[1] + Math.sin(t) * r, o[2]] : [o[0], o[1] + Math.sin(t) * r, o[2] + Math.cos(t) * r]); for (let i = 0; i < n; i++) { const t = Math.PI * 2 * i / n, u = Math.PI * 2 * (i + 1) / n, l = (w) => 0.30 + 0.70 * Math.max(0, -Math.sin(w) * 0.75 + (v ? -Math.cos(w) * 0.35 : Math.cos(w) * 0.55)); for (const [o, w] of [[a, t], [b, t], [b, u], [a, t], [b, u], [a, u]]) { const p = R(o, w); B.push(G.x + p[0] * K, MUR - p[1] * K, p[2] * K, l(w), 0, 0); } } };
  for (let i = 0; i < 8; i++) { const x = -rb + 0.055 + i * (2 * rb - 0.11) / 7; barre([x, 0.10, 0.02], [x, 0.10, zb + Math.sqrt(Math.max(0, rb * rb - x * x)) - 0.01], 0.0125); } for (const z of [0.12, 0.82, zb]) barre([-rb, 0.088, z], [rb, 0.088, z], 0.017); for (const z of [0.86, 0.90, 0.94, 0.98]) barre([rb - 0.225, 0.065, z], [rb - 0.075, 0.065, z], 0.026);
  return (FORME = { C: new Float32Array(C), F: new Float32Array(F), O: new Float32Array(O), B: new Float32Array(B) });
}
const VS = "attribute vec3 P;attribute vec3 U;uniform mat4 V;uniform vec3 o,s;uniform float loin;varying vec3 u;void main(){u=U;gl_Position=V*vec4(P+s*step(.02,P.z)-o,1.);if(loin>.5)gl_Position.z=gl_Position.w*.999999;}";
const FS = `precision mediump float;varying vec3 u;uniform sampler2D j,n;uniform float nk,fer;uniform vec3 g;
void main(){if(fer>1.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}if(fer>.5){gl_FragColor=vec4(mix(vec3(.20,.17,.145),vec3(.10,.066,.040),nk)*u.x,1.);return;}vec2 q=u.xy/u.z;vec4 a=texture2D(j,q),b=texture2D(n,q);if(max(a.a,b.a)<.5)discard;gl_FragColor=vec4(mix(a.rgb,b.rgb,nk)*g,1.);}`;

/* `X` : ce que `nefFigures` prête à chaque image (`V.decor`). `force` : on la pousse, de 0 à 1. */
export function creerPorte() {
  let gl0 = null, P = null, b = null, tj = null, tn = null;
  const texture = (gl, i) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w); return t; };
  return (X, force = 0) => {
    const { gl, V, now } = X, o = V.o; if (V.reflet || o[1] < MUR + 0.05 || Math.hypot(o[0] - G.x, o[1] - G.y) > 34) return; const ij = image("cr-porte-jour"), in_ = image("cr-porte-nuit"); if (!pret(ij) || !pret(in_)) return; const f = formes();
    if (gl0 !== gl) { gl0 = gl; P = X.prog(VS, FS); b = {}; for (const k of ["C", "F", "O", "B"]) { b[k] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b[k]); gl.bufferData(gl.ARRAY_BUFFER, f[k], gl.STATIC_DRAW); } gl.activeTexture(gl.TEXTURE0); tj = texture(gl, ij); tn = texture(gl, in_); } if (!P) { X.reprend(); return; }
    X.eteindre(); gl.useProgram(P.P); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tn); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tj); gl.uniform1i(P.U.j, 0); gl.uniform1i(P.U.n, 1); gl.uniformMatrix4fv(P.U.V, false, X.M); gl.uniform3fv(P.U.o, o); gl.uniform1f(P.U.nk, V.nuit); gl.uniform3f(P.U.g, 1, 1, 1); gl.uniform3f(P.U.s, 0, 0, 0);
    const passe = (k, fer, loin) => { gl.bindBuffer(gl.ARRAY_BUFFER, b[k]); gl.enableVertexAttribArray(P.A.P); gl.vertexAttribPointer(P.A.P, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(P.A.U); gl.vertexAttribPointer(P.A.U, 3, gl.FLOAT, false, 24, 12); gl.uniform1f(P.U.fer, fer); gl.uniform1f(P.U.loin, loin); gl.drawArrays(gl.TRIANGLES, 0, f[k].length / 6); };
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); { const n = V.nuit; gl.uniform3f(P.U.g, 1.08 + 0.02 * n, 0.88 + 0.08 * n, 0.64 + 0.22 * n); } passe("F", 0, 0); gl.uniform3f(P.U.g, 1, 1, 1); /* l'arc prend la lumière dorée de la nef, le passage garde la sienne */
    gl.enable(gl.STENCIL_TEST); gl.stencilMask(255); gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.depthMask(false); passe("O", 2, 0); gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); passe("O", 2, 1); gl.depthFunc(gl.LEQUAL); passe("C", 0, 0);
    if (force) gl.uniform3f(P.U.s, Math.sin(now / 23) * 0.012 * force, (Math.sin(now / 31) * 0.5 - 0.5) * 0.03 * force, 0); passe("B", 1, 0); gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND); X.reprend();
  };
}

/* ── LE HAUT DE L'ESCALIER, VU D'EN BAS (2026-12-28) ── le modèle de la crypte s'arrête à la dernière marche, sans plafond : en plein jour, on montait vers un rectangle NOIR. Deux toiles unies derrière tout le reste : la clarté de l'église au bout, la voûte
   du passage au-dessus. La nuit, rien : la grille est fermée et l'église dort. */
const VL = "attribute vec3 P;uniform mat4 V;uniform vec3 o;varying vec3 w;void main(){w=P;gl_Position=V*vec4(P-o,1.);}";
const FL = "precision highp float;varying vec3 w;uniform vec4 c;uniform float k,z0;void main(){float x=abs(w.x-c.x)/c.z,z=(w.z-z0)/c.w,l=exp(-x*x*.9)*(1.-smoothstep(.35,1.5,z));vec3 q=mix(vec3(.30,.29,.31),vec3(1.,.945,.84),clamp(l*1.15,0.,1.));gl_FragColor=vec4(q*k,1.);}";
export function creerJour(K, m = K.M) {
  let gl0 = null, P = null, b = null; const x0 = K.X(K.ES - 1.5), x1 = K.X(K.ES + 1.5), yb = K.Y(K.LY + 4.42), ya = K.Y(K.LY + 0.5), z0 = 1.6 * m, z1 = 5.1 * m, q = (a, b_, c, d) => [...a, ...b_, ...c, ...a, ...c, ...d];
  const S = new Float32Array([...q([x0, yb, z0], [x1, yb, z0], [x1, yb, z1], [x0, yb, z1]), ...q([x0, yb, z1], [x1, yb, z1], [x1, ya, z1], [x0, ya, z1])]);
  return (X) => {
    const { gl, V } = X, k = 1 - V.nuit; if (V.reflet || k < 0.01 || Math.hypot(V.o[0] - K.X(K.ES), V.o[1] - yb) > 26) return; if (gl0 !== gl) { gl0 = gl; P = X.prog(VL, FL); b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STATIC_DRAW); } if (!P) { X.reprend(); return; }
    X.eteindre(); gl.useProgram(P.P); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(P.A.P); gl.vertexAttribPointer(P.A.P, 3, gl.FLOAT, false, 12, 0); gl.uniformMatrix4fv(P.U.V, false, X.M); gl.uniform3fv(P.U.o, V.o); gl.uniform4f(P.U.c, K.X(K.ES), 0, 0.8 * m, 2.2 * m); gl.uniform1f(P.U.z0, 2.2 * m); gl.uniform1f(P.U.k, k);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.drawArrays(gl.TRIANGLES, 0, 12); gl.enable(gl.BLEND); X.reprend();
  };
}

/* ── VUE DU DESSUS ── */
const L2 = 1.7 * K, H2 = 2.5 * K, Y2 = 2.30 * K;      // le cadre de `porte2d` (`crypte_porte.py`) : ±0,85 m, et de −0,20 à 2,30 m en hauteur
export function debout(D, ctx, vue, nk, now, force = 0) {
  if (vue.x1 < G.x - 2 || vue.x0 > G.x + 2 || vue.y0 > PIED + 1 || vue.y1 < PIED - 4) return; const i = image("cr-grille"); if (!pret(i)) return; const w = i.naturalWidth / 2, h = i.naturalHeight, x = (G.x - L2 / 2) * T + (force ? Math.sin(now / 23) * 0.25 * force : 0), y = (PIED - Y2) * T;
  D.push({ y: PIED + 0.05, fn: () => { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "medium"; const un = (k, a) => { if (a <= 0.01) return; ctx.globalAlpha = a; ctx.drawImage(i, k * w, 0, w, h, x, y, L2 * T, H2 * T); }; un(0, 1); un(1, nk); ctx.restore(); } });
}
