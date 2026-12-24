/* =============================================================================
   maquettePiscine.js — LA MAQUETTE DE LA PISCINE SUR LE BUREAU DU MAIRE (2026-12-24).
   -----------------------------------------------------------------------------
   Guillaume : « discussion avec le maire qui permet de décider ce qu'on veut faire de la piscine ». On ne décide pas d'un bâtiment sur une liste :
   on le regarde. La maquette est le bâtiment de la ville en petit (mêmes volumes, mêmes couleurs que `tools/blender/piscine.py`), et elle répond à
   chaque choix : la peinture passe d'une palette à l'autre, une bâche tombe sur ce qui ne sera pas prêt, l'équipement de la vocation se pose sur le
   socle, les fenêtres s'allument si l'on garde les portes ouvertes la nuit, le nom s'écrit sur la plaque.
   ⚠️ Une seule règle : `vers(cible)` dit ce qu'on veut, `pas(dt, t)` y glisse. Rien ne saute, et la boucle de `MaireScene.js` ne sait rien de tout ça.
   ⚠️ TOUT CE QUI SE CRÉE ICI VA DANS `junk` (géométries, matières, textures) : c'est `buildOffice().dispose()` qui le libère.
   L'unité `U` : une case de la ville. Repère : x vers l'est, z vers nous (0 : le pied de la façade), y vers le haut.
   ========================================================================== */
const U = 0.0232, W = 26 * U;
/* Les rôles et leurs couleurs, dans les trois palettes (`COULEURS` de `piscineProjet.js`). */
const TEINTES = {
  "":     { mur: 0xf1e4c8, haut: 0xfbf2dc, bande: 0x2f8f8d, socle: 0x2a7f86, or: 0xd9a23c, tube: 0xe8742c, joint: 0xb9541c, cadre: 0x1d5a66, pont: 0xc98f56, lettre: 0xb52a22, toile: 0xd8392d, auvent: 0x2fb7a8 },
  corail: { mur: 0xf2c4b0, haut: 0xfbdccb, bande: 0x5fb79c, socle: 0x3d9c86, or: 0xeab05a, tube: 0xee7f92, joint: 0xc95a72, cadre: 0x2f6e62, pont: 0xd8a878, lettre: 0xd8335a, toile: 0xe2566a, auvent: 0xff8fb0 },
  minuit: { mur: 0xe4eaf1, haut: 0xf6f9fc, bande: 0x2a4c8c, socle: 0x264d92, or: 0xe3b04a, tube: 0xc9362f, joint: 0x962420, cadre: 0x182a54, pont: 0xc78a52, lettre: 0xe6aa32, toile: 0xe6aa32, auvent: 0x57d6e0 },
};
const lisse = (t) => t * t * (3 - 2 * t), borne = (v) => Math.max(0, Math.min(1, v));

