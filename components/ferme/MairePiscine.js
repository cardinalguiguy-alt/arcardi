"use client";
/* =============================================================================
   MairePiscine.js — LA DISCUSSION CHEZ LE MAIRE, POUR LA PISCINE (2026-12-24).
   -----------------------------------------------------------------------------
   Guillaume : « ouvre la piscine sur commande spécifique et unanime des habitants, pas de passage à la mairie = pas de chantier » ; « discussion
   avec le maire qui permet de décider ce qu'on veut faire de la piscine ». Et sa réponse : une conversation SANS ÉCHEC, la mairie paie.
   ⚠️ LE MÊME JOUR, PLUS TARD (lot 2) : « Discussion plus simple avec le maire, pas de longue négociation » ; « on discute on rit on partage une
   coupe de champagne et on signe ». Quatre temps, donc, et rien à négocier :
     accueil    il propose, on répond, il rit (deux échanges, deux répliques au choix : aucune n'est fausse) ;
     coupe      il débouche, il sert, on trinque (`champagne.js`, joué par la main du maire) ;
     feuille    UNE feuille : le nom, les couleurs, les horaires et l'entrée, tous déjà remplis ; on signe en bas ;
     fin        ce qui se passe maintenant, ou qui il manque.
   Une piscine déjà là : on retourne droit à la feuille. La maquette suit la feuille (`maquettePiscine.js`).
   ⚠️ RIEN N'EST DÉCIDÉ ICI. `onSigner(choix)` envoie une `req` ; l'hôte arbitre (`PP.signer`), et ce qu'on lit revient par `projet`. Deux joueurs
   peuvent être assis là en même temps, chacun chez soi : le plan de l'un change sous les yeux de l'autre quand l'autre signe.
   ⚠️ Déclaré au niveau du module, comme tout composant (piège « un composant déclaré dans le rendu d'un autre »).
   ========================================================================== */
import { useEffect, useMemo, useRef, useState } from "react";
import * as C from "./fermeConstants";
import * as PP from "./piscineProjet";
import * as PI from "./piscine";
import { Stage } from "./MaireScene";
import { bainsSon } from "./sonBains";

export const duree = (A, ms) => { const r = PI.resteA(ms); return A.duree(r.j, r.h, r.m); };

