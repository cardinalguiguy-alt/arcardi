/* =============================================================================
   orguePartition.js — LES PARTITIONS DE L'ORGUE (2026-12-25), pur : lire (MIDI, MusicXML, .mxl, la petite écriture d'ici), jamais dessiner.
   -----------------------------------------------------------------------------
   UNE PIÈCE : { id, titre, auteur, reg, ppq, tempos: [[t, noires/min]], mesures: [[t, haut, bas]], tons: [[t, quintes]],
     parties: [{ nom, plan }], notes: [{ t, d, k, p, v?, o? }], fin }   — t et d en battues (`ppq` = 480 par noire), k en MIDI, p la portée
     (0 main droite, 1 main gauche, 2 pédale), v la voix, o l'ornement ("t" trille, "m" mordant, "p" pincé renversé).
   ⚠️ LES REPRISES SONT DÉPLIÉES à la lecture d'un MusicXML : la pièce se joue d'un trait, comme elle s'entend.
   ⚠️ UN FICHIER MIDI NE DIT PAS TOUT : ni l'orthographe des notes, ni toujours les mains. On déduit : la partie la plus grave d'un fichier à trois
   pistes est la pédale ; un fichier à une piste est partagé entre les mains au do du milieu.
   ========================================================================== */
export const PPQ = 480;
const LETTRE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const trie = (N) => N.sort((a, b) => a.t - b.t || a.p - b.p || a.k - b.k);
function finit(P) { trie(P.notes); P.fin = P.notes.reduce((m, n) => Math.max(m, n.t + n.d), 0); if (!P.tempos.length) P.tempos.push([0, 72]); if (!P.mesures.length) P.mesures.push([0, 4, 4]); if (!P.tons.length) P.tons.push([0, 0]); return P; }

/* ── LA PETITE ÉCRITURE (les pièces livrées avec le jeu) ───────────────────
   « c4:4 e g | <c4 e4>:2. r:4 ~ » : note, dièse # ou bémol b, octave (gardée si elle manque), durée après « : » (gardée), « . » pointée, « t » triolet,
   « ~ » lie à la note suivante, « | » vérifie que la mesure est pleine (une faute de copie se voit tout de suite). `v` : la voix. */
