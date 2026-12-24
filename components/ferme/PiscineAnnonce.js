"use client";
/* =============================================================================
   PiscineAnnonce.js — LA GRANDE AFFICHE DE LA PISCINE (2026-12-22 ; 2026-12-24 : elle suit le dossier signé, plus un calendrier).
   -----------------------------------------------------------------------------
   Guillaume : « Annonce la construction de la piscine. » Une affiche de bains de mer qui se déroule : le bâtiment tel qu'on l'a voulu (son nom,
   ses couleurs), le temps qui reste, où en est le chantier, ce qu'on y trouvera. Elle s'ouvre seule UNE fois par appareil quand un chantier
   commence, une fois quand on ouvre (`FermeGame`, `piscineAff`), et se relit au grand panneau, à l'écriteau de la prairie et au tableau des nouvelles.
   Tant que rien n'est décidé, c'est l'ÉCRITEAU : trois maquettes épinglées sur une planche, et comment s'y prendre.
   ⚠️ L'HEURE D'OUVERTURE EST DONNÉE CHEZ CELUI QUI LIT : ses amis sont en Asie et en Australie ; « 10 h à Paris » seul ne dit rien à Sydney.
   ========================================================================== */
import { useEffect, useRef, useState } from "react";
import * as PI from "./piscine";
import * as PP from "./piscineProjet";
import * as PIA from "./piscineArt";

const facade = (pal, z) => `/town/piscine-6${pal ? "-" + pal : ""}-day-z${z}.png`;
export default function PiscineAnnonce({ L, etat, projet, moi, enLigne, lang, onClose }) {
  const A = L.piscine, ref = useRef(null), [ms, setMs] = useState(() => Date.now()), rien = !etat.etape, ouverte = etat.ouverte, D = projet && projet.dossier;
  useEffect(() => { const id = setInterval(() => setMs(Date.now()), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { const f = (e) => { if (e.code === "Escape") { e.stopPropagation(); onClose(); } }; window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true); }, [onClose]);
  const dodos = ouverte ? -1 : PI.dodosA(etat.fin, ms), cle = [etat.etape, etat.pal, etat.nom, dodos, etat.nuit].join("|");
  useEffect(() => {
    const c = ref.current; if (!c) return undefined; let vivant = true; const g = c.getContext("2d");
    const urls = rien ? PP.COULEURS.map((q) => facade(q.pal, 2)) : [facade(etat.pal, 4)], ims = urls.map((u) => { const im = new Image(); im.onload = () => peint(); im.src = u; return im; });
    function peint() { if (!vivant) return; if (rien) PIA.drawTroisMaquettes(g, c.width, c.height, ims); else PIA.drawAffiche(g, 0, 0, c.width, c.height, A.affiche(etat.nom, dodos, etat), ims[0]); }
    peint(); return () => { vivant = false; };
  }, [cle]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = PI.resteA(etat.fin - ms), d = new Date(etat.fin || ms), loc = lang === "en" ? "en-GB" : "fr-FR";
  const ici = d.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" }) + (lang === "en" ? ", " : " à ") + d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
  const bati = projet && projet.bati, F = bati ? PP.formule(bati.formule) : null, quoi = rien ? A.terrainQuoi : [...(F && F.ferme.length ? A.quoiRapide : A.quoi), ...(F && F.equip ? [A.plus[bati.vocation]] : [])];
  const titre = rien ? A.terrainTitre : ouverte ? (etat.nom ? `${etat.nom}` : A.ouverteTitre) : etat.travaux === "neuf" ? A.titre : A.refaitTitre;
  const texte = rien ? A.terrainTexte : ouverte ? A.ouverteTexte : etat.travaux === "neuf" ? A.texte : A.refaitTexte, absents = D ? PP.manque(projet, enLigne.map((q) => q.id)).map((id) => (enLigne.find((q) => String(q.id) === id) || {}).nom || "?") : [];
  return (
    <div className="ferme-modal" onClick={onClose}>
      <div className="piscine-aff" role="dialog" aria-label={A.nom} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="ferme-close-x" onClick={onClose} aria-label={A.fermer}>✕</button>
        <canvas ref={ref} width={1280} height={686} className={"piscine-aff-img" + (rien ? " trois" : "")} role="img" aria-label={A.alt} />
        <div className="piscine-aff-bas">
          <div className="piscine-aff-txt">
            <h2>{titre}</h2>
            <p>{texte}</p>
            {(rien || etat.travaux !== "ferme") && <ul>{quoi.map((q) => <li key={q[1]}><span aria-hidden="true">{q[0]}</span>{q[1]}</li>)}</ul>}
          </div>
          <div className="piscine-aff-cal">
            {!rien && !ouverte && (
              <div className="piscine-aff-compte" aria-label={A.compte}>
                {[[r.j, A.j], [r.h, A.h], [r.m, A.m]].map(([v, n]) => <div key={n}><b>{String(v).padStart(2, "0")}</b><span>{n}</span></div>)}
              </div>
            )}
            <div className="piscine-aff-ici">{rien || ouverte ? A.ouverteOu : A.chezToi(ici)}</div>
            {ouverte && <div className="piscine-aff-ici doux">{A.entree(etat.prix)}</div>}
            {D && <div className="piscine-aff-dossier"><b>{A.dossierDe(D.sig[D.par] || D.nom)}</b>{absents.length > 0 && <span>{A.manque(absents.join(", "))}</span>}</div>}
            {!rien && etat.travaux !== "ferme" && (
              <ol>
                {A.etapes.map((n, k) => <li key={n} className={k + 1 < etat.etape || ouverte ? "fait" : k + 1 === etat.etape ? "en" : ""} aria-current={k + 1 === etat.etape ? "step" : undefined}>{n}</li>)}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
