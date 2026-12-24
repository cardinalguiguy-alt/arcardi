"use client";
/* =============================================================================
   MairePiscine.js — LA DISCUSSION CHEZ LE MAIRE, POUR LA PISCINE (2026-12-24).
   -----------------------------------------------------------------------------
   Guillaume : « ouvre la piscine sur commande spécifique et unanime des habitants, pas de passage à la mairie = pas de chantier » ; « discussion
   avec le maire qui permet de décider ce qu'on veut faire de la piscine ». Et sa réponse : une conversation SANS ÉCHEC, la mairie paie.
   · À gauche, son bureau et la maquette (`maquettePiscine.js`) : elle change à chaque choix, avant qu'on le confirme. À droite, le plan : ce
     qu'on répond, puis ce qu'on signe.
   · Un choix se TOUCHE (la maquette le montre, le maire réagit), puis se CONFIRME. On compare sans s'engager.
   · Une première fois, on passe par tout ; ensuite, le plan est la porte : « Changer » sur la ligne qu'on veut.
   ⚠️ RIEN N'EST DÉCIDÉ ICI. `onSigner(choix)` envoie une `req` ; l'hôte arbitre (`PP.signer`), et ce qu'on lit revient par `projet`. Deux joueurs
   peuvent être assis là en même temps, chacun chez soi : le plan de l'un change sous les yeux de l'autre quand l'autre signe.
   ⚠️ Déclaré au niveau du module, comme tout composant (piège « un composant déclaré dans le rendu d'un autre »).
   ========================================================================== */
import { useEffect, useMemo, useRef, useState } from "react";
import * as C from "./fermeConstants";
import * as PP from "./piscineProjet";
import * as PI from "./piscine";
import { Stage } from "./MaireScene";

const ETAPES = ["vocation", "formule", "couleur", "nom", "horaires", "signe"];
const ICONE = { sport: "🥇", famille: "🪣", thermes: "♨️", rapide: "⏱️", normale: "🏗️", grande: "🏛️" };
export const duree = (A, ms) => { const r = PI.resteA(ms); return A.duree(r.j, r.h, r.m); };

function Choix({ on, onClick, icone, titre, texte, children, note }) {
  return (
    <button type="button" className={"mp-choix" + (on ? " on" : "")} aria-pressed={!!on} onClick={onClick}>
      {children || <span className="mp-ico" aria-hidden="true">{icone}</span>}
      <span className="mp-choix-txt"><b>{titre}</b>{note && <em>{note}</em>}<span>{texte}</span></span>
    </button>
  );
}