const ALTERE = { "#": 1, "##": 2, b: -1, bb: -2 };
/* `q` : la place du nom écrit sur la ligne des quintes (do = 0, do dièse = 7). `piece` ne la garde que si la pièce est `ecrit` : ailleurs les noms sont de commodité. */
export function lireTexte(src, p, mesure, v = 0, t0 = 0) {
  let t = t0, oct = 4, dur = PPQ, lie = null, bar = t0; const N = [], err = [], long = PPQ * 4 * mesure[0] / mesure[1];
  const duree = (s) => { const m = /^(\d+)(\.*)(t?)$/.exec(s); let d = PPQ * 4 / +m[1]; let a = d; for (const _ of m[2]) { a /= 2; d += a; } return m[3] ? d * 2 / 3 : d; };
  const note = (s) => { const m = /^([a-g])(##|bb|[#b])?(\d?)$/.exec(s); if (!m) throw new Error("note illisible : " + s); if (m[3]) oct = +m[3]; return 12 * (oct + 1) + LETTRE[m[1]] + (ALTERE[m[2]] || 0); }, quinte = (s) => "fcgdaeb".indexOf(s[0]) - 1 + 7 * (ALTERE[s.slice(1).replace(/\d/, "")] || 0);
  for (const mot of src.replace(/</g, " <").replace(/>/g, ">").match(/<[^>]*>(?::[\d.t]+)?(?:!\w)?|\S+/g) || []) {
    if (mot === "|") { if (Math.abs(t - bar - long) > 1) err.push(`mesure à ${(bar - t0) / long + 1} : ${(t - bar) / PPQ} noires`); bar = t; continue; } if (mot === "~") { lie = N.filter((n) => Math.abs(n.t + n.d - t) < 1); continue; }
    let s = mot, o = null; const e = /!(\w)$/.exec(s); if (e) { o = e[1]; s = s.slice(0, -2); } const i = s.lastIndexOf(":"); if (i > 0) { dur = duree(s.slice(i + 1)); s = s.slice(0, i); }
    if (s !== "r") for (const q of s[0] === "<" ? s.slice(1, -1).trim().split(/\s+/) : [s]) { const k = note(q), L = lie && lie.find((n) => n.k === k); if (L) L.d += dur; else N.push({ t, d: dur, k, p, v, q: quinte(q), ...(o ? { o } : {}) }); }
    lie = null; t += dur;
  }
  return { notes: N, fin: t, err };
}
export function piece(o) {   // { titre…, mesure: [4,4], ton, tempo, voix: [[portée, voix, texte, départ?]…] }
  const notes = [], err = []; for (const [p, v, s, t0] of o.voix) { const r = lireTexte(s, p, o.mesure, v, (t0 || 0) * PPQ); if (!o.ecrit) for (const n of r.notes) delete n.q; notes.push(...r.notes); err.push(...r.err.map((e) => `portée ${p}, voix ${v}, ${e}`)); }
  return finit({ id: o.id, titre: o.titre, en: o.en || "", auteur: o.auteur, cat: o.cat || "", note: o.note || "", reg: o.reg, levee: o.levee || 0, ecrit: !!o.ecrit, ppq: PPQ, tempos: (o.tempos || [[0, o.tempo]]).map(([t, b]) => [t * PPQ, b]), mesures: [[0, ...o.mesure]], tons: [[0, o.ton || 0]], parties: o.parties, notes, err });
}

/* ── MIDI ─────────────────────────────────────────────────────────────────── */
export function lireMidiFichier(buf, nom = "") {
  const D = new DataView(buf instanceof ArrayBuffer ? buf : buf.buffer, buf.byteOffset || 0, buf.byteLength), txt = (o, n) => { let s = ""; for (let i = 0; i < n; i++) s += String.fromCharCode(D.getUint8(o + i)); return s; };
  if (D.byteLength < 14 || txt(0, 4) !== "MThd") throw new Error("midi"); const nt = D.getUint16(10), div = D.getUint16(12); if (div & 0x8000) throw new Error("midi"); const K = PPQ / div; let o = 8 + D.getUint32(4);
  const pistes = [], P = { titre: "", tempos: [], mesures: [], tons: [] };
  for (let q = 0; q < nt && o + 8 <= D.byteLength; q++) {
    const n = D.getUint32(o + 4), fin = Math.min(D.byteLength, o + 8 + n); if (txt(o, 4) !== "MTrk") { o = fin; q--; continue; } o += 8; let t = 0, st = 0; const T = { nom: "", par: new Map() }, ouv = new Map();
    const varlen = () => { let v = 0, b; do { b = D.getUint8(o++); v = (v << 7) | (b & 127); } while (b & 128 && o < fin); return v; };
    while (o < fin) {
      t += varlen(); let b = D.getUint8(o); if (b & 128) { o++; if (b < 240) st = b; } else b = st;
      if (b === 255) { const ty = D.getUint8(o++), l = varlen(), t2 = Math.round(t * K); if (ty === 3 && !T.nom) T.nom = decode(D, o, l); if (ty === 81) P.tempos.push([t2, 60000000 / ((D.getUint8(o) << 16) | (D.getUint8(o + 1) << 8) | D.getUint8(o + 2))]); if (ty === 88) P.mesures.push([t2, D.getUint8(o), 1 << D.getUint8(o + 1)]); if (ty === 89) P.tons.push([t2, D.getInt8(o)]); o += l; if (ty === 47) break; }
      else if (b === 240 || b === 247) o += varlen(); else {
        const c = b & 15, h = b & 240, a = D.getUint8(o++), v = h === 192 || h === 208 ? 0 : D.getUint8(o++), cle = c * 128 + a;
        if (h === 144 && v) { if (ouv.has(cle)) continue; ouv.set(cle, t); } else if (h === 128 || h === 144) { const t0 = ouv.get(cle); if (t0 != null) { ouv.delete(cle); if (!T.par.has(c)) T.par.set(c, []); T.par.get(c).push({ t: Math.round(t0 * K), d: Math.max(1, Math.round((t - t0) * K)), k: a }); } }
      }
    }
    o = fin; for (const [c, N] of T.par) pistes.push({ nom: T.nom, c, N });
  }
  if (!pistes.length) throw new Error("vide"); return repartir(P, pistes, nom);
}
const decode = (D, o, l) => { try { return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(D.buffer, D.byteOffset + o, l)); } catch { return new TextDecoder("latin1").decode(new Uint8Array(D.buffer, D.byteOffset + o, l)); } };
/* Des pistes aux trois portées. On croit d'abord les NOMS, ensuite la hauteur moyenne. */
function repartir(P, L, nom) {
  const moy = (N) => N.reduce((s, n) => s + n.k * n.d, 0) / N.reduce((s, n) => s + n.d, 0), estPed = (n) => /ped|p[ée]dal|bass?e?\b|pd\b/i.test(n); let R = [[], [], []];
  const ped = L.find((q) => estPed(q.nom)) || (L.length >= 3 ? L.reduce((a, b) => (moy(b.N) < moy(a.N) ? b : a)) : null), M = L.filter((q) => q !== ped); if (ped && Math.max(...ped.N.map((n) => n.k)) <= 67) R[2] = ped.N; else if (ped) M.push(ped);
  if (M.length === 1) for (const n of M[0].N) R[n.k >= 60 ? 0 : 1].push(n); else { M.sort((a, b) => moy(b.N) - moy(a.N)); const coupe = Math.ceil(M.length / 2); M.forEach((q, i) => R[i < coupe ? 0 : 1].push(...q.N)); }
  const notes = []; R.forEach((N, p) => N.forEach((n) => notes.push({ ...n, p }))); P.tempos.sort((a, b) => a[0] - b[0]); P.mesures.sort((a, b) => a[0] - b[0]);
  const propre = L.map((q) => q.nom).find((n) => n && n.length > 3 && !/track|piste|staff|organ|orgue|right|left|main|manual|ped|swell|great|midi/i.test(n));
  return finit({ id: "", titre: (propre || nom.replace(/\.[a-z]+$/i, "").replace(/[_-]+/g, " ")).trim().slice(0, 80), auteur: "", reg: R[2].length ? "organo" : "fonds", levee: 0, ppq: PPQ, tempos: P.tempos.slice(0, 400), mesures: P.mesures, tons: P.tons.length ? P.tons : [[0, tonDe(notes)]], parties: parties(R[2].length > 0), notes: quantifie(notes) });
}
const parties = (ped) => [{ nom: "md", plan: 1 }, { nom: "mg", plan: 1 }, ...(ped ? [{ nom: "ped", plan: 3 }] : [])];
/* Une exécution enregistrée n'est jamais au carreau : on range les départs au quart de triple croche près quand ils y sont presque. */
function quantifie(N) { const g = PPQ / 12; const pres = N.filter((n) => Math.min(n.t % g, g - (n.t % g)) <= 6).length / N.length; return pres > 0.85 ? N.map((n) => ({ ...n, t: Math.round(n.t / g) * g, d: Math.max(g, Math.round(n.d / g) * g) })) : N; }
/* L'armure la plus probable (profil de Krumhansl, abrégé : combien de notes chaque armure laisse sans altération). */
export function tonDe(N) { const h = Array(12).fill(0); for (const n of N) h[n.k % 12] += n.d; let best = 0, bv = -1; for (let f = -6; f <= 6; f++) { const G = [0, 2, 4, 5, 7, 9, 11].map((x) => (((x + 7 * f) % 12) + 12) % 12), v = G.reduce((s, x) => s + h[x], 0) - Math.abs(f) * 1e-6; if (v > bv + 1e-9) { bv = v; best = f; } } return best; }

/* ── MUSICXML ─────────────────────────────────────────────────────────────── */
function xml(s) {   // le strict nécessaire : balises, attributs, texte. ⚠️ Pas de DOMParser : ce fichier tourne aussi dans les bancs.
  const R = { n: "#", a: {}, e: [], x: "" }, P = [R], re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<!DOCTYPE[^>[]*(?:\[[\s\S]*?\])?[^>]*>|<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g; let m;
  const ent = (t) => t.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&amp;/g, "&");
  while ((m = re.exec(s))) { const h = P[P.length - 1]; if (m[1] != null) h.x += m[1]; else if (m[6] != null) h.x += ent(m[6]); else if (m[3]) { if (m[2]) { if (P.length > 1) P.pop(); } else { const q = { n: m[3], a: {}, e: [], x: "" }; for (const z of m[4].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) q.a[z[1]] = ent(z[2] != null ? z[2] : z[3]); h.e.push(q); if (!m[5]) P.push(q); } } }
  return R;
}
const un = (q, n) => q && q.e.find((e) => e.n === n), tous = (q, n) => (q ? q.e.filter((e) => e.n === n) : []), val = (q, n, d) => { const e = un(q, n); return e ? e.x.trim() : d; }, num = (q, n, d) => { const v = parseFloat(val(q, n, "")); return Number.isFinite(v) ? v : d; };
export function lireMusicXML(txt, nom = "") {
  const S = un(xml(txt), "score-partwise"); if (!S) throw new Error("xml"); const noms = {}; for (const p of tous(un(S, "part-list"), "score-part")) noms[p.a.id] = val(p, "part-name", ""); let base = 0; const brut = [], P = { tempos: [], mesures: [], tons: [] }, M = [];
  tous(S, "part").forEach((part, ip) => {
    let div = 1, port = 1, t = 0, haut = 4, bas = 4, chr = 0, oct = 0; const lies = new Map();
    tous(part, "measure").forEach((me, im) => {
      const t0 = t; let max = t, prec = t; if (!M[im]) M[im] = { t0, l: 0, rep: 0, dep: false, volta: null };
      for (const e of me.e) {
        if (e.n === "attributes") { div = num(e, "divisions", div); port = Math.max(port, num(e, "staves", port)); const k = un(e, "key"), ti = un(e, "time"), tr = un(e, "transpose"); if (k && !ip) P.tons.push([t, num(k, "fifths", 0)]); if (ti) { haut = num(ti, "beats", haut); bas = num(ti, "beat-type", bas); if (!ip) P.mesures.push([t, haut, bas]); } if (tr) { chr = num(tr, "chromatic", 0); oct = num(tr, "octave-change", 0); } }
        else if (e.n === "backup") t -= num(e, "duration", 0) * PPQ / div; else if (e.n === "forward") { t += num(e, "duration", 0) * PPQ / div; max = Math.max(max, t); }
        else if (e.n === "direction" || e.n === "sound") { const s = e.n === "sound" ? e : un(e, "sound"), v = s && parseFloat(s.a.tempo); if (v > 0) P.tempos.push([t, v]); }
        else if (e.n === "barline" && !ip) { const r = un(e, "repeat"), z = un(e, "ending"); if (r && r.a.direction === "forward") M[im].dep = true; if (r && r.a.direction === "backward") M[im].rep = +(r.a.times || 2); if (z && z.a.type === "start") M[im].volta = (z.a.number || "1").split(/[, ]+/).map(Number); }
        else if (e.n === "note") {
          const g = un(e, "grace"), d = g ? 0 : num(e, "duration", 0) * PPQ / div, acc = un(e, "chord"), dep = acc ? prec : t, pi = un(e, "pitch"); if (!acc && !g) { prec = t; t += d; max = Math.max(max, t); }
          if (!pi || g) continue; const pas = val(pi, "step", "C").toLowerCase(), alt = num(pi, "alter", 0), k = 12 * (num(pi, "octave", 4) + 1 + oct) + LETTRE[pas] + alt + chr, st = base + num(e, "staff", 1) - 1, v = +(val(e, "voice", "1").replace(/\D/g, "") || 1), L = tous(e, "tie").map((q) => q.a.type), or = un(un(e, "notations"), "ornaments");
          const cl = st * 1000 + k, o = or ? (un(or, "trill-mark") || un(or, "wavy-line") ? "t" : un(or, "mordent") ? "m" : un(or, "inverted-mordent") ? "p" : null) : null, avant = lies.get(cl);
          if (L.includes("stop") && avant && Math.abs(avant.t + avant.d - dep) < 2) { avant.d += d; if (!L.includes("start")) lies.delete(cl); } else { const n = { t: dep, d, k, st, v, im, ...(o ? { o } : {}) }; brut.push(n); if (L.includes("start")) lies.set(cl, n); }
        }
      }
      t = Math.max(max, t0); if (!M[im].l) M[im].l = t - t0;
    }); base += port;
  });
  if (!brut.length) throw new Error("vide");
  /* Les portées : organiste sur trois, sinon deux. Au-delà de trois, la dernière est la pédale et l'on partage le reste. */
  const ST = base, versP = (s) => (ST === 1 ? 0 : ST === 2 ? s : s === ST - 1 ? 2 : s < Math.ceil((ST - 1) / 2) ? 0 : 1);
  /* Les reprises, dépliées mesure par mesure. */
  const ordre = []; { let i = 0, dep = 0, tour = 1, garde = 0; while (i < M.length && garde++ < 5000) { const m = M[i]; if (m.dep && dep !== i) { dep = i; tour = 1; } if (m.volta && !m.volta.includes(tour)) { let j = i + 1; while (j < M.length && !(M[j].volta) && !(M[j - 1].rep)) j++; i = j; continue; } ordre.push(i); if (m.rep && tour < m.rep) { tour++; i = dep; continue; } if (m.rep) { dep = i + 1; tour = 1; } i++; } }
  const plat = ordre.every((x, i) => x === i) && ordre.length === M.length, notes = []; let T = 0; const tempos = [], mesures = [], tons = [], der = (L, t) => { let r = null; for (const q of L) if (q[0] <= t + 1) r = q; return r; };
  if (plat) { for (const n of brut) notes.push(n); tempos.push(...P.tempos); mesures.push(...P.mesures); tons.push(...P.tons); }
  else for (const i of ordre) { const m = M[i], a = m.t0, b = a + m.l; for (const n of brut) if (n.im === i) notes.push({ ...n, t: n.t - a + T }); for (const [L, O] of [[P.tempos, tempos], [P.mesures, mesures], [P.tons, tons]]) { const q = der(L, a), z = O[O.length - 1]; if (q && (!z || z.slice(1).join() !== q.slice(1).join())) O.push([T, ...q.slice(1)]); for (const r of L) if (r[0] > a + 1 && r[0] < b - 1) O.push([r[0] - a + T, ...r.slice(1)]); } T += m.l; }
  const N = notes.map(({ t, d, k, st, v, o }) => ({ t: Math.round(t), d: Math.max(1, Math.round(d)), k, p: versP(st), v: v % 4, ...(o ? { o } : {}) })), ped = ST >= 3, w = un(S, "work"), au = tous(un(S, "identification"), "creator").find((c) => (c.a.type || "") === "composer"), l0 = M[0] && P.mesures[0] ? M[0].l : 0, pleine = P.mesures[0] ? PPQ * 4 * P.mesures[0][1] / P.mesures[0][2] : 0;
  return finit({ id: "", titre: (val(w, "work-title", "") || val(S, "movement-title", "") || nom.replace(/\.[a-z]+$/i, "")).slice(0, 80), auteur: au ? au.x.trim().slice(0, 60) : "", reg: ped ? "organo" : "fonds", levee: l0 > 0 && l0 < pleine - 1 ? l0 / PPQ : 0, ppq: PPQ, tempos, mesures, tons, parties: parties(ped), notes: N });
}
/* Un .mxl est un zip : on lit son répertoire, et le navigateur décompresse. */
export async function lireMxl(buf) {
  const D = new DataView(buf), N = D.byteLength; let e = N - 22; while (e >= 0 && D.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("zip"); let o = D.getUint32(e + 16, true), n = D.getUint16(e + 10, true); const F = [];
  while (n-- > 0 && D.getUint32(o, true) === 0x02014b50) { const m = D.getUint16(o + 10, true), c = D.getUint32(o + 20, true), l = D.getUint16(o + 28, true), x = D.getUint16(o + 30, true), k = D.getUint16(o + 32, true), h = D.getUint32(o + 42, true); F.push({ nom: new TextDecoder().decode(new Uint8Array(buf, o + 46, l)), m, c, h }); o += 46 + l + x + k; }
  const f = F.find((q) => /\.(musicxml|xml)$/i.test(q.nom) && !/^META-INF/i.test(q.nom)); if (!f) throw new Error("zip"); const d = f.h + 30 + D.getUint16(f.h + 26, true) + D.getUint16(f.h + 28, true), brut = new Uint8Array(buf, d, f.c); if (!f.m) return new TextDecoder().decode(brut);
  return new Response(new Blob([brut]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
}
export async function lireFichier(buf, nom) {
  const u = new Uint8Array(buf); if (u[0] === 0x4d && u[1] === 0x54) return lireMidiFichier(buf, nom); if (u[0] === 0x50 && u[1] === 0x4b) return lireMusicXML(await lireMxl(buf), nom);
  let s = new TextDecoder(u[0] === 0xff && u[1] === 0xfe ? "utf-16le" : u[0] === 0xfe && u[1] === 0xff ? "utf-16be" : "utf-8").decode(u); if (s.includes("<score-partwise")) return lireMusicXML(s, nom); throw new Error("inconnu");
}

/* ── LE TEMPS : des battues aux secondes ──────────────────────────────────── */
export function horloge(P, vite = 1) {
  const T = [...P.tempos].sort((a, b) => a[0] - b[0]); if (T[0][0] > 0) T.unshift([0, T[0][1]]); const S = [0]; for (let i = 1; i < T.length; i++) S[i] = S[i - 1] + (T[i][0] - T[i - 1][0]) / P.ppq * 60 / T[i - 1][1];
  const sec = (t) => { let i = T.length - 1; while (i > 0 && T[i][0] > t) i--; return (S[i] + (t - T[i][0]) / P.ppq * 60 / T[i][1]) / vite; }, bat = (s) => { s *= vite; let i = T.length - 1; while (i > 0 && S[i] > s) i--; return T[i][0] + (s - S[i]) * T[i][1] / 60 * P.ppq; };
  return { sec, bat, tempo: (t) => { let i = T.length - 1; while (i > 0 && T[i][0] > t) i--; return T[i][1] * vite; } };
}
/* Les barres de mesure, de la levée à la fin. */
export function barres(P) { const B = [0], L = P.mesures; let t = 0, i = 0; const long = (k) => P.ppq * 4 * L[k][1] / L[k][2]; if (P.levee) { t = P.levee * P.ppq; B.push(t); } while (t < P.fin - 1 && B.length < 4000) { while (i + 1 < L.length && L[i + 1][0] <= t + 1) i++; t += long(i); B.push(t); } return B; }
/* Ce que l'orgue joue vraiment : les ornements réalisés (depuis la note réelle pour le mordant, la note du dessus pour le tremblement), et un
   cheveu d'air entre deux notes répétées (sans lui, une touche d'orgue qui rejoue la même note ne se détache pas). Compté par CLAVIER et non par main :
   dans une fugue à deux mains sur le Grand-Orgue, l'une rend souvent la touche que l'autre reprend aussitôt. */
export function execution(P) {
  const E = [], par = new Map(), ton = (t) => { let f = 0; for (const [a, b] of P.tons) if (a <= t) f = b; return new Set([0, 2, 4, 5, 7, 9, 11].map((x) => (((x + 7 * f) % 12) + 12) % 12)); };
  for (const n of P.notes) {
    const g = ton(n.t); let haut = n.k + 1, bas = n.k - 1; while (!g.has(haut % 12)) haut++; while (!g.has(((bas % 12) + 12) % 12)) bas--; const u = P.ppq / 8;
    if (n.o && n.d >= u * 3) { const L = n.o === "t" ? (() => { const c = Math.max(4, 2 * Math.floor(Math.min(n.d * 0.75, P.ppq * 3) / u / 2)); return Array.from({ length: c }, (_, i) => (i % 2 ? n.k : haut)); })() : n.o === "m" ? [n.k, bas] : [n.k, haut]; L.forEach((k, i) => E.push({ ...n, t: n.t + i * u, d: u * 0.94, k })); const r = L.length * u; E.push({ ...n, t: n.t + r, d: Math.max(u, n.d - r) }); }
    else E.push({ ...n });
  }
  E.sort((a, b) => a.t - b.t); for (const n of E) {
    const c = (P.parties[n.p] ? P.parties[n.p].plan : n.p) * 200 + n.k, L = par.get(c), a = L && L[0]; if (!a) { par.set(c, [n]); continue; }
    /* Deux voix sur UNE touche (2026-12-25, la fugue à cinq voix) : frappées ensemble, elle tient autant que la plus longue ; reprise pendant que l'autre la tient, elle rejoue et tient jusqu'à la fin de l'autre. */
    if (n.t === a.t) { L.push(n); const d = Math.max(a.d, n.d); for (const x of L) x.d = d; continue; }
    if (a.t + a.d > n.t - P.ppq / 16) { n.d = Math.max(n.d, a.t + a.d - n.t); const d = Math.max(P.ppq / 24, Math.min(a.d, n.t - a.t - Math.min(P.ppq / 14, (n.t - a.t) * 0.3))); for (const x of L) x.d = d; } par.set(c, [n]);
  }
  return E;
}
/* Une pièce importée voyage et se garde en une ligne de nombres (écarts de départ, durées, hauteurs). */
export function emballer(P) { let t = 0; const L = []; for (const n of P.notes) { L.push(n.t - t, n.d, n.k, n.p + (n.v || 0) * 4 + ({ t: 1, m: 2, p: 3 }[n.o] || 0) * 16); t = n.t; } return { v: 1, i: P.id, a: P.titre, b: P.auteur, r: P.reg, l: P.levee, T: P.tempos.map(([x, y]) => [x, Math.round(y * 100) / 100]), M: P.mesures, K: P.tons, p: P.parties.map((q) => q.plan), n: L }; }
export function deballer(Q) {
  if (!Q || Q.v !== 1 || !Array.isArray(Q.n) || Q.n.length > 160000) return null; const N = []; let t = 0; for (let i = 0; i + 3 < Q.n.length; i += 4) { t += Q.n[i]; const c = Q.n[i + 3] | 0, k = Q.n[i + 2] | 0; if (!(t >= 0) || !(Q.n[i + 1] > 0) || k < 0 || k > 127) return null; const o = [null, "t", "m", "p"][c >> 4]; N.push({ t, d: Q.n[i + 1], k, p: c & 3, v: (c >> 2) & 3, ...(o ? { o } : {}) }); }
  if (!N.length) return null; return finit({ id: String(Q.i || ""), titre: String(Q.a || "").slice(0, 80), auteur: String(Q.b || "").slice(0, 60), reg: String(Q.r || "fonds"), levee: +Q.l || 0, ppq: PPQ, tempos: Q.T || [], mesures: Q.M || [], tons: Q.K || [], parties: (Q.p || [1, 1]).map((plan, i) => ({ nom: ["md", "mg", "ped"][i], plan })), notes: N });
}
