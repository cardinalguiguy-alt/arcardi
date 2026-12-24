"use client";
/* =============================================================================
   BainsHud.js — L'ÉCRAN DES BAINS MUNICIPAUX (2026-12-22)
   Le chronomètre et la force de la course, les trois cartons des juges, la vitesse du toboggan, le tour des thermes, la cabine aux six
   maillots. Ce qui se lit DANS LA SALLE (le cercle du rythme, le tableau, la gerbe) est peint par le jeu.
   ⚠️ Comme `BouloHud` : il se redessine seul (20 fois par seconde) depuis une VUE (`getVM`) ; le jeu ne re-rend pas pour lui.
   ⚠️ AU DOIGT : pendant un geste, tout l'écran est le bouton (une moitié par côté dans le toboggan) ; le clavier garde E et espace.
   ========================================================================== */
import { useEffect, useRef, useState } from "react";
import { MAILLOTS, THERMES, chrono } from "./bains";

const Maillot = ({ m, g }) => (
  <svg viewBox="0 0 40 44" aria-hidden="true">
    {g === "f" ? <path d="M12 3v7q0 5-3 8 2 6 0 13l7 10h8l7-10q-2-7 0-13-3-3-3-8V3h-3v6q-5 5-10 0V3z" fill={m.c} /> : <path d="M5 9h30l3 26H23l-3-12-3 12H2z" fill={m.c} />}
    {m.raye && [15, 20, 25, 30].map((y) => <path key={y} d={`M${g === "f" ? 10 : 5} ${y}h${g === "f" ? 20 : 30}`} stroke={m.d} strokeWidth="2" />)}
    {m.pois && [[14, 16], [20, 20], [26, 16], [14, 25], [26, 25], [20, 30]].map(([x, y]) => <circle key={x + "-" + y} cx={x} cy={y} r="1.6" fill={m.d} />)}
    {!m.raye && !m.pois && <path d={g === "f" ? "M10 22h20" : "M5 11h30"} stroke={m.d} strokeWidth="2.4" />}
  </svg>
);

