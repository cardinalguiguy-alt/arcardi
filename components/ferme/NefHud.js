"use client";
/* =============================================================================
   NefHud.js — L'ÉCRAN DE LA CATHÉDRALE (2026-12-25) : sœur Marthe à qui l'on parle, la légende de ce qu'on regarde, l'aide du regard, la visite, la musique, et la
   console de l'orgue (`ConsoleOrgue.js`). Ce qui se voit DANS l'église est peint par le jeu.
   ⚠️ Comme `BainsHud` : il se redessine seul depuis une VUE (`getVM`) ; le jeu ne re-rend pas pour lui.
   ⚠️ ASSIS, tout l'écran se fait glisser pour regarder autour de soi (`tirer`) : c'est un calque, sous les boutons.
   ========================================================================== */
import { useEffect, useRef, useState } from "react";
import ConsoleOrgue from "./ConsoleOrgue";
const doigt = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

const tient = (t) => t.replace(/ ([:;?!»])/g, "\u00a0$1");   // un « : » ne commence jamais une ligne
const Soeur = ({ B, vis, peut, act }) => (
  <div className="nef-carte" role="dialog" aria-label={B.soeurTitre}>
    <h3>{B.soeurTitre}</h3><p className="sous">{B.sousTitre}</p>
    {vis && <div className="tour"><strong>{B.visite.demande}</strong><p>{tient(vis.peut ? B.visite.sous : vis.concert ? B.visite.concert : B.visite.occupee)}</p><div className="choix">
      {vis.peut === "demande" && <><button type="button" className="or" onClick={() => act("visite", "seul")}>{B.visite.seul}</button><button type="button" className="or" onClick={() => act("visite", "groupe")}>{B.visite.groupe}</button></>}{vis.peut === "joindre" && <button type="button" className="or" onClick={() => act("visiteJoindre")}>{B.visite.joindre}</button>}</div></div>}
    <div className="choix col">{Object.keys(B.questions).map((k) => <button key={k} type="button" onClick={() => act("demander", k)}>{tient(B.questions[k])}</button>)}{peut && <button type="button" onClick={() => act("pieces")}>{B.pieces.parMarthe}</button>}</div>
    <button type="button" className="ok" onClick={() => act("fermer")}>{B.merci}</button>
  </div>
);
/* 2026-12-25 — « une autre pièce, maître Aurélien ? » : son cahier, avec la durée de chaque morceau. */
const Pieces = ({ L, B, vm, act }) => (
  <div className="nef-carte" role="dialog" aria-label={B.pieces.titre}>
    <h3>{B.pieces.titre}</h3><p className="sous">{B.pieces.sous}</p>
    <div className="choix col">{(vm.pieces || []).map((p) => <button key={p.id} type="button" disabled={p.ici} className="piece" onClick={() => act("piece", p.id)}><b>{L.orgue.piece(p)}</b><i>{[p.auteur, p.cat].filter(Boolean).join(", ")}</i><em>{p.ici ? B.pieces.ici : `${Math.floor(p.d / 60)}:${String(p.d % 60).padStart(2, "0")}`}</em></button>)}</div>
    <button type="button" className="ok" onClick={() => act("fermer")}>{B.pieces.rien}</button>
  </div>
);
const Visite = ({ v, V, act }) => (
  <div className={"nef-visite " + v.k}>
    <strong>{v.k === "invite" ? V.inviteTitre(v.qui) : v.k === "appel" ? V.appelTitre : V.titre(v.i + 1, v.sur)}</strong><span>{v.k === "tour" ? V.noms[v.id] : V.dans(v.dans)}</span>
    {v.k === "tour" && <p className="pas" aria-hidden="true">{Array.from({ length: v.sur }, (_, i) => <b key={i} className={i < v.i ? "fait" : i === v.i ? "ici" : ""} />)}</p>}{v.k === "appel" && <small>{V.avec(v.noms)}</small>}{v.k === "tour" && v.flane && <small>{V.flane}</small>}
    <div>{v.k === "invite" && <button type="button" className="or" onClick={() => act("visiteJoindre")}>{V.inviter}</button>}{((v.k === "appel" && v.chef) || (v.k === "tour" && v.chef)) && <button type="button" className="or" onClick={() => act("visiteSuite")}>{v.k === "appel" ? V.partir : V.suite}</button>}{v.k !== "invite" && <button type="button" onClick={() => act("visiteQuitter")}>{V.quitter}</button>}</div>
  </div>
);
/* 2026-12-25 — à la corde d'une cloche : son nom, l'élan qu'elle a pris, et le bouton qui s'allume quand c'est le moment. */
const Sonner = ({ v, C, act }) => (
  <div className={"nef-sonne" + (v.tir ? " tir" : "")}>
    <div className="qui"><strong>{C.cloches[v.i][0]}</strong><span>{v.juge == null ? (v.n < 3 ? tient(C.cloches[v.i][1]) : tient(doigt() ? C.doigt : C.aide)) : v.juge > 0 ? C.juste : v.juge < 0 ? C.contre : C.presque}</span><i role="img" aria-label={C.elan(Math.round(v.amp * 100))}><b style={{ width: Math.round(v.amp * 100) + "%" }} /></i></div>
    <button type="button" className="or" onPointerDown={(e) => { e.preventDefault(); act("tirer"); }}>{C.tirer}</button><button type="button" onClick={() => act("lacher")}>{C.lacher}</button>
  </div>
);
/* La légende sous ce qu'on regarde ; le livre, lui, porte sa phrase sur la page. */
function Legende({ vm, B, act }) {
  const T = vm.haut && vm.v != null ? B.vitraux[vm.v] : vm.quoi === "portrait" ? (vm.vu ? B.soeurs[vm.i] : B.voile) : vm.quoi === "vitrail" ? B.vitraux[vm.v] : vm.quoi === "cloture" ? B.cloture[vm.n] : vm.quoi === "statue" ? B.statues[vm.n] : B[vm.quoi] || B.clocher[vm.quoi]; if (!T) return null;
  return (<div className={"nef-legende" + (vm.fin ? " fin" : "")} key={T[0]}>{vm.quoi === "livre" && <blockquote>{tient(B.pages[vm.jour % B.pages.length])}</blockquote>}<div><h3>{tient(T[0])}</h3>{T[1] && <p>{tient(T[1])}</p>}<div className="choix">{vm.quoi === "portrait" && <button type="button" onClick={() => act("haut")}>{vm.haut ? B.voirBas : B.voirHaut}</button>}{vm.quoi === "cloture" && <button type="button" onClick={() => act("suivante")}>{B.sceneSuivante}</button>}<button type="button" className="or" onClick={() => act("fermer")}>{B.fermer}</button></div></div></div>);
}

