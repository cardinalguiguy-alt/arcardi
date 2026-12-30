"use client";
/* =============================================================================
   BainsHud.js — L'ÉCRAN DES BAINS MUNICIPAUX (2026-12-22)
   Le chronomètre et la force de la course, les trois cartons des juges, la vitesse du toboggan, le tour des thermes, la forme et la performance,
   la boutique de maillots, la cabine, l'hôtesse, et le compte à rebours de qui sort en maillot. Ce qui se lit DANS LA SALLE (le cercle du rythme, le tableau, la gerbe) est peint par le jeu.
   ⚠️ Comme `BouloHud` : il se redessine seul (20 fois par seconde) depuis une VUE (`getVM`) ; le jeu ne re-rend pas pour lui.
   ⚠️ AU DOIGT : pendant un geste, tout l'écran est le bouton (une moitié par côté dans le toboggan) ; le clavier garde E et espace.
   ========================================================================== */
import { useEffect, useRef, useState } from "react";
import { PLUS, THERMES, TROP, chrono, maillotsDe, parCode } from "./bains";

/* 2026-12-24 (lot 2) — UN MAILLOT SE MONTRE PORTÉ : la vignette est mon personnage, peint par le jeu avec ce modèle-là (`peindre`), jamais un dessin à
   côté qui finirait par ne plus lui ressembler. `tourne` : la grande vue, qui pivote pour qu'on voie le dos. */
