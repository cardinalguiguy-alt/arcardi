"use client";
import { useEffect, useState } from "react";

/* ==========================================================================
   Nouveautes — le bouton « ✨ Nouveautés » de l'en-tête d'Arcardi (2026-12-30, demande de Guillaume : « onglet dans arcardi sur les
   nouveautés. très synthétique. pas besoin de surcharger la liste »).
   ⚠️ CINQ LIGNES AU PLUS, la plus récente EN HAUT : quand on en ajoute une, la dernière sort. Une ligne = un titre court et le lieu, rien
   d'autre. La liste détaillée de la ferme vit ailleurs (components/ferme/nouveautes.js, menu développeur) et reste complète.
   Un point signale une liste changée depuis la dernière ouverture ; mémorisé sur l'appareil, rien ne part au serveur.
   ========================================================================== */
const LISTE = [
  { e: "🛝", fr: ["Le grand toboggan part du toit", "Piscine"], en: ["The big slide starts on the roof", "Pool"] },
  { e: "👗", fr: ["Garfield et Froufrou ouvrent leurs portes", "Mode et coiffure"], en: ["Garfield and Froufrou open their doors", "Fashion and hair"] },
  { e: "🏛️", fr: ["Un hôtel de ville grandeur nature", "Valley Town"], en: ["A life-size town hall", "Valley Town"] },
  { e: "⛪", fr: ["Orgue, cloches et concerts", "Cathédrale"], en: ["Organ, bells and concerts", "Cathedral"] },
  { e: "🤝", fr: ["Des fins de partie plus justes à deux", "Échos, Le Louvre"], en: ["Fairer endings for two", "Echoes, The Louvre"] },
];
const CLE = "arcardi_nouveautes_vues", DERNIERE = LISTE[0].en[0];

export default function Nouveautes({ t, lang }) {
  const [open, setOpen] = useState(false);
  const [neuf, setNeuf] = useState(false);

  useEffect(() => { try { setNeuf(window.localStorage.getItem(CLE) !== DERNIERE); } catch { /* navigation privée : pas de point */ } }, []);
  useEffect(() => {
    if (!open) return;
    const fermer = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", fermer);
    return () => window.removeEventListener("keydown", fermer);
  }, [open]);

  function ouvrir() {
    setOpen(true); setNeuf(false);
    try { window.localStorage.setItem(CLE, DERNIERE); } catch { /* idem */ }
  }

  return (
    <>
      <button type="button" className="news-btn" onClick={ouvrir} title={t("newsTitle")} aria-label={t("newsTitle")}>
        <span aria-hidden="true">✨</span><span className="news-btn-label">{t("newsTitle")}</span>
        {neuf && <span className="news-dot" aria-hidden="true" />}
      </button>
      {open && (
        <div className="rules-modal-overlay" onClick={() => setOpen(false)}>
          <div className="rules-modal news-modal" role="dialog" aria-label={t("newsTitle")} onClick={e => e.stopPropagation()}>
            <button type="button" className="rules-modal-close" onClick={() => setOpen(false)} aria-label="×">×</button>
            <h2 className="rules-modal-title">✨ {t("newsTitle")}</h2>
            <ul className="news-list">
              {LISTE.map(n => {
                const [titre, lieu] = n[lang === "en" ? "en" : "fr"];
                return <li key={titre}><span className="news-emoji" aria-hidden="true">{n.e}</span><span><b>{titre}</b><small>{lieu}</small></span></li>;
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