export function buildMaquette(THREE, junk, opts) {
  const o = opts || {}, G = (g) => { junk.push(g); return g; }, mats = {}, T0 = TEINTES[o.pal || ""] || TEINTES[""];
  /* ⚠️ LES COULEURS SONT ÉCRITES COMME ON LES VOIT, et la sortie du bureau est en sRGB : sans la conversion, elles sortaient délavées d'un tiers. */
  const lin = (c) => new THREE.Color(c).convertSRGBToLinear(), mat = (c, x) => G(new THREE.MeshPhongMaterial({ shininess: 38, specular: 0x1c1c1c, ...(x || {}), color: lin(c), emissive: lin((x && x.emissive) || 0) }));
  for (const k of Object.keys(T0)) mats[k] = mat(T0[k], k === "or" ? { shininess: 90, specular: 0x8a6a2a } : k === "tube" ? { shininess: 110, specular: 0x888888 } : null);
  const M = mats, blanc = mat(0xf6f2e6), noir = mat(0x2b2a2c), acier = mat(0x8c98a2, { shininess: 80 }), herbe = mat(0x6f9a4a, { shininess: 4 }), noyer = mat(0x4a2e1c, { shininess: 60 }), laiton = mat(0xc89b3e, { shininess: 100, specular: 0x9a7a3a });
  const verre = mat(0xbfe9ee, { transparent: true, opacity: 0.30, shininess: 140, specular: 0xffffff, depthWrite: false, side: THREE.DoubleSide }), vitre = mat(0x2a4a58, { shininess: 130, specular: 0x99bbcc, emissive: 0xffc870, emissiveIntensity: 0 });
  const eau = mat(0x35c3cf, { shininess: 160, specular: 0xffffff, emissive: 0x22b8d0, emissiveIntensity: 0.10 }), feuille = mat(0x4f9a4a), tronc = mat(0x8a6640), bache = mat(0x3f7fae, { shininess: 14, side: THREE.DoubleSide }), jaune = mat(0xf2b632), rouge = mat(0xc8402e), pierre = mat(0x6d7078, { shininess: 10 });
  const pose = (m, p, x, y, z, rx, ry, rz) => { m.position.set(x || 0, y || 0, z || 0); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); p.add(m); return m; };
  const box = (p, m, w, h, d, x, y, z, rx, ry, rz) => pose(new THREE.Mesh(G(new THREE.BoxGeometry(w, h, d)), m), p, x, y + h / 2, z, rx, ry, rz);     // `y` : le DESSOUS de la boîte
  const cyl = (p, m, r0, r1, h, x, y, z, seg, rx, ry, rz) => pose(new THREE.Mesh(G(new THREE.CylinderGeometry(r0, r1, h, seg || 14)), m), p, x, y + h / 2, z, rx, ry, rz);
  const sph = (p, m, r, x, y, z, seg) => pose(new THREE.Mesh(G(new THREE.SphereGeometry(r, seg || 12, (seg || 12) / 2 + 1)), m), p, x, y, z);
  const grp = (p, x, y, z) => pose(new THREE.Group(), p, x, y, z);
  const toile = (w, h, peint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; peint(c.getContext("2d"), w, h); const t = G(new THREE.CanvasTexture(c)); t.anisotropy = 4; t.encoding = THREE.sRGBEncoding; return t; };

  const root = new THREE.Group(), LB = W + 5.2 * U, PB = 11.5 * U;
  /* ── LE SOCLE : le noyer, le gazon, le parvis en vagues, la plaque de laiton ── */
  const ombre = toile(128, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2); r.addColorStop(0, "rgba(0,0,0,.62)"); r.addColorStop(0.72, "rgba(0,0,0,.40)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.setTransform(1, 0, 0, h / w, 0, 0); g.translate(0, 0); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  pose(new THREE.Mesh(G(new THREE.PlaneGeometry(LB * 1.24, PB * 1.42)), G(new THREE.MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false }))), root, 0, 0.0045, 0, -Math.PI / 2);
  box(root, noyer, LB, 0.022, PB, 0, 0, 0); box(root, laiton, LB + 0.006, 0.0035, PB + 0.006, 0, 0.0085, 0); box(root, herbe, LB - 0.02, 0.004, PB - 0.02, 0, 0.022, 0);
  const S = 0.026, B = grp(root, -W / 2 - 1.1 * U, S, 1.4 * U);                   // le bâtiment : son coin sud-ouest
  const vagues = toile(192, 128, (g, w, h) => { g.fillStyle = "#e4d8bc"; g.fillRect(0, 0, w, h); g.strokeStyle = "#4a9294"; g.lineWidth = 9; for (let k = -1; k < 8; k++) { g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, k * 20 + Math.sin(x / 15) * 6); g.stroke(); } g.strokeStyle = "#c99a42"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); });
  pose(new THREE.Mesh(G(new THREE.PlaneGeometry(6.4 * U, 3.0 * U)), mat(0xffffff, { map: vagues, shininess: 8 })), B, 11.1 * U, 0.0008, 2.25 * U, -Math.PI / 2);
  const cNom = document.createElement("canvas"); cNom.width = 512; cNom.height = 72; const tNom = G(new THREE.CanvasTexture(cNom)); tNom.encoding = THREE.sRGBEncoding;
  pose(new THREE.Mesh(G(new THREE.PlaneGeometry(0.235, 0.033)), mat(0xd8d8d8, { map: tNom, shininess: 8, specular: 0x0a0a0a })), root, 0, 0.0255, PB / 2 - 0.0045, -0.95);
  let nomEcrit = null;
  const ecrire = (n) => {
    if (n === nomEcrit) return; nomEcrit = n; const g = cNom.getContext("2d"), q = g.createLinearGradient(0, 0, 512, 72); q.addColorStop(0, "#b98c36"); q.addColorStop(0.45, "#e9c878"); q.addColorStop(1, "#b0832f"); g.fillStyle = q; g.fillRect(0, 0, 512, 72);
    g.strokeStyle = "#7d5a1c"; g.lineWidth = 4; g.strokeRect(5, 5, 502, 62); g.fillStyle = "#33240e"; g.textAlign = "center"; g.textBaseline = "middle"; let s = 40; do { g.font = `600 ${s}px Futura, "Century Gothic", "Trebuchet MS", sans-serif`; s -= 2; } while (g.measureText(n).width > 470 && s > 14); g.fillText(n, 256, 39); tNom.needsUpdate = true;
  };

  /* ── LE PAQUEBOT (l'ouest) : des tranches du même contour arrondi, empilées ── */
  const LP = 9.0 * U, PP0 = 6.6 * U, RP = 2.7 * U;
  const tranche = (m, y, h, plus) => {
    const e = plus * U, s = new THREE.Shape(), x0 = -e, y0 = -e, x1 = LP, y1 = PP0, r = RP + e; s.moveTo(x0 + r, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
    const g = G(new THREE.ExtrudeGeometry(s, { depth: h * U, bevelEnabled: false, curveSegments: 14 })); g.rotateX(-Math.PI / 2); return pose(new THREE.Mesh(g, m), B, 0, y * U, 0);
  };
  tranche(M.socle, 0, 0.85, 0.10); tranche(M.or, 0.85, 0.10, 0.14); tranche(M.mur, 0.95, 0.65, 0.05); tranche(vitre, 1.60, 1.0, -0.06); tranche(M.mur, 2.60, 0.28, 0.07); tranche(M.bande, 2.88, 0.42, 0.10); tranche(M.or, 3.30, 0.08, 0.15); tranche(M.mur, 3.38, 0.34, 0.07); tranche(vitre, 3.72, 0.85, -0.06); tranche(M.bande, 4.57, 0.16, 0.10); tranche(M.haut, 4.73, 0.85, 0.12); tranche(M.pont, 5.58, 0.06, -0.12);
  // les montants des deux rangées de fenêtres, le long du droit puis de l'arrondi
  const long = (d, e) => { const L1 = LP - RP, arc = RP * Math.PI / 2, r = RP + e; if (d < L1) return [LP - d, e, 0]; if (d < L1 + arc) { const a = ((d - L1) / arc) * Math.PI / 2; return [RP - Math.sin(a) * r, -RP + Math.cos(a) * r, a]; } return [-e, -RP - (d - L1 - arc), Math.PI / 2]; };
  const TOUR = LP - RP + RP * Math.PI / 2 + PP0 - RP;
  for (let k = 0; k < 23; k++) { const [x, z, a] = long(0.4 * U + (k / 22) * (TOUR - 0.8 * U), 0.02 * U); box(B, M.haut, 0.10 * U, 1.0 * U, 0.10 * U, x, 1.60 * U, z, 0, -a); if (k % 2 === 0) box(B, M.haut, 0.42 * U, 0.85 * U, 0.10 * U, x, 3.72 * U, z, 0, -a); else box(B, M.haut, 0.08 * U, 0.85 * U, 0.08 * U, x, 3.72 * U, z, 0, -a); }
  // le bastingage du pont
  const main = [], bas = []; for (let k = 0; k <= 40; k++) { const [x, z] = long((k / 40) * TOUR, -0.05 * U); main.push(new THREE.Vector3(x, 6.42 * U, z)); bas.push(new THREE.Vector3(x, 6.05 * U, z)); if (k % 2 === 0) cyl(B, blanc, 0.045 * U, 0.045 * U, 0.86 * U, x, 5.58 * U, z, 6); }
  for (const c of [main, bas]) pose(new THREE.Mesh(G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 60, 0.05 * U, 5, false)), blanc), B);
  // le pont : la cheminée, les manches à air, le parasol, les transats
  const ch = grp(B, 6.9 * U, 5.5 * U, -4.2 * U); ch.rotation.z = -0.12; cyl(ch, M.bande, 0.92 * U, 0.98 * U, 0.35 * U, 0, 0, 0, 20); cyl(ch, M.haut, 0.70 * U, 0.80 * U, 1.9 * U, 0, 0.3 * U, 0, 20); cyl(ch, M.or, 0.72 * U, 0.72 * U, 0.8 * U, 0, 2.0 * U, 0, 20); cyl(ch, M.haut, 0.68 * U, 0.70 * U, 0.4 * U, 0, 2.8 * U, 0, 20); cyl(ch, noir, 0.70 * U, 0.68 * U, 0.55 * U, 0, 3.2 * U, 0, 20);
  for (const [x, z] of [[1.7, -4.6], [4.5, -5.2]]) { cyl(B, M.haut, 0.20 * U, 0.20 * U, 0.8 * U, x * U, 5.6 * U, z * U, 10); const b = grp(B, x * U, 6.5 * U, z * U); b.rotation.x = 0.5; cyl(b, M.haut, 0.36 * U, 0.20 * U, 0.4 * U, 0, -0.2 * U, 0, 12); cyl(b, M.or, 0.30 * U, 0.30 * U, 0.03 * U, 0, 0.19 * U, 0, 12); }
  cyl(B, blanc, 0.05 * U, 0.05 * U, 1.1 * U, 4.3 * U, 5.6 * U, -2.5 * U, 6);
  for (let k = 0; k < 8; k++) pose(new THREE.Mesh(G(new THREE.CylinderGeometry(0, 0.95 * U, 0.42 * U, 3, 1, true, (k / 8) * Math.PI * 2, Math.PI / 4)), k % 2 ? M.toile : blanc), B, 4.3 * U, 6.85 * U, -2.5 * U);
  for (const [x, z, m] of [[2.4, -2.2, M.toile], [3.3, -1.9, M.bande], [5.4, -2.0, M.toile]]) { box(B, blanc, 0.42 * U, 0.16 * U, 1.0 * U, x * U, 5.62 * U, z * U); box(B, m, 0.36 * U, 0.05 * U, 0.7 * U, x * U, 5.78 * U, (z + 0.12) * U); box(B, m, 0.36 * U, 0.05 * U, 0.42 * U, x * U, 5.86 * U, (z - 0.40) * U, 0.7); }

  /* ── LA TOUR : pilastres d'or, pavés de verre, horloge à l'heure du jeu, auvent, enseigne, plongeur ── */
  const TX = 11.1 * U, TL = 4.4 * U, TP = 5.0 * U, TZ = -TP / 2 + 0.45 * U; box(B, M.socle, TL + 0.1 * U, 0.85 * U, TP + 0.1 * U, TX, 0, TZ); box(B, M.mur, TL, 7.5 * U, TP, TX, 0.85 * U, TZ); box(B, M.bande, TL + 0.3 * U, 0.55 * U, TP + 0.3 * U, TX, 8.35 * U, TZ); box(B, M.haut, TL - 0.4 * U, 0.6 * U, TP - 0.4 * U, TX, 8.9 * U, TZ); box(B, M.or, TL - 1.0 * U, 0.35 * U, TP - 1.0 * U, TX, 9.5 * U, TZ);
  const AV = 0.47 * U; for (const x of [-1.55, -0.52, 0.52, 1.55]) box(B, M.or, 0.12 * U, (Math.abs(x) > 1 ? 6.0 : 4.2) * U, 0.16 * U, TX + x * U, 2.6 * U, AV + 0.02 * U);
  const pave = mat(0x8fd6d6, { shininess: 120, specular: 0xffffff, emissive: 0x7fe0e6, emissiveIntensity: 0 }); for (const x of [-1.03, 0, 1.03]) box(B, pave, 0.62 * U, 2.6 * U, 0.10 * U, TX + x * U, 3.9 * U, AV);
  const cad = grp(B, TX, 7.35 * U, AV + 0.10 * U); cyl(cad, M.or, 0.80 * U, 0.80 * U, 0.14 * U, 0, -0.07 * U, 0, 24, Math.PI / 2); const face = cyl(cad, blanc, 0.66 * U, 0.66 * U, 0.05 * U, 0, 0, 0.09 * U, 24, Math.PI / 2); face.position.y = 0;
  const aig = [[0.32, 0.09], [0.50, 0.06]].map(([l, e]) => { const q = grp(cad, 0, 0, 0.14 * U); box(q, noir, e * U, l * U, 0.03 * U, 0, -0.06 * U, 0); return q; });
  const auvent = (m, r, y, h) => { const g = G(new THREE.CylinderGeometry(r * U, r * U, h * U, 28, 1, false, -Math.PI / 2, Math.PI)); const q = pose(new THREE.Mesh(g, m), B, TX, (y + h / 2) * U, AV); q.scale.set(1, 1, 0.52); return q; };
  auvent(M.haut, 2.25, 2.62, 0.22); auvent(M.auvent, 2.32, 2.50, 0.12); auvent(M.bande, 1.95, 2.84, 0.10);
  const tEns = toile(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = 'bold 50px Futura, "Century Gothic", "Trebuchet MS", sans-serif'; g.fillText("PISCINE", w / 2, h / 2 + 2); });
  const lettres = G(new THREE.MeshPhongMaterial({ color: lin(T0.lettre), map: tEns, transparent: true, alphaTest: 0.35, emissive: lin(T0.lettre), emissiveIntensity: 0.12, side: THREE.DoubleSide })); mats.lettre = lettres;
  for (const d of [0, 0.05]) pose(new THREE.Mesh(G(new THREE.PlaneGeometry(3.9 * U, 0.95 * U)), lettres), B, TX, 3.32 * U, AV + (1.0 + d) * U);
  for (const x of [-1.9, 1.9]) cyl(B, M.or, 0.09 * U, 0.09 * U, 2.6 * U, TX + x * U, 0, 1.35 * U, 8);
  for (let k = 0; k < 4; k++) { box(B, M.cadre, 0.66 * U, 1.75 * U, 0.10 * U, TX + (k - 1.5) * 0.74 * U, 0.55 * U, AV + 0.02 * U); cyl(B, vitre, 0.19 * U, 0.19 * U, 0.06 * U, TX + (k - 1.5) * 0.74 * U, 1.55 * U - 0.03 * U, AV + 0.09 * U, 14, Math.PI / 2); }
  for (let k = 0; k < 3; k++) box(B, blanc, (5.0 - k * 0.35) * U, 0.18 * U, (1.5 - k * 0.4) * U, TX, k * 0.18 * U, AV + (0.75 - k * 0.2) * U);
  // le plongeur, en laiton, au-dessus de sa vague
  const pl = grp(B, TX, 9.85 * U, TZ); cyl(pl, acier, 0.05 * U, 0.05 * U, 1.9 * U, 0, 0, 0, 6); const corps = grp(pl, 0, 2.0 * U, 0); corps.rotation.z = -2.25;      // la tête en bas à droite, comme sur le toit de la vraie
  const membre = (a, y, l, r0, r1, m, z) => { const q = grp(corps, 0, y, 0); q.rotation.z = a; cyl(q, m, r1 * U, r0 * U, l * U, 0, 0, (z || 0) * U, 8); };
  for (const z of [-0.09, 0.09]) { membre(Math.PI - 0.55, -0.30 * U, 1.25, 0.13, 0.07, M.or, z); membre(-0.18, 0.32 * U, 1.15, 0.08, 0.05, M.or, z * 1.4); }
  cyl(corps, M.bande, 0.23 * U, 0.17 * U, 0.75 * U, 0, -0.38 * U, 0, 10); sph(corps, M.or, 0.20 * U, 0.02 * U, 0.55 * U, 0);
  pose(new THREE.Mesh(G(new THREE.TorusGeometry(0.7 * U, 0.10 * U, 6, 18, Math.PI)), M.auvent), pl, 0.1 * U, 0.05 * U, 0);

  /* ── LA HALLE (l'est) : le bassin, les palmiers, le verre et sa voûte ── */
  const HX0 = 13.35 * U, HL = 12.45 * U, HP = 6.2 * U, HXc = HX0 + HL / 2, HZ = -HP / 2 + 0.1 * U;
  box(B, M.socle, HL, 0.85 * U, HP, HXc, 0, HZ); box(B, M.haut, HL - 0.2 * U, 0.06 * U, HP - 0.2 * U, HXc, 0.85 * U, HZ); const bassin = box(B, eau, HL - 1.9 * U, 0.05 * U, HP - 2.2 * U, HXc, 0.93 * U, HZ - 0.25 * U);
  for (let k = 1; k < 4; k++) box(B, M.toile, HL - 2.0 * U, 0.05 * U, 0.05 * U, HXc, 0.97 * U, HZ - 0.25 * U + (k - 2) * 0.95 * U);
  for (let k = 0; k <= 6; k++) { const x = HX0 + 0.12 * U + (k / 6) * (HL - 0.24 * U); for (const z of [0.08 * U, -HP + 0.12 * U]) { box(B, M.haut, 0.34 * U, 3.75 * U, 0.30 * U, x, 0.85 * U, z); if (z > 0) box(B, M.or, 0.13 * U, 3.6 * U, 0.06 * U, x, 0.9 * U, z + 0.18 * U); } }
  for (const z of [0.08 * U, -HP + 0.12 * U]) { box(B, M.bande, HL, 0.55 * U, 0.26 * U, HXc, 3.75 * U, z); box(B, M.haut, HL + 0.1 * U, 0.30 * U, 0.42 * U, HXc, 4.3 * U, z); if (z > 0) { box(B, M.or, HL, 0.07 * U, 0.06 * U, HXc, 4.0 * U, z + 0.16 * U); box(B, verre, HL, 2.9 * U, 0.03 * U, HXc, 0.85 * U, z); } }
  for (let k = 0; k < 18; k++) box(B, M.cadre, 0.05 * U, 2.9 * U, 0.05 * U, HX0 + ((k + 0.5) / 18) * HL, 0.85 * U, 0.08 * U); box(B, M.cadre, HL, 0.06 * U, 0.05 * U, HXc, 2.4 * U, 0.08 * U);
  const RV = HP / 2 - 0.05 * U, voute = grp(B, HXc, 4.55 * U, HZ), KV = 1.08; { const g = G(new THREE.CylinderGeometry(RV, RV, HL, 26, 1, true, -Math.PI / 2, Math.PI)); g.rotateZ(Math.PI / 2); g.rotateX(0); const v = pose(new THREE.Mesh(g, verre), voute); v.rotation.x = 0; voute.scale.y = KV; voute.userData.v = v; }
  for (let k = 0; k <= 12; k++) { const a = pose(new THREE.Mesh(G(new THREE.TorusGeometry(RV, 0.06 * U, 5, 24, Math.PI)), blanc), voute, -HL / 2 + (k / 12) * HL, 0, 0); a.rotation.y = Math.PI / 2; }
  for (const a of [0.18, 0.34, 0.5, 0.66, 0.82]) box(voute, a === 0.5 ? M.or : blanc, HL, (a === 0.5 ? 0.16 : 0.07) * U, (a === 0.5 ? 0.16 : 0.07) * U, 0, Math.sin(a * Math.PI) * RV - 0.03 * U, Math.cos(a * Math.PI) * RV);
  for (const x of [HX0, HX0 + HL]) { const s = new THREE.Shape(); s.absarc(0, 0, RV + 0.12 * U, 0, Math.PI, false); s.lineTo(-RV - 0.12 * U, 0); const g = G(new THREE.ExtrudeGeometry(s, { depth: 0.16 * U, bevelEnabled: false, curveSegments: 20 })); g.rotateY(Math.PI / 2); const q = pose(new THREE.Mesh(g, x === HX0 ? M.mur : verre), voute, x - HXc - 0.08 * U, 0, 0); q.scale.set(1, 1, 1); }
  box(B, M.mur, 0.18 * U, 3.7 * U, HP, HX0 + HL, 0.85 * U, HZ);
  const palmes = []; for (const [x, z, h] of [[2.0, -4.9, 4.0], [5.0, -5.2, 3.5], [8.0, -4.9, 4.4], [10.9, -5.0, 3.7], [3.4, -1.0, 2.0], [9.6, -0.9, 2.1]]) {
    const p = grp(B, HX0 + x * U, 0.9 * U, z * U); cyl(p, tronc, 0.09 * U, 0.14 * U, h * U, 0, 0, 0, 7); const c = grp(p, 0, h * U, 0); palmes.push(c);
    for (let k = 0; k < 8; k++) { const b = grp(c, 0, 0, 0); b.rotation.y = (k / 8) * Math.PI * 2 + x; const f = pose(new THREE.Mesh(G(new THREE.ConeGeometry(0.26 * U, 1.25 * U, 4)), feuille), b, 0.52 * U, -0.10 * U, 0, 0, 0, -1.95); f.scale.z = 0.35; }
  }

  /* ── LE TOBOGGAN : il sort du mur, fait un tour et demi, revient dans le bassin ── */
  const V = (x, y, z) => new THREE.Vector3((HX0 + HL) + x * U, y * U, z * U), TB = grp(B, 0, 0, 0);
  const courbe = new THREE.CatmullRomCurve3([V(-0.4, 6.0, -4.6), V(0.7, 5.9, -4.5), V(2.0, 5.4, -3.7), V(2.7, 4.6, -2.3), V(2.4, 3.8, -0.9), V(1.4, 3.2, -0.2), V(0.6, 2.8, -0.9), V(0.7, 2.5, -2.1), V(1.7, 2.1, -2.7), V(1.6, 1.8, -3.6), V(0.5, 1.6, -3.9), V(-0.5, 1.5, -3.9)]);
  pose(new THREE.Mesh(G(new THREE.TubeGeometry(courbe, 96, 0.50 * U, 12, false)), M.tube), TB);
  for (let k = 1; k < 15; k++) { const u = k / 15, p = courbe.getPointAt(u), d = courbe.getTangentAt(u), r = pose(new THREE.Mesh(G(new THREE.TorusGeometry(0.52 * U, 0.05 * U, 5, 16)), M.joint), TB, p.x, p.y, p.z); r.lookAt(p.clone().add(d).add(new THREE.Vector3())); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize()); }
  for (const [x, z, h] of [[2.6, -2.6, 4.1], [1.6, 0.1, 2.8], [2.1, -4.0, 4.9], [1.9, -3.1, 1.6]]) { cyl(TB, acier, 0.09 * U, 0.09 * U, h * U, (HX0 + HL) + x * U, 0, z * U, 8); box(TB, blanc, 0.42 * U, 0.12 * U, 0.42 * U, (HX0 + HL) + x * U, 0, z * U); }

  /* ── CE QUI N'EST PAS PRÊT : une bâche, un panneau de chantier. `k` : 0 rien, 1 en place ── */
  const drape = (w, d, h, x, z, y0) => {
    const g = G(new THREE.PlaneGeometry(w * U, d * U, 26, 16)), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i) / (w * U) + 0.5, b = P.getY(i) / (d * U) + 0.5, bord = Math.min(a, 1 - a, b, 1 - b), m = lisse(borne(bord / 0.24)); P.setZ(i, (h * m + 0.16 * Math.sin(a * 17 + b * 6) * m + 0.12 * Math.sin(b * 21 - a * 5) * (0.4 + m)) * U); }
    g.rotateX(-Math.PI / 2); g.computeVertexNormals(); const q = grp(B, x * U, y0 * U, z * U); pose(new THREE.Mesh(g, bache), q); return q;
  };
  const losange = (p, x, y, z) => { const q = grp(p, x, y, z); cyl(q, acier, 0.05 * U, 0.05 * U, 0.9 * U, 0, 0, 0, 6); const c = box(q, jaune, 0.72 * U, 0.72 * U, 0.06 * U, 0, 0.75 * U, 0); c.rotation.z = Math.PI / 4; const c2 = box(q, noir, 0.10 * U, 0.34 * U, 0.03 * U, 0, 1.0 * U, 0.045 * U); c2.rotation.z = 0; return q; };
  const barriere = (p, x, y, z, l, ry) => { const q = grp(p, x, y, z); q.rotation.y = ry || 0; for (let k = 0; k < 6; k++) box(q, k % 2 ? blanc : rouge, (l / 6) * U, 0.28 * U, 0.08 * U, ((k + 0.5) / 6 - 0.5) * l * U, 0.55 * U, 0); for (const s of [-1, 1]) box(q, acier, 0.08 * U, 0.9 * U, 0.08 * U, s * (l / 2 - 0.2) * U, 0, 0); return q; };
  const TRAV = { thermes: [drape(6.4, 5.4, 1.35, 4.6, -3.3, 5.62)], tobo: [drape(5.4, 7.4, 6.7, 26 - 0.2 + 1.9, -2.3, 0.04)], tour: [] };
  { const q = grp(B, 0, 0, 0); losange(q, 1.7 * U, 5.62 * U, -0.7 * U); barriere(q, 5.0 * U, 5.62 * U, -0.55 * U, 3.0); TRAV.thermes.push(q); }
  { const q = grp(B, 0, 0, 0); barriere(q, HX0 + HL + 1.5 * U, 0, 1.15 * U, 3.0); losange(q, HX0 + HL + 0.1 * U, 0, 1.7 * U); TRAV.tobo.push(q); }
  { const q = grp(B, 0, 0, 0); for (const [x, z] of [[-1.1, 0.75], [1.1, 0.75], [-1.1, -0.75], [1.1, -0.75]]) cyl(q, jaune, 0.05 * U, 0.05 * U, 4.6 * U, HX0 + HL - 2.6 * U + x * U, 0.95 * U, HZ + z * U - 0.9 * U, 5); for (const y of [2.0, 3.4, 4.8]) box(q, M.pont, 2.6 * U, 0.07 * U, 1.8 * U, HX0 + HL - 2.6 * U, y * U, HZ - 0.9 * U); losange(q, HX0 + HL - 2.6 * U, 0, 1.6 * U); TRAV.tour.push(q); }
  const plongeoir = grp(B, HX0 + HL - 2.6 * U, 0.95 * U, HZ - 1.9 * U); cyl(plongeoir, M.haut, 0.22 * U, 0.26 * U, 3.6 * U, 0, 0, 0, 10); box(plongeoir, M.toile, 0.7 * U, 0.10 * U, 1.9 * U, 0, 3.6 * U, 0.7 * U); box(plongeoir, M.toile, 0.5 * U, 0.08 * U, 1.7 * U, -0.6 * U, 1.7 * U, 0.6 * U);

  /* ── L'ÉQUIPEMENT DE LA VOCATION, en petit, sur le gazon du socle ── */
  const EX = 5.0 * U, EZ = 3.0 * U, EQ = {};
  { const q = EQ.sport = grp(B, EX, 0, EZ); for (const [x, h, w] of [[0, 1.15, 1.2], [-1.2, 0.8, 1.2], [1.2, 0.55, 1.2]]) { box(q, blanc, w * U, h * U, 1.1 * U, x * U, 0, 0); box(q, M.bande, w * U, 0.10 * U, 1.12 * U, x * U, h * U, 0); }
    const c = q.userData.coupe = grp(q, 0, 1.25 * U, 0); cyl(c, laiton, 0.30 * U, 0.34 * U, 0.16 * U, 0, 0, 0, 12); cyl(c, laiton, 0.08 * U, 0.12 * U, 0.4 * U, 0, 0.16 * U, 0, 8); cyl(c, laiton, 0.44 * U, 0.16 * U, 0.7 * U, 0, 0.52 * U, 0, 16); for (const s of [-1, 1]) pose(new THREE.Mesh(G(new THREE.TorusGeometry(0.20 * U, 0.05 * U, 5, 12)), laiton), c, s * 0.46 * U, 0.92 * U, 0); }
  { const q = EQ.famille = grp(B, EX, 0, EZ); cyl(q, eau, 1.25 * U, 1.25 * U, 0.08 * U, 0.15 * U, 0, 0, 22); for (const s of [-1, 1]) cyl(q, M.or, 0.09 * U, 0.09 * U, 2.7 * U, s * 1.0 * U, 0, 0, 8); box(q, M.or, 2.1 * U, 0.12 * U, 0.12 * U, 0, 2.65 * U, 0);
    const s = q.userData.seau = grp(q, 0, 1.95 * U, 0); cyl(s, M.toile, 0.62 * U, 0.46 * U, 0.95 * U, 0, -0.45 * U, 0, 18); cyl(s, eau, 0.55 * U, 0.55 * U, 0.03 * U, 0, 0.46 * U, 0, 18); q.userData.flot = box(q, eau, 0.62 * U, 1.9 * U, 0.16 * U, 0, 0.05 * U, 0.72 * U); }
  { const q = EQ.thermes = grp(B, EX, 0, EZ); for (const [x, z] of [[-0.75, 0], [0.95, 0.1]]) { const p = sph(q, pierre, 0.62 * U, x * U, 0.24 * U, z * U, 16); p.scale.set(1.15, 0.52, 0.80); } const l = q.userData.lueur = mat(0xffb060, { emissive: 0xff9a40, emissiveIntensity: 0.9 }); for (const x of [-1.8, 0.1, 1.9]) { box(q, noir, 0.24 * U, 0.42 * U, 0.24 * U, x * U, 0, 0.7 * U); box(q, l, 0.17 * U, 0.26 * U, 0.26 * U, x * U, 0.08 * U, 0.7 * U); }
    q.userData.vap = [0, 1, 2, 3, 4, 5].map((k) => { const m = G(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); const s = pose(new THREE.Mesh(G(new THREE.SphereGeometry(0.30 * U, 10, 8)), m), q, (k % 2 ? 0.95 : -0.75) * U, 0.5 * U, 0); s.userData.k = k; return s; }); }
  // l'entrée payante : une petite pile de pièces devant la porte
  const pieces = [0, 1, 2, 3, 4].map((k) => { const q = grp(B, 14.9 * U, k * 0.13 * U, 2.6 * U); cyl(q, laiton, 0.42 * U, 0.42 * U, 0.12 * U, 0, 0, 0, 18); return q; });

  /* ── LE DRAP qui la couvre avant qu'on en parle : il se soulève, une fois ── */
  const drap = (() => { const w = LB * 1.15, d = PB * 1.34, g = G(new THREE.PlaneGeometry(w, d, 44, 26)), P = g.attributes.position, base = new Float32Array(P.count);
    const cloche = (v, r, e) => lisse(borne((r - Math.abs(v)) / e));     // un plateau de demi-largeur `r`, au bord doux de `e`
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = -P.getY(i), xb = x - B.position.x, zb = z - B.position.z, bord = Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(z)), m = lisse(borne(bord / 0.034));
      const h = 0.175 * cloche(xb - 14.0 * U, 17.6 * U, 0.045) * cloche(zb + 3.0 * U, 6.3 * U, 0.05) + 0.135 * cloche(xb - 10.2 * U, 6.4 * U, 0.075) * cloche(zb + 2.6 * U, 5.4 * U, 0.075), pli = 1 - borne(h / 0.2);
      base[i] = 0.004 + (S + 0.008 + h) * m + (0.003 + 0.006 * pli) * Math.sin(x * 58 + z * 34) * m + 0.004 * pli * Math.sin(z * 96 - x * 26); P.setZ(i, base[i]); }
    g.rotateX(-Math.PI / 2); g.computeVertexNormals(); const m = G(new THREE.MeshPhongMaterial({ color: lin(0xb9a98c), shininess: 6, specular: 0x0a0a0a, side: THREE.DoubleSide, transparent: true })), q = pose(new THREE.Mesh(g, m), root); q.userData = { g, base, m }; q.visible = !!o.drap; return q; })();

  /* ── VERS QUOI ON GLISSE ── */
  const E = { pal: o.pal || "", fermes: [], equip: null, nuit: false, prix: 0, nom: "", drap: !!o.drap }, K = { thermes: 0, tour: 0, tobo: 0, sport: 0, famille: 0, thermesEq: 0, nuit: 0, prix: 0, drap: o.drap ? 0 : 1 }, tmp = new THREE.Color();
  const vers = (c) => { Object.assign(E, c || {}); };
  const rebond = (k) => (k <= 0 ? 0.0001 : k >= 1 ? 1 : 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2);     // il dépasse un peu, puis se cale
  function pas(dt, t, min) {
    const T = TEINTES[E.pal] || TEINTES[""], f = 1 - Math.exp(-dt * 4.2); for (const k of Object.keys(T)) { tmp.setHex(T[k]).convertSRGBToLinear(); mats[k].color.lerp(tmp, f); } lettres.emissive.lerp(tmp.setHex(T.lettre).convertSRGBToLinear(), f);
    const va = (k, but, v) => { K[k] += Math.max(-dt * v, Math.min(dt * v, but - K[k])); };
    for (const k of ["thermes", "tour", "tobo"]) { va(k, E.fermes.includes(k) ? 1 : 0, 1.7); const q = lisse(K[k]); for (const g of TRAV[k]) { g.visible = K[k] > 0.004; g.position.y = (g.userData.y ?? (g.userData.y = g.position.y)) + (1 - q) * 4.0 * U; g.scale.y = 0.55 + 0.45 * q; } }
    bache.transparent = true; bache.opacity = Math.max(lisse(K.thermes), lisse(K.tobo)); plongeoir.visible = K.tour < 0.5; TB.visible = K.tobo < 0.97;
    for (const [k, id] of [["sport", "sport"], ["famille", "famille"], ["thermesEq", "thermes"]]) { va(k, E.equip === id ? 1 : 0, 1.9); EQ[id].visible = K[k] > 0.004; EQ[id].scale.setScalar(rebond(K[k])); }
    EQ.sport.userData.coupe.rotation.y = t * 0.9;
    { const c = (t % 5.2) / 5.2, a = c < 0.62 ? Math.sin(t * 2.2) * 0.03 : c < 0.70 ? lisse((c - 0.62) / 0.08) * 1.9 : c < 0.84 ? 1.9 : 1.9 * (1 - lisse((c - 0.84) / 0.16)), v = borne((c - 0.68) / 0.03) * borne((0.80 - c) / 0.05); EQ.famille.userData.seau.rotation.x = a; const q = EQ.famille.userData.flot; q.visible = v > 0.01; q.scale.set(1, Math.max(0.01, v), 1); }
    for (const s of EQ.thermes.userData.vap) { const u = (t * 0.32 + s.userData.k / 6) % 1; s.position.y = (0.5 + u * 1.9) * U; s.position.x = ((s.userData.k % 2 ? 0.95 : -0.75) + Math.sin(u * 5 + s.userData.k) * 0.16) * U; s.scale.setScalar(0.5 + u * 1.3); s.material.opacity = 0.26 * Math.sin(u * Math.PI); }
    va("nuit", E.nuit ? 1 : 0, 0.9); const n = lisse(K.nuit); vitre.emissiveIntensity = n * 0.95; pave.emissiveIntensity = n * 0.8; eau.emissiveIntensity = 0.10 + n * 0.75; lettres.emissiveIntensity = 0.12 + n * 0.8; verre.opacity = 0.30 - 0.06 * n;
    K.prix += Math.max(-dt * 9, Math.min(dt * 9, E.prix - K.prix)); pieces.forEach((q, k) => { const v = borne(K.prix - k); q.visible = v > 0.01; q.position.y = (k * 0.13 + (1 - v) * 2.2) * U; });
    palmes.forEach((c, k) => { c.rotation.z = Math.sin(t * 1.1 + k * 1.7) * 0.035; }); bassin.position.y = (0.955 + Math.sin(t * 1.6) * 0.012) * U;
    if (min != null) { aig[0].rotation.z = -(min / 720) * 2 * Math.PI; aig[1].rotation.z = -(min / 60) * 2 * Math.PI; }
    ecrire(E.nom || o.nomVide || "");
    if (!E.drap && K.drap < 1) { K.drap = Math.min(1, K.drap + dt / 1.7); const q = lisse(K.drap), { g, base, m } = drap.userData, P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setY(i, base[i] + 0.012 * q * Math.sin(x * 38 - t * 9) + 0.10 * q * Math.max(0, x / LB + 0.5)); } P.needsUpdate = true; g.computeVertexNormals(); drap.position.set(-0.10 * q * q, 0.34 * q, -0.10 * q); drap.rotation.z = 0.35 * q; m.opacity = borne((1 - K.drap) / 0.42); drap.visible = K.drap < 1; }
    B.visible = !drap.visible || K.drap > 0.02;                                  // sous le drap, rien ne dépasse
    return n;
  }
  pas(0, 0, 0); return { root, vers, pas, largeur: LB, profondeur: PB };
}
