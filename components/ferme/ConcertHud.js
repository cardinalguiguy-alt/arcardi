"use client";
/* =============================================================================
   ConcertHud.js — L'ANNONCE DU CONCERT, OÙ QU'ON SOIT (2026-12-26). Guillaume : « il faut qu'il y ait un compte à rebours pour indiquer que le concert est sur le point de démarrer et quand démarre, pour avoir le temps de se
   rendre à l'église ». Trois minutes avant la première note, un petit panneau en haut de l'écran : le temps qui reste, le morceau, et comment y aller d'où l'on est. Il change quand les portes ouvrent, quand la musique
   commence, et disparaît pour qui est assis dans la nef : le titre y est déjà (`NefHud.js`).
   La vue vient de `concertJeu.annonce` ; il se redessine seul. La croix le range jusqu'au moment suivant. Un essai du menu dev le garde, avec son bouton pour l'arrêter.
   ========================================================================== */
import { useEffect, useRef, useState } from "react";
const mn = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export default function ConcertHud({ getVM, L, zone, arreter }) {
  const [vm, setVm] = useState(null), [range, setRange] = useState(""), cle = useRef(""), B = L.nef.concert.annonce;
  useEffect(() => { const id = setInterval(() => { const v = getVM(), k = v ? JSON.stringify(v) : ""; if (k !== cle.current) { cle.current = k; setVm(v); } }, 250); return () => clearInterval(id); }, [getVM]);
  if (!vm) return null; const moment = vm.k + vm.titre; if (!vm.essai && (range === moment || (vm.ici && vm.k === "joue"))) return null;
  const avant = vm.k === "bientot" || vm.k === "portes", ou = vm.ici ? B.ici[vm.k] : zone === "town" || zone === "court" ? B.ville : zone === "train" ? B.train : B.ferme;
  return (
    <div className={"ferme-concert " + vm.k + (avant && vm.dans <= 10 ? " presse" : "")} role="status">
      {avant ? <b className="chrono" aria-label={B.reste(mn(vm.dans))}>{mn(vm.dans)}</b> : <b className="chrono note" aria-hidden="true">♪</b>}
      <div><strong>{B[vm.k]}</strong><span>{vm.titre}, {vm.auteur}</span>{ou && vm.k !== "fini" && <small>{vm.k === "joue" ? B.encore(mn(vm.dans)) : ou}</small>}{vm.essai && <small className="essai">{B.essai}</small>}</div>
      {vm.essai ? <button type="button" onClick={arreter}>{B.arreter}</button> : <button type="button" className="croix" aria-label={B.ranger} onClick={() => setRange(moment)}>✕</button>}
    </div>
  );
}
