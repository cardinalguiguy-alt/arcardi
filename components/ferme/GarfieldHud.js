"use client";
/* GarfieldHud.js — à la Maison Garfield, sur l'estrade (2026-12-30) : ce qu'on essaie, son prix, le garder ou le rendre, se tourner. Il se redessine seul, quand ce qu'il montre change. */
import { useEffect, useRef, useState } from "react";
export default function GarfieldHud({ getVM, L, act }) {
  const [vm, setVm] = useState(null), cle = useRef("");
  useEffect(() => { const t = setInterval(() => { const v = getVM(), k = JSON.stringify(v); if (k !== cle.current) { cle.current = k; setVm(v); } }, 110); return () => clearInterval(t); }, [getVM]);
  if (!vm || !vm.estrade) return null; const B = L.garfieldNeuf.hud, clic = (k, v) => (e) => { e.currentTarget.blur(); act(k, v); };
  return (<div className="ga-carte">
    {vm.pieces.length === 0 && <p>{B.rien}</p>}
    {vm.pieces.map((p) => (<div key={p.slot} className="ga-ligne"><b>{p.nom}</b><button type="button" className="ga-garder" disabled={!p.aMoi && vm.or < p.prix} onClick={clic("garder", p.slot)}>{p.aMoi ? B.porter : B.garder(p.prix)}</button><button type="button" onClick={clic("rendre", p.slot)}>{B.rendre}</button></div>))}
    <div className="ga-pied"><button type="button" onClick={clic("tourner")}>↻ {B.tourner}</button><button type="button" onClick={clic("descendre")}>{B.descendre}</button></div>
  </div>);
}
