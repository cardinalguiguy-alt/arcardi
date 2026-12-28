/* ═══════════════════════════════════════════════════════════════════════════
   maireDecor.js — LE BUREAU DU MAIRE, NEUF (2026-12-28). Guillaume : l'entrevue refaite dans le style des vues en 3D de l'hôtel de ville.
   ───────────────────────────────────────────────────────────────────────────
   La pièce et ses meubles viennent de Blender (`tools/blender/bureau.py`, puis `tools/build-bureau.py`) : la couleur et la lumière sont déjà dans deux
   planches, rien n'est éclairé ici. Le jeu ajoute ce qui dépend de l'œil : le reflet de la fenêtre et des lampes sur ce qui est poli.
   L'ancien décor (`maireBureau.js`) n'est pas démoli, il est CACHÉ : ses pivots (la porte, la lampe, le téléphone, les dossiers) portent les nouveaux
   objets, et tout ce que la mécanique déplace (stylo, rouleau, tampon, feuille, liasse, maquette, champagne) reste le sien. Si un fichier manque, il revient tel quel.
   `THREE` (r128) est passé en paramètre, jamais importé.
   ═══════════════════════════════════════════════════════════════════════════ */
import { leger3d } from "./qualite3d";

const VERSION = 6, OU = "/town/mairie/";      // à monter quand on refait les fichiers (docs/PIEGES.md)
/* L'interrupteur (`AJOUTS.maireDecor`, FermeGame.js) : à `false`, l'ancien bureau revient. */
export const REGLAGE = { on: () => true };