export function MairePiscine({ L, lang, mayorKey, non, projet, moi, nom, enLigne, minute, onSigner, onRetirer, onClose }) {
  const A = L.piscine, M = A.maire, cand = C.TOWN_CANDIDATES.find((c) => c.key === mayorKey) || C.TOWN_CANDIDATES[0], LM = useMemo(() => L.maireFor(C.mayorIsFem(cand.key)), [L, cand.key]);
  const [ms, setMs] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setMs(Date.now()), 5000); return () => clearInterval(id); }, []);
  const etat = PP.etat(projet, ms), bati = projet && projet.bati, D = projet && projet.dossier, signe = !!(D && D.sig[String(moi)]), absents = PP.manque(projet, enLigne.map((q) => q.id)), nomDe = (id) => (enLigne.find((q) => String(q.id) === String(id)) || {}).nom || "?";
  const liste = (ids) => ids.map(nomDe).join(", "), base = D ? D.choix : bati || PP.DEFAUT;
  const [ecran, setEcran] = useState("accueil"), [choix, setChoix] = useState(() => PP.choixPropre(base)), [dit, setDit] = useState(null), [parcours, setParcours] = useState(false), [envoi, setEnvoi] = useState(false), [parti, setParti] = useState(false);
  const viewRef = useRef({ pose: "lean", emote: "warm", talking: true, bang: false, winTick: 0, projet: null, minute }), champ = useRef(null), avant = useRef("");   // `avant` : le dossier tel qu'il était quand on a signé — tant qu'il n'a pas changé, l'hôte n'a pas répondu
  /* Le dossier change sous nos yeux (un ami signe autre chose) : à l'accueil on montre le sien ; pendant qu'on choisit, on garde nos choix. */
  const cle = JSON.stringify([D && D.choix, bati]);
  useEffect(() => { if (ecran === "accueil") setChoix(PP.choixPropre(base)); }, [cle, ecran]); // eslint-disable-line react-hooks/exhaustive-deps
  const devis = PP.devis(projet, choix), refus = PP.refus(projet, choix, ms), or = PP.cout(projet, choix), F = PP.formule(choix.formule), pal = PP.couleur(choix.couleur).pal;

  /* ── CE QU'IL DIT, ET CE QU'ON REGARDE ── */
  const accueil = etat.travaux === "neuf" || etat.travaux === "ferme" || etat.travaux === "agrandit" ? (D && !signe ? "dossier" : D && absents.length ? "attente" : "enCours") : D ? (!signe ? "dossier" : absents.length ? "attente" : "pret") : bati ? "ouverte" : "terrain";
  const question = ecran === "accueil" ? { terrain: M.terrain, dossier: M.dossier(D ? D.nom : ""), attente: M.attente(liste(absents)), pret: M.pret, enCours: M.enCours(duree(A, etat.reste)), ouverte: M.ouverte }[accueil] : ecran === "fin" ? null : ecran === "signe" && refus ? M[refus] : M.q[ecran];
  const bulle = dit || question;
  const voit = ecran !== "accueil" || accueil !== "terrain";   // le drap se lève quand on en parle
  useEffect(() => {
    const v = viewRef.current; v.talking = true; const id = setTimeout(() => { v.talking = false; }, 900 + (bulle || "").length * 26); return () => clearTimeout(id);
  }, [bulle]);
  useEffect(() => {
    const v = viewRef.current; v.pose = ecran === "fin" ? "stamp" : ecran === "signe" ? "flat" : ecran === "accueil" ? "lean" : "clock"; v.emote = ecran === "fin" ? "won" : refus && ecran === "signe" ? "doubt" : "warm"; if (v.pose === "clock") v.pose = "lean";
  }, [ecran, refus]);
  viewRef.current.projet = { pal, fermes: F.ferme, equip: F.equip ? choix.vocation : ecran === "vocation" ? choix.vocation : null, nuit: ecran === "horaires" && choix.nuit, prix: ecran === "horaires" || ecran === "signe" || ecran === "fin" ? choix.prix : 0, nom: choix.nom, drap: !voit };
  if (ecran === "accueil" && accueil === "terrain") viewRef.current.projet.equip = null;
  viewRef.current.minute = minute;
  /* Le panneau prend le tiers droit, ou le bas sur un écran étroit : la scène se recentre dans ce qui reste. */
  const [etroit, setEtroit] = useState(false);
  useEffect(() => { const f = () => setEtroit(window.innerWidth < 820 && window.innerWidth < window.innerHeight * 1.15); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  viewRef.current.decale = etroit ? { x: 0, y: 0.24 } : { x: 0.17, y: 0 };
  const plan = ecran === "couleur" || ecran === "nom" || ecran === "horaires" ? "pres" : "maquette";

  /* ── CE QU'ON FAIT ── */
  const prend = (k, v, reac) => { setChoix((c) => ({ ...c, [k]: v })); if (reac) setDit(reac); };
  const va = (e) => { setDit(null); setEcran(e); };
  const suite = () => { if (!parcours) { va("signe"); return; } va(ETAPES[Math.min(ETAPES.length - 1, ETAPES.indexOf(ecran) + 1)]); };
  const commence = () => { if (bati || D) { setParcours(false); va("signe"); } else { setParcours(true); va("vocation"); } };
  const envoie = (c) => { if (envoi) return; setEnvoi(true); setParti(true); viewRef.current.winTick++; avant.current = JSON.stringify(projet || null); setTimeout(() => { onSigner(c); setEnvoi(false); va("fin"); }, 1150); };   // le temps de voir la signature s'écrire
  const reprend = () => { onRetirer(); setDit(M.fini.retire); };
  useEffect(() => { if (non) { setEcran("signe"); setDit(M[non.k] || M.rien); } }, [non]); // eslint-disable-line react-hooks/exhaustive-deps
  const fini = ecran !== "fin" ? null : avant.current === JSON.stringify(projet || null) ? M.attendez : D ? M.fini.attente(liste(absents) || "…") : etat.travaux && projet && projet.chantier ? M.fini.chantier : M.fini.applique;
  /* 2026-12-24 (vu à deux) — on a signé, on est encore assis, et l'autre change le projet : notre signature tombe. Rester sur l'écran de fin faisait
     dire au maire « il me manque VOUS » sans rien pour signer. On revient au dossier ; de même si l'ami qui manquait s'en va (tout est prêt). */
  useEffect(() => { if (ecran === "fin" && D && avant.current !== JSON.stringify(projet || null) && (!signe || !absents.length)) { setParti(false); va("accueil"); } }, [cle, ecran, signe, absents.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const reacVoc = (v) => { const f = M.faible[cand.key]; return f && f[0] === v ? f[1] : M.reacVocation[v]; };
  /* Échap recule d'un pas, jamais d'un coup hors du bureau au milieu d'une phrase. */
  useEffect(() => { const f = (e) => { if (e.code !== "Escape") return; e.stopPropagation(); if (envoi) return; if (ecran === "accueil" || ecran === "fin") onClose(); else if (parcours && ETAPES.indexOf(ecran) > 0) va(ETAPES[ETAPES.indexOf(ecran) - 1]); else if (ecran === "signe" || parcours) va("accueil"); else va("signe"); }; window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true); });

  const ligne = (e, valeur) => <li key={e}><span>{M.etapes[e]}</span><b>{valeur}</b><button type="button" className="mp-lien" onClick={() => { setParcours(false); va(e); }}>{M.revoir}</button></li>;
  const enTravaux = !!(projet && projet.chantier && ms < projet.chantier.t1), listeSig = [...enLigne.map((q) => ({ id: String(q.id), nom: q.nom })), ...Object.entries((D && D.sig) || {}).filter(([id]) => !enLigne.some((q) => String(q.id) === id)).map(([id, n]) => ({ id, nom: n }))];
  const pareil = D && PP.memesChoix(D.choix, choix);

  return (
    <Stage L={L} cand={cand} view={viewRef} plan={plan} opts={{ topic: "piscine", plateLabel: LM.title, mayorName: L.candName(cand.key), mayorKey: cand.key, maquette: { pal: PP.couleur(base.couleur).pal, drap: !bati && !D, nomVide: A.nom } }}
      bubble={{ text: ecran === "fin" ? fini : bulle }} head={<div className="maire-sub">{M.tete}</div>} onClose={onClose} closeLabel={M.partir}
      foot={
        <div className={"mp" + (etroit ? " bas" : "") + (ecran === "accueil" || ecran === "fin" ? " court" : "")} role="dialog" aria-label={M.tete}>
          {ecran !== "accueil" && ecran !== "fin" && parcours && (
            <ol className="mp-pas">{ETAPES.map((e, k) => { const i = ETAPES.indexOf(ecran); return <li key={e} className={k < i ? "fait" : k === i ? "en" : ""}><button type="button" disabled={k >= i} onClick={() => va(e)}>{M.etapes[e]}</button></li>; })}</ol>
          )}
          {ecran === "accueil" && (
            <div className="mp-corps">
              {(D || bati) && <Resume M={M} A={A} choix={PP.choixPropre(base)} pal={PP.couleur(base.couleur).pal} />}
              {D && <Signatures M={M} liste={listeSig} sig={D.sig} />}
              <div className="mp-dire">
                {accueil === "terrain" && <button type="button" className="maire-say" onClick={commence}>{M.go}</button>}
                {accueil === "dossier" && <button type="button" className="maire-say" onClick={() => { setChoix(PP.choixPropre(D.choix)); setParcours(false); va("signe"); }}>{M.goSigner}</button>}
                {accueil === "dossier" && <button type="button" className="maire-say" onClick={commence}>{M.goChanger}</button>}
                {accueil === "pret" && <button type="button" className="maire-say" onClick={() => envoie(D.choix)}>{M.goLancer}</button>}
                {(accueil === "attente" || accueil === "pret") && <button type="button" className="maire-say" onClick={commence}>{M.goChanger}</button>}
                {(accueil === "attente" || accueil === "pret") && <button type="button" className="maire-say" onClick={reprend}>{M.goRetirer}</button>}
                {(accueil === "ouverte" || accueil === "enCours") && <button type="button" className="maire-say" onClick={commence}>{M.goRevoir}</button>}
                <button type="button" className="maire-say doux" onClick={onClose}>{M.partir}</button>
              </div>
            </div>
          )}
          {ecran === "vocation" && (
            <div className="mp-corps">
              {PP.VOCATIONS.map((v) => <Choix key={v} on={choix.vocation === v} onClick={() => prend("vocation", v, reacVoc(v))} icone={ICONE[v]} titre={M.vocation[v][0]} texte={M.vocation[v][1]} />)}
            </div>
          )}
          {ecran === "formule" && (
            <div className="mp-corps">
              {PP.FORMULES.map((f) => { const q = { ...choix, formule: f.id }, bas = bati && f.jours < PP.formule(bati.formule).jours; return <Choix key={f.id} on={choix.formule === f.id} onClick={() => prend("formule", f.id, bas ? M.moins : M.reacFormule[f.id])} icone={ICONE[f.id]} titre={M.formule[f.id][0]} note={bati && bati.formule === f.id ? M.deja : bati ? (bas ? null : M.travaux(PP.devis(projet, q).jours, PP.devis(projet, q).ferme)) : null} texte={M.formule[f.id][1]} />; })}
            </div>
          )}
          {ecran === "couleur" && (
            <div className="mp-corps">
              {PP.COULEURS.map((c) => <Choix key={c.id} on={choix.couleur === c.id} onClick={() => prend("couleur", c.id, M.reacCouleur[c.id])} titre={M.couleur[c.id][0]} texte={M.couleur[c.id][1]}><img className="mp-facade" src={`/town/piscine-6${c.pal ? "-" + c.pal : ""}-day-z1.png`} alt="" /></Choix>)}
            </div>
          )}
          {ecran === "nom" && (
            <div className="mp-corps">
              <label className="mp-nom"><span>{M.nomIci}</span>
                <input ref={champ} value={choix.nom} maxLength={PP.NOM_MAX} placeholder={A.nom} onChange={(e) => { setDit(null); setChoix((c) => ({ ...c, nom: e.target.value.slice(0, PP.NOM_MAX) })); }} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); setDit(M.reacNom(PP.nomPropre(choix.nom))); champ.current && champ.current.blur(); } }} />
              </label>
              <div className="mp-noms">{M.noms.map((n) => <button type="button" key={n} className={"mp-puce" + (choix.nom === n ? " on" : "")} onClick={() => prend("nom", n, M.reacNom(n))}>{n}</button>)}<button type="button" className={"mp-puce" + (!PP.nomPropre(choix.nom) ? " on" : "")} onClick={() => prend("nom", "", M.reacNom(""))}>{M.nomVide}</button></div>
            </div>
          )}
          {ecran === "horaires" && (
            <div className="mp-corps">
              <div className="mp-deux">{[true, false].map((n) => <button type="button" key={String(n)} className={"mp-gros" + (choix.nuit === n ? " on" : "")} aria-pressed={choix.nuit === n} onClick={() => prend("nuit", n)}><span aria-hidden="true">{n ? "🌙" : "☀️"}</span>{n ? M.nuit : M.jour}</button>)}</div>
              <div className="mp-deux">{PP.PRIX.map((p) => <button type="button" key={p} className={"mp-gros" + (choix.prix === p ? " on" : "")} aria-pressed={choix.prix === p} onClick={() => prend("prix", p)}><span aria-hidden="true">{p ? "🪙" : "🎟️"}</span>{M.prix(p)}</button>)}</div>
              <p className="mp-aide">{M.prixAide(PP.recette({ ouverte: true, prix: choix.prix, fermes: F.ferme, equip: F.equip ? choix.vocation : null, nuit: choix.nuit }))}</p>
            </div>
          )}
          {ecran === "signe" && (
            <div className="mp-corps">
              <div className="mp-plan">
                <img className="mp-plan-img" src={`/town/piscine-6${pal ? "-" + pal : ""}-day-z2.png`} alt="" />
                <h3>{PP.nomPropre(choix.nom) || A.nom}</h3>
                <ul className="mp-lignes">
                  {ligne("vocation", M.vocation[choix.vocation][0])}{ligne("formule", M.formule[choix.formule][0])}{ligne("couleur", M.couleur[choix.couleur][0])}{ligne("nom", PP.nomPropre(choix.nom) || A.nom)}{ligne("horaires", `${choix.nuit ? M.nuit : M.jour} · ${M.prix(choix.prix)}`)}
                </ul>
                <p className="mp-devis">{!bati ? M.ouvre(devis.jours) : M.travaux(devis.jours, devis.ferme)}{or > 0 && <> · {M.devis}{lang === "en" ? ": " : " : "}<s>{M.or(or)}</s> <b>{M.paye}</b></>}</p>
                <Signatures M={M} liste={listeSig} sig={pareil ? D.sig : {}} mien={parti ? String(moi) : null} nom={nom} />
              </div>
            </div>
          )}
          {ecran === "fin" && (
            <div className="mp-corps">
              {D && <Signatures M={M} liste={listeSig} sig={D.sig} />}
              <div className="mp-dire"><button type="button" className="maire-say" onClick={onClose}>{M.merci}</button></div>
            </div>
          )}
          {ecran !== "accueil" && ecran !== "fin" && (
            <div className="mp-pied">
              <button type="button" className="mp-retour" disabled={envoi} onClick={() => (ecran === "signe" ? va(parcours ? "horaires" : "accueil") : parcours && ecran !== "vocation" ? va(ETAPES[ETAPES.indexOf(ecran) - 1]) : va(parcours ? "accueil" : "signe"))}>{M.retour}</button>
              {ecran === "signe"
                ? <button type="button" className="mp-ok signe" disabled={!!refus || envoi || (pareil && signe && absents.length > 0) || (enTravaux && devis.jours > 0)} onClick={() => envoie(PP.choixPropre(choix))}>✍️ {M.signer}</button>
                : <button type="button" className="mp-ok" onClick={suite}>{LM.finale.next}</button>}
            </div>
          )}
        </div>
      } />
  );
}

function Resume({ M, A, choix, pal }) {
  return (
    <div className="mp-resume">
      <img src={`/town/piscine-6${pal ? "-" + pal : ""}-day-z1.png`} alt="" />
      <div><b>{choix.nom || A.nom}</b><span>{M.vocation[choix.vocation][0]} · {M.formule[choix.formule][0]}</span><span>{M.couleur[choix.couleur][0]} · {choix.nuit ? M.nuit : M.jour} · {M.prix(choix.prix)}</span></div>
    </div>
  );
}
/* Une ligne par joueur en ligne : son nom écrit à la main, ou un trait vide. `mien` : la signature qu'on est en train de faire s'écrit. */
function Signatures({ M, liste, sig, mien, nom }) {
  return (
    <div className="mp-sig"><h4>{M.signatures}</h4><ul>
      {liste.map((q) => { const s = sig[q.id], w = !s && mien === q.id; return <li key={q.id}>{s || w ? <span className={"mp-encre" + (w ? " ecrit" : "")}>{s || nom}</span> : <span className="mp-vide">{M.attend}</span>}<small>{q.nom}</small></li>; })}
    </ul></div>
  );
}