export default function BainsHud({ getVM, L, act, genre }) {
  const [vm, setVm] = useState(null), raf = useRef(0), last = useRef(0), cle = useRef(null);
  useEffect(() => {
    const tick = (t) => { raf.current = requestAnimationFrame(tick); if (t - last.current < 50) return; last.current = t; let v = null; try { v = getVM(); } catch {}
      // 2026-12-24 — à se promener, rien ne change : on ne redessine que si la vue a bougé (elle se redessinait vingt fois par seconde)
      const k = !v ? "" : v.act && v.act !== "assis" ? null : v.fin ? "f" + v.fin.t + (v.act || "") : [v.act, v.choix, v.maillot, v.salle, v.th && Object.values(v.th).map((q) => q.toFixed(1))].join("|"); if (k !== null && k === cle.current) return; cle.current = k; setVm(v); };
    raf.current = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf.current);
  }, [getVM]);
  /* Pendant un geste, la barre d'outils et la liste « À faire » s'effacent (`html[data-bains]`, globals.css) : la place est à l'eau. */
  const enGeste = !!(vm && (vm.act === "course" || vm.act === "haut" || vm.act === "vol" || vm.act === "tube"));
  useEffect(() => { const e = document.documentElement; if (enGeste) e.dataset.bains = "geste"; else delete e.dataset.bains; return () => { delete e.dataset.bains; }; }, [enGeste]);
  if (!vm) return null;
  const B = L.bains, a = vm.act, geste = a === "course" || a === "haut" || a === "vol" || a === "tube", f = vm.fin;
  const bas = (e) => { e.preventDefault(); if (a === "tube") act("pencher", e.clientX < window.innerWidth / 2 ? -1 : 1); else act("bas"); }, haut = (e) => { e.preventDefault(); act("pencher", 0); act("haut"); };
  return (
    <div className="bains-hud">
      {geste && <div className="bains-doigt" onPointerDown={bas} onPointerUp={haut} onPointerCancel={haut} onPointerLeave={haut} />}
      {a === "course" && vm.t < 0 && <div className="bains-top" key={Math.ceil(-vm.t)}>{Math.ceil(-vm.t) > 3 ? B.vosMarques : Math.ceil(-vm.t)}</div>}
      {a === "course" && vm.t >= 0 && vm.t < 0.9 && <div className="bains-top partez">{B.partez}</div>}
      {a === "course" && (
        <div className="bains-barre">
          <div className="bains-chrono">{chrono(Math.max(0, vm.t))}</div>
          <div className="bains-ligne"><i style={{ width: vm.d + "%" }} /><b style={{ left: "50%" }} /></div>
          <div className="bains-force"><span>{B.force}</span><div><i style={{ width: Math.round(vm.force * 100) + "%" }} /></div></div>
          <small className={vm.vire ? "vire" : vm.note || ""}>{vm.vire ? B.vire : vm.note ? B.notes[vm.note] : B.aideCourse}</small>
          {vm.rec != null && <small className="rec">{B.record(chrono(vm.rec))}</small>}
        </div>
      )}
      {(a === "haut" || a === "monte") && <div className="bains-barre"><div className="bains-titre">{B.hauteur(vm.h)}</div><small>{B.aidePlongeon}</small></div>}
      {a === "vol" && vm.tours > 0.2 && <div className="bains-tours">{B.demi(Math.floor(vm.tours * 2 + 0.25))}</div>}
      {a === "tube" && (
        <div className="bains-barre tube">
          <div className="bains-chrono">{chrono(vm.t)}</div><div className={"bains-titre" + (vm.juste ? " juste" : "")}>{Math.round(vm.v)} km/h</div>
          <div className="bains-ligne"><i style={{ width: vm.s * 100 + "%" }} /></div>{vm.t < 4 && <small>{B.aideTube}</small>}
        </div>
      )}
      {a === "tube" && Math.abs(vm.vire) > 0.4 && <div className={"bains-fleche " + (vm.vire > 0 ? "d" : "g") + (vm.juste ? " juste" : "")} aria-hidden="true">{vm.vire > 0 ? "❯❯❯" : "❮❮❮"}</div>}
      {f && !geste && (
        <button type="button" className="bains-fin" onClick={() => act("fermer")}>
          {f.k === "note" ? (
            <>
              <div className="bains-juges">{f.note.juges.map((n, i) => <span key={i} style={{ animationDelay: 0.5 + i * 0.35 + "s" }}>{n.toFixed(1)}</span>)}</div>
              <strong style={{ animationDelay: "1.7s" }}>{f.note.total.toFixed(1)}</strong>
              <small>{B.entree(f.note)}</small>
            </>
          ) : (
            <>
              <strong>{chrono(f.v)}</strong>
              <small>{f.rec == null ? B.premier : f.v < f.rec ? B.battu((f.rec - f.v).toFixed(2)) : B.manque((f.v - f.rec).toFixed(2))}</small>
              {f.k === "course" && f.coups > 0 && <small>{B.justesse(f.juste, f.coups)}</small>}
            </>
          )}
        </button>
      )}
      {vm.salle && ["thermes", "sauna", "hammam"].includes(vm.salle) && !geste && (
        <div className="bains-thermes">{["sauna", "hammam", "froid"].map((k) => <span key={k} className={(vm.th && vm.th[k] >= THERMES[k] ? "fait" : "") + (vm.salle === k ? " ici" : "")}><i style={{ width: Math.min(100, ((vm.th && vm.th[k]) || 0) / THERMES[k] * 100) + "%" }} />{B.salles[k]}</span>)}</div>
      )}
      {vm.choix && (
        <div className="bains-cabine" role="dialog" aria-label={B.cabineTitre}>
          <h3>{B.cabineTitre}</h3>
          <div>{MAILLOTS.map((m, i) => <button key={m.id} type="button" className={i === vm.maillot ? "choisi" : ""} onClick={() => act("maillot", i)} aria-pressed={i === vm.maillot}><Maillot m={m} g={genre} /><span>{B.maillots[m.id]}</span></button>)}</div>
          <button type="button" className="ok" onClick={() => act("fermer")}>{B.cabineOk}</button>
        </div>
      )}
    </div>
  );
}