export default function NefHud({ getVM, L, act, tirer, nef }) {
  const [vm, setVm] = useState(null), cle = useRef(""), P = useRef(null), B = L.nef;
  useEffect(() => { const id = setInterval(() => { const v = getVM(), k = v ? JSON.stringify(v) : ""; if (k !== cle.current) { cle.current = k; setVm(v); } }, 80); return () => clearInterval(id); }, [getVM]);
  if (!vm) return null; const N = nef(), vue = !!vm.vue, marche = vm.act === "yeux", regard = vue && vm.u > 0.6;
  if (vm.console && N) return <ConsoleOrgue instrument={N.I} L={L.orgue} fermer={() => act("descendre")} miroir={N.miroir} nuit={N.nuit} voisins={null} />;
  const bas = (e) => { P.current = [e.clientX, e.clientY]; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }, bouge = (e) => { if (!P.current) return; tirer(e.clientX - P.current[0], e.clientY - P.current[1]); P.current = [e.clientX, e.clientY]; }, haut = () => { P.current = null; };
  return (
    <div className="nef-hud">
      {vue && vm.u > 0.2 && <div className={"nef-regard" + (marche ? " marche" : "")} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} />}
      {/* 2026-12-26 — ce que E fera de ce qu'on regarde ; au doigt, c'est le bouton. Le texte de l'invite commence par « E : », que la touche dessinée remplace. */}
      {marche && regard && vm.geste && !vm.choix && B.invites[vm.geste] && <button key={vm.geste} type="button" className={"nef-geste" + (vm.crypte === "nuit" ? " discret" : "")} onClick={(e) => { e.currentTarget.blur(); act("agir"); }}>{!doigt() && <kbd>E</kbd>}<span>{B.invites[vm.geste].replace(/^E ?: ?/, "")}</span></button>}
      {/* 2026-12-26 — les trois vues du concert, et sa propre chaise ; C passe de l'une à l'autre */}
      {regard && vm.plans && !vm.choix && <div className="nef-plans" role="group" aria-label={B.concert.plans.titre}>{!doigt() && <kbd>C</kbd>}{vm.plans.map((k) => <button key={k} type="button" className={vm.plan === k ? "ici" : ""} aria-pressed={vm.plan === k} onClick={(e) => { e.currentTarget.blur(); act("plan", k); }}>{B.concert.plans[k === "place" && marche ? "debout" : k === "cordes" && vm.archets ? "archets" : k]}</button>)}</div>}
      {regard && !vm.sonne && !vm.choix && !vm.fiche && !vm.fuite && <div className={"nef-aide" + (vm.crypte === "nuit" ? " discret" : "")}><span>{doigt() ? (marche ? B.regard.doigtDebout : B.regard.doigt) : marche ? B.regard.sourisDebout : B.regard.souris}</span><button type="button" onClick={() => act("fermer")}>{marche ? B.regard.revenir + (doigt() ? "" : " (V)") : B.regard.lever}</button></div>}
      {vm.peut && !vm.act && !vm.choix && <button type="button" className="nef-oeil" onClick={() => act("yeux")} title={B.regard.yeux} aria-label={B.regard.yeux}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 16 Q16 3 29 16 Q16 29 3 16 Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" /><circle cx="16" cy="16" r="5" fill="currentColor" /></svg><span>{B.regard.yeuxCourt}</span></button>}
      {vm.sonne && <Sonner v={vm.sonne} C={B.clocher} act={act} />}
      {/* 2026-12-28 — la crypte : la fiche de ce qu'on regarde, sous la vue qui reste ouverte */}
      {vm.fiche && B.crypte.fiches[vm.fiche] && <div className="nef-legende fiche" key={vm.fiche}>{["oiseaux", "poisson", "chrisme", "rinceaux"].includes(vm.fiche) && <img className="nef-releve" src={`/town/nef/cr-releve-${vm.fiche}.webp`} alt="" draggable={false} />}<div><h3>{tient(B.crypte.fiches[vm.fiche][0])}</h3><p>{tient(B.crypte.fiches[vm.fiche][1])}</p><div className="choix"><button type="button" onClick={() => act("fermer")}>{B.fermer}</button></div></div></div>}
      {vm.act === "voir" && <Legende vm={vm} B={B} act={act} />}
      {vm.act === "laby" && <div className="nef-aide"><strong>{B.laby(vm.laby)}</strong><span>{B.labyAide}</span><button type="button" onClick={() => act("fermer")}>{B.quitterLaby}</button></div>}
      {vm.choix === "soeur" && <Soeur B={B} vis={vm.visitable} peut={vm.demande} act={act} />}
      {vm.choix === "pieces" && <Pieces L={L} B={B} vm={vm} act={act} />}
      {vm.visite && !(vm.visite.k === "appel" && vm.visite.seul) && !vm.choix && (!regard || marche) && vm.act !== "voir" && <Visite v={vm.visite} V={B.visite} act={act} />}
      {vm.offert && !vm.act && !vm.visite && <div className="nef-note">{B.offert}</div>}
      {/* 2026-12-26 — le concert : le titre reste, comme pour l'orgue ; en regardant autour de soi, il s'efface au bout de quelques secondes (`.nef-concert.vue`) */}
      {vm.concert && !vm.choix && vm.act !== "voir" && <div key={vm.concert.titre} className={"nef-musique nef-concert" + (regard ? " vue" : "")}><strong>{B.concert.titre(vm.concert.titre)}</strong><em>{vm.concert.auteur}, {vm.concert.cat}</em><small>{vm.concert.k === "bravo" ? B.concert.bravo : B.concert.sous}</small></div>}
      {vm.musique && !vm.choix && !vm.tour && vm.act !== "voir" && <div className="nef-musique">{vm.musique.titre && <strong>{B.musique(L.orgue.piece(vm.musique))}</strong>}{vm.musique.auteur && <em>{[vm.musique.auteur, vm.musique.cat].filter(Boolean).join(", ")}</em>}<small>{vm.musique.tourne ? B.pieces.tourne : vm.musique.pour != null ? (vm.musique.pour ? B.pieces.pour(vm.musique.pour) : B.pieces.pourToi) : vm.musique.qui == null ? B.augustin : vm.musique.qui === "moi" ? B.tuJoues : B.joueePar(vm.musique.qui)}</small>{vm.musique.qui == null && vm.demande && !vm.musique.tourne && <button type="button" onClick={() => act("pieces")}>{B.pieces.autre}</button>}{vm.musique.stop && <button type="button" onClick={() => act("taire")}>{B.taire}</button>}</div>}
    </div>
  );
}