export function MairePiscine({ L, lang, mayorKey, non, projet, moi, nom, enLigne, minute, onSigner, onRetirer, onClose }) {
  const A = L.piscine, M = A.maire, cand = C.TOWN_CANDIDATES.find((c) => c.key === mayorKey) || C.TOWN_CANDIDATES[0], LM = useMemo(() => L.maireFor(C.mayorIsFem(cand.key)), [L, cand.key]);
  const [ms, setMs] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setMs(Date.now()), 5000); return () => clearInterval(id); }, []);
  const etat = PP.etat(projet, ms), bati = projet && projet.bati, D = projet && projet.dossier, signe = !!(D && D.sig[String(moi)]), absents = PP.manque(projet, enLigne.map((q) => q.id)), nomDe = (id) => (enLigne.find((q) => String(q.id) === String(id)) || {}).nom || "?";
  const liste = (ids) => ids.map(nomDe).join(", "), base = D ? D.choix : bati || PP.DEFAUT;
  const [ecran, setEcran] = useState("accueil"), [choix, setChoix] = useState(() => PP.choixPropre(base)), [dit, setDit] = useState(null), [tour, setTour] = useState(0), [reponse, setReponse] = useState(null), [coupe, setCoupe] = useState(0), [envoi, setEnvoi] = useState(false), [parti, setParti] = useState(false);
  const viewRef = useRef({ pose: "lean", emote: "warm", talking: true, bang: false, winTick: 0, rire: 0, champ: 0, projet: null, minute, son: (n) => bainsSon(n) }), avant = useRef("");   // `avant` : le dossier tel qu'il était quand on a signé — tant qu'il n'a pas changé, l'hôte n'a pas répondu
  /* Le dossier change sous nos yeux (un ami signe autre chose) : à l'accueil on montre le sien ; pendant qu'on choisit, on garde nos choix. */
  const cle = JSON.stringify([D && D.choix, bati]);
  useEffect(() => { if (ecran === "accueil") setChoix(PP.choixPropre(base)); }, [cle, ecran]); // eslint-disable-line react-hooks/exhaustive-deps
  /* 2026-12-24 (vu à deux) — la feuille est sous mes yeux, et un ami signe la sienne. Je n'ai rien changé : le maire met la SIENNE devant moi. Signer l'ancienne,
     encore affichée, effaçait sa signature sans que personne l'ait voulu. J'ai changé quelque chose : il me prévient, et je choisis. */
  const vu = useRef(null);
  useEffect(() => {
    const av = vu.current; vu.current = PP.choixPropre(base); if (ecran !== "feuille" || !av || !D || signe || String(D.par) === String(moi) || PP.memesChoix(av, D.choix)) return;
    if (PP.memesChoix(av, choix)) { setChoix(PP.choixPropre(D.choix)); setDit(M.vientDeSigner(D.nom)); } else if (!PP.memesChoix(D.choix, choix)) setDit(M.signeAutrement(D.nom));
  }, [cle]); // eslint-disable-line react-hooks/exhaustive-deps
  const devis = PP.devis(projet, choix), refus = PP.refus(projet, choix, ms), or = PP.cout(projet, choix), pal = PP.couleur(choix.couleur).pal;

  /* ── CE QU'IL DIT, ET CE QU'ON REGARDE ── */
  const accueil = etat.travaux ? (D && !signe ? "dossier" : D && absents.length ? "attente" : "enCours") : D ? (!signe ? "dossier" : absents.length ? "attente" : "pret") : bati ? "ouverte" : "terrain";
  const parle = M.echanges[tour];
  const question = ecran === "accueil" ? (accueil === "terrain" ? parle.dit : { dossier: M.dossier(D ? D.nom : ""), attente: M.attente(liste(absents)), pret: M.pret, enCours: M.enCours(duree(A, etat.reste)), ouverte: M.ouverte }[accueil]) : ecran === "coupe" ? M.coupe[coupe] : ecran === "fin" ? null : refus && refus !== "rien" ? M[refus] : bati ? M.feuilleRevoir : M.feuille;
  const bulle = dit || question;
  useEffect(() => { const v = viewRef.current; v.talking = true; const id = setTimeout(() => { v.talking = false; }, 900 + (bulle || "").length * 26); return () => clearTimeout(id); }, [bulle]);
  useEffect(() => { const v = viewRef.current; v.pose = ecran === "fin" ? "stamp" : ecran === "feuille" ? "flat" : "lean"; v.emote = ecran === "fin" || ecran === "coupe" ? "won" : refus === "chantier" && ecran === "feuille" ? "doubt" : "warm"; }, [ecran, refus]);
  viewRef.current.projet = { pal, nuit: ecran === "feuille" && choix.nuit === true && !!dit && dit === M.nuit, prix: ecran === "feuille" || ecran === "fin" ? choix.prix : 0, nom: choix.nom, drap: ecran === "accueil" && accueil === "terrain" && tour < 1 };
  viewRef.current.minute = minute;
  /* Le panneau prend le tiers droit, ou le bas sur un écran étroit : la scène se recentre dans ce qui reste. */
  const [etroit, setEtroit] = useState(false);
  useEffect(() => { const f = () => setEtroit(window.innerWidth < 820 && window.innerWidth < window.innerHeight * 1.15); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  viewRef.current.decale = etroit ? { x: 0, y: ecran === "feuille" ? 0.24 : 0.12 } : { x: ecran === "feuille" ? 0.17 : 0.12, y: 0 };
  const plan = ecran === "coupe" ? "coupe" : ecran === "feuille" ? "pres" : "maquette";

  /* ── CE QU'ON FAIT ── */
  const prend = (k, v, reac) => { setChoix((c) => ({ ...c, [k]: v })); setDit(reac || null); };
  const va = (e) => { setDit(null); setEcran(e); };
  /* Une réplique : la nôtre reste écrite, il répond et il rit ; on enchaîne quand on veut. Au bout des échanges, il va chercher la bouteille. */
  const repond = (k) => { setReponse(k); setDit(parle.reac[k]); viewRef.current.rire++; };
  const enchaine = () => { setReponse(null); setDit(null); if (tour + 1 < M.echanges.length) setTour(tour + 1); else debouche(); };
  const debouche = () => { setCoupe(0); va("coupe"); const v = viewRef.current; v.champ = 1; v.servi = () => setCoupe(1); };
  const trinque = () => { const v = viewRef.current; v.champ = 2; setCoupe(2); v.bu = () => { v.rire++; va("feuille"); }; };
  /* ⚠️ Sans scène 3D (carte graphique absente), personne n'appellera `servi` ni `bu` : la discussion avance quand même, à la montre. */
  useEffect(() => { if (ecran !== "coupe") return; const id = setTimeout(() => { if (coupe === 0) setCoupe(1); else if (coupe === 2) va("feuille"); }, coupe === 0 ? 11000 : 6000); return coupe === 1 ? clearTimeout(id) : () => clearTimeout(id); }, [ecran, coupe]); // eslint-disable-line react-hooks/exhaustive-deps
  const envoie = (c) => { if (envoi) return; setEnvoi(true); setParti(true); viewRef.current.winTick++; avant.current = JSON.stringify(projet || null); setTimeout(() => { onSigner(c); setEnvoi(false); va("fin"); }, 1150); };   // le temps de voir la signature s'écrire
  const reprend = () => { onRetirer(); setDit(M.fini.retire); };
  useEffect(() => { if (non) { setEcran("feuille"); setDit(M[non.k] || M.rien); } }, [non]); // eslint-disable-line react-hooks/exhaustive-deps
  const fini = ecran !== "fin" ? null : avant.current === JSON.stringify(projet || null) ? M.attendez : D ? M.fini.attente(liste(absents) || "…") : etat.travaux && projet && projet.chantier ? M.fini.chantier : M.fini.applique;
  /* 2026-12-24 (vu à deux) — on a signé, on est encore assis, et l'autre change le projet : notre signature tombe. Rester sur l'écran de fin faisait
     dire au maire « il me manque VOUS » sans rien pour signer. On revient au dossier ; de même si l'ami qui manquait s'en va (tout est prêt). */
  useEffect(() => { if (ecran === "fin" && D && avant.current !== JSON.stringify(projet || null) && (!signe || !absents.length)) { setParti(false); va("accueil"); } }, [cle, ecran, signe, absents.length]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Échap recule d'un pas, jamais d'un coup hors du bureau au milieu d'une phrase. */
  useEffect(() => { const f = (e) => { if (e.code !== "Escape") return; e.stopPropagation(); if (envoi) return; if (ecran === "feuille") va("accueil"); else onClose(); }; window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true); });

  const enTravaux = !!(projet && projet.chantier && ms < projet.chantier.t1), listeSig = [...enLigne.map((q) => ({ id: String(q.id), nom: q.nom })), ...Object.entries((D && D.sig) || {}).filter(([id]) => !enLigne.some((q) => String(q.id) === id)).map(([id, n]) => ({ id, nom: n }))];
  const pareil = D && PP.memesChoix(D.choix, choix), feuille = () => { setChoix(PP.choixPropre(base)); va("feuille"); };

  return (
    <Stage L={L} cand={cand} view={viewRef} plan={plan} opts={{ topic: "piscine", plateLabel: LM.title, mayorName: L.candName(cand.key), mayorKey: cand.key, maquette: { pal: PP.couleur(base.couleur).pal, drap: !bati && !D, nomVide: A.nom } }}
      bubble={{ text: ecran === "fin" ? fini : bulle }} head={<div className="maire-sub">{M.tete}</div>} onClose={onClose} closeLabel={M.partir}
      foot={
        <div className={"mp" + (etroit ? " bas" : "") + (ecran === "feuille" ? "" : " court")} role="dialog" aria-label={M.tete}>
          {ecran === "accueil" && (
            <div className="mp-corps">
              {(D || bati) && <Resume M={M} A={A} choix={PP.choixPropre(base)} pal={PP.couleur(base.couleur).pal} />}
              {D && <Signatures M={M} liste={listeSig} sig={D.sig} />}
              <div className="mp-dire">
                {accueil === "terrain" && reponse == null && parle.moi.map((q, k) => <button key={tour + "-" + k} type="button" className="maire-say" onClick={() => repond(k)}>{q}</button>)}
                {accueil === "terrain" && reponse != null && <><p className="mp-moi">{parle.moi[reponse]}</p><button type="button" className="maire-say" onClick={enchaine}>{tour + 1 < M.echanges.length ? LM.finale.next : M.goCoupe}</button></>}
                {accueil === "dossier" && <button type="button" className="maire-say" onClick={bati ? feuille : debouche}>{bati ? M.goSigner : M.goTrinquer}</button>}
                {accueil === "pret" && <button type="button" className="maire-say" onClick={() => envoie(D.choix)}>{M.goLancer}</button>}
                {(accueil === "attente" || accueil === "pret" || accueil === "ouverte" || accueil === "enCours") && <button type="button" className="maire-say" onClick={feuille}>{M.goRevoir}</button>}
                {(accueil === "attente" || accueil === "pret") && <button type="button" className="maire-say doux" onClick={reprend}>{M.goRetirer}</button>}
                <button type="button" className="maire-say doux" onClick={onClose}>{M.partir}</button>
              </div>
            </div>
          )}
          {ecran === "coupe" && <div className="mp-corps"><div className="mp-dire">{coupe === 1 ? <button type="button" className="maire-say tchin" onClick={trinque}>🥂 {M.trinquer}</button> : <p className="mp-moi">{coupe ? M.sante : M.sert}</p>}</div></div>}
          {ecran === "feuille" && (
            <div className="mp-corps">
              <div className="mp-plan">
                <img className="mp-plan-img" src={`/town/piscine-6${pal ? "-" + pal : ""}-day-z2.png`} alt="" />
                <label className="mp-nom"><span>{M.nomIci}</span>
                  <input value={choix.nom} maxLength={PP.NOM_MAX} placeholder={A.nom} onChange={(e) => { setDit(null); setChoix((c) => ({ ...c, nom: e.target.value.slice(0, PP.NOM_MAX) })); }} onBlur={() => { if (PP.nomPropre(choix.nom)) setDit(M.reacNom(PP.nomPropre(choix.nom))); }} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} />
                </label>
                <div className="mp-teintes" role="group" aria-label={M.couleurs}>{PP.COULEURS.map((c) => <button type="button" key={c.id} className={choix.couleur === c.id ? "on" : ""} aria-pressed={choix.couleur === c.id} onClick={() => prend("couleur", c.id, M.reacCouleur[c.id])}><i>{c.c.map((k) => <b key={k} style={{ background: k }} />)}</i>{M.couleur[c.id]}</button>)}</div>
                <div className="mp-regle"><span>{M.horaires}</span>{[true, false].map((n) => <button type="button" key={String(n)} className={"mp-puce" + (choix.nuit === n ? " on" : "")} aria-pressed={choix.nuit === n} onClick={() => prend("nuit", n)}>{n ? M.nuit : M.jour}</button>)}</div>
                <div className="mp-regle"><span>{M.entree}</span>{PP.PRIX.map((p) => <button type="button" key={p} className={"mp-puce" + (choix.prix === p ? " on" : "")} aria-pressed={choix.prix === p} title={M.prixAide(PP.recette({ ouverte: true, prix: p, nuit: choix.nuit }))} onClick={() => prend("prix", p, M.prixAide(PP.recette({ ouverte: true, prix: p, nuit: choix.nuit })))}>{M.prix(p)}</button>)}</div>
                <p className="mp-devis">{!bati ? M.ouvre(devis.jours) : M.travaux(devis.jours)}{or > 0 && <> · <s>{M.or(or)}</s> <b>{M.paye}</b></>}</p>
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
          {ecran === "feuille" && (
            <div className="mp-pied">
              <button type="button" className="mp-retour" disabled={envoi} onClick={() => va("accueil")}>{M.retour}</button>
              <button type="button" className="mp-ok signe" disabled={!!refus || envoi || (pareil && signe && absents.length > 0) || (enTravaux && devis.jours > 0)} onClick={() => envoie(PP.choixPropre(choix))}>✍️ {M.signer}</button>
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
      <div><b>{choix.nom || A.nom}</b><span>{M.couleur[choix.couleur]}</span><span>{choix.nuit ? M.nuit : M.jour} · {M.prix(choix.prix)}</span></div>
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