function Modele({ peindre, code, plus, tourne }) {
  const ref = useRef(null);
  useEffect(() => { let k = 0, id = 0; const f = () => { try { peindre(ref.current, code, plus, tourne ? [0, 2, 1, 3][k++ % 4] : 0); } catch {} }; f(); if (tourne) id = setInterval(f, 900); return () => clearInterval(id); }, [peindre, code, plus, tourne]);
  return <canvas ref={ref} width={64} height={96} aria-hidden="true" />;
}
/* La boutique (tout, avec les prix) et la cabine (ce qui est à moi) : le même rayon, deux usages. */
function Rayon({ vm, B, act, genre, peindre }) {
  const achat = vm.choix === "boutique", [g, setG] = useState(genre), a = vm.avoir || { codes: "", plus: 0 }, aMoi = (m) => !m.prix || a.codes.includes(m.code), L = maillotsDe(g).filter((m) => achat || aMoi(m)), [vu, setVu] = useState(vm.code), m = parCode(vu) || parCode(vm.code), or = vm.or | 0;
  useEffect(() => { setVu(vm.code); }, [vm.code]);
  return (
    <div className="bains-cabine rayon" role="dialog" aria-label={achat ? B.boutiqueTitre : B.cabineTitre}>
      <h3>{achat ? B.boutiqueTitre : B.cabineTitre}</h3>
      <div className="vitrine">
        <figure><Modele peindre={peindre} code={m.code} plus={vm.plus & a.plus} tourne /><figcaption>{B.maillots[m.id]}</figcaption>
          {aMoi(m) ? <button type="button" className="ok" disabled={m.code === vm.code} onClick={() => act("maillot", m.code)}>{m.code === vm.code ? B.porte : B.mettre}</button> : <button type="button" className="ok achat" disabled={or < m.prix} onClick={() => act("acheter", m.code)}>{or < m.prix ? B.tropCher(m.prix) : B.acheter(m.prix)}</button>}
        </figure>
        <div>
          <div className="onglets">{["f", "m"].map((k) => <button key={k} type="button" className={g === k ? "choisi" : ""} onClick={() => setG(k)}>{B.rayons[k]}</button>)}</div>
          <div className="grille">{L.map((q) => <button key={q.id} type="button" className={(q.code === m.code ? "vu " : "") + (q.code === vm.code ? "choisi" : "")} onClick={() => { setVu(q.code); if (!achat) act("maillot", q.code); }} aria-pressed={q.code === vm.code}><Modele peindre={peindre} code={q.code} plus={0} /><span>{B.maillots[q.id]}</span>{achat && <small>{aMoi(q) ? B.aToi : `${q.prix} ${B.or}`}</small>}</button>)}</div>
          <div className="plus">{Object.entries(PLUS).map(([k, p]) => { const ai = !!(a.plus & p.bit), met = !!(vm.plus & p.bit); return ai ? <button key={k} type="button" className={met ? "choisi" : ""} aria-pressed={met} onClick={() => act("plus", p.bit)}>{B.plus[k]} : {met ? B.oui : B.non}</button> : achat ? <button key={k} type="button" disabled={or < p.prix} onClick={() => act("acheter", k)}>{B.plus[k]} · {p.prix} {B.or}</button> : null; })}</div>
          {!achat && L.length < 2 && <p className="note">{B.versBoutique}</p>}
        </div>
      </div>
      <button type="button" className="ok" onClick={() => act("fermer")}>{achat ? B.boutiqueOk : B.cabineOk}</button>
    </div>
  );
}
/* L'hôtesse : on lui demande son chemin (des gouttes d'or s'allument au sol), ou comment marche la maison. */
/* 2026-12-24 — et une VISITE GUIDÉE, seul ou à plusieurs (`bainsVisiteJeu.js`). `gardee` : la photo de la dernière visite, si l'on en a une. */
const gardee = () => { try { return !!localStorage.getItem("arcardi_bains_photo"); } catch { return false; } };
const Hotesse = ({ B, act, vis }) => (
  <div className="bains-cabine hotesse" role="dialog" aria-label={B.hotesseTitre}>
    <h3>{B.hotesseTitre}</h3>
    {vis && <div className="visite"><strong>{B.visite.demande}</strong><p>{vis.peut ? B.visite.sous : B.visite.occupee}</p>
      <div className="choix">{vis.peut === "demande" && <><button type="button" onClick={() => act("visite", "seul")}>{B.visite.seul}</button><button type="button" onClick={() => act("visite", "groupe")}>{B.visite.groupe}</button></>}{vis.peut === "joindre" && <button type="button" onClick={() => act("visiteJoindre")}>{B.visite.joindre}</button>}{gardee() && <button type="button" className="revoir" onClick={() => act("photoVoir")}>{B.visite.revoir}</button>}</div></div>}
    <p className="note">{B.ouAller}</p>
    <div className="choix">{Object.keys(B.lieux).map((k) => <button key={k} type="button" onClick={() => act("aller", k)}>{B.lieux[k]}</button>)}</div>
    <p className="note">{B.comment}</p>
    <div className="choix">{Object.keys(B.questions).map((k) => <button key={k} type="button" onClick={() => act("demander", k)}>{B.questions[k]}</button>)}</div>
    <button type="button" className="ok" onClick={() => act("fermer")}>{B.merci}</button>
  </div>
);

const doigt = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
/* 2026-12-24 — LE GRAMOPHONE : cinq pochettes, dessinées ici (un disque qui dépasse, un motif par danse). */
const Disques = ({ vm, B, act }) => (
  <div className="bains-cabine disques" role="dialog" aria-label={B.bal.titreDisque}>
    <h3>{B.bal.titreDisque}</h3><p>{B.bal.sousDisque}</p>
    <div>{B.bal.danses.map(([nom, mot], i) => <button key={i} type="button" className={"d" + i + (vm.disque.d === i ? " ici" : "")} onClick={() => act("disque", i)}><i><u /><em /></i><b>{nom}</b><small>{vm.disque.d === i ? B.bal.tourne : mot}</small></button>)}</div>
    <button type="button" className="ok" onClick={() => act("fermer")}>{B.merci}</button>
  </div>
);
/* 2026-12-24 (lot 2) — L'ASCENSEUR : trois boutons de laiton, de haut en bas comme dans la cabine ; celui de l'étage où l'on est reste allumé. */
const Ascenseur = ({ vm, B, act }) => (
  <div className="bains-cabine asc" role="dialog" aria-label={B.ascTitre}>
    <h3>{B.ascTitre}</h3>
    {["toit", "etage", "rdc"].map((k) => <button key={k} type="button" className={"etage" + (vm.niveau === k ? " ici" : "")} disabled={vm.niveau === k} onClick={() => act("etage", k)}><b>{B.etages[k][0]}</b><span>{B.titres[k][0]}</span><small>{vm.niveau === k ? B.ici : B.etages[k][1]}</small></button>)}
    <button type="button" className="ok" onClick={() => act("fermer")}>{B.merci}</button>
  </div>
);

