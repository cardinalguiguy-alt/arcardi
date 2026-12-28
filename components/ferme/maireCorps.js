/* ═══════════════════════════════════════════════════════════════════════════
   maireCorps.js — LE CORPS SCULPTÉ DU MAIRE (2026-12-28)
   ───────────────────────────────────────────────────────────────────────────
   Guillaume a choisi le style « très cartoon », et l'a voulu DANS LE JEU. Les cinq maires sont sculptés par
   `tools/blender/perso/` et écrits par `export.py` : un fichier par maire, `public/maires/<clé>.maire`.

   ⚠️ L'ANCIEN MAIRE RESTE, ET C'EST LUI LE MOTEUR. `maireBureau.buildMayor` garde ses pivots, ses poses, ses humeurs,
   le champagne ; `habiller` cache ses boîtes et fait suivre le corps sculpté. Fichier absent, navigateur ancien
   (pas de `DecompressionStream`) : on ne cache rien, l'audience se joue avec l'ancien. Les bancs ne voient que lui.

   ⚠️ LE CORPS EST EXPORTÉ ASSIS, coudes pliés, parce que la simulation du tissu y a fait ses plis. La pose de repos
   de chaque os se CALCULE ici sur les articulations écrites dans le fichier : rien n'est recopié à la main.

   Repère : +x à sa gauche (à droite de l'écran), +y en haut, +z vers nous. Sa main gauche (« L ») est donc à x > 0 :
   c'est `armR` dans l'ancien maire, qui nommait ses bras vus de notre chaise.
   `THREE` (r128) est passé en paramètre, jamais importé.
   ═══════════════════════════════════════════════════════════════════════════ */

const VERSION = 1;   // à monter quand on refait les fichiers : un nom d'image déjà connu n'est pas relu (docs/PIEGES.md)
/* L'interrupteur (`AJOUTS.maireCorps`, FermeGame.js) : à `false`, l'ancien maire revient, tel quel. */
export const REGLAGE = { on: () => true };
export const CORPS = ["vasseur", "lantier", "bonnefoy", "delaunay", "toussaint"];

