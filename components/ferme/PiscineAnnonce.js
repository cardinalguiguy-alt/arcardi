"use client";
/* =============================================================================
   PiscineAnnonce.js — LA GRANDE AFFICHE DE LA PISCINE (2026-12-22).
   -----------------------------------------------------------------------------
   Guillaume : « Annonce la construction de la piscine. » Une affiche de bains de mer qui se déroule : le bâtiment tel qu'il sera, la date, où
   en est le chantier, ce qu'on y trouvera. Elle s'ouvre seule UNE fois par appareil à l'annonce, une fois à l'ouverture (`FermeGame`,
   `piscineAffRef`), et se relit au grand panneau du chantier et au tableau des nouvelles.
   ⚠️ L'HEURE D'OUVERTURE EST DONNÉE CHEZ CELUI QUI LIT : ses amis sont en Asie et en Australie ; « 10 h à Paris » seul ne dit rien à Sydney.
   Le dessin est celui du panneau de la ville (`PIA.drawAffiche`) : une seule affiche.
   ========================================================================== */
import { useEffect, useRef, useState } from "react";
import * as PI from "./piscine";
import * as PIA from "./piscineArt";

export default function PiscineAnnonce({ L, etape, lang, onClose }) {
  const A = L.piscine, ref = useRef(null), [ms, setMs] = useState(() => Date.now()), ouverte = etape >= PI.OUVERTE;
  useEffect(() => { const id = setInterval(() => setMs(Date.now()), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { const f = (e) => { if (e.code === "Escape") { e.stopPropagation(); onClose(); } }; window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true); }, [onClose]);
  const dodos = ouverte ? 0 : Math.max(1, PI.dodosA(ms)), badge = A.affiche(ouverte ? -1 : dodos).badge;
  useEffect(() => {
    const c = ref.current; if (!c) return undefined; let vivant = true;
    const peint = (im) => { if (!vivant) return; const g = c.getContext("2d"); PIA.drawAffiche(g, 0, 0, c.width, c.height, A.affiche(ouverte ? -1 : dodos), im); };
    const im = new Image(); im.onload = () => peint(im); im.src = "/town/piscine-6-day-z4.png"; peint(null);
    return () => { vivant = false; };
  }, [badge]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = PI.resteA(ms), d = new Date(PI.CALENDRIER.ouverture), loc = lang === "en" ? "en-GB" : "fr-FR";
  const ici = d.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" }) + (lang === "en" ? ", " : " à ") + d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
  return (
    <div className="ferme-modal" onClick={onClose}>
      <div className="piscine-aff" role="dialog" aria-label={A.nom} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="ferme-close-x" onClick={onClose} aria-label={A.fermer}>✕</button>
        <canvas ref={ref} width={1280} height={686} className="piscine-aff-img" role="img" aria-label={A.alt} />
        <div className="piscine-aff-bas">
          <div className="piscine-aff-txt">
            <h2>{ouverte ? A.ouverteTitre : A.titre}</h2>
            <p>{ouverte ? A.ouverteTexte : A.texte}</p>
            <ul>{A.quoi.map((q) => <li key={q[1]}><span aria-hidden="true">{q[0]}</span>{q[1]}</li>)}</ul>
          </div>
          <div className="piscine-aff-cal">
            {!ouverte && (
              <div className="piscine-aff-compte" aria-label={A.compte}>
                {[[r.j, A.j], [r.h, A.h], [r.m, A.m]].map(([v, n]) => <div key={n}><b>{String(v).padStart(2, "0")}</b><span>{n}</span></div>)}
              </div>
            )}
            <div className="piscine-aff-ici">{ouverte ? A.ouverteOu : A.chezToi(ici)}</div>
            <ol>
              {A.etapes.map((n, k) => <li key={n} className={k + 1 < etape ? "fait" : k + 1 === etape ? "en" : ""} aria-current={k + 1 === etape ? "step" : undefined}>{n}</li>)}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
