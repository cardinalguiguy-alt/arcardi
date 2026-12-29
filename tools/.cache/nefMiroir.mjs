/* =============================================================================
   nefMiroir.js — DE VRAIS MIROIRS DANS LA VUE EN 3D (2026-12-27)
   -----------------------------------------------------------------------------
   Pour le salon de Froufrou et la Maison Garfield (docs/chantiers/garfield-salon.md) : on s'y voit bouger, habillé et coiffé, avec ses amis derrière soi.
   Une image calculée d'avance ne peut pas refléter un joueur. On redessine donc la pièce et les gens comme si le mur du miroir était une fenêtre sur la pièce RETOURNÉE :
     1. le cadre se marque au pochoir (là où rien ne le cache), et la profondeur y est remise à l'infini ;
     2. tout se redessine, l'œil passé de l'autre côté du mur (`o2`), la matrice retournée : le reflet tombe au pixel près où il doit, aussi net que le reste, sans texture en plus ;
     3. le verre : un voile, un biseau, et sa vraie profondeur, pour que la suite (rayons, poussière) passe devant.
   ⚠️ Entre l'œil retourné et le miroir, il y a le mur et ce qui est derrière : on les coupe en couchant le plan de coupe proche SUR le miroir (Lengyel). Aucun programme de dessin n'a donc à connaître les miroirs.
   ⚠️ Un miroir ne reflète pas les autres miroirs (ils y sont de simples panneaux) : chaque niveau coûterait une pièce entière de plus.
   Un miroir : { p: [x, y] (milieu), n: [nx, ny] (vers la pièce, longueur 1), l: largeur, z0, z1 }. Vertical, toujours.
   2026-12-29 — `pts` : une glace à pans (chez Froufrou), un contour convexe de [écart au milieu, hauteur] ; sans lui, un rectangle. Son biseau suit le contour.
   ========================================================================== */
const VS = "attribute vec3 P;attribute vec2 U;uniform mat4 V;uniform vec3 o;uniform float loin;varying vec2 u;varying vec3 w;void main(){u=U;w=P-o;gl_Position=V*vec4(P-o,1.);if(loin>.5)gl_Position.z=gl_Position.w*.999999;}";
const FS = `precision mediump float;varying vec2 u;varying vec3 w;uniform vec2 dim;uniform vec3 n;uniform float verre;uniform vec3 co[8];uniform float nc;
void main(){if(verre<.5){gl_FragColor=vec4(.32,.34,.35,1.);return;}vec2 b=min(u,1.-u)*dim;float e=min(b.x,b.y);if(nc>.5){e=9.;vec2 q=(u-.5)*dim;for(int i=0;i<8;i++){if(float(i)>=nc)break;e=min(e,co[i].z-dot(co[i].xy,q));}}float bi=1.-smoothstep(.045,.06,e),fil=smoothstep(.04,.05,e)*(1.-smoothstep(.055,.065,e)),fe=pow(1.-abs(dot(normalize(w),n)),3.);
gl_FragColor=vec4(mix(vec3(.55,.66,.68),vec3(1.),fil),.055+.10*bi+.38*fil+.10*fe);}`;