/* ── LIRE LE FICHIER : un en-tête JSON, puis des nombres serrés. Rend `null` au moindre ennui, jamais une erreur. ── */
export async function lireCorps(cle) {
  if (!REGLAGE.on() || !CORPS.includes(cle) || typeof DecompressionStream === "undefined") return null;
  try {
    const r = await fetch(`/maires/${cle}.maire?v=${VERSION}`); if (!r.ok) return null;
    const brut = await r.arrayBuffer(), o = new Uint8Array(brut);
    const buf = o[0] === 0x1f && o[1] === 0x8b ? await new Response(new Blob([brut]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : brut;
    const n = new DataView(buf).getUint32(0, true);
    return { E: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, base: 4 + n };
  } catch (e) { return null; }
}

/* ── LES GESTES, par posture. Une main : `p` le poignet (monde), `c` où sort le coude, `u` où pointent les doigts, `n` le dos de la main, `f` les doigts repliés (0 à 1).
   2026-12-28, Guillaume, sur les premières images : « la position des bras est peu naturelle par rapport au tronc et à la table ». Le coude PEND ; l'avant-bras repose sur le plateau. ── */
const G = (p, c, u, n, f) => ({ p, c, u, n, f });
const POSE_L = G([0.165, 0.838, -2.62], [0.42, -1, -0.10], [-0.62, -0.05, 0.78], [0, 1, 0.05], 0.05), POSE_R = G([-0.175, 0.838, -2.60], [-0.42, -1, -0.10], [0.72, -0.05, 0.69], [0, 1, 0.05], 0.14);
export const GESTES = {
  flat:   { L: POSE_L, R: POSE_R },
  lean:   { L: G([0.115, 0.842, -2.52], [0.55, -1, -0.05], [-0.88, -0.02, 0.42], [0, 1, 0.10], 0.22), R: G([-0.105, 0.880, -2.50], [-0.55, -1, -0.05], [0.90, -0.10, 0.36], [0.05, 1, 0.15], 0.30) },
  closed: { L: G([-0.070, 1.010, -2.745], [0.75, -0.8, 0.05], [-0.95, 0.16, -0.22], [0, 0.35, 1], 0.12), R: G([0.080, 0.955, -2.720], [-0.75, -0.8, 0.05], [0.95, 0.10, -0.25], [0, 0.30, 1], 0.12) },
  clock:  { L: G([0.300, 1.010, -2.71], [0.55, -1, -0.10], [-0.42, 0.86, 0.30], [0.55, -0.05, 0.80], 0.42), R: POSE_R },
  stamp:  { L: G([0.455, 0.930, -2.64], [0.70, -0.7, -0.15], [0.10, -0.42, 0.90], [0.10, 1, 0.45], 0.80), R: POSE_R },
  window: { L: G([0.175, 1.085, -3.165], [0.60, -0.3, -0.9], [-0.45, -0.85, 0.20], [0.25, 0.15, -1], 0.25), R: G([0.120, 1.050, -3.210], [-0.60, -0.3, -0.9], [0.55, -0.80, 0.10], [0.25, 0.15, -1], 0.35) },
  push:   { L: G([0.265, 0.842, -2.70], [0.75, -0.8, -0.25], [-0.18, -0.10, 0.98], [0, 1, 0.12], 0.0), R: G([-0.265, 0.842, -2.70], [-0.75, -0.8, -0.25], [0.18, -0.10, 0.98], [0, 1, 0.12], 0.0) },
};
/* Une main qui tient quelque chose (la bouteille, la flûte) : le poing droit, le pouce en haut, la paume vers l'autre main. */
const TENIR = { c: [0.62, -0.9, -0.15], u: [-0.42, 0, 0.90], n: [0.90, 0.10, 0.42] };
const HUMEURS = ["angry", "annoyed", "cold", "weary", "doubt", "listen", "warm", "won"];
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), lisse = (t) => t * t * (3 - 2 * t);

export function habiller(THREE, office, corps) {
  const { E, buf, base } = corps, m = office.mayor, junk = [], V = (a) => new THREE.Vector3(a[0], a[1], a[2]), Obj = () => new THREE.Object3D();
  const man = m.man, dy = -E.bas, haut = (p) => V([p[0], p[1] + dy, p[2]]);
  /* ── les os et leur pose de repos ── */
  const os = {}, repos = {}, M4 = new THREE.Matrix4(), base3 = (u, n) => { const z = u.clone().normalize(), y = n.clone().addScaledVector(z, -n.dot(z)).normalize(), x = y.clone().cross(z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  const pose = (nom, parent, p, q) => { const o = Obj(); o.name = nom; os[nom] = o; repos[nom] = { p: p.clone(), q: (q || new THREE.Quaternion()).clone() }; (parent ? os[parent] : man).add(o); const P = parent ? repos[parent] : { p: V([0, 0, 0]), q: new THREE.Quaternion() }, i = P.q.clone().invert(); o.position.copy(p).sub(P.p).applyQuaternion(i); o.quaternion.copy(i).multiply(repos[nom].q); return o; };
  const T0 = haut(E.taille), H0 = haut(E.tete0), oeil0 = E.yeux.map(haut);
  pose("bassin", null, haut([0, E.art.L.hanche[1], E.art.L.hanche[2]])); pose("torse", null, T0); pose("cou", "torse", haut(E.cou)); pose("tete", "cou", H0);
  /* un bras : +Y remonte le long de l'os, X est la charnière du coude ; plier le coude, c'est tourner de −angle autour de X */
  const charniere = (a, f) => { const y = a.clone().negate().normalize(), z = f.clone().addScaledVector(y, -f.dot(y)).normalize(), x = y.clone().cross(z); return new THREE.Quaternion().setFromRotationMatrix(M4.makeBasis(x, y, z)); };
  const bras = {};
  for (const s of ["L", "R"]) {
    const A = E.art[s], ep = haut(A.epaule), co = haut(A.coude), po = haut(A.poignet), a = co.clone().sub(ep), f = po.clone().sub(co), q = charniere(a, f), lon = [a.length(), f.length()];
    pose("bras" + s, "torse", ep, q); const pli = Math.acos(borne(a.dot(f) / (lon[0] * lon[1]), -1, 1)), q2 = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V([1, 0, 0]), -pli)); pose("avant" + s, "bras" + s, co, q2); pose("tourne" + s, "avant" + s, haut(A.milieu), q2);
    const D = A.doigts.map((d) => d.map(haut)), u = D[2][0].clone().sub(po), lat = D[1][0].clone().sub(D[4][0]), n = u.clone().cross(lat); if (n.y < 0) n.negate(); const qm = base3(u, n); pose("main" + s, "avant" + s, po, qm);
    D.forEach((d, i) => { pose(`d${i + 1}a${s}`, "main" + s, d[0], qm); pose(`d${i + 1}b${s}`, `d${i + 1}a${s}`, d[1], qm); });
    bras[s] = { lon, sg: s === "L" ? 1 : -1, tw0: os["main" + s].quaternion.clone(), cur: null };
    const g = haut(A.genou), h = haut(A.hanche); pose("cuisse" + s, "bassin", h); pose("mollet" + s, "cuisse" + s, g);
  }
  man.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(man.matrixWorld).invert(), liste = E.os.map((n) => os[n]), sq = new THREE.Skeleton(liste, liste.map((o) => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).invert()));
  /* debout : la cuisse descend, le tibia reste droit ; on monte de ce que ça donne */
  const g0 = E.art.L; m.lift = Math.hypot(g0.genou[1] - g0.hanche[1], g0.genou[2] - g0.hanche[2]) + g0.genou[1] - g0.hanche[1]; const penteCuisse = Math.atan2(g0.genou[1] - g0.hanche[1], g0.genou[2] - g0.hanche[2]);

  /* ── la matière : une seule, la couleur porte déjà l'ombre de contact ; `aMat` dit peau, drap, cheveux, brillant ── */
  const matiere = (visage) => {
    const q = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, side: THREE.DoubleSide, skinning: true, morphTargets: !!visage, morphNormals: !!visage }); junk.push(q);
    q.onBeforeCompile = (sh) => {
      sh.vertexShader = "attribute float aMat; varying float vMat;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvMat = aMat * 5.1;");
      sh.fragmentShader = "varying float vMat;\n" + sh.fragmentShader
        .replace("#include <color_fragment>", "diffuseColor.rgb *= pow(vColor, vec3(1.80)) * 1.22;")
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vMat < 0.5 ? 0.56 : vMat < 1.5 ? 0.88 : vMat < 2.5 ? 0.50 : 0.16;")
        // le drap accroche la lumière sur ses bords, la peau garde un peu de rouge dans l'ombre, le reflet de l'œil ne s'éteint jamais
        .replace("#include <emissivemap_fragment>", `{ float r_ = 1.0 - max(0.0, dot(normalize(vViewPosition), normalize(vNormal))); float r3 = r_ * r_ * r_;
          if (vMat < 0.5) totalEmissiveRadiance += diffuseColor.rgb * (vec3(0.110, 0.045, 0.030) + vec3(0.20, 0.10, 0.07) * r3);
          else if (vMat < 1.5) totalEmissiveRadiance += (diffuseColor.rgb * 0.45 + 0.012) * r3;
          else if (vMat < 2.5) totalEmissiveRadiance += diffuseColor.rgb * (0.04 + 0.35 * r3);
          else if (vMat > 3.5) totalEmissiveRadiance += vec3(0.75); }`);
    };
    return q;
  };
  const lis = (T, d, n) => new T(buf, base + d, n), mailles = [], yeux = []; let visage = null, etoffe = null; const mCorps = matiere(false), mVisage = matiere(true);
  for (const P of E.pieces) {
    const g = new THREE.BufferGeometry(), n = P.n, q = lis(Uint16Array, P.pos, n * 3), xyz = new Float32Array(n * 3); junk.push(g); const oe = /^oeil/.test(P.nom) ? (P.nom === "oeilL" ? 0 : 1) : -1, o0 = oe >= 0 ? E.yeux[oe] : [0, -dy, 0];
    for (let i = 0; i < n * 3; i++) { const k = i % 3; xyz[i] = P.lo[k] + (q[i] / 65535) * (P.hi[k] - P.lo[k]) - o0[k]; }
    g.setAttribute("position", new THREE.BufferAttribute(xyz, 3)); const nb = new THREE.InterleavedBuffer(lis(Int8Array, P.nor, n * 4), 4), cb = new THREE.InterleavedBuffer(lis(Uint8Array, P.cou, n * 4), 4);
    g.setAttribute("normal", new THREE.InterleavedBufferAttribute(nb, 3, 0, true)); g.setAttribute("color", new THREE.InterleavedBufferAttribute(cb, 3, 0, true)); g.setAttribute("aMat", new THREE.InterleavedBufferAttribute(cb, 1, 3, true));
    g.setIndex(new THREE.BufferAttribute(lis(P.i32 ? Uint32Array : Uint16Array, P.idx, P.t * 3), 1)); let o;
    if (oe >= 0) { const mt = matiere(false); mt.skinning = false; o = new THREE.Mesh(g, mt); o.position.copy(oeil0[oe]).sub(H0); os.tete.add(o); yeux[oe] = o; }
    else {
      g.setAttribute("skinIndex", new THREE.BufferAttribute(lis(Uint8Array, P.osi, n * 4), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(lis(Uint8Array, P.osp, n * 4), 4, true));
      if (P.formes) {
        g.morphTargetsRelative = true; g.morphAttributes.position = []; g.morphAttributes.normal = [];
        for (const f of P.formes) { const ix = lis(Uint32Array, f.i, f.n), p = lis(Int16Array, f.p, f.n * 3), nn = lis(Int8Array, f.nn, f.n * 3), a = new Float32Array(n * 3), b = new Float32Array(n * 3), k = f.e / 32767, kn = 2 / 127; for (let i = 0; i < f.n; i++) for (let j = 0; j < 3; j++) { a[ix[i] * 3 + j] = p[i * 3 + j] * k; b[ix[i] * 3 + j] = nn[i * 3 + j] * kn; } g.morphAttributes.position.push(new THREE.BufferAttribute(a, 3)); g.morphAttributes.normal.push(new THREE.BufferAttribute(b, 3)); }
      }
      o = new THREE.SkinnedMesh(g, P.formes ? mVisage : mCorps); if (P.nom === "visage") { visage = o; o.formes = P.formes.map((f) => f.cle); } else if (P.formes) etoffe = o; man.add(o); o.bind(sq, new THREE.Matrix4());
    }
    o.frustumCulled = false; mailles.push(o);
  }
  /* ── l'ancien maire se cache, et ses repères rejoignent les nôtres : la bulle, le « ! », la main que le champagne et le stylo suivent ── */
  const neuf = new Set(mailles), bang = office.bang; man.traverse((o) => { if (o.isMesh && !neuf.has(o)) { let p = o, garde = false; while (p && p !== man) { if (p === bang) garde = true; p = p.parent; } if (!garde) o.visible = false; } });
  const crane = V([0, E.haut + dy - 0.02, 0]); let sommet = -9; { const P = E.pieces.find((p) => p.nom === "reste"); sommet = P.hi[1] + dy; } m.head.position.y = sommet - 0.24 - m.waistY; m.head.scale.set(1, 1, 1); crane.y = sommet;
  if (bang) { bang.parent.updateMatrixWorld(true); bang.position.y = sommet + 0.10 - (m.neck.position.y + m.waistY); }
  const hd = m.armR.hd; hd.parent.remove(hd); os.mainL.add(hd); hd.position.set(0, 0.004, 0.040); hd.rotation.set(0, 0, 0); m.armR.fingers[3].position.set(-0.022, -0.045, 0.125);

  /* ── LE MOUVEMENT ── */
  const poids = { pose: {}, hum: {} }, v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), eu = new THREE.Euler(), X = V([1, 0, 0]), Y = V([0, 1, 0]), Z = V([0, 0, 1]), tx = new THREE.Vector3(), ty = new THREE.Vector3(), tz = new THREE.Vector3();
  for (const k in GESTES) poids.pose[k] = k === "closed" ? 1 : 0; for (const k of HUMEURS) poids.hum[k] = k === "cold" ? 1 : 0;
  const vers = (tab, cle, a) => { let s = 0; for (const k in tab) { tab[k] += ((k === cle ? 1 : 0) - tab[k]) * a; if (tab[k] < 0.004 && k !== cle) tab[k] = 0; s += tab[k]; } return s || 1; };
  const etat = { regard: [0, 0], sac: [0, 0], prochain: 0, tenir: 0, tete: [0, 0, 0] };
  const melange = (cote, champ, s, out) => { out.set(0, 0, 0); for (const k in GESTES) { const w = poids.pose[k]; if (w) { const a = GESTES[k][cote][champ]; out.x += a[0] * w; out.y += a[1] * w; out.z += a[2] * w; } } return out.multiplyScalar(1 / s); };
  const poseBras = (cote, cible, coude, u, n, doigts) => {
    /* deux os, une cible, un coude qui pend ; tout est ramené dans le repère du buste */
    const B = bras[cote], sh = os["bras" + cote], el = os["avant" + cote], tw = os["tourne" + cote], mn = os["main" + cote], T = os.torse, [l1, l2] = B.lon;
    v1.copy(cible); T.worldToLocal(v1).sub(sh.position); qa.copy(T.quaternion).invert(); let d = borne(v1.length(), Math.abs(l1 - l2) + 0.03, (l1 + l2) * 0.992); v1.normalize(); v2.copy(coude).applyQuaternion(qa); v2.addScaledVector(v1, -v2.dot(v1)).normalize();
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); v3.copy(v1).multiplyScalar(a).addScaledVector(v2, h); v4.copy(v1).multiplyScalar(d).sub(v3);
    ty.copy(v3).normalize().negate(); tz.copy(v4).addScaledVector(ty, -v4.dot(ty)).normalize(); tx.copy(ty).cross(tz); sh.quaternion.setFromRotationMatrix(M4.makeBasis(tx, ty, tz)); el.quaternion.setFromAxisAngle(X, -Math.acos(borne(v3.dot(v4) / (l1 * l2), -1, 1)));
    /* la main : orientée dans le monde, puis ramenée sur l'avant-bras ; la moitié de sa torsion se répartit dans la manche */
    tz.copy(u).normalize(); ty.copy(n).addScaledVector(tz, -n.dot(tz)).normalize(); tx.copy(ty).cross(tz); qb.setFromRotationMatrix(M4.makeBasis(tx, ty, tz)); qc.copy(T.quaternion).multiply(sh.quaternion).multiply(el.quaternion).invert(); mn.quaternion.copy(qc).multiply(qb);
    qc.copy(mn.quaternion).multiply(qb.copy(B.tw0).invert()); const an = 2 * Math.atan2(qc.y, qc.w), t = Math.atan2(Math.sin(an), Math.cos(an)); tw.quaternion.setFromAxisAngle(Y, t * 0.5);
    for (let i = 2; i < 6; i++) { const k = doigts * (1 + (i - 3.5) * 0.06); os[`d${i}a${cote}`].quaternion.setFromAxisAngle(X, k * 1.15); os[`d${i}b${cote}`].quaternion.setFromAxisAngle(X, k * 1.55); }
    os[`d1a${cote}`].quaternion.setFromAxisAngle(Z, B.sg * doigts * 0.75); os[`d1b${cote}`].quaternion.setFromAxisAngle(Y, B.sg * doigts * 0.55);
  };
  const cl = new THREE.Vector3(), co = new THREE.Vector3(), cu = new THREE.Vector3(), cn = new THREE.Vector3();
  return {
    mailles, visage, os, E, poids,
    /* `vue` : { pose, humeur, cur (la pose glissée), tient (0/1 : le champagne mène sa main), parle, ferme, rire, cam, saute } */
    pas(dt, t, vue) {
      const vite = vue.saute ? 1 : 1 - Math.pow(0.0001, dt * 0.42), sP = vers(poids.pose, GESTES[vue.pose] ? vue.pose : "flat", vue.saute ? 1 : 1 - Math.pow(0.0001, dt * 0.36)), hum = HUMEURS.includes(vue.humeur) ? vue.humeur : "cold", sH = vers(poids.hum, hum, vite), st = borne(vue.cur.stand || 0, 0, 1);
      /* le bassin, les jambes, le buste */
      for (const s of ["L", "R"]) { os["cuisse" + s].rotation.x = st * (Math.PI / 2 + penteCuisse); os["mollet" + s].rotation.x = -st * (Math.PI / 2 + penteCuisse); }
      if (etoffe) etoffe.morphTargetInfluences[0] = st;   // debout, la veste et le pantalon se déplient (la simulation les a faits assis)
      os.torse.position.copy(T0); os.torse.position.y += m.torso.position.y - m.waistY; os.torse.position.z += m.torso.position.z - 0.02; os.torse.quaternion.copy(m.torso.quaternion);
      /* la tête : la pose, plus ce que dit l'humeur ; le cou en prend la moitié */
      const a = [0, 0, 0]; for (const k of HUMEURS) { const w = poids.hum[k] / sH, b = E.tete[k]; if (w && b) { a[0] += b[0] * w; a[1] += b[1] * w; a[2] += b[2] * w; } }
      eu.set((m.head.rotation.x + a[0] * 0.8) * 0.5, (m.head.rotation.y + a[1] * 0.6) * 0.5, (m.head.rotation.z - a[2] * 0.8) * 0.5); os.cou.quaternion.setFromEuler(eu); os.tete.quaternion.setFromEuler(eu); man.updateMatrixWorld(true);
      /* les bras */
      etat.tenir += ((vue.tient ? 1 : 0) - etat.tenir) * (vue.saute ? 1 : 1 - Math.pow(0.0001, dt * 0.7));
      const resp = Math.sin(t * 1.55) * 0.002;
      for (const s of ["R", "L"]) {
        melange(s, "p", sP, cl); melange(s, "c", sP, co); melange(s, "u", sP, cu); melange(s, "n", sP, cn); let f = 0; for (const k in GESTES) f += GESTES[k][s].f * poids.pose[k] / sP;
        /* une main qui va d'un endroit à l'autre se LÈVE au passage, elle ne racle pas la table */
        let pic = 0; for (const k in poids.pose) pic = Math.max(pic, poids.pose[k] / sP); cl.y += (1 - pic) * 0.16 + resp;
        if (s === "L" && etat.tenir > 0.001) { const w = lisse(etat.tenir), h = vue.cur.hR; cl.lerp(v1.set(h[0], h[1] - 0.01, h[2]), w); co.lerp(v1.fromArray(TENIR.c), w); cu.lerp(v1.fromArray(TENIR.u), w); cn.lerp(v1.fromArray(TENIR.n), w); f += (borne((m.armR.fingers[0].rotation.x - 0.30) / 1.05, 0, 1) * 0.62 + 0.10 - f) * w; }
        poseBras(s, cl, co, cu, cn, f);
      }
      man.updateMatrixWorld(true);
      /* les yeux : il NOUS regarde, sauf quand sa tête est tournée ailleurs ; et l'œil bouge par petits sauts, jamais en glissant */
      if (t > etat.prochain) { etat.prochain = t + 0.9 + Math.random() * 2.4; etat.sac = Math.random() < 0.62 ? [0, 0] : [(Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.08]; }
      let gx = 0, gy = 0; if (vue.cam) { v1.setFromMatrixPosition(vue.cam.matrixWorld); os.tete.worldToLocal(v1); v1.sub(v2.copy(yeux[0].position).add(yeux[1].position).multiplyScalar(0.5)); const lx = Math.atan2(v1.x, v1.z), ly = Math.atan2(v1.y, Math.hypot(v1.x, v1.z)); if (Math.abs(lx) < 0.95) { gx = borne(lx, -0.40, 0.40); gy = borne(ly, -0.24, 0.20); } }
      const kg = 1 - Math.exp(-dt * 26); etat.regard[0] += (gx + etat.sac[0] - etat.regard[0]) * kg; etat.regard[1] += (gy + etat.sac[1] - etat.regard[1]) * kg; for (const y of yeux) y.rotation.set(-etat.regard[1], etat.regard[0], 0, "YXZ");
      /* le visage : deux humeurs au plus à la fois (la carte n'en mélange que quatre formes, avec l'œil et la bouche) */
      if (visage) {
        const I = visage.morphTargetInfluences, F = visage.formes, tri = HUMEURS.map((k) => [poids.hum[k] / sH, k]).sort((p, q) => q[0] - p[0]), garde = new Set([tri[0][1], tri[1][1]]), r = borne(vue.rire || 0, 0, 1);
        F.forEach((k, i) => { I[i] = k === "ferme" ? borne(Math.max(vue.ferme || 0, r * 0.55), 0, 1) : k === "parle" ? borne((vue.parle || 0) * 15 + r * 0.5, 0, 1) : garde.has(k) ? (poids.hum[k] / sH) * (1 - r) + (k === "won" ? r : 0) : 0; });
        if (r > 0 && !garde.has("won")) { I[F.indexOf("won")] = r; I[F.indexOf(tri[1][1])] = 0; }
      }
    },
    dispose() { for (const j of junk) j.dispose && j.dispose(); sq.dispose && sq.dispose(); },
  };
}
