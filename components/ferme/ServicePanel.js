"use client";
/* =============================================================================
   ServicePanel.js — LE DIALOGUE D'UN SERVICE (2026-11-22, `services.js`, `docs/PROJETS.md` §15).
   Ce qu'un bouliste dit quand on lui parle : sa demande (et ce qu'elle rapporte), où l'on en est, ou ses remerciements et le contact
   qu'il nous ouvre. Le modèle de vue (`vm`) est composé par FermeGame.js (`svPanelVM`) depuis l'état PARTAGÉ ; ce composant ne fait que
   l'afficher et renvoyer les gestes (chacun part à l'hôte comme une requête « service », sauf « Plus tard » et « Plutôt une partie »).
   ⚠️ Composant de MODULE (§4 : un composant déclaré dans le rendu d'un autre est un type neuf à chaque rendu).
   ========================================================================== */
export default function ServicePanel({ vm, L, onClose, onAccept, onGive, onTurnin, onDrop, onDefi }) {
  if (!vm) return null;
  const S = L.services;
  return (
    <div className="ferme-modal open" onClick={onClose}>
      <div className="panel ferme-modal-panel ferme-service-panel" onClick={(e) => e.stopPropagation()}>
        <button className="ferme-close-x" onClick={onClose}>✕</button>
        <h2>{vm.name} — {vm.title}</h2>
        {vm.lines.map((t, i) => <p key={i} className="ferme-service-line">{t}</p>)}
        {vm.reward && <div className="ferme-service-reward">{vm.reward}</div>}
        {vm.note && <div className="ferme-hint">{vm.note}</div>}
        <div className="ferme-service-btns">
          {vm.canAccept && <button className="ferme-btn" onClick={onAccept}>{S.accept}</button>}
          {vm.canGive && <button className="ferme-btn" onClick={onGive}>{S.give(vm.giveN)}</button>}
          {vm.canTurnin && <button className="ferme-btn" onClick={onTurnin}>{S.done}</button>}
          {vm.canDefi && <button className="ferme-btn" onClick={onDefi}>{S.defi}</button>}
          {vm.canDrop && <button className="ferme-btn ferme-service-drop" onClick={onDrop}>{S.drop}</button>}
          <button className="ferme-btn" onClick={onClose}>{vm.after ? S.bye : S.later}</button>
        </div>
      </div>
    </div>
  );
}
