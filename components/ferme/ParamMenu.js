"use client";
import { useEffect, useRef, useState } from "react";
import { isSoundEnabled, setSoundEnabled, soundVolume, setSoundVolume, playConfirmChime } from "@/lib/sfx";
import { getCurrentMusicIndex, getMusicTrackList, isAmbienceMutedNow, setAmbienceMuted, skipAmbienceTrack, subscribeAmbience } from "@/lib/ambience";

/* ╔══════════════════════════════════════════════════════════════════════════╗
   ║ ParamMenu.js — LA FENÊTRE DES PARAMÈTRES (⚙️).
   ╚══════════════════════════════════════════════════════════════════════════╝
   2026-12-30 — Guillaume : « plus propre, et ouvrir une fenêtre comme le menu dev, bien organisée, avec des paramètres intéressants ». Même
   fenêtre, mêmes onglets que DevMenu.js (les classes `ferme-dev-*` sont partagées). Un réglage = un nom, une phrase, sa commande à droite.
   Le son se règle ici même ; tout le reste arrive par `lignes` :
     ligne : { id, onglet, t, d, choix: [[valeur, nom]…], v, mettre(valeur) }   ou   { …, oui: booléen, mettre(booléen) }
   `actions` : ce qu'on faisait depuis la roue (maison, puits, personnage, ferme, quitter), en bas, visible de tous les onglets.
   ⚠️ Les touches s'arrêtent à la fenêtre (écoute en CAPTURE) : les flèches du curseur de volume feraient marcher le personnage derrière. */
const Bascule = ({ on, nom, mettre }) => <button type="button" role="switch" aria-checked={on} aria-label={nom} className={"ferme-param-bascule" + (on ? " on" : "")} onClick={() => mettre(!on)}><span /></button>;
const Ligne = ({ t, d, off, children }) => <div className={"ferme-param-ligne" + (off ? " off" : "")}><div className="nom"><b>{t}</b>{d && <span>{d}</span>}</div>{children}</div>;

export default function ParamMenu({ T, lignes, actions, touches, defaut, fermer }) {
  const [onglet, setOnglet] = useState(T.onglets[0][0]), [son, setSon] = useState(isSoundEnabled), [vol, setVol] = useState(() => Math.round(soundVolume() * 100));
  const [mus, setMus] = useState(() => ({ musicIndex: getCurrentMusicIndex(), muted: isAmbienceMutedNow() })), fin = useRef(fermer); fin.current = fermer;
  useEffect(() => subscribeAmbience(setMus), []);
  useEffect(() => {
    const f = (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; e.stopPropagation(); if (e.key === "Escape" || e.code === "Escape") { e.preventDefault(); fin.current(); } };
    window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true);
  }, []);
  const morceau = getMusicTrackList()[mus.musicIndex], regleSon = (v) => { setSon(v); setSoundEnabled(v); if (v) playConfirmChime(); };
  const toutRemettre = () => { regleSon(true); setVol(100); setSoundVolume(1); setAmbienceMuted(false); defaut(); };
  return (
    <div className="ferme-modal open" onClick={fermer}>
      <div className="panel ferme-modal-panel ferme-dev-panel ferme-param" role="dialog" aria-label={T.titre} onClick={(e) => e.stopPropagation()}>
        <div className="ferme-dev-tete"><h2>⚙️ {T.titre}</h2><button className="ferme-close-x" onClick={fermer} aria-label={T.fermer}>✕</button></div>
        <div className="ferme-dev-onglets" role="tablist">{T.onglets.map(([k, nom]) => <button key={k} role="tab" aria-selected={k === onglet} className={k === onglet ? "on" : ""} onClick={() => setOnglet(k)}>{nom}</button>)}</div>
        <div className="ferme-dev-corps">
          {onglet === "son" && <>
            <Ligne t={T.son.t} d={T.son.d}><Bascule on={son} nom={T.son.t} mettre={regleSon} /></Ligne>
            <Ligne t={T.volume.t} d={T.volume.d} off={!son}>
              <div className="ferme-param-volume"><input type="range" min="5" max="100" step="5" value={vol} disabled={!son} aria-label={T.volume.t} style={{ "--v": vol + "%" }}
                onChange={(e) => { const v = +e.target.value; setVol(v); setSoundVolume(v / 100); }} onPointerUp={() => playConfirmChime()} onKeyUp={() => playConfirmChime()} /><b>{vol} %</b></div>
            </Ligne>
            <Ligne t={T.musique.t} d={T.musique.d}><Bascule on={!mus.muted} nom={T.musique.t} mettre={(v) => setAmbienceMuted(!v)} /></Ligne>
            {!mus.muted && <Ligne t={T.morceau.t} d={morceau ? [morceau.title, morceau.performer].filter(Boolean).join(", ") : T.morceau.foret}><button className="ferme-dev-btn" onClick={skipAmbienceTrack}>{T.morceau.suivant}</button></Ligne>}
          </>}
          {lignes.filter((l) => l.onglet === onglet).map((l) => <Ligne key={l.id} t={l.t} d={l.d}>{l.choix
            ? <div className="ferme-param-choix" role="group" aria-label={l.t}>{l.choix.map(([v, nom]) => <button key={String(v)} aria-pressed={l.v === v} className={l.v === v ? "on" : ""} onClick={() => l.mettre(v)}>{nom}</button>)}</div>
            : <Bascule on={!!l.oui} nom={l.t} mettre={l.mettre} />}</Ligne>)}
          {onglet === "touches" && touches.map(([titre, L]) => <section key={titre} className="ferme-param-touches"><h3>{titre}</h3>{L.map(([k, quoi]) => <div key={quoi}><span>{k.map((x) => <kbd key={x}>{x}</kbd>)}</span>{quoi}</div>)}</section>)}
        </div>
        <div className="ferme-param-pied">{actions.map(([l, f, fort]) => <button key={l} className={"ferme-btn" + (fort ? "" : " ferme-btn-ghost")} onClick={() => { fermer(); f(); }}>{l}</button>)}</div>
        <button className="ferme-dev-news-lien" onClick={toutRemettre}>{T.defaut}</button>
      </div>
    </div>
  );
}

/* Le compteur d'images. ⚠️ Dans la page et non peint sur la toile du jeu : il n'était écrit que par la boucle de la ferme, donc absent en ville et dans toutes les vues en 3D,
   là où il sert (2026-12-30). Il se relit deux fois par seconde ; éteint, il n'affiche rien. */
export function CompteurImages({ lire, T }) {
  const [txt, setTxt] = useState(null), l = useRef(lire); l.current = lire;
  useEffect(() => { const f = () => { const p = l.current(); setTxt(p.show ? T.lu(p.fps.toFixed(0), p.worst.toFixed(0), p.tier) : null); }; f(); const h = setInterval(f, 500); return () => clearInterval(h); }, [T]);
  return txt && <div className="ferme-compteur" aria-hidden="true">{txt}</div>;
}
