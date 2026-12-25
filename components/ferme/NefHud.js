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
const Soeur = ({ B, vis, act }) => (
  <div className="nef-carte" role="dialog" aria-label={B.soeurTitre}>
    <h3>{B.soeurTitre}</h3><p className="sous">{B.sousTitre}</p>
    {vis && <div className="tour"><strong>{B.visite.demande}</strong><p>{tient(vis.peut ? B.visite.sous : B.visite.occupee)}</p><div className="choix">
      {vis.peut === "demande" && <><button type="button" className="or" onClick={() => act("visite", "seul")}>{B.visite.seul}</button><button type="button" className="or" onClick={() => act("visite", "groupe")}>{B.visite.groupe}</button></>}{vis.peut === "joindre" && <button type="button" className="or" onClick={() => act("visiteJoindre")}>{B.visite.joindre}</button>}</div></div>}
    <div className="choix col">{Object.keys(B.questions).map((k) => <button key={k} type="button" onClick={() => act("demander", k)}>{tient(B.questions[k])}</button>)}</div>
    <button type="button" className="ok" onClick={() => act("fermer")}>{B.merci}</button>
  </div>
);
const Visite = ({ v, V, act }) => (
  <div className={"nef-visite " + v.k}>
    <strong>{v.k === "invite" ? V.inviteTitre(v.qui) : v.k === "appel" ? V.appelTitre : V.titre(v.i + 1, v.sur)}</strong><span>{v.k === "tour" ? V.noms[v.id] : V.dans(v.dans)}</span>
    {v.k === "tour" && <p className="pas" aria-hidden="true">{Array.from({ length: v.sur }, (_, i) => <b key={i} className={i < v.i ? "fait" : i === v.i ? "ici" : ""} />)}</p>}{v.k === "appel" && <small>{V.avec(v.noms)}</small>}{v.k === "tour" && v.flane && <small>{V.flane}</small>}
    <div>{v.k === "invite" && <button type="button" className="or" onClick={() => act("visiteJoindre")}>{V.inviter}</button>}{((v.k === "appel" && v.chef) || (v.k === "tour" && v.chef)) && <button type="button" className="or" onClick={() => act("visiteSuite")}>{v.k === "appel" ? V.partir : V.suite}</button>}{v.k !== "invite" && <button type="button" onClick={() => act("visiteQuitter")}>{V.quitter}</button>}</div>
  </div>
);
/* La légende sous ce qu'on regarde ; le livre, lui, porte sa phrase sur la page. */
function Legende({ vm, B, act }) {
  const T = vm.haut && vm.v != null ? B.vitraux[vm.v] : vm.quoi === "portrait" ? (vm.vu ? B.soeurs[vm.i] : B.voile) : vm.quoi === "vitrail" ? B.vitraux[vm.v] : B[vm.quoi]; if (!T) return null;
  return (<div className={"nef-legende" + (vm.fin ? " fin" : "")} key={T[0]}>{vm.quoi === "livre" && <blockquote>{tient(B.pages[vm.jour % B.pages.length])}</blockquote>}<div><h3>{tient(T[0])}</h3>{T[1] && <p>{tient(T[1])}</p>}<div className="choix">{vm.quoi === "portrait" && <button type="button" onClick={() => act("haut")}>{vm.haut ? B.voirBas : B.voirHaut}</button>}<button type="button" className="or" onClick={() => act("fermer")}>{B.fermer}</button></div></div></div>);
}

export default function NefHud({ getVM, L, act, tirer, nef }) {
  const [vm, setVm] = useState(null), cle = useRef(""), P = useRef(null), B = L.nef;
  useEffect(() => { const id = setInterval(() => { const v = getVM(), k = v ? JSON.stringify(v) : ""; if (k !== cle.current) { cle.current = k; setVm(v); } }, 80); return () => clearInterval(id); }, [getVM]);
  if (!vm) return null; const N = nef(), regard = (vm.act === "assis" || vm.act === "genou") && vm.u > 0.6;
  if (vm.console && N) return <ConsoleOrgue instrument={N.I} L={L.orgue} fermer={() => act("descendre")} miroir={N.miroir} nuit={N.nuit} voisins={null} />;
  const bas = (e) => { P.current = [e.clientX, e.clientY]; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }, bouge = (e) => { if (!P.current) return; tirer(e.clientX - P.current[0], e.clientY - P.current[1]); P.current = [e.clientX, e.clientY]; }, haut = () => { P.current = null; };
  return (
    <div className="nef-hud">
      {(vm.act === "assis" || vm.act === "genou") && vm.u > 0.2 && <div className="nef-regard" onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} />}
      {regard && <div className="nef-aide"><span>{doigt() ? B.regard.doigt : B.regard.souris}</span><button type="button" onClick={() => act("fermer")}>{B.regard.lever}</button></div>}
      {vm.act === "voir" && <Legende vm={vm} B={B} act={act} />}
      {vm.act === "laby" && <div className="nef-aide"><strong>{B.laby(vm.laby)}</strong><span>{B.labyAide}</span><button type="button" onClick={() => act("fermer")}>{B.quitterLaby}</button></div>}
      {vm.choix === "soeur" && <Soeur B={B} vis={vm.visitable} act={act} />}
      {vm.visite && !(vm.visite.k === "appel" && vm.visite.seul) && !vm.choix && !regard && vm.act !== "voir" && <Visite v={vm.visite} V={B.visite} act={act} />}
      {vm.offert && !vm.act && !vm.visite && <div className="nef-note">{B.offert}</div>}
      {vm.musique && !vm.choix && vm.act !== "voir" && <div className="nef-musique">{vm.musique.titre && <strong>{B.musique(L.orgue.piece(vm.musique))}</strong>}{vm.musique.auteur && <em>{[vm.musique.auteur, vm.musique.cat].filter(Boolean).join(", ")}</em>}<small>{vm.musique.qui == null ? B.augustin : vm.musique.qui === "moi" ? B.tuJoues : B.joueePar(vm.musique.qui)}</small>{vm.musique.stop && <button type="button" onClick={() => act("taire")}>{B.taire}</button>}</div>}
    </div>
  );
}
