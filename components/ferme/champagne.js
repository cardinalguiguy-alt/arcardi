/* =============================================================================
   champagne.js — LA COUPE DE CHAMPAGNE CHEZ LE MAIRE (2026-12-24, lot 2 de la piscine).
   -----------------------------------------------------------------------------
   Guillaume : « on discute on rit on partage une coupe de champagne et on signe ».
   Un seau à glace, une bouteille et deux flûtes attendent sur le bureau dès qu'on s'assied. La scène est une PARTITION sur une seule horloge (`t`, en
   secondes), jouée en deux temps que React déclenche par `view.champ` :
     1  il prend la bouteille, le bouchon saute (`bouchon`), il sert les deux flûtes ; puis il attend, la sienne à la main ;
     2  on trinque (`tchin`), on boit, les flûtes reviennent sur le bureau.
   ⚠️ C'EST LA MAIN QUI MÈNE : `cible(pose)` donne à `B.ease` une pose dont la main droite vise l'objet, et l'objet suit la main réelle, jamais l'inverse.
   Une bouteille animée à part de la main flotte à côté d'elle dès que le bras tarde.
   ⚠️ LA MATIÈRE EST CELLE DU BUREAU (Guillaume, 2026-12-24 : « attention au décalage entre le super réalisme de la bouteille et du champagne et le reste
   du maire »). Un premier jet tournait la bouteille au tour (26 pans), en verre brillant à reflets blancs, avec de vraies transparences : à côté d'un
   maire en boîtes mates, on aurait dit une photo collée. Tout est donc bâti avec les briques du bureau (`K`, `maker` de `maireBureau.js`), dans ses
   couleurs brutes : des prismes à huit pans, des aplats, un reflet PEINT, des cubes pour la mousse. Rien de plus lisse que sa main.
   ⚠️ Rien n'est obligatoire : `view.champ = 2` d'emblée, ou une scène 3D absente, n'empêchent ni de trinquer ni de signer.
   ========================================================================== */
const borne = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), lisse = (v) => { const x = borne(v); return x * x * (3 - 2 * x); };
const part = (t, a, b) => lisse((t - a) / (b - a)), entre = (a, b, k) => a + (b - a) * k;
/* Le premier temps, en secondes : la main arrive, la bouteille sort du seau, le bouchon, chaque flûte, la bouteille rentre, il lève sa flûte. */
export const TEMPS = { prend: 0.9, sort: 1.6, bouchon: 2.35, sert1: [3.0, 4.6], sert2: [5.0, 6.6], pose: 7.4, leve: 8.3, fin: 8.6 }, TRINQUE = { choc: 0.85, bouche: 1.7, bu: 2.7, pose: 3.5 };