/* Le bandeau de la visite : l'appel, l'invitation de quelqu'un d'autre, puis l'étape où l'on en est. */
const Visite = ({ v, V, act }) => (
  <div className={"bains-visite " + v.k}>
    {v.k === "tour" ? <><strong>{V.titre(v.i + 1, v.sur)}</strong><span>{V.noms[v.id]}</span><i className="pas" aria-hidden="true">{Array.from({ length: v.sur }, (_, i) => <b key={i} className={i < v.i ? "fait" : i === v.i ? "ici" : ""} />)}</i>{v.flane && <small>{V.flane}</small>}</>
      : v.k === "appel" ? <><strong>{V.appelTitre}</strong><span>{V.dans(v.dans)}</span><small>{V.avec(v.noms)}</small></> : <><strong>{V.inviteTitre(v.qui)}</strong><span>{V.dans(v.dans)}</span></>}
    <div>{v.k === "invite" && <button type="button" className="oui" onClick={() => act("visiteJoindre")}>{V.inviter}</button>}{v.k === "appel" && v.chef && <button type="button" className="oui" onClick={() => act("visiteSuite")}>{V.partir}</button>}{v.k === "tour" && v.chef && <button type="button" className="oui" onClick={() => act("visiteSuite")}>{V.suite}</button>}{v.k !== "invite" && <button type="button" onClick={() => act("visiteQuitter")}>{V.quitter}</button>}</div>
  </div>
);
/* La photo souvenir : elle sort de l'appareil toute blanche et se révèle. */
const Photo = ({ p, V, act }) => (
  <div className="bains-photo" role="dialog" aria-label={V.noms.photo}>
    <figure><div><img src={p.url} alt={V.noms.photo} /></div><figcaption>{p.noms}<small>{p.leg}</small></figcaption></figure>
    <p><a href={p.url} download={V.fichier}>{V.garder}</a><button type="button" onClick={() => act("photoFin")}>{V.fermer}</button></p>
  </div>
);

