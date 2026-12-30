"use client";
import { useEffect, useMemo, useRef, useState } from "react";

/* ╔══════════════════════════════════════════════════════════════════════════╗
   ║ DevMenu.js — LE MENU DÉVELOPPEUR : l'affichage, la recherche, les onglets.
   ╚══════════════════════════════════════════════════════════════════════════╝
   2026-12-30 — Guillaume : « c'est hyper fouillu (…) un meilleur classement, avec barre de recherche », puis « il faut trier, proposer de
   meilleurs choix, couper les inutiles ». L'ancien menu était une seule colonne de 235 boutons, neuf écrans de haut, où chaque livraison
   ajoutait les siens à la suite.
   ⚠️ CE FICHIER NE SAIT RIEN DU JEU : FermeGame.js lui donne des RUBRIQUES (`devRubriques`), il les range et les cherche. Ajouter un outil,
   c'est ajouter une ligne dans la rubrique qui convient, jamais une rubrique à la suite.
     rubrique : { id, onglet, t, qui: "tous" | "moi" | undefined, etat (toujours lu), aide (derrière « ? »), mots (pour la recherche), plie, rangs }
     rang     : { t, frise, b: [bouton] }
     bouton   : { id, l, on, off (grisé), mots, tip, fait, ici, act }
   Mémorisés sur l'appareil : le dernier onglet, les six derniers boutons. */
