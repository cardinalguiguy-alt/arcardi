/* =============================================================================
   nefStatues.js — LES STATUES VUES DE PRÈS, DANS LA VUE EN 3D DE LA CATHÉDRALE (2026-12-26)
   -----------------------------------------------------------------------------
   Guillaume : « à l'entrée y a bcp de statues qui doivent être peintes », « les visages des statues devront être soignés, pas moches ».

   LE DÉFAUT. Le volume prend ses couleurs dans des panoramas peints de loin (`nefMonde.js`). Tant que les statues étaient de la même pierre que le mur, une erreur de deux centimètres ne se voyait pas. Peintes, elles bavaient :
   le rouge d'une robe sur la niche, un phylactère en double, et derrière la statue, là où aucun panorama ne porte, un trou sombre en dents de scie.
   LE REMÈDE. Chaque statue qui a une fiche a déjà son portrait, de face, calculé par Blender dans la même lumière (`st-…`, tools/blender/nef.py). On le PROJETTE sur elle et sur sa niche, depuis l'endroit exact où il a été pris :
   le visage qu'on voit à deux mètres est celui de la fiche. Une image de distances, prise du même endroit, dit ce que le portrait voit vraiment ; le reste (les flancs, l'ombre derrière) prend la couleur de sa matière, à la clarté du portrait.
   Une planche par lumière : `statues-jour.webp`, `statues-nuit.webp` (tools/build-nef.py, `statues`), cinq portraits par rangée. Chargée seulement quand on en approche. Sans elle, on garde la couleur des panoramas.
   ⚠️ La caméra est écrite deux fois : ici et dans nef.py (`SEULS == ["statues"]`). Elles doivent rester la même.
   ========================================================================== */
import { teinteEn } from "./nefFigures.mjs";
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), nor = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };
const COLS = 5, RANGS = 3, TAN = Math.tan(0.21), LARGE = 0.62, PORTEE = 17;      // 0,42 radian de haut, 0,62 de large pour un de haut ; à dix-sept cases, le panorama suffit

const V = "attribute vec3 P,N;attribute vec4 C;uniform mat4 V;uniform vec3 o;varying vec3 w,n,c;invariant gl_Position;void main(){w=P;n=N;c=C.rgb;gl_Position=V*vec4(P-o,1.);}";
const F = `precision highp float;varying vec3 w,n,c;uniform sampler2D t,z;uniform vec3 o,e,X,Y,Z,m,face;uniform vec4 q;uniform vec2 b;uniform vec3 te;uniform float k,h;
float loin(vec2 u){return dot(texture2D(z,q.xy+clamp(u,.003,.997)*q.zw).rgb,vec3(1.,1./255.,1./65025.))*40.;}
vec2 dans(vec2 u,float g){u=clamp(u,g,1.-g);return vec2(q.x+u.x*q.z,q.y+(1.-u.y)*q.w);}
void main(){vec3 N=normalize(n);if(dot(N,o-w)<0.)N=-N;vec3 d=w-e;float f=dot(d,Z),l=length(d);vec2 p=vec2(dot(d,X)/${LARGE.toFixed(2)},dot(d,Y))/(f*${TAN.toFixed(6)}),a=abs(p);if(max(a.x,a.y)>.995)discard;vec2 u=p*.5+.5;
vec3 r=w-m;float cote=abs(dot(r,vec3(-face.y,face.x,0.))),bord=smoothstep(b.x,b.x-.07,cote)*smoothstep(.995,.90,a.y)*smoothstep(.995,.93,a.x);if(bord*k<.004)discard;
float co=dot(-d/l,N),tol=.018+.022/max(co,.12),vu=0.;bool fond=dot(r,face)<-.02*h&&dot(N,face)>.6;float s=fond?.0075:.0014;for(int i=0;i<8;i++){float g=float(i)*2.39996+.4;vu+=step(l-tol,loin(u+vec2(cos(g)*1.6,sin(g))*s*sqrt((float(i)+.6)/8.)));}vu*=.125;
vec3 A=texture2D(t,dans(u,.004)).rgb,B=texture2D(t,dans(u,.10),4.6).rgb;float cl=dot(B,vec3(.33,.52,.15));
/* ce que le portrait ne voit pas : la matière, à la clarté d'alentour ; plus sombre au fond de la niche, dans l'ombre de la statue */
vec3 M=c*cl*1.62*vec3(1.10,.88,.70);M*=.86+.14*N.z;if(fond)M*=.74;
gl_FragColor=vec4(mix(M,A,vu*smoothstep(.05,.26,co))*te,bord*k);}`;