export default function BainsHud({ getVM, L, act, genre, peindre }) {
  const [vm, setVm] = useState(null), raf = useRef(0), last = useRef(0), cle = useRef(null);
  const vise = useRef(null);   // 2026-12-27 — le doigt qui tire le paysage dans la longue-vue : [identifiant, x, y]
  useEffect(() => {
    const tick = (t) => { raf.current = requestAnimationFrame(tick); if (t - last.current < 50) return; last.current = t; let v = null; try { v = getVM(); } catch {}
      // 2026-12-24 — à se promener, rien ne change : on ne redessine que si la vue a bougé (elle se redessinait vingt fois par seconde)
      const k = !v ? "" : v.act && v.act !== "assis" && !v.bal && !v.palets ? null : v.fin ? "f" + v.fin.t + (v.act || "") + (v.fin.defi ? "d" : "") + (v.defi ? Object.values(v.defi).join() : "") : [v.defi && Object.values(v.defi).join(), v.dehors, v.act, v.choix, v.bal && Object.values(v.bal).join(), v.palets && Object.values(v.palets).join(), v.disque && v.disque.d, v.code, v.plus, v.linge, v.or, v.avoir && v.avoir.codes + v.avoir.plus, v.salle, v.corps && v.corps.f + "/" + v.corps.p, v.bat, v.longueurs, v.visitable && v.visitable.peut, v.visite && Object.values(v.visite).join(), v.photo && v.photo.t, v.titre, v.niveau, v.objet, v.vol && [v.vol.a, v.vol.b, v.vol.phase, v.vol.sert, v.vol.note, v.vol.noms.join()].join(), v.act === "assis" && v.souffle ? [v.souffle.ins, v.souffle.tenu, v.souffle.fait].join() : "", v.ciel, v.risque && v.risque.toFixed(1), v.th && Object.values(v.th).map((q) => q.toFixed(1))].join("|"); if (k !== null && k === cle.current) return; cle.current = k; setVm(v); };
    raf.current = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf.current);
  }, [getVM]);
  /* Pendant un geste, la barre d'outils et la liste « À faire » s'effacent (`html[data-bains]`, globals.css) : la place est à l'eau. */
  const enGeste = !!(vm && (vm.act === "course" || vm.act === "haut" || vm.act === "rebond" || vm.act === "vol" || vm.act === "tube" || vm.act === "capsule" || vm.act === "gym" || vm.act === "lunette" || vm.act === "bal" || vm.act === "palets"));
  useEffect(() => { const e = document.documentElement; if (enGeste) e.dataset.bains = "geste"; else delete e.dataset.bains; return () => { delete e.dataset.bains; }; }, [enGeste]);
  if (!vm) return null;
  /* 2026-12-24 — DEHORS EN MAILLOT : le message rouge et le compte à rebours (sa demande, mot pour mot). */
  if (vm.dehors != null) return <div className="bains-dehors" role="alert"><strong>{vm.dehors}</strong><span>{L.bains.tenue}</span></div>;
  const B = L.bains, a = vm.act, geste = a === "course" || a === "haut" || a === "rebond" || a === "vol" || a === "tube" || a === "capsule", plein = geste || a === "gym" || a === "lunette" || a === "bal" || a === "palets", f = vm.fin;
  const bas = (e) => { e.preventDefault(); if (a === "tube") act("pencher", e.clientX < window.innerWidth / 2 ? -1 : 1); else act("bas"); }, haut = (e) => { e.preventDefault(); act("pencher", 0); act("haut"); };
  const tire = (e) => { e.preventDefault(); if (!vise.current) vise.current = [e.pointerId, e.clientX, e.clientY]; }, glisse = (e) => { const d = vise.current; if (!d || d[0] !== e.pointerId) return; act("viser", [e.clientX - d[1], e.clientY - d[2]]); d[1] = e.clientX; d[2] = e.clientY; }, lache = (e) => { if (vise.current && vise.current[0] === e.pointerId) vise.current = null; };
  return (
    <div className="bains-hud">
      {geste && <div className="bains-doigt" onPointerDown={bas} onPointerUp={haut} onPointerCancel={haut} onPointerLeave={haut} />}
      {a === "lunette" && <div className="bains-doigt" onPointerDown={tire} onPointerMove={glisse} onPointerUp={lache} onPointerCancel={lache} onPointerLeave={lache} />}
      {/* 2026-12-27 — AU DOIGT : abandonner la course (en haut à droite, loin des pouces qui battent la mesure), marcher sur la planche et redescendre. */}
      {a === "course" && doigt() && <button type="button" className="bains-quitte course" onClick={() => act("quitter")}>{B.abandonner}</button>}
      {a === "haut" && (
        <div className="bains-fleches planche">
          {[["◀", -1], ["▶", 1]].map(([s, g]) => <button key={g} type="button" className="g0" onPointerDown={(e) => { e.preventDefault(); act("pencher", g); }} onPointerUp={() => act("pencher", 0)} onPointerCancel={() => act("pencher", 0)} onPointerLeave={() => act("pencher", 0)}>{s}</button>)}
          <button type="button" className="g1 large" onClick={() => act("quitter")}>{B.redescendre}</button>
        </div>
      )}
      {a === "course" && vm.t < 0 && <div className="bains-top" key={Math.ceil(-vm.t)}>{Math.ceil(-vm.t) > 3 ? B.vosMarques : Math.ceil(-vm.t)}</div>}
      {a === "course" && vm.t >= 0 && vm.t < 0.9 && <div className="bains-top partez">{B.partez}</div>}
      {a === "course" && (
        <div className="bains-barre">
          <div className="bains-chrono">{chrono(Math.max(0, vm.t))}</div>
          <div className={"bains-ligne" + (vm.defi && vm.defi.course != null ? " duel" : "")}><i style={{ width: vm.d + "%" }} /><b style={{ left: "50%" }} />{vm.defi && vm.defi.course != null && <u style={{ left: vm.defi.course + "%" }}><span>{vm.defi.nom}</span></u>}</div>
          <div className="bains-force"><span>{B.force}</span><div><i style={{ width: Math.round(vm.force * 100) + "%" }} /></div></div>
          <small className={vm.vire ? "vire" : vm.note || ""}>{vm.vire ? B.vire : vm.note ? B.notes[vm.note] : B.aideCourse}</small>
          {vm.rec != null && <small className="rec">{B.record(chrono(vm.rec))}</small>}
        </div>
      )}
      {(a === "haut" || a === "monte") && <div className="bains-barre"><div className="bains-titre">{B.hauteur(vm.h)}</div><small>{vm.h === "1" || vm.h === "3" ? (doigt() ? B.aidePlancheDoigt : B.aidePlanche) : doigt() ? B.aidePlongeonDoigt : B.aidePlongeon}</small></div>}
      {a === "rebond" && <div className="bains-barre"><div className="bains-titre">{vm.cran ? B.rebond(vm.cran) : B.hauteur(vm.h)}</div><small className={vm.eu === "juste" ? "juste" : vm.eu === "bond" ? "bon" : vm.eu === "rate" ? "rate" : ""}>{vm.eu && B.rebonds[vm.eu] ? B.rebonds[vm.eu] : B.aideRebond}</small></div>}
      {a === "vol" && vm.tours > 0.2 && <div className="bains-tours">{B.demi(Math.floor(vm.tours * 2 + 0.25))}</div>}
      {a === "capsule" && vm.t > 0.6 && vm.t < 3.4 && <div className="bains-passer">{doigt() ? B.passerDoigt : B.passer}</div>}
      {a === "tube" && (
        <div className="bains-barre tube">
          <div className="bains-chrono">{chrono(vm.t)}</div><div className={"bains-titre" + (vm.juste ? " juste" : "")}>{Math.round(vm.v)} km/h</div>
          <div className="bains-ligne"><i style={{ width: vm.s * 100 + "%" }} /></div>{vm.t < 4 && <small>{B.aideTube}</small>}
        </div>
      )}
      {a === "tube" && Math.abs(vm.vire) > 0.4 && <div className={"bains-fleche " + (vm.vire > 0 ? "d" : "g") + (vm.juste ? " juste" : "")} aria-hidden="true">{vm.vire > 0 ? "❯❯❯" : "❮❮❮"}</div>}
      {vm.defi && !geste && !vm.choix && vm.defi.peut && !f && (
        <div className="bains-defi"><strong>{B.defi.titre(vm.defi.nom)}</strong><span>{vm.defi.k === "course" ? B.defi.monte : vm.defi.ph === "atoi" ? B.defi.bats(vm.defi.note.toFixed(1)) : B.defi.regarde}</span>{vm.defi.reste > 0 && <i>{vm.defi.reste}</i>}<button type="button" onClick={() => act("defiNon")}>{B.defi.non}</button></div>
      )}
      {f && !plein && (
        <button type="button" className={"bains-fin" + (f.qui ? " qui" : "")} onClick={() => act("fermer")}>
          {f.k === "note" ? (
            <>
              <div className="bains-juges">{f.note.juges.map((n, i) => <span key={i} style={{ animationDelay: 0.5 + i * 0.35 + "s" }}>{n.toFixed(1)}</span>)}</div>
              <strong style={{ animationDelay: "1.7s" }}>{f.note.total.toFixed(1)}</strong>
              <small>{f.qui ? B.defi.deQui(f.qui) : B.entree(f.note)}</small>
              {f.defi && <small className={f.defi.gagne ? "gagne" : "perdu"}>{f.defi.gagne ? B.defi.gagne(f.defi.nom, f.defi.v.toFixed(1)) : B.defi.perdu(f.defi.nom, f.defi.v.toFixed(1))}</small>}
            </>
          ) : f.k === "gym" ? (
            <><strong className="mots">{B.gym.fini(f.juste, f.sur)}</strong><small>{f.compte ? B.gym.bien : B.gym.moyen}</small>{f.max > 3 && <small>{B.gym.serie(f.max)}</small>}</>
          ) : f.k === "bal" ? (
            <><strong>{f.note.toFixed(1)}</strong><small>{(f.avec ? B.bal.mentions : B.bal.mentionsSeul)[f.note >= 9.2 ? 0 : f.note >= 7.5 ? 1 : f.note >= 5 ? 2 : 3]}</small><small>{B.bal.danses[f.d][0]}{f.avec ? " · " + B.bal.avec(f.avec) : ""} · {B.bal.fini(f.juste, f.sur)}</small></>
          ) : f.k === "palets" ? (
            <><strong className={f.lui == null ? "" : "mots"}>{f.lui == null ? f.v : `${f.v} - ${f.lui}`}</strong><small className={f.lui == null ? "" : f.v > f.lui ? "gagne" : "perdu"}>{f.lui == null ? (f.neuf ? B.palets.neuf : B.palets.record(Math.max(f.rec, f.v))) : f.v > f.lui ? B.palets.gagne(f.nom) : f.v < f.lui ? B.palets.perdu(f.nom) : B.palets.egal}</small>{f.lui == null && f.v < 20 && <small>{B.palets.bien}</small>}</>
          ) : f.k === "volley" ? (
            <><strong>{f.pts[0]} - {f.pts[1]}</strong><small>{f.gagne ? B.volley.gagne : B.volley.perdu}</small></>
          ) : (
            <>
              <strong>{chrono(f.v)}</strong>
              <small>{f.rec == null ? B.premier : f.v < f.rec ? B.battu((f.rec - f.v).toFixed(2)) : B.manque((f.v - f.rec).toFixed(2))}</small>
              {f.k === "course" && f.coups > 0 && <small>{B.justesse(f.juste, f.coups)}</small>}
              {f.defi && <small className={f.defi.gagne ? "gagne" : "perdu"}>{f.defi.gagne ? B.defi.gagne(f.defi.nom, chrono(f.defi.v)) : B.defi.perdu(f.defi.nom, chrono(f.defi.v))}</small>}
            </>
          )}
        </button>
      )}
      {!vm.visite && vm.salle && ["thermes", "sauna", "hammam"].includes(vm.salle) && !geste && !vm.choix && (
        <div className={"bains-thermes" + (vm.risque > 0.55 ? " danger" : "")}>{["sauna", "hammam", "froid"].map((k) => <span key={k} className={(vm.th && vm.th[k] >= THERMES[k] ? "fait" : "") + (vm.lieu === k ? " ici" : "")}><i style={{ width: Math.min(100, ((vm.th && vm.th[k]) || 0) / THERMES[k] * 100) + "%" }} />{B.salles[k]}</span>)}{vm.risque > 0.02 && TROP[vm.lieu] && <em>{vm.risque >= 1 ? B.sors : B.bientot}</em>}</div>
      )}
      {!plein && !vm.choix && !vm.vol && vm.corps && !vm.visite && (
        <div className="bains-corps" key={vm.bat}>
          {[["forme", vm.corps.f], ["perf", vm.corps.p]].map(([k, v]) => <div key={k} className={k} title={B.corpsAide[k]}><span>{B.corps[k]}</span><b><i style={{ width: v + "%" }} /></b><u>{v}</u></div>)}
          {vm.linge !== "habille" && <small>{vm.linge === "bras" ? B.lingeBras : B.lingeCasier(vm.casier)}</small>}
          {vm.longueurs > 0 && <small>{B.nLongueurs(vm.longueurs)}</small>}
        </div>
      )}
      {(vm.choix === "cabine" || vm.choix === "boutique") && <Rayon vm={vm} B={B} act={act} genre={genre} peindre={peindre} />}
      {vm.titre && !vm.choix && <div className="bains-lieu" key={vm.titre}><strong>{B.titres[vm.titre][0]}</strong><span>{B.titres[vm.titre][1]}</span></div>}
      {vm.souffle && <button type="button" className={"bains-souffle" + (vm.souffle.tenu ? " tenu" : "")} onPointerDown={(e) => { e.preventDefault(); act("souffle", true); }} onPointerUp={() => act("souffle", false)} onPointerLeave={() => act("souffle", false)}>{vm.souffle.fait ? B.souffle.fait : vm.souffle.ins ? B.souffle.ins : B.souffle.exp}</button>}
      {vm.ciel != null && <div className="bains-ciel">{vm.ciel ? B.ciel[vm.ciel] : B.cielAide}</div>}
      {a === "lunette" && vm.lunette && (
        <div className="bains-lunette"><strong>{B.lunette.titre(vm.lunette.n, vm.lunette.sur)}</strong><span className={vm.lunette.neuf ? "neuf" : ""}>{vm.lunette.neuf ? `${B.lunette.noms[vm.lunette.neuf]}. ${vm.lunette.n === vm.lunette.sur ? B.lunette.tout : B.lunette.vu}` : vm.lunette.ami ? B.lunette.ami(vm.lunette.ami) : vm.lunette.vise ? B.lunette.noms[vm.lunette.vise] : B.lunette.rien}</span><small>{doigt() ? B.lunette.aideDoigt : B.lunette.aide}</small><button type="button" onClick={() => act("lunetteFin")}>{B.merci}</button></div>
      )}
      {vm.disque && <Disques vm={vm} B={B} act={act} />}
      {vm.bal && !f && (
        <>
          <div className={"bains-bal d" + vm.bal.d}><strong>{B.bal.danses[vm.bal.d][0]}</strong><span>{vm.bal.attend ? B.bal.attend(vm.bal.avec) : vm.bal.pause ? B.bal.pause(vm.bal.pause) : vm.bal.suite > 3 ? B.bal.suite(vm.bal.suite) : vm.bal.vu < 3 ? B.bal.aide : vm.bal.avec ? B.bal.avec(vm.bal.avec) : B.bal.seul}</span></div>
          <div className="bains-fleches">{[["◀", 0], ["▲", 2], ["▼", 3], ["▶", 1]].map(([s, g]) => <button key={g} type="button" className={"g" + g} onPointerDown={(e) => { e.preventDefault(); act("bal", g); }}>{s}</button>)}</div>
          <button type="button" className="bains-quitte gym bal" onClick={() => act("balFin")}>{B.bal.quitter}</button>
        </>
      )}
      {vm.palets && !f && (
        <>
          <div className="bains-palets"><span className={"c" + vm.palets.role}><b>{vm.palets.moi}</b>{B.palets.toi}</span>{vm.palets.lui != null && <span className={"c" + (1 - vm.palets.role)}><b>{vm.palets.lui}</b>{vm.palets.nom}</span>}<small>{vm.palets.tour ? (vm.palets.reste === 4 ? (doigt() ? B.palets.aideDoigt : B.palets.aide) : vm.palets.reste ? B.palets.reste(vm.palets.reste) : "") : B.palets.attends(vm.palets.nom)}{vm.palets.lui == null && vm.palets.rec > 0 && vm.palets.reste < 4 ? " · " + B.palets.record(vm.palets.rec) : ""}</small></div>
          <div className="bains-fleches palets">{[["▲", -1], ["▼", 1]].map(([s, g]) => <button key={g} type="button" className="g0" onPointerDown={(e) => { e.preventDefault(); act("paletY", g); }} onPointerUp={() => act("paletY", 0)} onPointerLeave={() => act("paletY", 0)}>{s}</button>)}<button type="button" className="g1 large" onPointerDown={(e) => { e.preventDefault(); act("palet", 1); }} onPointerUp={() => act("palet", 0)} onPointerLeave={() => act("palet", 0)}>{B.palets.pousser}</button></div>
          <button type="button" className="bains-quitte gym bal" onClick={() => act("paletsFin")}>{B.palets.quitter}</button>
        </>
      )}
      {a === "gym" && vm.gym && (
        <>
          <div className={"bains-gym" + (vm.gym.solo ? " solo" : "")} style={{ bottom: vm.gym.bande + 8 + "px" }}><strong key={vm.gym.solo || "t"}>{vm.gym.solo ? B.gym.figures[vm.gym.solo] : B.gym.titre}</strong><span>{vm.gym.phase === "appel" ? B.gym.attend(vm.gym.dans) : vm.gym.solo ? B.gym.aideSolo : B.gym.aide}</span></div>
          {vm.gym.offre > 0 && <button type="button" className="bains-flex" style={{ bottom: vm.gym.bande + 66 + "px" }} onPointerDown={(e) => { e.preventDefault(); act("solo"); }}><b>FLEXING PRO MAX</b><small>{B.gym.offre(vm.gym.offre)}</small></button>}
          <div className="bains-fleches">{[["◀", 0], ["▲", 2], ["▼", 3], ["▶", 1]].map(([s, g]) => <button key={g} type="button" className={"g" + g} onPointerDown={(e) => { e.preventDefault(); act("gym", g); }}>{s}</button>)}</div>
          <button type="button" className="bains-quitte gym" onClick={() => act("gymFin")}>{B.gym.quitter}</button>
        </>
      )}
      {vm.vol && !vm.choix && (
        <div className={"bains-volley" + (vm.vol.joue ? "" : " vu")}>
          <div className="score"><span>{vm.vol.noms[0].join(" + ")}</span><b key={"a" + vm.vol.a}>{vm.vol.a}</b><i>-</i><b key={"b" + vm.vol.b}>{vm.vol.b}</b><span>{vm.vol.noms[1].join(" + ")}</span></div>
          {vm.vol.sert ? <small>{B.volley.sert}</small> : vm.vol.note ? <small className={vm.vol.note}>{B.volley.notes[vm.vol.note]}</small> : null}
        </div>
      )}
      {vm.vol && vm.vol.joue && <><button type="button" className="bains-frappe" onPointerDown={(e) => { e.preventDefault(); act("frappe"); }}>{B.volley.frappe}</button><button type="button" className="bains-quitte" onClick={() => act("volleyFin")}>{B.volley.quitter}</button></>}
      {vm.choix === "ascenseur" && <Ascenseur vm={vm} B={B} act={act} />}
      {vm.choix === "hotesse" && <Hotesse B={B} act={act} vis={vm.visitable} />}
      {vm.visite && !(vm.visite.k === "appel" && vm.visite.seul) && !plein && !vm.choix && !vm.vol && !vm.photo && <Visite v={vm.visite} V={B.visite} act={act} />}
      {vm.photo && !vm.choix && <Photo p={vm.photo} V={B.visite} act={act} />}
    </div>
  );
}