export const coins = (m) => { const [nx, ny] = m.n, dx = -ny * m.l / 2, dy = nx * m.l / 2, [x, y] = m.p; return [[x - dx, y - dy, m.z0], [x + dx, y + dy, m.z0], [x + dx, y + dy, m.z1], [x - dx, y - dy, m.z1]]; };
/* L'œil et le regard, passés de l'autre côté. */
export function retourne(V, m) { const [nx, ny] = m.n, o = V.o, k = 2 * ((o[0] - m.p[0]) * nx + (o[1] - m.p[1]) * ny), cx = Math.cos(V.S.lacet), cy = Math.sin(V.S.lacet), q = 2 * (cx * nx + cy * ny); return { ...V, o: [o[0] - k * nx, o[1] - k * ny, o[2]], S: { ...V.S, lacet: Math.atan2(cy - q * ny, cx - q * nx), tang: V.S.tang }, reflet: true }; }
/* `M` est écrite depuis l'œil (colonne par colonne) : M × (P − o). Le retournement s'y mêle ; puis la rangée de la profondeur couche le plan proche sur le miroir. */
export function matrice(V, M, m, o2) {
  const [nx, ny] = m.n, R = new Float32Array(M); for (let r = 0; r < 4; r++) { const a = M[r], b = M[4 + r], k = 2 * (a * nx + b * ny); R[r] = a - k * nx; R[4 + r] = b - k * ny; }
  const w = [R[3], R[7], R[11], R[15]], d = (o2[0] - m.p[0]) * nx + (o2[1] - m.p[1]) * ny - 0.004, ct = Math.cos(V.S.tang), st = Math.sin(V.S.tang), cl = Math.cos(V.S.lacet), sl = Math.sin(V.S.lacet); let mx = 1e-3;
  /* le plus loin que porte le regard, dans les quatre coins : de quoi étaler la profondeur entre le miroir et le fond */
  for (const i of [-1, 1]) for (const j of [-1, 1]) { const x = ct * cl - sl * V.tx * i - st * cl * V.ty * j, y = ct * sl + cl * V.tx * i - st * sl * V.ty * j, s = -(x * nx + y * ny); mx = Math.max(mx, s); }
  const a = 2 / mx; R[2] = a * nx - w[0]; R[6] = a * ny - w[1]; R[10] = -w[2]; R[14] = a * d - w[3]; return R;
}
/* Le rectangle de l'écran que couvre le miroir : on ne calcule rien autour. Nul s'il est de dos, hors champ, ou trop de biais. */
export function cadre(V, M, m) {
  const f = (V.o[0] - m.p[0]) * m.n[0] + (V.o[1] - m.p[1]) * m.n[1]; if (f < 0.03) return null; let x0 = 1, x1 = -1, y0 = 1, y1 = -1, derriere = 0;
  for (const P of coins(m)) { const a = P[0] - V.o[0], b = P[1] - V.o[1], c = P[2] - V.o[2], q = [0, 1, 3].map((r) => M[r] * a + M[4 + r] * b + M[8 + r] * c + M[12 + r]); if (q[2] < 0.1) { derriere++; continue; } x0 = Math.min(x0, q[0] / q[2]); x1 = Math.max(x1, q[0] / q[2]); y0 = Math.min(y0, q[1] / q[2]); y1 = Math.max(y1, q[1] / q[2]); }
  if (derriere === 4) return null; if (derriere) { x0 = y0 = -1; x1 = y1 = 1; } x0 = Math.max(-1, x0); x1 = Math.min(1, x1); y0 = Math.max(-1, y0); y1 = Math.min(1, y1); if (x1 <= x0 || y1 <= y0) return null;
  const X = Math.floor((x0 + 1) / 2 * V.w), Y = Math.floor((y0 + 1) / 2 * V.h); return [X, Y, Math.min(V.w, Math.ceil((x1 + 1) / 2 * V.w) + 1) - X, Math.min(V.h, Math.ceil((y1 + 1) / 2 * V.h) + 1) - Y];
}
export function creerMiroirs(gl, prog, eteindre) {
  const attr = gl.getContextAttributes(); if (!attr || !attr.stencil) return null; const P = prog(VS, FS), b = gl.createBuffer(); if (!P) return null; const MAX = 3;
  /* Le contour, une fois pour toutes : ses côtés (normale vers le dehors, distance au milieu) et son éventail de triangles. */
  const pans = (m) => { if (m.__p) return m.__p; const h = m.z1 - m.z0, zm = (m.z0 + m.z1) / 2, Q = m.pts.map(([x, z]) => [x, z - zm]), co = new Float32Array(24); Q.forEach(([x, z], i) => { const [a, b] = Q[(i + 1) % Q.length], l = Math.hypot(a - x, b - z); let nx = (b - z) / l, nz = -(a - x) / l, d = nx * x + nz * z; if (d < 0) { nx = -nx; nz = -nz; d = -d; } co.set([nx, nz, d], i * 3); }); const [nx, ny] = m.n, P3 = ([x, z]) => [m.p[0] - ny * x, m.p[1] + nx * x, z + zm, x / m.l + 0.5, z / h + 0.5], S = []; for (let i = 1; i < Q.length - 1; i++) S.push(...P3(Q[0]), ...P3(Q[i]), ...P3(Q[i + 1])); return (m.__p = { co, n: Q.length, S: new Float32Array(S) }); };
  function vitre(V, M, m, loin, verre) { const [a, c, d, e] = coins(m), pn = m.pts ? pans(m) : null, S = pn ? pn.S : new Float32Array([...a, 0, 0, ...c, 1, 0, ...d, 1, 1, ...a, 0, 0, ...d, 1, 1, ...e, 0, 1]); gl.useProgram(P.P); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, S, gl.DYNAMIC_DRAW); eteindre(); gl.enableVertexAttribArray(P.A.P); gl.vertexAttribPointer(P.A.P, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(P.A.U); gl.vertexAttribPointer(P.A.U, 2, gl.FLOAT, false, 20, 12); gl.uniformMatrix4fv(P.U.V, false, M); gl.uniform3fv(P.U.o, V.o); gl.uniform1f(P.U.loin, loin); gl.uniform1f(P.U.verre, verre); gl.uniform2f(P.U.dim, m.l, m.z1 - m.z0); gl.uniform3f(P.U.n, m.n[0], m.n[1], 0); gl.uniform1f(P.U.nc, pn ? pn.n : 0); if (pn) gl.uniform3fv(P.U.co, pn.co); gl.drawArrays(gl.TRIANGLES, 0, S.length / 5); }
  /* `scene(V2, M2)` redessine la pièce et les gens. Rend le nombre de miroirs peints. */
  function peindre(V, M, L, scene) {
    const Q = L.map((m) => [m, cadre(V, M, m)]).filter((q) => q[1]).sort((a, c) => c[1][2] * c[1][3] - a[1][2] * a[1][3]).slice(0, MAX); if (!Q.length) return 0; gl.enable(gl.SCISSOR_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilMask(255); gl.clearStencil(0);
    Q.forEach(([m, r]) => {
      gl.scissor(...r); gl.clear(gl.STENCIL_BUFFER_BIT); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); vitre(V, M, m, 0, 0);
      gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); vitre(V, M, m, 1, 0); gl.depthFunc(gl.LEQUAL);
      const V2 = retourne(V, m); V2.cadre = r; scene(V2, matrice(V, M, m, V2.o));
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); vitre(V, M, m, 0, 1); gl.depthFunc(gl.LEQUAL);
    }); gl.disable(gl.STENCIL_TEST); gl.disable(gl.SCISSOR_TEST); return Q.length;
  }
  return { peindre };
}