export function creerStatues(gl, Q, N, image, leger) {
  const L = N.STATUES, St = Q.prog(V, F), De = Q.prog("attribute vec3 P;uniform vec3 e,X,Y,Z;uniform vec2 t;varying vec3 d;void main(){d=P-e;float w=dot(d,Z);gl_Position=vec4(dot(d,X)/t.x,dot(d,Y)/t.y,w*1.002002-.2002002,w);}", "precision highp float;varying vec3 d;void main(){float q=min(length(d)/40.,.9999);vec3 e=fract(q*vec3(1.,255.,65025.));e.xy-=e.yz/255.;gl_FragColor=vec4(e,1.);}"); if (!St || !De || !L) return null;
  const COTE = leger ? 1024 : 2048; let vb = null, prof = null, suite = null, echec = 0; const T = { jour: null, nuit: null }, K = { jour: 0, nuit: 0 }, faut = (f) => (f <= 0 ? ["jour"] : f >= 1 ? ["nuit"] : ["jour", "nuit"]);      /* 2026-12-27 : au crépuscule et à l'aube, les deux planches, mêlées */
  /* La caméra de chaque portrait, dans le repère du jeu (y vers le sud) ; `demi` : jusqu'où il parle, de côté : deux statues voisines se partagent le mur entre elles. */
  const S = L.map((s, i) => { const m = [s.x, s.y, s.z + s.h * 0.5], e = [m[0] + s.n[0] * s.h * 3.05, m[1] + s.n[1] * s.h * 3.05, m[2] - s.h * 0.45], Z = nor([0, 1, 2].map((q) => m[q] - e[q])), X = nor([-Z[1], Z[0], 0]), Y = nor([-Z[2] * Z[0], -Z[2] * Z[1], 1 - Z[2] * Z[2]]); let demi = s.h * 0.46; for (const v of L) if (v !== s && v.n[0] === s.n[0] && v.n[1] === s.n[1]) { const d = Math.hypot(v.x - s.x, v.y - s.y); if (d < 2 * demi) demi = d / 2; } return { ...s, i, m, e, X, Y, Z, demi, tuile: [(i % COLS) / COLS, Math.floor(i / COLS) / RANGS, 1 / COLS, 1 / RANGS] }; });
  /* Leurs triangles, pris une fois dans le grand volume : vingt octets par sommet, comme lui. */
  function* recueille(B, lots) {
    const f = new Float32Array(B), src = new Uint8Array(B), O = S.map(() => []); let n = 0;
    for (const l of lots) { const qui = S.filter((s) => s.x + 2 > l.min[0] && s.x - 2 < l.max[0]); if (!qui.length) continue; for (let v = l.de; v < l.de + l.n; v += 3) { const x = (f[v * 5] + f[v * 5 + 5] + f[v * 5 + 10]) / 3, y = (f[v * 5 + 1] + f[v * 5 + 6] + f[v * 5 + 11]) / 3, z = (f[v * 5 + 2] + f[v * 5 + 7] + f[v * 5 + 12]) / 3; for (const s of qui) { const dx = x - s.m[0], dy = y - s.m[1], a = dx * s.n[0] + dy * s.n[1], c = Math.abs(dy * s.n[0] - dx * s.n[1]); if (c < s.demi + 0.9 && a > -1.1 && a < 0.8 * s.h && Math.abs(z - s.m[2]) < s.h * 0.85) O[s.i].push(v); } } yield; }
    const total = O.reduce((a, q) => a + q.length, 0), out = new Uint8Array(total * 60); S.forEach((s, i) => { s.de = n * 3; for (const v of O[i]) { out.set(src.subarray(v * 20, v * 20 + 60), n * 60); n++; } s.n3 = n * 3 - s.de; }); vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW);
  }
  /* Ce que chaque portrait voyait : les distances, quinze petites images dans une grande. */
  function distances() {
    const t = gl.createTexture(), rb = gl.createRenderbuffer(), fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, COTE, COTE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, COTE, COTE); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.viewport(0, 0, COTE, COTE); gl.clearColor(1, 1, 1, 1); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(De.P); gl.bindBuffer(gl.ARRAY_BUFFER, vb); Q.eteindre(); gl.enableVertexAttribArray(De.A.P); gl.vertexAttribPointer(De.A.P, 3, gl.FLOAT, false, 20, 0); gl.uniform2f(De.U.t, TAN * LARGE, TAN);
    for (const s of S) { const [x, y, w, h] = s.tuile.map((v) => v * COTE); gl.viewport(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); for (const q of ["e", "X", "Y", "Z"]) gl.uniform3fv(De.U[q], s[q]); gl.drawArrays(gl.TRIANGLES, s.de, s.n3); }
    gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(rb); prof = t;
  }
  const pres = (o) => S.some((s) => Math.hypot(s.x - o[0], s.y - o[1], (s.z - 2) * 0.6) < PORTEE);
  /* Quelques millisecondes par image, une fois l'église là. */
  function charge(o, nuit, decoder, ms) {
    const p = faut(+nuit).find((q) => !T[q]); if (!vb || !p || performance.now() < echec || !pres(o)) { if (!suite) return; } else if (!suite) suite = (function* () { if (!prof) { distances(); yield; } const t = yield* image("statues-" + p, decoder, false, COTE, COTE); if (t) { const autre = p === "jour" ? "nuit" : "jour"; if (T[autre] && leger && !faut(+nuit).includes(autre)) { gl.deleteTexture(T[autre]); T[autre] = null; } T[p] = t; } else echec = performance.now() + 60000; })();
    const t0 = performance.now(); let r; do r = suite.next(); while (!r.done && r.value !== 1 && performance.now() - t0 < ms); if (r.done) suite = null;
  }
  /* 2026-12-27 — `attend` : on est près d'une statue et sa couleur n'est pas là ; `demblee` : la vue s'ouvre, elles y sont déjà, sans fondu. */
  const attend = (o, nuit) => !!vb && faut(+nuit).some((q) => !T[q]) && performance.now() >= echec && pres(o), demblee = () => { for (const q of ["jour", "nuit"]) K[q] = T[q] ? 1 : 0; };
  /* Par-dessus ce que les panoramas ont peint, aux mêmes points exactement. */
  function peindre(V_, M, dt) {
    const f = +V_.nuit; for (const q of ["jour", "nuit"]) K[q] = T[q] ? Math.min(1, K[q] + dt / 0.6) : 0; if (!prof) return;
    const C = [T.jour && f < 1 && [T.jour, K.jour], T.nuit && f > 0 && [T.nuit, K.nuit * (T.jour && f < 1 ? f : 1)]].filter(Boolean); if (!C.length) return; const o = V_.o, cl = Math.cos(V_.S.lacet), sl = Math.sin(V_.S.lacet), U = St.U, A = St.A; let pose = false;
    for (const s of S) {
      const dx = s.m[0] - o[0], dy = s.m[1] - o[1], d = Math.hypot(dx, dy, s.m[2] - o[2]); if (d > PORTEE + 5 || !s.n3 || dx * s.n[0] + dy * s.n[1] > 0 || dx * cl + dy * sl < -s.h) continue; const kd = clamp((PORTEE + 5 - d) / 5, 0, 1);
      if (!pose) { pose = true; gl.useProgram(St.P); gl.bindBuffer(gl.ARRAY_BUFFER, vb); Q.eteindre(); gl.enableVertexAttribArray(A.P); gl.vertexAttribPointer(A.P, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(A.N); gl.vertexAttribPointer(A.N, 3, gl.BYTE, true, 20, 12); gl.enableVertexAttribArray(A.C); gl.vertexAttribPointer(A.C, 4, gl.UNSIGNED_BYTE, true, 20, 16); gl.uniformMatrix4fv(U.V, false, M); gl.uniform3fv(U.o, o); Q.lie(1, prof); gl.uniform1i(U.t, 0); gl.uniform1i(U.z, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -1); }
      for (const q of ["e", "X", "Y", "Z", "m"]) gl.uniform3fv(U[q], s[q]); gl.uniform3f(U.face, s.n[0], s.n[1], 0); gl.uniform4fv(U.q, s.tuile); gl.uniform2f(U.b, s.demi, 0); gl.uniform1f(U.h, s.h); gl.uniform3fv(U.te, V_.teinte ? teinteEn(V_.teinte, s.m[0]) : [1, 1, 1]); for (const [t, k] of C) { Q.lie(0, t); gl.uniform1f(U.k, k * kd); gl.drawArrays(gl.TRIANGLES, s.de, s.n3); }
    }
    if (pose) { gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.POLYGON_OFFSET_FILL); }
  }
  function lacher(tout) { suite = null; for (const p of ["jour", "nuit"]) if (T[p]) { gl.deleteTexture(T[p]); T[p] = null; } K.jour = K.nuit = 0; if (tout) { if (vb) gl.deleteBuffer(vb); if (prof) gl.deleteTexture(prof); vb = prof = null; } }
  return { recueille, charge, attend, demblee, peindre, lacher, get etat() { return { jour: !!T.jour, nuit: !!T.nuit, k: Math.max(K.jour, K.nuit), tri: S.map((s) => (s.n3 || 0) / 3) }; } };
}
