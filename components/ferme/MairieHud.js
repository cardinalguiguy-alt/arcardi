"use client";
/* =============================================================================
   MairieHud.js — L'ÉCRAN DE L'HÔTEL DE VILLE (2026-12-27) : Barnabé à qui l'on demande son chemin, Clémence la géomètre, la ville en miniature. Ce qui se voit DANS la mairie est peint par le jeu (`mairieJeu.js`).
   ⚠️ Comme `NefHud` : il se redessine seul depuis une VUE (`getVM`), et il en reprend les habits (`.nef-carte`, app/globals.css).
   ========================================================================== */
import { TRIBUNAL_FERME } from "./fermeConstants";
import { useEffect, useRef, useState } from "react";
const tient = (t) => t.replace(/ ([:;?!»])/g, " $1");   // un « : » ne commence jamais une ligne
const doigt = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
export default function MairieHud({ getVM, L, act, tirer }) {
  const [vm, setVm] = useState(null), cle = useRef(""), P = useRef(null);
  useEffect(() => { const t = setInterval(() => { const v = getVM(), k = JSON.stringify(v); if (k !== cle.current) { cle.current = k; setVm(v); } }, 90); return () => clearInterval(t); }, [getVM]);
  if (!vm) return null; const B = L.mairie, G = L.nef.regard, V = vm.ville, marche = !vm.siege;
  const bas = (e) => { P.current = [e.clientX, e.clientY]; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }, bouge = (e) => { if (!P.current) return; tirer(e.clientX - P.current[0], e.clientY - P.current[1]); P.current = [e.clientX, e.clientY]; }, haut = () => { P.current = null; };
  return (<div className="nef-hud mairie-hud">
    {/* lever les yeux : les mêmes gestes et les mêmes habits que dans la cathédrale (`NefHud.js`) */}
    {vm.vue && vm.u > 0.2 && <div className={"nef-regard" + (marche ? " marche" : "")} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} />}
    {vm.vue && vm.geste && !vm.choix && <button key={vm.geste} type="button" className="nef-geste" onClick={(e) => { e.currentTarget.blur(); act("agir"); }}>{!doigt() && <kbd>E</kbd>}<span>{B.invites[vm.geste].replace(/^E ?: ?/, "")}</span></button>}
    {vm.vue && vm.u > 0.6 && !vm.choix && <div className="nef-aide"><span>{doigt() ? (marche ? G.doigtDebout : G.doigt) : marche ? G.sourisDebout : G.souris}</span><button type="button" onClick={() => act("revenir")}>{G.revenir}{doigt() ? "" : " (V)"}</button></div>}
    {vm.peut && !vm.choix && !V && <button type="button" className="nef-oeil" onClick={() => act("yeux")} title={B.yeux} aria-label={B.yeux}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 16 Q16 3 29 16 Q16 29 3 16 Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" /><circle cx="16" cy="16" r="5" fill="currentColor" /></svg><span>{G.yeuxCourt}</span></button>}
    {vm.choix === "firmin" && <div className="nef-carte" role="dialog" aria-label={B.firmin.titre}><h3>{B.firmin.titre}</h3><p className="sous">{B.firmin.sous}</p><div className="tour"><strong>{tient(B.firmin.demande)}</strong><div className="choix col">{vm.lieux.map((l) => <button key={l} type="button" onClick={() => act("guide", l)}>{tient(B.lieux[l])}</button>)}</div></div><button type="button" className="ok" onClick={() => act("fermer")}>{B.merci}</button></div>}
    {vm.choix === "odile" && <div className="nef-carte" role="dialog" aria-label={B.odile.titre}><h3>{B.odile.titre}</h3><p className="sous">{B.odile.sous}</p><div className="choix col">{Object.keys(B.odile.questions).map((k) => <button key={k} type="button" onClick={() => act("odile", k)}>{tient(B.odile.questions[k])}</button>)}</div><button type="button" className="ok" onClick={() => act("fermer")}>{B.merci}</button></div>}
    {vm.guide && !vm.guide.fini && !vm.choix && <div className="mairie-suivre"><span>{tient(B.firmin.suivre(B.vers[vm.guide.l]))}</span><button type="button" onClick={() => act("lacher")}>{B.firmin.seul}</button></div>}
    {V && <div className="mairie-ville"><button type="button" aria-label={B.avant} onClick={() => act("ville", -1)}>‹</button><div aria-live="polite"><h3>{B.ville[V.id][0]}</h3><p>{V.id === "tribunal" && TRIBUNAL_FERME ? L.tribunalFerme.mairie : tient(B.ville[V.id][1])}</p></div><button type="button" aria-label={B.apres} onClick={() => act("ville", 1)}>›</button><button type="button" className="fermer" onClick={() => act("quitter")}>{B.reculer}</button></div>}
  </div>);
}
