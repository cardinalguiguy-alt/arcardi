"use client";
/* GarfieldHud.js — à la Maison Garfield, sur l'estrade (2026-12-30) : ce qu'on essaie, son prix, le garder ou le rendre, se tourner. Il se redessine seul, quand ce qu'il montre change. */
import { useEffect, useRef, useState } from "react";
export default function GarfieldHud({ getVM, L, act }) {
  const [vm, setVm] = useState(null), cle = useRef("");
  useEffect(() => { const t = setInterval(() => { const v = getVM(), k = JSON.stringify(v); if (k !== cle.current) { cle.current = k; setVm(v); } }, 110); return () => clearInterval(t); }, [getVM]);
  const B = L.garfieldNeuf.hud, clic = (k, v) => (e) => { e.currentTarget.blur(); act(k, v); }; if (!vm) return null;
  if (vm.porte && (vm.porte.pieces.length || vm.porte.paie)) { const p = vm.porte, court = vm.or < p.total; return (<div className="ga-carte ga-porte" role="dialog" aria-label={B.porte}>
    <div className="ga-ligne"><b>{B.porte}</b><p>{p.paie ? B.paie : B.impaye(p.pieces)}</p>{!p.paie && <button type="button" className="ga-garder" disabled={court} onClick={clic("payer")}>{court ? B.manque(p.total, p.total - vm.or) : B.payer(p.total)}</button>}</div>
    {!p.paie && <div className="ga-pied"><button type="button" onClick={clic("rendreTout")}>{B.rendreTout}</button><button type="button" onClick={clic("rester")}>{B.rester}</button></div>}
  </div>); }
  if (!vm.estrade) return null;
  return (<div className="ga-carte">
    {vm.pieces.length === 0 && <p>{B.rien}</p>}
    {vm.pieces.map((p) => (<div key={p.slot} className="ga-ligne"><b>{p.nom}</b><button type="button" className="ga-garder" disabled={!p.aMoi && vm.or < p.prix} onClick={clic("garder", p.slot)}>{p.aMoi ? B.porter : vm.or < p.prix ? B.manque(p.prix, p.prix - vm.or) : B.garder(p.prix)}</button><button type="button" onClick={clic("rendre", p.slot)}>{B.rendre}</button></div>))}
    <div className="ga-pied"><button type="button" onClick={clic("tourner")}>↻ {B.tourner}</button><button type="button" onClick={clic("descendre")}>{B.descendre}</button></div>
  </div>);
}
