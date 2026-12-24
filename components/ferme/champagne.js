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
   ⚠️ Rien n'est obligatoire : `view.champ = 2` d'emblée, ou une scène 3D absente, n'empêchent ni de trinquer ni de signer.
   ========================================================================== */
const borne = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), lisse = (v) => { const x = borne(v); return x * x * (3 - 2 * x); };
const part = (t, a, b) => lisse((t - a) / (b - a)), entre = (a, b, k) => a + (b - a) * k;
/* Le premier temps, en secondes : la main arrive, la bouteille sort du seau, le bouchon, chaque flûte, la bouteille rentre, il lève sa flûte. */
export const TEMPS = { prend: 0.9, sort: 1.6, bouchon: 2.35, sert1: [3.0, 4.6], sert2: [5.0, 6.6], pose: 7.4, leve: 8.3, fin: 8.6 }, TRINQUE = { choc: 0.85, bouche: 1.7, bu: 2.7, pose: 3.5 };

export function buildChampagne(THREE, junk, R) {
  const G = (g) => { junk.push(g); return g; }, lin = (c) => new THREE.Color(c).convertSRGBToLinear(), mat = (c, x) => G(new THREE.MeshPhongMaterial({ shininess: 90, specular: 0x777777, ...(x || {}), color: lin(c), emissive: lin((x && x.emissive) || 0) }));
  const mets = (m, p, x, y, z, rx, ry, rz) => { m.position.set(x || 0, y || 0, z || 0); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); p.add(m); return m; };
  const tour = (m, L, p, seg) => mets(new THREE.Mesh(G(new THREE.LatheGeometry(L.map(([r, y]) => new THREE.Vector2(r, y)), seg || 26)), m), p);
  const root = new THREE.Group(), top = R.deskTop, zc = R.deskC;
  const argent = mat(0xc9ced6, { shininess: 130, specular: 0xffffff, side: THREE.DoubleSide }), vert = mat(0x1e4a2c, { shininess: 150, specular: 0xbfe0c8 }), or = mat(0xd9a93c, { shininess: 100, specular: 0xffe0a0 }), papier = mat(0xf3e9cf, { shininess: 12, specular: 0x111111 }), liege = mat(0xc89a62, { shininess: 8, specular: 0x080808 });
  const glace = mat(0xdff4fb, { transparent: true, opacity: 0.62, shininess: 160, specular: 0xffffff }), verre = mat(0xeaf6fa, { transparent: true, opacity: 0.26, shininess: 180, specular: 0xffffff, depthWrite: false, side: THREE.DoubleSide }), vin = mat(0xf2cf6a, { transparent: true, opacity: 0.86, emissive: 0x8a6414, emissiveIntensity: 0.45, shininess: 140 }), mousse = mat(0xfff8e4, { transparent: true, opacity: 0.94, shininess: 10 });
  /* ── LE SEAU : l'argent, deux anses, la glace, et la serviette pliée sur le bord ── */
  const SX = 0.60, SZ = zc - 0.02, seau = mets(new THREE.Group(), root, SX, top, SZ);
  tour(argent, [[0.052, 0], [0.062, 0.004], [0.066, 0.02], [0.085, 0.165], [0.092, 0.172], [0.088, 0.176], [0.080, 0.165], [0.060, 0.02]], seau);
  for (const s of [-1, 1]) mets(new THREE.Mesh(G(new THREE.TorusGeometry(0.018, 0.004, 8, 16)), argent), seau, s * 0.098, 0.125, 0, 0, 0, 0);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.02 + (i % 4) * 0.016; mets(new THREE.Mesh(G(new THREE.BoxGeometry(0.026, 0.024, 0.026)), glace), seau, Math.cos(a) * r, 0.146 + (i % 3) * 0.008, Math.sin(a) * r, i, i * 1.7, i * 0.6); }
  mets(new THREE.Mesh(G(new THREE.BoxGeometry(0.062, 0.004, 0.10)), papier), seau, 0.02, 0.178, 0.075, 0.15); mets(new THREE.Mesh(G(new THREE.BoxGeometry(0.062, 0.095, 0.004)), papier), seau, 0.02, 0.128, 0.126, -0.08);
  /* ── LA BOUTEILLE : son origine est au milieu du corps, là où la main la tient ── */
  const B = mets(new THREE.Group(), root); tour(vert, [[0, -0.115], [0.036, -0.115], [0.040, -0.108], [0.040, 0.03], [0.034, 0.062], [0.019, 0.102], [0.0145, 0.13], [0.0145, 0.168], [0.017, 0.170], [0.017, 0.178], [0.012, 0.180]], B);
  tour(or, [[0.0195, 0.104], [0.0158, 0.130], [0.0158, 0.160]], B); tour(papier, [[0.0408, -0.065], [0.0408, 0.008]], B); tour(or, [[0.0411, -0.010], [0.0411, -0.004]], B); tour(or, [[0.0411, -0.058], [0.0411, -0.053]], B);
  const bec = mets(new THREE.Object3D(), B, 0, 0.182, 0), bouchon = mets(new THREE.Group(), root); tour(liege, [[0, -0.012], [0.0105, -0.012], [0.0115, 0.006], [0.0165, 0.012], [0.0165, 0.020], [0, 0.026]], bouchon, 16);
  /* ── LES FLÛTES : l'origine au milieu du pied, là où on les tient ── */
  const PROFIL = [[0.0042, 0.03], [0.0115, 0.042], [0.0185, 0.075], [0.0215, 0.115], [0.0205, 0.165]], rayon = (y) => { for (let i = 1; i < PROFIL.length; i++) if (y <= PROFIL[i][1]) { const [r0, y0] = PROFIL[i - 1], [r1, y1] = PROFIL[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return PROFIL[4][0]; };
  const flute = (x, z) => {
    const g = mets(new THREE.Group(), root, x, top + 0.055, z); tour(verre, [[0, -0.055], [0.029, -0.055], [0.030, -0.052], [0.006, -0.047], [0.0034, -0.035], [0.0034, 0.022], ...PROFIL], g);
    const v = mets(new THREE.Mesh(G(new THREE.LatheGeometry([[0, 0], [0.6, 0.02], [0.92, 0.35], [1, 1], [0, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 22)), vin), g, 0, 0.040), m = mets(new THREE.Mesh(G(new THREE.CylinderGeometry(1, 1, 1, 22)), mousse), g);
    const bulles = []; for (let i = 0; i < 9; i++) bulles.push(mets(new THREE.Mesh(G(new THREE.SphereGeometry(0.0011 + (i % 3) * 0.0004, 6, 5)), mousse), g)); return { g, v, m, bulles, x0: x, z0: z, plein: 0, ecume: 0 };
  };
  const F = [flute(0.30, zc + 0.02), flute(0.375, zc + 0.14)];                       // la sienne, la nôtre
  /* Les gouttes : le jet qui sert (un fil), la mousse du bouchon, l'éclat du choc. */
  const jet = mets(new THREE.Mesh(G(new THREE.CylinderGeometry(0.0022, 0.0034, 1, 8)), vin), root), gouttes = []; for (let i = 0; i < 26; i++) { const m = mets(new THREE.Mesh(G(new THREE.SphereGeometry(0.0034 + (i % 4) * 0.0012, 7, 6)), i % 3 ? mousse : vin), root); m.visible = false; gouttes.push({ m, v: new THREE.Vector3(), t: 9 }); }
  const lampe = new THREE.PointLight(0xffe2a0, 0, 1.2); root.add(lampe);

  const e = { n: 0, t: 0, choc: false, saute: false, vb: new THREE.Vector3(), rb: 0 }, main = new THREE.Vector3(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), pose = { hR: [0, 0, 0], hL: [0, 0, 0] };
  const gicle = (p, n, f) => { let k = 0; for (const q of gouttes) if (q.t > 1 && k++ < n) { q.t = 0; q.m.position.copy(p); q.v.set((Math.random() - 0.5) * f, 0.35 * f + Math.random() * f, (Math.random() - 0.5) * f); } };
  const remplit = (f, t) => {
    const h = 0.108 * f.plein, y = 0.040 + h, r = rayon(y) * 0.93; f.v.visible = f.plein > 0.01; f.v.scale.set(r, Math.max(0.001, h), r); f.m.visible = f.ecume > 0.02; f.m.scale.set(r * 0.99, 0.016 * f.ecume, r * 0.99); f.m.position.y = y + 0.008 * f.ecume;
    f.bulles.forEach((b, i) => { const k = (t * (0.55 + (i % 4) * 0.13) + i * 0.37) % 1; b.visible = f.plein > 0.15; b.position.set(Math.cos(i * 2.1) * r * 0.45 * k, 0.045 + k * Math.max(0, h - 0.006), Math.sin(i * 2.1) * r * 0.45 * k); });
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
      if (!e.saute) { bouchon.position.copy(p1); bouchon.rotation.copy(B.rotation); if (e.n === 1 && T >= TEMPS.bouchon) { e.saute = true; e.vb.set(-0.55, 2.7, 0.5); gicle(p1, 18, 0.9); son("bouchon"); } }
      else if (bouchon.visible) { e.vb.y -= 5.2 * dt; bouchon.position.addScaledVector(e.vb, dt); bouchon.rotation.x += dt * 11; bouchon.rotation.z += dt * 8; if (bouchon.position.y < top + 0.012 && e.vb.y < 0) { if (Math.abs(bouchon.position.x) > 1.05 || Math.abs(bouchon.position.z - zc) > R.deskD / 2) { if (bouchon.position.y < 0.02) bouchon.visible = false; } else { bouchon.position.y = top + 0.012; e.vb.multiplyScalar(0.4); e.vb.y *= -1; if (e.vb.length() < 0.12) e.vb.set(0, 0, 0); } } }
      /* le fil de vin, et ce qu'il remplit */
      const k = e.n === 1 ? (T >= TEMPS.sert1[0] && T < TEMPS.sert1[1] ? 0 : T >= TEMPS.sert2[0] && T < TEMPS.sert2[1] ? 1 : -1) : -1; jet.visible = k >= 0 && verse > 0.75;
      if (jet.visible) { const f = F[k]; f.plein = Math.min(0.86, f.plein + dt * 0.66); f.ecume = Math.min(1, f.ecume + dt * 2.2); const y0 = f.g.position.y + 0.040 + 0.108 * f.plein, h = Math.max(0.01, p1.y - y0); jet.position.set((p1.x + f.g.position.x) / 2, (p1.y + y0) / 2, (p1.z + f.g.position.z) / 2); jet.scale.set(1, h, 1); jet.rotation.z = Math.atan2(p1.x - f.g.position.x, h) * -1; if (e.son !== k) { e.son = k; son("verse"); } }
      for (const f of F) { f.ecume = Math.max(0, f.ecume - dt * (jet.visible ? 0 : 0.30)); }
      /* sa flûte dans sa main ; la nôtre, au bout de notre bras, en bas à droite de ce qu'on voit */
      const sienne = e.n === 1 ? part(T, TEMPS.leve - 0.25, TEMPS.leve) : e.n === 2 ? 1 - part(T, TRINQUE.pose - 0.35, TRINQUE.pose) : 0, boit = e.n === 2 ? part(T, TRINQUE.choc + 0.5, TRINQUE.bouche) * (1 - part(T, TRINQUE.bu - 0.2, TRINQUE.bu + 0.3)) : 0;
      F[0].g.position.set(entre(F[0].x0, main.x, sienne), entre(top + 0.055, main.y, sienne), entre(F[0].z0, main.z, sienne)); F[0].g.rotation.set(-0.95 * boit, 0, 0.05 * sienne);
      const no = e.n === 2 ? part(T, 0, TRINQUE.choc) * (1 - part(T, TRINQUE.bu + 0.1, TRINQUE.pose)) : 0, vers = e.n === 2 ? part(T, TRINQUE.choc + 0.35, TRINQUE.bouche) : 0;
      if (no > 0 && cam) { p1.copy(F[0].g.position).add(p2.set(0.046, -0.01, 0.052)); p2.set(0.05, -0.17, -0.27).applyMatrix4(cam.matrixWorld); root.worldToLocal(p2); p1.lerp(p2, vers); } else p1.set(F[1].x0, top + 0.055, F[1].z0);
      F[1].g.position.set(entre(F[1].x0, p1.x, no), entre(top + 0.055, p1.y, no) + Math.sin(no * Math.PI) * 0.04, entre(F[1].z0, p1.z, no)); F[1].g.rotation.set(0.75 * vers * no, 0, -0.06 * no);
      if (e.n === 2) { if (!e.choc && T >= TRINQUE.choc) { e.choc = true; p2.copy(F[0].g.position); p2.y += 0.15; p2.x += 0.02; gicle(p2, 8, 0.30); lampe.position.copy(p2); lampe.intensity = 1.6; son("tchin"); } if (boit > 0.6) { for (const f of F) f.plein = Math.max(0.16, f.plein - dt * 0.75); } }
      lampe.intensity *= Math.exp(-dt * 5); for (const f of F) remplit(f, t);
      for (const q of gouttes) { q.t += dt; q.m.visible = q.t < 0.9; if (q.m.visible) { q.v.y -= 3.4 * dt; q.m.position.addScaledVector(q.v, dt); if (q.m.position.y < top + 0.004) { q.m.position.y = top + 0.004; q.v.set(0, 0, 0); } } }
    },
  };
}
