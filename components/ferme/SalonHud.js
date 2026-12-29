"use client";
/* SalonHud.js — chez Froufrou, ce qui se pose sur la vue en 3D (2026-12-29) : le bouton « V », tirer l'image pour regarder, ce que E ferait, revenir. Les mêmes gestes et les mêmes habits que dans la cathédrale et la mairie (`NefHud.js`, `MairieHud.js`). Il se redessine seul, quand ce qu'il montre change. */
import { useEffect, useRef, useState } from "react";
const doigt = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
export default function SalonHud({ getVM, L, act, tirer }) {
  const [vm, setVm] = useState(null), cle = useRef(""), P = useRef(null);
  useEffect(() => { const t = setInterval(() => { const v = getVM(), k = JSON.stringify(v); if (k !== cle.current) { cle.current = k; setVm(v); } }, 90); return () => clearInterval(t); }, [getVM]);
  if (!vm) return null; const B = L.salonNeuf, G = B.yeux, marche = !vm.assis;
  const bas = (e) => { P.current = [e.clientX, e.clientY]; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }, bouge = (e) => { if (!P.current) return; tirer(e.clientX - P.current[0], e.clientY - P.current[1]); P.current = [e.clientX, e.clientY]; }, haut = () => { P.current = null; };
  return (<div className="nef-hud mairie-hud">
    {vm.vue && vm.u > 0.2 && <div className={"nef-regard" + (marche ? " marche" : "")} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} />}
    {vm.vue && vm.geste && <button key={vm.geste} type="button" className="nef-geste" onClick={(e) => { e.currentTarget.blur(); act("agir"); }}>{!doigt() && <kbd>E</kbd>}<span>{B.invites[vm.geste].replace(/^E ?: ?/, "")}</span></button>}
    {vm.vue && vm.u > 0.6 && <div className="nef-aide"><span>{doigt() ? (marche ? G.doigtDebout : G.doigt) : marche ? G.debout : vm.seance ? G.seance : G.souris}</span><button type="button" onClick={(e) => { e.currentTarget.blur(); act("revenir"); }}>{G.revenir}{doigt() ? "" : " (V)"}</button></div>}
    {vm.peut && <button type="button" className="nef-oeil" onClick={(e) => { e.currentTarget.blur(); act("yeux"); }} title={G.voir} aria-label={G.voir}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 16 Q16 3 29 16 Q16 29 3 16 Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" /><circle cx="16" cy="16" r="5" fill="currentColor" /></svg><span>{G.court}</span></button>}
  </div>);
}