export function buildChampagne(THREE, K, junk, R) {
  const { lam, pho, box, grp } = K, root = new THREE.Group(), top = R.deskTop, zc = R.deskC;
  /* Un prisme À PANS FRANCS : les normales d'un cylindre de three.js sont lissées, et huit pans lissés font une bouteille molle. On les sépare. */
  const facettes = new Map(), pan = (rt, rb, h, m, x, y, z, p, n = 8, ouvert = false) => {
    const k = [rt, rb, h, n, ouvert].join("|"); let g = facettes.get(k); if (!g) { const c = new THREE.CylinderGeometry(rt, rb, h, n, 1, ouvert); c.rotateY(Math.PI / n); g = c.toNonIndexed(); c.dispose(); g.computeVertexNormals(); facettes.set(k, g); junk.push(g); }
    return K.at(new THREE.Mesh(g, m), x, y, z, 0, 0, 0, p);
  };
  const vert = lam(0x2a5a3a), vertClair = lam(0x5f9a6c), or = lam(0xd2a745), orClair = lam(0xf0d488), papier = lam(0xf4f0e3), rouge = lam(0xb0202c), liege = lam(0xc89a62), liegeHaut = lam(0xe0ba84), argent = lam(0xaeb6bf), argentClair = lam(0xd8dde1), glace = lam(0xd6ebf0), glaceClaire = lam(0xf3fafa);
  const verre = lam(0xcfe3e4, { transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }), verrePlein = lam(0xdfebea), vin = lam(0xf0b030, { emissive: 0x6a3f00, emissiveIntensity: 0.55 }), vinClair = lam(0xffe08a, { emissive: 0x6a4a10, emissiveIntensity: 0.5 }), mousse = lam(0xfdf6e2);
  /* ── LE SEAU : dix pans d'argent mat, un jonc, deux anses, des glaçons en cubes, et la serviette au liseré rouge pliée sur le bord ── */
  const SX = 0.60, SZ = zc - 0.02, seau = grp(SX, top, SZ, root);
  pan(0.074, 0.080, 0.014, argentClair, 0, 0.007, 0, seau, 10); pan(0.092, 0.070, 0.150, argent, 0, 0.089, 0, seau, 10); pan(0.099, 0.097, 0.014, argentClair, 0, 0.168, 0, seau, 10); pan(0.0885, 0.0865, 0.010, argentClair, 0, 0.120, 0, seau, 10);
  for (const s of [-1, 1]) { box(0.026, 0.010, 0.022, argentClair, s * 0.100, 0.146, 0, 0, 0, 0, seau); box(0.010, 0.046, 0.022, argentClair, s * 0.110, 0.124, 0, 0, 0, 0, seau); box(0.022, 0.010, 0.022, argentClair, s * 0.098, 0.103, 0, 0, 0, 0, seau); }
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.022 + (i % 4) * 0.015; box(0.032, 0.030, 0.032, i % 3 ? glace : glaceClaire, Math.cos(a) * r, 0.176 + (i % 3) * 0.007, Math.sin(a) * r, i * 0.4, i * 1.7, i * 0.3, seau); }
  box(0.070, 0.007, 0.050, papier, 0.012, 0.179, 0.086, 0.10, 0, 0, seau); box(0.070, 0.100, 0.007, papier, 0.012, 0.128, 0.112, -0.10, 0, 0, seau); box(0.071, 0.007, 0.008, rouge, 0.012, 0.092, 0.1165, -0.10, 0, 0, seau); box(0.071, 0.003, 0.008, rouge, 0.012, 0.103, 0.1155, -0.10, 0, 0, seau);
  /* ── LA BOUTEILLE : son origine est au milieu du corps, là où la main la tient. L'éclat est une baguette de couleur, pas un reflet calculé ── */
  const B = grp(0, 0, 0, root); pan(0.045, 0.045, 0.145, vert, 0, -0.0425, 0, B); pan(0.021, 0.045, 0.058, vert, 0, 0.059, 0, B); pan(0.0165, 0.021, 0.022, vert, 0, 0.099, 0, B);
  pan(0.0165, 0.0195, 0.060, or, 0, 0.138, 0, B); pan(0.0205, 0.0205, 0.012, orClair, 0, 0.171, 0, B); pan(0.0225, 0.0225, 0.008, orClair, 0, 0.110, 0, B);
  pan(0.0468, 0.0468, 0.074, papier, 0, -0.034, 0, B); pan(0.0476, 0.0476, 0.007, or, 0, -0.001, 0, B); pan(0.0476, 0.0476, 0.007, or, 0, -0.067, 0, B); for (let i = 0; i < 8; i += 2) { const s = grp(0, -0.034, 0, B); s.rotation.y = i * Math.PI / 4; box(0.020, 0.024, 0.006, rouge, 0, 0, 0.0425, 0, 0, 0, s); box(0.009, 0.009, 0.007, orClair, 0, 0, 0.0432, 0, 0, 0.785, s); }
  for (let i = 0; i < 4; i++) { const s = grp(0, 0, 0, B); s.rotation.y = Math.PI / 4 + i * Math.PI / 2; box(0.007, 0.022, 0.004, vertClair, -0.007, 0.016, 0.0412, 0, 0, 0, s); box(0.007, 0.030, 0.004, vertClair, -0.007, -0.093, 0.0412, 0, 0, 0, s); }
  const bec = K.at(new THREE.Object3D(), 0, 0.182, 0, 0, 0, 0, B), bouchon = grp(0, 0, 0, root); pan(0.013, 0.012, 0.022, liege, 0, 0, 0, bouchon); pan(0.017, 0.019, 0.014, liegeHaut, 0, 0.018, 0, bouchon); pan(0.0095, 0.0095, 0.003, or, 0, 0.0265, 0, bouchon);
  /* ── LES FLÛTES : l'origine au milieu du pied, là où on les tient. Six pans, le bord et le pied PLEINS (ils dessinent le verre), le ventre à peine teinté ── */
  const bas = 0.034, haut = 0.158, r0 = 0.013, r1 = 0.0265, rayon = (y) => r0 + (r1 - r0) * borne((y - bas) / (haut - bas));
  const flute = (x, z) => {
    const g = grp(x, top + 0.055, z, root); pan(0.030, 0.033, 0.008, verrePlein, 0, -0.051, 0, g); pan(0.0045, 0.007, 0.070, verrePlein, 0, -0.013, 0, g, 6); pan(r0, 0.0050, 0.013, verrePlein, 0, 0.028, 0, g);
    const v = pan(1, 0.55, 1, vin, 0, 0, 0, g), m = pan(1, 0.94, 1, mousse, 0, 0, 0, g); pan(r1, r0, haut - bas, verre, 0, (bas + haut) / 2, 0, g, 8, true).renderOrder = 2; const bord = pan(r1 + 0.0012, r1 + 0.0008, 0.0045, verrePlein, 0, haut, 0, g, 8, true); bord.material = lam(0xf2f8f6, { side: THREE.DoubleSide });
    box(0.0035, 0.062, 0.002, bord.material, -0.0085, 0.118, 0.0215, 0.10, 0, 0, g);                                                 // l'éclat, peint sur le pan de devant
    const bulles = []; for (let i = 0; i < 7; i++) bulles.push(box(0.0042, 0.0042, 0.0042, vinClair, 0, 0, 0, 0, i, 0, g)); return { g, v, m, bulles, x0: x, z0: z, plein: 0, ecume: 0 };
  };
  const F = [flute(0.30, zc + 0.02), flute(0.375, zc + 0.14)];                       // la sienne, la nôtre
  /* Le jet qui sert (une baguette), la mousse du bouchon et du choc (des dés), et l'éclat du « tchin » : une étoile de baguettes, comme dans une bande dessinée. */
  const jet = box(1, 1, 1, vin, 0, 0, 0, 0, 0, 0, root), gouttes = []; for (let i = 0; i < 26; i++) { const c = 0.007 + (i % 4) * 0.0025, m = box(c, c, c, i % 3 ? mousse : vinClair, 0, 0, 0, i, i * 0.7, 0, root); m.visible = false; gouttes.push({ m, v: new THREE.Vector3(), t: 9 }); }
  const etoile = grp(0, 0, 0, root), rais = []; etoile.visible = false; const jaune = lam(0xffe9a0, { emissive: 0xffcf60, emissiveIntensity: 0.55 }); for (let i = 0; i < 9; i++) { const s = grp(0, 0, 0, etoile); s.rotation.z = i * Math.PI * 2 / 9 + 0.2; rais.push(box(0.0085, i % 2 ? 0.046 : 0.030, 0.0085, jaune, 0, 0.05, 0, 0, 0, 0, s)); }
  const eclat = (p, f) => { etoile.position.copy(p); e.et = 0; e.ef = f; };

  const e = { n: 0, t: 0, et: 9, ef: 1, choc: false, saute: false, vb: new THREE.Vector3(), rb: 0 }, main = new THREE.Vector3(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), pose = { hR: [0, 0, 0], hL: [0, 0, 0] };
  const gicle = (p, n, f) => { let k = 0; for (const q of gouttes) if (q.t > 1 && k++ < n) { q.t = 0; q.m.position.copy(p); q.v.set((Math.random() - 0.5) * f, 0.35 * f + Math.random() * f, (Math.random() - 0.5) * f); } };
  const remplit = (f, t) => {
    const h = (haut - bas - 0.012) * f.plein, y = bas + 0.002 + h, r = rayon(y) * 0.90; f.v.visible = f.plein > 0.01; f.v.scale.set(r, Math.max(0.001, h), r); f.v.position.y = bas + 0.002 + h / 2; f.m.visible = f.ecume > 0.02; f.m.scale.set(r * 1.02, 0.020 * f.ecume, r * 1.02); f.m.position.y = y + 0.010 * f.ecume;
    f.bulles.forEach((b, i) => { const k = (t * (0.55 + (i % 4) * 0.13) + i * 0.37) % 1; b.visible = f.plein > 0.15; const c = i * 2.1 + k * 0.6; b.position.set(Math.cos(c) * rayon(bas + k * h) * 0.88, bas + 0.004 + k * Math.max(0, h - 0.008), Math.sin(c) * rayon(bas + k * h) * 0.88); });
  };
  return {
    root, e, prete: () => e.n === 1 && e.t >= TEMPS.fin, finie: () => e.n === 2 && e.t >= TRINQUE.pose,
    /* La pose qu'il doit prendre à cet instant : celle de la discussion, sauf quand sa main droite a mieux à faire. */
    cible(base) {
      if (!e.n || (e.n === 2 && e.t > TRINQUE.pose + 0.2)) return base; const t = e.t, a = [SX - 0.02, top + 0.20, SZ - 0.075], h = [0.36, top + 0.30, zc - 0.20]; let q;
      if (e.n === 1) q = t < TEMPS.prend ? a : t < TEMPS.sert1[0] - 0.4 ? h : t < TEMPS.sert1[1] + 0.1 ? [F[0].x0 + 0.180, top + 0.275, zc - 0.065] : t < TEMPS.sert2[1] ? [F[1].x0 + 0.215, top + 0.285, zc + 0.075] : t < TEMPS.pose ? a : t < TEMPS.leve ? [F[0].x0 + 0.01, top + 0.075, zc - 0.045] : [0.24, top + 0.27, zc - 0.10];
      else q = t < TRINQUE.choc + 0.25 ? [0.23, top + 0.34, zc + 0.02] : t < TRINQUE.bu ? [0.075, top + 0.47, zc - 0.40] : [F[0].x0 + 0.01, top + 0.085, zc - 0.045];
      return { ...base, stamp: 0, pen: 0, roll: 0, lean: e.n === 2 && t > TRINQUE.choc + 0.25 && t < TRINQUE.bu ? -0.05 : 0.10, headX: e.n === 2 && t > TRINQUE.bouche && t < TRINQUE.bu ? -0.20 : 0.05, turn: 0.04, hL: [-0.26, 0.84, -2.55], hR: q, out: 0.5 };
    },
    /* Après `applyPose` : la main est où elle est ; les objets la rejoignent. `son(nom)` : bouchon, verse, tchin, gorgee. `ecart` : où on se tient. */
    pas(dt, t, n, office, cam, son) {
      if (n !== e.n) { e.n = n; e.t = 0; e.choc = false; if (n === 2 && !e.saute) { e.saute = true; F[0].plein = F[1].plein = 0.8; bouchon.visible = false; } }
      if (e.n) e.t += dt; const T = e.t, m = office.mayor, tient = (k) => { m.armR.fingers.forEach((f) => { f.rotation.x = 0.30 + 1.05 * k; }); m.armR.thumb.rotation.z = 0.6 + 0.5 * k; };
      m.armR.hd.updateMatrixWorld(true); main.set(0, -0.045, 0.045).applyMatrix4(m.armR.hd.matrixWorld); root.worldToLocal(main);
      /* la bouteille : dans le seau, penchée ; dans sa main ; au-dessus d'une flûte ; de retour dans le seau */
      const dedans = [SX, top + 0.135, SZ, 0.14, -0.22], enMain = e.n === 1 ? part(T, TEMPS.prend - 0.15, TEMPS.prend + 0.15) * (1 - part(T, TEMPS.pose - 0.35, TEMPS.pose)) : 0;
      const verse = e.n === 1 ? Math.max(part(T, TEMPS.sert1[0] - 0.25, TEMPS.sert1[0] + 0.2) * (1 - part(T, TEMPS.sert1[1] - 0.2, TEMPS.sert1[1] + 0.15)), part(T, TEMPS.sert2[0] - 0.25, TEMPS.sert2[0] + 0.2) * (1 - part(T, TEMPS.sert2[1] - 0.2, TEMPS.sert2[1] + 0.15))) : 0;
      B.position.set(entre(dedans[0], main.x, enMain), entre(dedans[1], main.y, enMain), entre(dedans[2], main.z, enMain)); B.rotation.set(entre(dedans[3], 0.10, enMain), 0, entre(dedans[4], 0.10 + 1.62 * verse, enMain)); tient(Math.max(enMain, e.n === 2 || T > TEMPS.leve - 0.2 ? 1 : 0) * (e.n ? 1 : 0));
      B.updateMatrixWorld(true); bec.getWorldPosition(p1); root.worldToLocal(p1);
      /* le goulot AU-DESSUS du verre : la main vise à deux ou trois centimètres près (le bras de cinq maires), la bouteille rattrape le reste, jamais plus de sept */
      if (verse > 0) { const f = F[T < TEMPS.sert1[1] + 0.2 ? 0 : 1], b = (v) => Math.max(-0.07, Math.min(0.07, v)) * verse; const dx = b(f.g.position.x + 0.004 - p1.x), dz = b(f.g.position.z - p1.z); B.position.x += dx; B.position.z += dz; p1.x += dx; p1.z += dz; }
      if (!e.saute) { bouchon.position.copy(p1); bouchon.rotation.copy(B.rotation); if (e.n === 1 && T >= TEMPS.bouchon) { e.saute = true; e.vb.set(-0.55, 2.7, 0.5); gicle(p1, 18, 0.9); eclat(p1, 1.25); son("bouchon"); } }
      else if (bouchon.visible) { e.vb.y -= 5.2 * dt; bouchon.position.addScaledVector(e.vb, dt); bouchon.rotation.x += dt * 11; bouchon.rotation.z += dt * 8; if (bouchon.position.y < top + 0.012 && e.vb.y < 0) { if (Math.abs(bouchon.position.x) > 1.05 || Math.abs(bouchon.position.z - zc) > R.deskD / 2) { if (bouchon.position.y < 0.02) bouchon.visible = false; } else { bouchon.position.y = top + 0.012; e.vb.multiplyScalar(0.4); e.vb.y *= -1; if (e.vb.length() < 0.12) e.vb.set(0, 0, 0); } } }
      /* le fil de vin, et ce qu'il remplit */
      const k = e.n === 1 ? (T >= TEMPS.sert1[0] && T < TEMPS.sert1[1] ? 0 : T >= TEMPS.sert2[0] && T < TEMPS.sert2[1] ? 1 : -1) : -1; jet.visible = k >= 0 && verse > 0.75;
      if (jet.visible) { const f = F[k]; f.plein = Math.min(0.86, f.plein + dt * 0.66); f.ecume = Math.min(1, f.ecume + dt * 2.2); const y0 = f.g.position.y + bas + (haut - bas - 0.012) * f.plein, h = Math.max(0.01, p1.y - y0); jet.position.set((p1.x + f.g.position.x) / 2, (p1.y + y0) / 2, (p1.z + f.g.position.z) / 2); jet.scale.set(0.0062, h, 0.0062); jet.rotation.z = Math.atan2(p1.x - f.g.position.x, h) * -1; if (e.son !== k) { e.son = k; son("verse"); } }
      for (const f of F) { f.ecume = Math.max(0, f.ecume - dt * (jet.visible ? 0 : 0.30)); }
      /* sa flûte dans sa main ; la nôtre, au bout de notre bras, en bas à droite de ce qu'on voit */
      const sienne = e.n === 1 ? part(T, TEMPS.leve - 0.25, TEMPS.leve) : e.n === 2 ? 1 - part(T, TRINQUE.pose - 0.35, TRINQUE.pose) : 0, boit = e.n === 2 ? part(T, TRINQUE.choc + 0.5, TRINQUE.bouche) * (1 - part(T, TRINQUE.bu - 0.2, TRINQUE.bu + 0.3)) : 0;
      F[0].g.position.set(entre(F[0].x0, main.x, sienne), entre(top + 0.055, main.y, sienne), entre(F[0].z0, main.z, sienne)); F[0].g.rotation.set(-0.95 * boit, 0, 0.05 * sienne);
      const no = e.n === 2 ? part(T, 0, TRINQUE.choc) * (1 - part(T, TRINQUE.bu + 0.1, TRINQUE.pose)) : 0, vers = e.n === 2 ? part(T, TRINQUE.choc + 0.35, TRINQUE.bouche) : 0;
      if (no > 0 && cam) { p1.copy(F[0].g.position).add(p2.set(0.046, -0.01, 0.052)); p2.set(0.05, -0.17, -0.27).applyMatrix4(cam.matrixWorld); root.worldToLocal(p2); p1.lerp(p2, vers); } else p1.set(F[1].x0, top + 0.055, F[1].z0);
      F[1].g.position.set(entre(F[1].x0, p1.x, no), entre(top + 0.055, p1.y, no) + Math.sin(no * Math.PI) * 0.04, entre(F[1].z0, p1.z, no)); F[1].g.rotation.set(0.75 * vers * no, 0, -0.06 * no);
      if (e.n === 2) { if (!e.choc && T >= TRINQUE.choc) { e.choc = true; p2.copy(F[0].g.position); p2.y += 0.15; p2.x += 0.02; gicle(p2, 8, 0.30); eclat(p2, 1); son("tchin"); } if (boit > 0.6) { for (const f of F) f.plein = Math.max(0.16, f.plein - dt * 0.75); } }
      for (const f of F) remplit(f, t);
      /* l'étoile : ses baguettes filent et s'amincissent en un tiers de seconde, face à nous */
      e.et += dt; etoile.visible = e.et < 0.38; if (etoile.visible) { const u = e.et / 0.38; if (cam) etoile.quaternion.copy(cam.quaternion); rais.forEach((r, i) => { r.position.y = (0.030 + 0.080 * lisse(u)) * e.ef; const w = Math.max(0.05, 1 - u * u); r.scale.set(w, e.ef * (0.5 + 0.8 * Math.sin(Math.PI * Math.min(1, u + 0.25))), w); }); }
      for (const q of gouttes) { q.t += dt; q.m.visible = q.t < 0.9; if (q.m.visible) { q.v.y -= 3.4 * dt; q.m.position.addScaledVector(q.v, dt); if (q.m.position.y < top + 0.004) { q.m.position.y = top + 0.004; q.v.set(0, 0, 0); } } }
    },
  };
}
