"use client";
/* =============================================================================
   LiaisonHud.js — LE DÉLAI ENTRE JOUEURS, EN CLAIR (2026-12-22).
   -----------------------------------------------------------------------------
   À côté du nombre de joueurs, une pastille (verte, ambre, rouge) et l'aller-retour en millisecondes : pour un invité, vers l'hôte (le
   chemin de ses actions) ; pour l'hôte, son invité le plus lointain. Un clic ouvre le détail, un joueur par ligne, et le conseil quand un
   autre hôte serait nettement mieux placé (`LI.meilleurHote`). Rien ne s'affiche seul, ni tant qu'aucune mesure n'est revenue.
   ⚠️ UN COMPOSANT À PART, comme `SkateHelp` : il lit une VUE deux fois par seconde et ne fait re-rendre que lui. `onOpen` prévient le jeu,
   qui mesure alors plus souvent (toutes les 3 s au lieu de 20).
   ⚠️ LA COULEUR NE DIT RIEN SEULE : le mot (« bonne », « lente ») est dans l'infobulle et dans le panneau.
   ========================================================================== */
import { useEffect, useState } from "react";

export default function LiaisonHud({ getVM, onOpen, L }) {
  const [vm, setVm] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let key = "";
    const lire = () => {
      let v = null;
      try { v = getVM(); } catch (e) { v = null; }
      const k = v ? JSON.stringify(v) : "";
      if (k !== key) { key = k; setVm(v); }
    };
    lire();
    const id = setInterval(lire, 500);
    return () => clearInterval(id);
  }, [getVM]);
  useEffect(() => { onOpen(open); return () => onOpen(false); }, [open, onOpen]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.code === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!vm) return null;
  const T = L.liaison, mot = (ms) => { const q = ms == null ? null : ms < 120 ? "bonne" : ms < 260 ? "correcte" : "lente"; return q ? T.q[q] : T.wait; };
  const cls = (ms) => (ms == null ? "" : ms < 120 ? " ok" : ms < 260 ? " moyen" : " lent");
  return (
    <>
      <button type="button" className={"ferme-liaison-btn" + cls(vm.ms)} title={T.tip(mot(vm.ms))} aria-expanded={open} tabIndex={-1}
        onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen((o) => !o)}>
        <i />{vm.ms == null ? "…" : T.ms(vm.ms)}
      </button>
      {open && (
        <div className="ferme-liaison panel" role="dialog" aria-label={T.title}>
          <button type="button" className="ferme-close-x" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(false)}>✕</button>
          <h3>{T.title}</h3>
          {vm.list.map((p) => (
            <div className="ferme-liaison-row" key={p.id}>
              <span className={"ferme-liaison-dot" + cls(p.ms)}><i /></span>
              <span className="nom">{p.name}{p.host && <em>{T.host}</em>}</span>
              <span className="val">{p.ms == null ? "…" : T.ms(p.ms)}<small>{mot(p.ms)}</small></span>
            </div>
          ))}
          <p>{vm.isHost ? T.isHost : T.guest}</p>
          {vm.best && <p className="conseil">{vm.best.me ? T.bestMe(vm.best.apres, vm.best.avant) : T.best(vm.best.name, vm.best.apres, vm.best.avant)}</p>}
        </div>
      )}
    </>
  );
}