const CLE = "ferme_dev_menu", lire = () => { try { return JSON.parse(window.localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } };
const ecrire = (o) => { try { window.localStorage.setItem(CLE, JSON.stringify({ ...lire(), ...o })); } catch (e) { /* navigation privée */ } };
const plat = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[’']/g, " ").toLowerCase();

export default function DevMenu({ T, onglets, rubriques, forces, rendre, nouveautes, fermer }) {
  const [q, setQ] = useState(""), [memo] = useState(lire), [onglet, setOnglet] = useState(onglets.some(([k]) => k === memo.onglet) ? memo.onglet : onglets[0][0]);
  const [recents, setRecents] = useState(memo.recents || []), [ouvert, setOuvert] = useState({}), [aide, setAide] = useState({}), [news, setNews] = useState(false);
  const champ = useRef(null), corps = useRef(null);
  // au doigt, prendre le champ ferait monter le clavier sur la moitié de l'écran
  useEffect(() => { if (!window.matchMedia("(pointer: coarse)").matches && champ.current) champ.current.focus(); }, []);
  useEffect(() => { if (corps.current) corps.current.scrollTop = 0; }, [onglet, q, news]);

  const mots = plat(q).split(/\s+/).filter(Boolean), nomOnglet = Object.fromEntries(onglets);
  const tous = useMemo(() => { const m = new Map(); for (const r of rubriques) for (const g of r.rangs) for (const b of g.b) m.set(r.id + "/" + b.id, { r, b }); return m; }, [rubriques]);
  /* Tous les mots doivent y être, dans le bouton ou dans le nom de ce qui le contient ; une rubrique dont le nom suffit sort entière. */
  const trouve = !mots.length ? null : rubriques.map((r) => {
    const h = plat([r.t, r.mots].join(" "));
    if (mots.every((m) => h.includes(m))) return r;
    const rangs = r.rangs.map((g) => { const hg = h + " " + plat(g.t); return { ...g, b: g.b.filter((b) => { const hb = hg + " " + plat(b.l + " " + (b.mots || "")); return mots.every((m) => hb.includes(m)); }) }; }).filter((g) => g.b.length);
    return rangs.length ? { ...r, rangs } : null;
  }).filter(Boolean);
  const vues = trouve || rubriques.filter((r) => r.onglet === onglet);

  const presser = (r, b) => {
    const cle = r.id + "/" + b.id, L = [cle, ...recents.filter((x) => x !== cle)].slice(0, 6);
    setRecents(L); ecrire({ recents: L }); b.act();
  };
  const bouton = (r, b, frise, cle = b.id) => frise
    ? <button key={cle} className={"ferme-dev-step" + (b.fait ? " done" : "") + (b.ici ? " now" : "")} title={b.tip} onClick={() => presser(r, b)}><span className="mark">{b.fait ? "✓" : b.ici ? "▶" : "·"}</span><span className="lbl">{b.l}</span></button>
    : <button key={cle} className={"ferme-dev-btn" + (b.on ? " on" : "")} aria-pressed={b.on == null ? undefined : !!b.on} disabled={!!b.off} title={b.tip} onClick={() => presser(r, b)}>{b.l}</button>;
  const touche = (e) => {
    if (e.key === "Escape" && q) { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setQ(""); }
    else if (e.key === "Enter" && trouve) { const L = trouve.flatMap((r) => r.rangs.flatMap((g) => g.b.map((b) => [r, b]))); if (L.length === 1 && !L[0][1].off) presser(...L[0]); }      // Entrée n'agit que s'il ne reste qu'un bouton
  };
  const derniers = trouve || news ? [] : recents.map((k) => tous.get(k)).filter(Boolean);

  return (
    <div className="ferme-modal open" onClick={fermer}>
      <div className="panel ferme-modal-panel ferme-dev-panel" onClick={(e) => e.stopPropagation()}>
        <div className="ferme-dev-tete">
          <h2>{T.titre}</h2>
          <input ref={champ} type="search" value={q} onChange={(e) => { setQ(e.target.value); setNews(false); }} onKeyDown={touche} placeholder={T.chercher} aria-label={T.chercher} autoComplete="off" autoCorrect="off" spellCheck={false} />
          <button className="ferme-close-x" onClick={fermer} aria-label={T.fermer}>✕</button>
        </div>
        <div className={"ferme-dev-force" + (forces.length ? " on" : "")}>
          <span>{forces.length ? T.forces(forces.join(" · ")) : T.rien}</span>
          {forces.length > 0 && <button className="ferme-dev-btn" onClick={rendre}>{T.rendre}</button>}
        </div>
        <div className="ferme-dev-onglets" role="tablist">
          {onglets.map(([k, nom]) => <button key={k} role="tab" aria-selected={!trouve && !news && k === onglet} className={!trouve && !news && k === onglet ? "on" : ""} onClick={() => { setOnglet(k); setQ(""); setNews(false); ecrire({ onglet: k }); }}>{nom}</button>)}
        </div>
        <div className="ferme-dev-corps" ref={corps}>
          {derniers.length > 0 && <div className="ferme-dev-derniers"><span>{T.derniers}</span>{derniers.map(({ r, b }) => bouton(r, b, false, r.id + "/" + b.id))}</div>}
          {news ? nouveautes : vues.map((r) => {
            const deplie = !r.plie || !!trouve || !!ouvert[r.id];
            return (
              <section key={r.id} className={"ferme-dev-cat" + (deplie ? "" : " plie")}>
                <div className="ferme-dev-cat-tete">
                  {r.plie && !trouve ? <button className="ferme-dev-plie" aria-expanded={deplie} onClick={() => setOuvert((o) => ({ ...o, [r.id]: !o[r.id] }))}>{deplie ? "▾" : "▸"} {r.t}</button> : <b>{r.t}</b>}
                  {trouve && <i>{nomOnglet[r.onglet]}</i>}
                  {r.qui && <em title={T.quiAide[r.qui]}>{T.qui[r.qui]}</em>}
                  {r.aide && <button className="ferme-dev-aide" aria-expanded={!!aide[r.id]} aria-label={T.aide} onClick={() => setAide((a) => ({ ...a, [r.id]: !a[r.id] }))}>?</button>}
                </div>
                {r.etat && <div className="ferme-dev-hint">{r.etat}</div>}
                {r.aide && aide[r.id] && <div className="ferme-dev-hint ferme-dev-hint-aide">{r.aide}</div>}
                {deplie && r.rangs.filter((g) => g.b.length).map((g, i) => (
                  <div key={i} className="ferme-dev-rang">
                    {g.t && <span className="ferme-dev-rang-t">{g.t}</span>}
                    <div className={g.frise ? "ferme-dev-act" : "ferme-dev-grid"}>{g.b.map((b) => bouton(r, b, g.frise))}</div>
                  </div>
                ))}
              </section>
            );
          })}
          {trouve && !trouve.length && <p className="ferme-dev-hint">{T.vide(q)}</p>}
        </div>
        <button className="ferme-dev-news-lien" onClick={() => { setNews(!news); setQ(""); }}>{news ? T.retour : T.nouveautes}</button>
      </div>
    </div>
  );
}