const image = (n) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `${OU}${n}.webp?v=${VERSION}`; });
/* ── LIRE : la forme et ses images, ou `null` au moindre ennui. */
export async function lireDecor() {
  if (!REGLAGE.on() || typeof DecompressionStream === "undefined") return null;
  try {
    const m = leger3d() ? "-m" : "", [r, salle, meubles, vue] = await Promise.all([fetch(`${OU}bureau.bin?v=${VERSION}`), image("bureau-salle" + m), image("bureau-meubles" + m), image("bureau-vue")]);
    if (!r.ok || !salle || !meubles || !vue) return null;
    const brut = await r.arrayBuffer(), o = new Uint8Array(brut);
    const buf = o[0] === 0x1f && o[1] === 0x8b ? await new Response(new Blob([brut]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : brut;
    const n = new DataView(buf).getUint32(0, true);
    return { E: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, base: 4 + n, im: { salle, meubles, vue } };
  } catch (e) { return null; }
}

/* Le reflet : on suit le regard qui rebondit jusqu'au plan de la fenêtre (z = −4,7 ; 2,36 de large, de 0,80 à 3,32), et jusqu'aux lampes. `jour` : 1 le jour ; la pièce s'assombrit quand le maire tamise. */
const VERT = "attribute float poli;varying float vPoli;varying vec3 vPw;varying vec3 vNw;\n";
const FRAG = `uniform float jour;varying float vPoli;varying vec3 vPw;varying vec3 vNw;
float lueur(vec3 P,vec3 R,vec3 L,float k){return pow(max(dot(R,normalize(L-P)),0.),k);}
`;
const FIN = `
  { vec3 N=normalize(vNw),V=normalize(vPw-cameraPosition);if(dot(N,V)>0.)N=-N;vec3 R=reflect(V,N);float fr=.10+(.20+.55*vPoli)*pow(1.-max(dot(-V,N),0.),4.),w=0.;
    if(R.z<-.02){float t=(-4.7-vPw.z)/R.z;vec2 q=vPw.xy+R.xy*t;float h=2.52+.80*sqrt(max(0.,1.-q.x*q.x/1.39)),f=.10+.10*t*(1.-vPoli);w=smoothstep(1.18+f,1.18-f,abs(q.x))*smoothstep(.80-f,.80+f,q.y)*smoothstep(h+f,h-f,q.y);}
    vec3 e=vec3(.86,.93,1.)*w*jour+vec3(1.,.82,.52)*(lueur(vPw,R,vec3(0.,3.02,-1.5),mix(12.,90.,vPoli))*.9+lueur(vPw,R,vec3(-.82,1.02,-2.36),mix(16.,120.,vPoli))*.7);
    vec3 c=diffuseColor.rgb;float d=length(vPw-vec3(-.82,1.0,-2.2)),f2=length((vPw-vec3(-3.4,.4,-2.35))*vec3(1.,1.2,1.));
    c*=mix(vec3(.20,.24,.38)+vec3(1.,.70,.38)*(.75*exp(-d*d*.55)+.55*exp(-f2*f2*.5)),vec3(1.),jour);
    diffuseColor.rgb=c+e*vPoli*fr*(.55+.45*c); }
`;

/* ── POSER : `office` vient de `buildOffice`. Rend de quoi tamiser et ranger. */
export function poser(THREE, office, D) {
  const garde = new Set(), jete = [], uni = { value: 1 }, d = office.pieces, plate = d.plate.children[1];
  /* ce qui reste de l'ancien : le maire, ce qu'il prend en main, le nom sur la plaque, et ce que l'entretien apporte */
  for (const o of [office.mayor.man, d.pen, d.roll, d.stamp, d.paper, plate, d.liasse, office.maquette && office.maquette.root, office.champagne && office.champagne.root]) if (o) garde.add(o);
  const chemin = new Set(); for (const o of garde) for (let q = o.parent; q; q = q.parent) chemin.add(q);
  /* ⚠️ Les pivots restent visibles : on cache ce qu'ils portent, jamais eux (la liasse et la maquette les éteignent elles-mêmes). */
  const pivots = { porte: office.door, lampe: d.lamp, tel: d.phone, dossiers: d.files }, P = new Set(Object.values(pivots)); for (const p of P) for (let q = p.parent; q; q = q.parent) chemin.add(q);
  const cacher = (o) => { for (const c of [...o.children]) { if (garde.has(c) || c.isLight || c === (office.lights.sun && office.lights.sun.target)) continue; if (P.has(c)) { for (const f of c.children) if (!garde.has(f)) f.visible = false; } else if (chemin.has(c)) cacher(c); else c.visible = false; } };
  const chaises = d.chaises.some((c) => c.visible); cacher(office.root);

  const mat = {}; for (const k of ["salle", "meubles"]) {
    /* ⚠️ PAS D'ÉTAGES RÉDUITS : sur la planche, un rideau touche une porte à deux points près ; réduits, l'un déteignait sur l'autre (des traits noirs et bleus). Un point vaut 9 mm : à ces distances, on n'en a pas besoin. */
    const t = new THREE.Texture(D.im[k]); t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; const m = new THREE.MeshBasicMaterial({ map: t }); jete.push(t, m); mat[k] = m;
    m.onBeforeCompile = (s) => { s.uniforms.jour = uni; s.vertexShader = VERT + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvPoli=poli;vPw=(modelMatrix*vec4(position,1.)).xyz;vNw=mat3(modelMatrix)*normal;"); s.fragmentShader = FRAG + s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>" + FIN); };
  }
  for (const p of D.E.parts) {
    const Q = new Uint16Array(D.buf.slice(D.base + p.off, D.base + p.off + p.nv * 16)), I = new Uint32Array(D.buf.slice(D.base + p.off + p.nv * 16, D.base + p.off + p.nv * 16 + p.ni * 4)), pos = new Float32Array(p.nv * 3), nor = new Int8Array(p.nv * 3), uv = new Uint16Array(p.nv * 2), pol = new Uint8Array(p.nv);
    for (let i = 0; i < p.nv; i++) { const j = i * 8; for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.a[k] + (Q[j + k] / 65535) * p.t[k]; pol[i] = Q[j + 3]; uv[i * 2] = Q[j + 4]; uv[i * 2 + 1] = Q[j + 5]; nor[i * 3] = Q[j + 6] & 255; nor[i * 3 + 1] = Q[j + 6] >> 8; nor[i * 3 + 2] = Q[j + 7]; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3, true)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2, true)); g.setAttribute("poli", new THREE.BufferAttribute(pol, 1, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); jete.push(g);
    const o = new THREE.Mesh(g, mat[p.planche]); o.name = "decor-" + p.n; if (p.n === "visite") o.visible = chaises; (pivots[p.n] || office.root).add(o);
  }
  /* la ville par la fenêtre, peinte d'après la vraie, un peu en retrait : elle glisse quand on bouge la tête */
  const tv = new THREE.Texture(D.im.vue); tv.encoding = THREE.sRGBEncoding; tv.needsUpdate = true; const mv = new THREE.MeshBasicMaterial({ map: tv }), gv = new THREE.PlaneGeometry(9, 6.2), v = new THREE.Mesh(gv, mv); v.position.set(0, 1.9, -7.7); office.root.add(v); jete.push(tv, mv, gv);
  /* le lien du rouleau de plans : un ruban serré, au lieu d'une planchette ; et la feuille, d'un blanc de papier */
  { const vieux = d.roll.children[1], gr_ = new THREE.CylinderGeometry(0.0335, 0.0335, 0.034, 20), mr = new THREE.MeshLambertMaterial({ color: 0xa8262a }), rb = new THREE.Mesh(gr_, mr); if (vieux && vieux !== d.sheet) vieux.visible = false; rb.rotation.z = Math.PI / 2; d.roll.add(rb); jete.push(gr_, mr); if (d.paper.material.color) { const mp = d.paper.material.clone(); mp.color.setHex(0xbfb18f); jete.push(mp); d.paper.material = mp; } }
  /* des ombres douces sous ce qui se pose : la cuisson ne connaît ni le maire ni ses affaires */
  const co = document.createElement("canvas"); co.width = co.height = 64; const cx = co.getContext("2d"), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(10,6,4,.62)"); gr.addColorStop(0.55, "rgba(10,6,4,.30)"); gr.addColorStop(1, "rgba(10,6,4,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
  const to = new THREE.CanvasTexture(co), mo = new THREE.MeshBasicMaterial({ map: to, transparent: true, depthWrite: false }), go = new THREE.PlaneGeometry(1, 1); jete.push(to, mo, go);
  const ombre = (x, y, z, l, p, a) => { const o = new THREE.Mesh(go, mo); o.position.set(x, y, z); o.rotation.x = -Math.PI / 2; o.scale.set(l, p, 1); o.renderOrder = 1; o.visible = a; office.root.add(o); return o; };
  ombre(0, 0.797, -2.66, 0.95, 0.34, true); ombre(0.62, 0.796, -2.49, 0.34, 0.20, true);
  return {
    /* 1 : le jour ; 0 : la pièce tamisée, la lampe et le feu seuls */
    jour(k) { uni.value = k; mv.color.setScalar(0.16 + 0.84 * k); },
    dispose() { for (const j of jete) { try { j.dispose(); } catch (e) { /* déjà rendu */ } } jete.length = 0; },
  };
}
