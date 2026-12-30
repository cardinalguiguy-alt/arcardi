/* ==========================================================================
   FERME VALLÉE (jeu 22) — libellés bilingues INTERNES au jeu.
   ==========================================================================
   Le jeu est très riche en texte (boutique, bac, aides, toasts). Pour ne pas
   gonfler lib/i18n.js (STR) de plusieurs dizaines de clés et risquer une
   asymétrie FR/EN, ces libellés propres au jeu vivent ici, en un dictionnaire
   { fr, en } auto-porté. Seuls le NOM et le TAG de la carte (nameFerme /
   tagFerme) sont dans lib/i18n.js, car page.js en a besoin hors du composant.

   Règle site : AUCUN tiret quadratin dans le texte FR joueur.
   `fstr(lang)` renvoie le bon jeu de libellés ; les fonctions acceptent des
   paramètres (niveau d'outil, gain, etc.).
   ========================================================================== */

/* ═══════════════════════════════════════════════════════════════════════════
   ZIP 444 — LES TEXTES DE LA QUÊTE DE L'ÉTOILE, EN ANGLAIS, UNE SEULE FOIS.
   ───────────────────────────────────────────────────────────────────────────
   ⚠️⚠️ CE BLOC EST DÉFINI DEHORS ET RÉFÉRENCÉ PAR LES DEUX LANGUES, ET C'EST LA
   FAÇON LA MOINS DANGEREUSE DE LIVRER UNE PASSE « ANGLAIS SEULEMENT ».
   Consigne du chantier : cette passe est en anglais, la traduction française
   viendra dans une session à part. Trois façons de le faire, deux mauvaises :
     • n'écrire la clé que côté `en` → `L.star` vaut `undefined` en français, et
       le jeu plante à la première bulle. Non ;
     • RECOPIER le texte anglais dans le bloc `fr` → deux textes identiques à
       tenir d'accord, c'est-à-dire la divergence en attente du §8 de
       `CLAUDE.md` : le jour où l'on corrige une réplique, on en corrige une
       seule, et personne ne s'en aperçoit puisque personne ne relit l'autre ;
     • UNE SEULE table, référencée deux fois. Il n'existe qu'un texte, donc il
       ne peut pas diverger, `verify-strings` voit bien la clé `star` des deux
       côtés, et **l'état « pas encore traduit » est visible d'un coup d'œil**
       au lieu de se cacher dans quatre cents lignes qui se ressemblent.
   ⚠️ LA TRADUCTION FUTURE EST DONC : dupliquer cette table, la traduire, et
   remplacer `star: STAR_EN` par `star: STAR_FR` dans le bloc `fr`. Une ligne de
   branchement, pas un refactor — ce que la consigne demande.

   ⚠️⚠️ ET RIEN DE CE QUE LE JOUEUR LIT N'EST ÉCRIT AILLEURS QUE DANS CETTE
   TABLE. C'est la règle du 439 (`HALL_TOPICS` : la table d'un côté, le texte de
   l'autre), et elle est mesurable : `verify-strings.mjs` apparie les deux
   langues clé par clé, et il ne sait le faire que sur ce fichier.

   ⚠️ LE REGISTRE D'ÉCRITURE EST UNE CONTRAINTE DE CONCEPTION, PAS UN GOÛT :
   public de 7 à 27 ans. Phrases courtes, mots simples, présent. Pas de tournure
   alambiquée même bien tournée, et surtout **pas un mot d'administration** —
   c'est très exactement ce que l'enquête du 442 avait de trop. Ce qui doit être
   beau, c'est ce qui se passe, pas la façon de le dire.
   ═══════════════════════════════════════════════════════════════════════════ */
/* ╔═══════════════════════════════════════════════════════════════════════════════
   ║ ZIP 450 — LA QUÊTE PARLE ENFIN FRANÇAIS, ET C'ÉTAIT LE BLOCAGE N°1.
   ╚═══════════════════════════════════════════════════════════════════════════════
   ⚠️⚠️⚠️ JUSQU'ICI LE BLOC `fr` CONTENAIT LITTÉRALEMENT `star: STAR_EN`. Le reste
   du fichier est bilingue sur 1 081 clés ; la quête, elle, était en anglais des
   DEUX côtés. Autrement dit : **le public visé — des enfants de sept ans — ne
   pouvait lire aucune ligne de la seule histoire du jeu.** `verify-strings` ne
   pouvait rien dire, et pour une bonne raison : il apparie les CLÉS, et les clés
   étaient appariées. *Un banc qui mesure la bonne chose ne voit pas ce qu'on ne lui
   a pas demandé de mesurer.*

   ⚠️ LE REGISTRE EST UNE CONTRAINTE DE CONCEPTION, PAS UN GOÛT, et il est plus dur
   en français qu'en anglais parce que la langue est plus longue :
     · six à huit mots par phrase, présent, mots d'enfant ;
     · **une action visible plutôt qu'une image poétique** — « écoute les ombres »
       se joue, une tournure abstraite se relit trois fois ;
     · pas un mot d'administration (le reproche exact fait à l'enquête du 442) ;
     · ⚠️ ET LES PHRASES DE BANDEAU RESTENT COURTES : 520 px, deux lignes de 12 px,
       et au-delà `text-overflow` les coupe EN SILENCE (449). Le français gonfle de
       15 à 20 % : plusieurs `goal` sont donc raccourcies, pas traduites mot à mot.

   ⚠️⚠️ ET LE TUTOIEMENT EST UN CHOIX, pas un oubli : le jeu s'adresse à un enfant
   qui joue avec un copain. Le vouvoiement mettrait une distance que l'anglais n'a
   pas et que la scène ne veut pas. */
/* ╔═══════════════════════════════════════════════════════════════════════════════
   ║ ZIP 453 — LES NOMBRES DE MORCEAUX SONT DES PARAMÈTRES, PLUS DES MOTS.
   ╚═══════════════════════════════════════════════════════════════════════════════
   ⚠️⚠️⚠️ TROIS PHRASES DISAIENT UN NOMBRE ÉCRIT EN TOUTES LETTRES (« Trois
   morceaux », « Quatre morceaux », « Cinq notes ») pendant que le navire, lui,
   comptait sur CINQ. Elles étaient vraies le jour où on les a écrites — le 444
   comptait quatre NOTES — et le 450 a posé un cinquième morceau sans les
   relire. *Un compteur ajouté ne recompte pas les phrases déjà écrites*, et
   aucun banc ne pouvait le voir : chaque compte était juste dans sa propre
   liste.
   ⚠️ LA PARADE EST DE NE PLUS JAMAIS ÉCRIRE LE NOMBRE ICI : toute phrase qui
   compte des morceaux est une FONCTION `(n, total)`, appelée avec
   `Q.starShipBuilt(e)` et `Q.STAR_SHIP_TOTAL`. `tools/verify-quete.mjs` refuse
   désormais tout nombre de morceaux littéral dans ces deux tables.
   ⚠️ `NUM` EXISTE POUR QUE LA PHRASE RESTE JOLIE. « Elle en a 1 » se lit comme
   un tableau de bord ; « Elle en a un » se lit comme un conte, et le public a
   sept ans. C'est la seule raison de cette table — elle ne décide de rien. */
const NUM_FR = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit"];
const nfr = (n) => NUM_FR[n | 0] || String(n | 0);
const Nfr = (n) => { const s = nfr(n); return s.charAt(0).toUpperCase() + s.slice(1); };
// 2026-11-01 (lot 4 du boulodrome) — « de » devant un nom : « la partie d'Amie », « la partie de Fernand » (vu en jeu : « de Amie »)
/* 2026-11-08 (audit M15) — un montant en chiffres, groupé par milliers : « 60 000 », « 60,000 » — « 24000 » se lisait mal. */
const nFr = (n) => Math.round(+n || 0).toLocaleString("fr-FR");
const nEn = (n) => Math.round(+n || 0).toLocaleString("en-US");
const deNom = (n) => (/^[aeiouyhàâäéèêëîïôöûüAEIOUYHÀÂÉÈÊÎÔÛ]/.test(String(n || "")) ? "d'" : "de ") + n;

const STAR_FR = {
  title: "Le Bateau des Étoiles",
  /* ⚠️⚠️ ZIP 472 (audit host-focus) — `hostAway` EST LE SEUL TEXTE DE CE BLOC.
     Masquer l'onglet de l'hôte arrête sa boucle de rendu (mesuré en Chrome
     réel) : ses IA autoritaires, dont l'arbitrage de la quête de l'étoile,
     cessent d'avancer tant qu'il reste masqué. Rien ne le disait — le
     bandeau de présence dépend de Presence, qui le voit « en ligne » quand
     même. Le message reste GÉNÉRAL (« certains habitants ») plutôt que de
     nommer la quête : le signal (`hostActivity`) est diffusé par la boucle
     réseau, pas par `quete.js`, et vaut pour toute IA simulée côté hôte. */
  net: {
    hostAway: "L'hôte est en arrière-plan, certains habitants peuvent ralentir.",
  },
  farm: {
    mapImpact: (n) => `Impact ${n}`,
    /* ⚠️ 2026-08-31 — L'ÉTAT FOUILLÉ NE PASSAIT QUE PAR LA COULEUR (pastille grise
       et fixe contre orange pulsante). C'est juste, et ça ne suffit pas : sur huit
       pastilles, savoir lesquelles restent demande de comparer des teintes plutôt
       que de lire. Le mot est ajouté À CÔTÉ de la couleur, il ne la remplace pas. */
    mapImpactSeen: (n) => `Impact ${n} — fouillé`,
    seen: "Ce point d'impact a déjà été fouillé.",
    /* ⚠️ ZIP 469 — `empty1`/`empty2` SONT PARTIES DANS `dig.bodyEmpty` : le vide
       ne se raconte plus en deux bulles après coup, il s'annonce dans l'overlay de
       fouille, au moment exact où l'on découvre qu'il n'y a rien. */
    starPeek: "Une petite lumière se tasse au fond dès que tu la regardes.",
    /* ⚠️ ZIP 479 — « une minute » DATAIT D'AVANT LE 478, qui a ramené la tenue solo
       à trente secondes (`STAR_CALM_SOLO_MS`). Un texte qui annonce le double de ce
       que le code demande fait attendre pour rien celui qui le croit — c'est la
       famille « un texte affirme » (448), sur un chiffre. */
    tameSolo: "Tourne-lui le dos et ne bouge plus. Seul, compte une demi-minute.",
    tameDuo: "Vous êtes plusieurs dans la ferme. Dix secondes sans la regarder suffiront.",
    material1: "Sous la cendre : une plaque noire, lisse seulement sur sa cassure.",
    material2: "Elle a reçu tout le choc sans le transmettre à la terre dessous.",
    /* 2026-11-07 — audit G4 (décision de Guillaume) : les deux plaques deviennent LA CLOCHE du bateau. Dit avant le geste, et après. */
    material3: "Tapée du doigt, elle sonne clair, comme une cloche. Refroidis-la : elle fera la cloche du bateau.",
    materialKeep: (n, total) => n < total
      ? "Tu gardes la plaque d'étoile. Avec une seconde, on pourra fondre la cloche du bateau."
      : "Les deux plaques d'étoile sont prêtes : elles deviendront la cloche du bateau.",
  },
  /* ╔══════════════════════════════════════════════════════════════════════════
     ║ ZIP 469 — LA FOUILLE. TROIS RÉSULTATS, ET LE VIDE EN EST UN.
     ╚══════════════════════════════════════════════════════════════════════════
     ⚠️⚠️ AUCUNE DE CES PHRASES NE DIT « TU AS PERDU ». Deux cratères sur cinq ne
     donnent rien, et c'est ce qui fait de la chasse une chasse (décision de
     Guillaume) : le texte du vide doit donc RÉCOMPENSER la fouille par autre chose
     qu'un objet — ici par ce qu'on apprend du ciel. Un « raté » écrit noir sur
     blanc apprendrait au joueur à ne plus creuser.
     ⚠️ ELLES NE NOMMENT PAS L'ÉTOILE AVANT DE L'AVOIR VUE. `title` est ce que
     l'overlay écrit en grand : « Une étoile. » n'apparaît qu'après le grattage,
     jamais dans une invite (voir la note de `prompt.impact`). */
  dig: {
    /* ⚠️⚠️ ZIP 476 (audit 2026-08-24, défaut #7) — « RESTE APPUYÉ » DÉCRIVAIT UN
       GESTE QUE LE JEU NE DEMANDE PAS. `starDigStep` ne relit jamais si la
       touche est tenue : une seule pression lance la fouille (`starDigStart`),
       puis il suffit de ne pas s'éloigner pendant les trois secondes de
       `Q.STAR_DIG_MS` — exactement le même geste que « E : fouiller » promet
       déjà (une pression, pas un maintien). Le texte dit maintenant l'immobilité
       qu'on demande vraiment, dans le même vocabulaire que `s2.calmStill`. */
    hint: "Ne bouge plus : tu grattes la cendre.",   // 2026-11-07 — audit M10 : « il » ne désignait personne
    /* ⚠️⚠️ ZIP 476 (défaut #6) — SEUL MESSAGE QUAND UNE FOUILLE EN COURS EST
       COUPÉE PAR L'OUVERTURE DE L'OVERLAY D'UN AUTRE TROU (voir `starDigStep`) :
       avant, cette interruption était totalement silencieuse. */
    blocked: "La fouille s'arrête : une annonce est affichée. Ferme-la (Échap) pour recommencer.",
    stopped: "Tu t'es relevé. Le cratère est toujours là.",
    titleStarLight: "Une étoile bleue.",
    titleStarWarm: "Une étoile rose.",
    titleStarLure: "Une étoile blanche.",
    /* ⚠️⚠️ ZIP 478 (audit 477, défaut #5) — LA PLAQUE ÉTAIT « FROIDE, DÉJÀ » ET
       « À FAIRE REFROIDIR » DANS LE MÊME PANNEAU. Les deux phrases s'affichent
       ensemble, et c'est le panneau qui ENSEIGNE le seul mini-jeu restant : le
       joueur y lisait donc, au même instant, qu'il n'y a rien à faire et qu'il
       faut faire quelque chose. La sortie ne demandait pas d'inventer : le
       mini-jeu de l'arrosoir refroidit à PETITS COUPS en visant une bande, ce qui
       n'a de sens que si la chaleur est DEDANS. La croûte a pris, le cœur brûle —
       une seule vérité, et elle explique enfin le geste qu'on va demander. */
    titleMaterial: "Une plaque noire.",
    titleEmpty: "Rien.",
    bodyStarLight: "Une petite lumière bleue se tasse au fond dès que tu la regardes.",
    bodyStarWarm: "Une petite lumière rose. Elle ne recule pas : elle renifle vers toi.",
    /* hors-zip — LE TEXTE SUIT LE DESSIN. Elle ne bondit plus latéralement (ancien
       texte, ancien visuel) : elle plonge sous la terre sur place dès qu'on
       l'approche à mains nues (`Q.starHideK`/`Q.starHideAnim` appliqués à la
       verticale, voir FermeGame.js). Un texte qui décrit un mouvement que
       l'écran ne montre plus dit d'emblée le POURQUOI (les mains vides), pas
       seulement le symptôme. */
    bodyStarLure: "Une petite lumière blanche. Elle plonge sous la terre dès que tu approches à mains nues.",
    bodyMaterial: "Sous la cendre : lisse seulement sur sa cassure. La croûte a pris ; le cœur brûle encore.",
    bodyEmpty: "De la cendre tiède, du sable vitrifié, et rien dedans. Toutes les lumières n'abritaient pas quelque chose.",
    /* ╔═══════════════════════════════════════════════════════════════════════
       ║ ZIP 479 — L'OVERLAY DIT COMMENT L'APPRIVOISER, ET IL LE DIT PAR COULEUR.
       ╚═══════════════════════════════════════════════════════════════════════
       ⚠️⚠️ C'EST LE SEUL ENDROIT DU JEU OÙ L'ON REGARDE UNE ÉTOILE AVANT D'AVOIR
       À AGIR, donc c'est là que la règle doit s'apprendre. Avant ce zip il disait
       « elle ne sortira pas tant qu'on la regarde » sur les DEUX — vrai pour une
       seule, et le joueur passait vingt minutes à tourner le dos à la rose.
       ⚠️ CHACUNE NOMME SA MONNAIE : la bleue veut ce qu'on rapporte du défi de
       fuite, la rose veut ce qui sort du chaudron. Le bandeau redira le geste ;
       ici on donne la RAISON, ce que le bandeau n'a pas la place de faire. */
    nextStarLight: "Elle ne sortira pas tant qu'on la regarde — et elle a froid. Offre-lui de la lumière bleue : 60 bonbons du défi de fuite, rapportés depuis la chute.",
    nextStarWarm: "Le calme ne l'intéresse pas. Elle vient à la chaleur : cuisine-lui quelque chose au chaudron et porte-le-lui avant que ça refroidisse.",
    // Hors-zip — RESKIN (demande Guillaume) : la ressource se nomme désormais
    // les éclats de comète (petit tas de cailloux blancs et violets luisants,
    // ramassable en un point fixe du monde maléfique) plutôt que du "minerai
    // magique" générique. La phrase dit où chercher, comme le texte du
    // passage sombre pour le chaudron (voir hud.cauldronPassage).
    nextStarLure: "Elle fuit à mains nues. Il lui faut une Essence d'étoile : fouille les recoins du monde maléfique, tu y trouveras un tas d'éclats de comète — blancs et violets, luisants. Ramène-les avec une améthyste au chaudron pour les préparer, et reviens : avec la fiole, elle viendra d'elle-même. Reste vigilant.",
    nextMaterial: "Il faut la refroidir à cœur avant d'y toucher.",
    nextEmpty: "Un site de moins à écarter.",
    left: (n) => n > 0
      ? `Il reste ${nfr(n)} cratère${n > 1 ? "s" : ""} à fouiller sur la ferme.`
      : "Les huit sites de la ferme sont fouillés.",
  },
  hud: {
    goal: {
      /* ╔═══════════════════════════════════════════════════════════════════
         ║ ZIP 455 — PLUS CLAIRES, ET ELLES DISENT LE GESTE.
         ╚═══════════════════════════════════════════════════════════════════
         ⚠️⚠️ DEMANDE DE GUILLAUME : « Les indications des étoiles guide ne doivent
         pas être trop évasives, je préfère qu'elles soient plus claires. Qu'on
         sache quoi faire. Genre trouver l'ingénieur par exemple. ouvrir le plan
         avec P etc. » La règle du 449 (« OÙ et QUOI, jamais pourquoi ») tenait ;
         il lui manquait le troisième terme, **COMMENT** — la touche à presser.
         ⚠️ ET C'EST GRATUIT EN MYSTÈRE : ce que ces phrases disent est ce que le
         joueur ferait de toute façon, dix minutes plus tard, en tâtonnant. Le
         mystère du chantier n'est pas « quelle touche », il est « qu'est-ce que
         c'est » — et ça, aucune de ces phrases ne le dit.
         ⚠️ LE PLAFOND DE 80 SIGNES N'A PAS BOUGÉ : le bandeau rabote en silence
         (449), donc c'est le TEXTE qui tient la contrainte, jamais la coupe. */
      farmImpacts: "Huit impacts, sur les deux rives. Ouvre la carte et fouille-les.",
      /* ⚠️⚠️ ZIP 475 (audit 472, défaut #8) — DEUX PHRASES DE PLUS POUR UN
         TROU DÉJÀ FOUILLÉ. `farmImpacts` ne disait plus rien de vrai une fois
         le trou ouvert : il répétait « fouille-les » sur une étoile qui
         attendait déjà qu'on lui tourne le dos, ou sur une plaque qui
         attendait déjà d'être retravaillée. Voir la note de `starGoalKey`
         dans `quete.js`. */
      /* ╔═════════════════════════════════════════════════════════════════
         ║ ZIP 479 — SEPT PHRASES POUR DEUX ÉTOILES, ET C'EST LE LOT ENTIER.
         ╚═════════════════════════════════════════════════════════════════
         ⚠️⚠️⚠️ `farmImpactTame` COUVRAIT LES DEUX PETITES ÉTOILES, parce qu'on
         leur demandait la même chose. Elles ne font plus le même geste : la bleue
         veut de la LUMIÈRE (des bonbons rapportés depuis la chute), la rose veut
         de la CHALEUR (un plat cuisiné et porté). *Deux gestes différents donnent
         deux textes différents tout seuls* — c'est la seule façon de régler le
         défaut 9 de l'audit sans écrire trois variations sur la même phrase.
         ⚠️ CHAQUE ÉTAT A LA SIENNE (475, 478) : « ça mijote » n'est pas « c'est
         prêt », qui n'est pas « cours ». Un bandeau répond à *qu'est-ce que je
         peux faire MAINTENANT*, jamais à *où en est-on*.
         ⚠️ PLAFOND DE 80 SIGNES, tenu par le TEXTE (le bandeau rabote en silence). */
      /* 480 bis — RESKIN (demande de Guillaume) : le geste reste le même (60
         bonbons du défi de fuite, voir dig.nextStarLight qui garde le détail),
         mais le bandeau court parle de la LUMIÈRE, pas des bonbons — et dit où
         chercher : le monde maléfique, forcé pendant toute cette étape (voir
         starGoalKey/applyForcedWorld, FermeGame.js). */
      farmImpactLight: "Elle veut de la lumière bleue. Traverse le monde maléfique pour la trouver.",
      farmImpactLightPay: "Tu as sa lumière. Va la lui offrir au bord du trou (E).",
      farmImpactTame: "Une étoile guette dans ce trou fouillé. Tourne-lui le dos et attends.",
      farmImpactWarm: "La rose vient à la chaleur. Cuisine-lui un plat au chaudron (E).",
      farmImpactSimmer: "Ça mijote au chaudron. Ne va pas trop loin, ce sera vite prêt.",
      farmImpactTake: "Le plat est prêt au chaudron. Prends-le (E) et ne traîne pas.",
      farmImpactCarry: "Porte le plat à son cratère avant qu'il refroidisse (E).",
      /* hors-zip — DEUX PHRASES, PAS UNE (voir la note de `starTameGoalKey`,
         quete.js) : celle-ci tant que la fiole n'est pas prête (le chaudron
         est dans le monde maléfique, forcé pendant cette étape), l'autre
         (`farmImpactLureGive`) dès qu'elle l'est — signalé par Guillaume, le
         chevron restait planté sur le chaudron une fois la fiole en poche. */
      farmImpactLure: "Elle fuit à mains nues. Prépare une Essence d'étoile au chaudron (E).",
      /* hors-zip — AUCUN « (E) » : le geste est une simple approche, tenue
         immobile près du trou (voir `starCalmSelf`, FermeGame.js — la blanche
         ne demande pas qu'on lui tourne le dos, juste la proximité), pas une
         touche à presser. Même famille que `farmImpactTame`, qui ne mentionne
         pas non plus de touche pour la même raison. */
      farmImpactLureGive: "Tu as l'Essence d'étoile. Approche du trou blanc, elle viendra d'elle-même.",
      farmImpactCool: "La plaque noire refroidit. Examine-la ici (E) pour poursuivre.",
      /* ⚠️ hors-zip — « l'étoile insiste » retiré (Guillaume : la personnification
         était de trop) et « occupe-toi » remplacé par une suggestion CONCRÈTE —
         un bandeau qui dit quoi faire, pas seulement d'attendre (même exigence
         que la note du 455 juste au-dessus). Et DEUX phrases, pas une : celle-ci
         suppose qu'on n'est pas encore parti, `townWaitThere` (juste en dessous)
         parle à qui a déjà pris le train — voir la note de `starGoalKey`. */
      townWait: "Prends le train pour Valley Town. Reste actif 2 min : marche ou interagis.",
      townWaitThere: "Reste actif 2 min à Valley Town : marche, explore ou interagis.",
      craterHot: "À l'est de Valley Town, le trou brûle encore. Attends qu'il refroidisse.",
      /* ⚠️⚠️ ZIP 479 — LA REINE NE SE PREND PLUS EN DESCENDANT. « Descends :
         quelque chose se cache au fond » décrivait le geste d'avant ce lot, et le
         fond est très exactement l'endroit où le nouveau geste ne marche PAS (deux
         joueurs au fond sont côte à côte, jamais dos à dos). Un texte n'est pas un
         décor : il AFFIRME (448), et celui-ci aurait envoyé au mauvais endroit. */
      /* ╔══════════════════════════════════════════════════════════════════════
         ║ 2026-09-02 (lot A) — TROIS PHRASES DE PLUS : NOURRIR, PORTER, RÉVEILLER.
         ╚══════════════════════════════════════════════════════════════════════
         ⚠️⚠️ `crater` NE DEVAIT PLUS ÊTRE LA PREMIÈRE PHRASE DU CHAPITRE, et c'est
         la seule raison de ces trois clés : depuis que la reine se nourrit puis se
         réveille, « un à chaque bord, dos à dos » est le DERNIER conseil du
         chapitre, pas le premier. Une seule phrase pour trois gestes aurait envoyé
         planter un épouvantail quelqu'un à qui il manque 80 lumières — un objectif
         qui saute deux étapes est un objectif qui ment (448).
         ⚠️ MÊME PARTAGE QUE `farmImpactLight`/`farmImpactLightPay` : la première dit
         où CHERCHER (le défi de fuite, pas un lieu de la carte — d'où l'absence de
         chevron), la seconde dit où RAPPORTER. ⚠️ PLAFOND DE 80 SIGNES. */
      craterFeed: "La reine est éteinte. Rapporte-lui 80 lumières du défi de fuite.",
      craterFeedPay: "Tu as ses lumières. Va les lui offrir au bord du cratère (E).",
      /* ⚠️ ELLE NOMME LA TOUCHE ET LE GESTE, pas la mécanique : « au rythme de son
         cœur » est tout ce qu'il faut savoir avant de voir l'anneau, et l'anneau
         explique le reste tout seul. Un bandeau qui décrirait la bande cible ferait
         le travail que le dessin fait mieux. */
      craterWake: "Nourrie, elle dort encore. Réveille-la au rythme de son cœur (E).",
      crater:    "Le cratère a refroidi. Un à chaque bord, dos à dos : elle sortira.",
      craterAlone: "Personne en face ? Plante ton épouvantail au bord opposé (E).",
      /* ╔══════════════════════════════════════════════════════════════════════
         ║ 2026-09-02 (lot A2) — LA DISCRÈTE. DEUX PHRASES, UNE PAR ZONE.
         ╚══════════════════════════════════════════════════════════════════════
         ⚠️ AUCUNE DES DEUX NE DIT OÙ ELLE EST EXACTEMENT, et c'est tout le lot :
         le chevron mène à la place, le bandeau donne le SIGNALEMENT, et la
         trouver reste à l'œil. Un objectif qui dirait « va à telle case » aurait
         supprimé la seule chasse de la quête. ⚠️ PLAFOND DE 80 SIGNES. */
      townShyAway: "Une des siennes se cache à Valley Town. Prends le train.",
      townShy: "Chapeau et lunettes, entre la place et le parc. Regarde les passants.",
      /* ╔══════════════════════════════════════════════════════════════════════
         ║ 2026-09-03 (lot A3) — LA VERTE. TROIS PHRASES, ET AUCUNE NE DIT OÙ.
         ╚══════════════════════════════════════════════════════════════════════
         ⚠️⚠️ CELLE-CI NE DONNE PAS DE DOMAINE, contrairement à `townShy` juste
         au-dessus, et c'est la seule différence qui compte entre les deux
         chasses : la sixième se cherche DANS un endroit annoncé, la cinquième se
         piste. Elle dit donc le SIGNE (une plante qui bouge toute seule) et la
         ressource (la reine, touche G), jamais un lieu. ⚠️ PLAFOND DE 80 SIGNES. */
      townGreenAway: "La verte est restée à Valley Town. Prends le train.",
      townGreen: "Une plante qui remue sans vent. Demande un indice à la reine (G).",
      townGreenLed: "La reine a pris la tête. E pour l'arrêter, E pour repartir.",
      /* ⚠️ ZIP 469 — SIX OBJECTIFS SONT PARTIS AVEC LE DÉCHANT (`lean`,
         `leanAgain`, `lakeShard`, `beadShard`, `nestShard`, `belfry`, `song`).
         `STAR_GOAL_KEYS` les dérive de la table : le banc échouerait sur une clé
         orpheline de texte, il échoue aussi sur un texte orphelin de clé. */
      /* 2026-09-03 (lot C) — LA SEPTIÈME SŒUR. Elle passe devant le chantier
         naval tant qu'on ne l'a pas vue (voir la note de `starGoalKey`) ; une
         fois trouvée, cette clé ne revient plus — rien n'est encore construit
         pour la sauver, et le bandeau rend la main au bateau. */
      evilSeek: "Une lumière s'éteint au fond du lac maléfique. Va voir.",
      /* ⚠️ ZIP 454 — plus courtes que leurs sœurs : le français gonfle de 15 à
         20 %, et ces deux-là portent un nom propre qu'on ne peut pas raccourcir. */
      engineer:       "Va demander un ingénieur naval à la mairie (E).",
      /* ⚠️⚠️ ZIP 470 — `engineerWait` DEVIENT DEUX PHRASES, UNE PAR PHASE. Avant,
         la même phrase ("il dessine") couvrait le train ET le dessin, donc elle
         mentait pendant les trois premières minutes. Demande de Guillaume : dire
         d'abord qu'il est contacté et arrive bientôt, puis qu'il travaille près
         du pier et rendra son plan bientôt. */
      engineerTravel: "Kerguélen a été prévenu. Il arrive bientôt à Valley Town.",
      engineerWork:   "Kerguélen dessine près du ponton. Il rendra ses plans bientôt.",
      /* ⚠️ ZIP 480 — LA PASSE MAIRE. ⚠️⚠️ 2026-09-13 — ELLE OUVRE LA QUÊTE : le
         chantier se lance chez le maire AVANT les plans (autorité 2026-09-12). La
         phrase disait « les plans sont prêts » — vrai dans l'ancienne trame, faux
         dans la nouvelle, et c'est la première phrase que le joueur lit. */
      mayor:          "Le chantier naval passe par le maire : demande une audience (mairie).",
      // 2026-09-13 — le rendez-vous est pris : ne pas le redemander (voir `starYardKey`).
      mayorBooked:    "Rendez-vous pris : monte au bureau du maire à l'heure dite (mairie).",
      /* ⚠️⚠️ ZIP 475 (audit 472, défaut #20) — LA COMMANDE N'EST PAS UN
         DÉPLACEMENT. Cette phrase disait « à la ferme », ce qui laisse croire
         qu'un lieu existe à rejoindre — or la commande passe par le bouton
         de Tristan dans le menu Employés (👥), utilisable de n'importe où, et
         `starTargetPos("sawmill")` rend `null` tant que la scierie n'est pas
         bâtie : il n'y a jamais eu de chevron ici pour tenir la promesse.
         Le texte nomme donc le VRAI geste — ouvrir le menu Employés —
         au lieu d'une adresse que rien ne dessine. */
      /* ⚠️⚠️ ZIP 478 — TROIS PHRASES POUR TROIS ÉTATS (voir `starGoalKey`).
         L'ancienne disait « la pièce SUIVANTE » — vrai tant que Tristan travaillait
         dans l'ordre, faux depuis que les cinq se commandent ensemble — et elle
         envoyait au menu Employés un joueur dont la pièce attendait déjà sur la cale.
         ⚠️ PLAFOND DE 80 SIGNES, tenu par le TEXTE (le bandeau rabote en silence). */
      timberOrder:    "Commande les pièces à Tristan (menu Employés). Il peut tout mener.",
      timberWait:     "Tristan scie. Le bois ira sur la cale du lac, à Valley Town.",
      timberRaise:    "Une pièce t'attend sur la cale du lac. Va la monter (E).",
      /* ⚠️ AUTORITÉ 2026-09-12 — LA SCÈNE DU VANDALE. Quatre phrases pour
         quatre états (même discipline que `craterFeed`/`craterWake` etc.) :
         d'abord aller voir Kerguélen, puis suivre la silhouette en ville, puis
         à la ferme, puis l'épilogue une fois qu'il a filé. PLAFOND DE 80
         SIGNES, tenu par le TEXTE. */
      kerguelenBack:   "Va voir Kerguélen sur le quai du chantier (E).",
      vandalChaseTown: "Quelqu'un fuit vers la gare — regarde autour de toi !",
      vandalChaseFarm: "Il a filé jusqu'à la ferme. Où est-il passé ?",
      vandalEscaped:   "Il nous a semés. Pour reconstruire, il faudra l'aide de la mairie.",   // 2026-11-07 — audit G3 : plus de piste jamais résolue
      /* ⚠️⚠️ 2026-09-13 — LE PRÉLUDE A ENFIN SA VOIX. Le bandeau restait masqué
         jusqu'à la chute : maire, plans, coque et gouvernail se jouaient sans une
         ligne pour dire où l'on en était. Quatre états, un par attente réelle
         (`starPreludeKey`, quete.js). PLAFOND DE 80 SIGNES, tenu par le TEXTE. */
      yardGrow:  "Coque et gouvernail posés. Recrute Eduardo, Tristan et des artisans.",
      yardCalm:  "Coque et gouvernail posés. Laisse passer quelques jours.",
      warnRead:  "L'observatoire a affiché un avis au tableau des nouvelles de Valley Town.",
      warnWait:  "Pluie d'astéroïdes annoncée cette nuit ou la suivante. La vallée attend.",
      /* ⚠️⚠️ 2026-09-13 — LA SEPTIÈME SŒUR NE DISPARAISSAIT PLUS DU BANDEAU QUE POUR
         Y LAISSER UN TROU : `evilSeek` se taisait dès qu'on l'avait vue, alors que
         la fin l'exige désormais réanimée (décision de Guillaume). Deux gestes, deux
         phrases : la haler, puis la porter et la réanimer. */
      evilHaul:   "Lance ta ligne sur la lueur, hale-la à la rive. Pourvu que ta canne tienne…",
      evilRodProtect: "Ta canne n'a pas tenu. Protège-la au chaudron, puis reviens lancer.",   // 2026-11-07 — audit G7
      evilRevive: "Porte la septième étoile à la ferme, pose-la, puis réanime-la (E).",
      /* 2026-09-13 (lot 2) — le budget après le saccage, et la reconstruction. PLAFOND DE 80 SIGNES. */
      budget:       "Chantier détruit. Il faut un budget : demande une audience au maire.",
      budgetBooked: "Rendez-vous pris pour le budget : monte au bureau du maire à l'heure dite.",
      rebuildOrder: "Relance les pièces chez Tristan : payer, ou attendre les fonds (Employés).",
      rebuildWait:  "Les fonds arrivent. Aide Tristan à la scie pour accélérer (Employés).",
      /* D11 — les trois étapes de l'épilogue. PLAFOND DE 80 SIGNES, tenu par le TEXTE. */
      finaleSummon: "Le maire veut te voir. Monte à son bureau et appuie sur E.",   // 2026-11-07 — audit M1 : le bandeau tutoie
      finaleWait: "La fête du navire se prépare au quai.",   // 2026-11-08 — l'heure est ajoutée par `starGoalText`
      finaleGo: "Tout le monde t'attend au quai : donne le signal (E).",
    },
    /* Hors-zip — REPLI DU CHEVRON QUAND LE CHAUDRON N'EST PAS ENCORE RAMASSÉ
       (demande de Guillaume, dictée mot pour mot). ⚠️ SEULE PHRASE DE `goal`
       QUI DÉPASSE VOLONTAIREMENT LE PLAFOND DE 80 SIGNES DES AUTRES : elle ne
       s'affiche qu'un temps, avant la toute première fois où le chaudron est
       ramassé dans le monde maléfique — jamais en régime permanent une fois
       la ferme équipée. Voir `starGoalText`, FermeGame.js. */
    /* 2026-11-07 — audit M1 : le narrateur tutoie partout (ce bandeau vouvoyait). */
    cauldronPassage: "Fouille la forêt maudite : un chaudron magique s'y cache. Reste sur tes gardes.",
    candyCount: (have, need) => `(${have}/${need} 🍬)`,   // 2026-11-07 — audit G14
    pipsImpacts: (n, total) => `Cratères de la ferme fouillés : ${n} sur ${total}`,   // 2026-11-07 — audit M8
    pipsShip: (n, total) => `Pièces du navire posées : ${n} sur ${total}`,
    /* hors-zip — L'INFOBULLE DES PUCES CLIQUABLES DU CHAPITRE 1. Une seule
       fonction, composée, jamais deux chaînes séparées qui pourraient finir
       par ne plus s'accorder (voir myStarFocusRef, FermeGame.js). */
    focusTip: (mine, shared) => (mine ? "Ton objectif personnel — reclique pour l'annuler" : "Viser ce trou en priorité, sans attendre les autres")
      + (shared ? " · un camarade vise le même" : ""),
    /* hors-zip — LE TOAST QUI ANNONCE LES PUCES CLIQUABLES, À PLUSIEURS
       SEULEMENT. Demande de Guillaume : sans lui, la fonctionnalité entière
       (myStarFocusRef, la puce cliquable ci-dessus) tenait sur une infobulle
       qu'il faut SURVOLER pour découvrir — donc jamais vue au doigt, et jamais
       vue par quelqu'un qui ne pense pas à passer la souris sur une puce déjà
       pleine. Un seul toast, une seule fois par partie (voir starFocusHintRef,
       FermeGame.js), déclenché dès que le chapitre 1 est actif ET qu'un
       camarade est là — jamais en solo, où la question ne se pose pas. */
    focusHint: "Vous êtes plusieurs. Clique une puce pour viser un trou en particulier.",
    /* HORS-ZIP — LE COMPTE À REBOURS DU GROS MÉTÉORE. Signalé par Guillaume :
       la chute semblait ne jamais arriver, faute d'affichage — le mécanisme
       (deux minutes de présence active en ville, voir STAR_TOWN_ACTIVE_MS
       dans quete.js) était déjà correct, il manquait juste d'être VU. Cette
       pastille ne s'affiche que côté hôte (lui seul tient l'horloge réelle,
       §3 de CLAUDE.md : on ne diffuse pas ce qui se déduit, mais ici rien ne
       se déduit chez l'invité, qui n'a pas cette horloge). */
    townFallCountdown: (mmss) => `Impact dans ${mmss} d'activité en ville.`,
    againTitle: "Prochaine étape",
    againClose: "Reprendre la quête",
    /* Le rappel nomme l'objet construit et traite zéro comme un vrai cas :
       « zéro morceau » était grammatical mais ne disait pas ce que le compteur
       changeait dans le monde. */
    /* 2026-09-13 (lot 1) — « LES ÉTOILES RESTENT AVEC TOI » NE SE DIT QU'À QUI EN A
       UNE. Le rappel s'ouvre dès la pluie tombée, avant la moindre fouille : la
       phrase affirmait une compagne qui n'existait pas encore (le défaut « un texte
       affirme », 448), et nommait l'étoile avant qu'on l'ait vue. */
    again: (n, total, stars) => (n <= 0
      ? `Aucune des ${nfr(total)} pièces du bateau n'est encore montée.`
      : `${nfr(n)} pièce${n > 1 ? "s" : ""} du bateau montée${n > 1 ? "s" : ""} sur ${nfr(total)}.`)
      + (stars ? " Les étoiles restent avec toi." : ""),
  },
  /* ╔═══════════════════════════════════════════════════════════════════════════
     ║ AUDIT 2026-08-31 — CE QU'ELLE DIT PENDANT QU'ON JOUE. LE POSTE ÉTAIT VIDE
     ║ DEPUIS LE DÉCHANT (469).
     ╚═══════════════════════════════════════════════════════════════════════════
     ⚠️⚠️ INDEXÉ PAR LA CLÉ D'OBJECTIF, la même que `hud.goal` — donc la même source
     que le bandeau, jamais une seconde liste accrochée aux chapitres (449). Une
     clé sans phrase ici est un silence VOULU : elle ne parle pas tout le temps, et
     c'est ce qui donne du poids aux fois où elle parle.
     ⚠️⚠️ ELLE NE DIT JAMAIS QUOI FAIRE. Le bandeau répond à « qu'est-ce que je
     peux faire maintenant » ; elle dit ce qu'elle voit, ce qu'elle craint et ce
     qu'elle ne comprend pas de nous. Deux voix sur la même question auraient été
     deux réponses à comparer ; sur deux questions, c'est une scène.
     ⚠️ ET LE SECRET EST À ELLE AUSSI (§15.1) : c'est ELLE qui demande qu'on ne
     parle pas d'elle au maire. Le secret cesse d'être une règle de documentation,
     il devient une chose qu'un personnage veut. */
  frame: {
    /* Chapitre 1 — les huit trous. Le bateau n'existe pas encore ; elle cherche
       ses sœurs, et `farmImpactCool` est la première fois qu'il est question de
       fabriquer quelque chose. */
    farmImpacts:        "Elles sont tombées avec moi. Je les sens sous la terre, mais pas laquelle est où.",
    farmImpactTame:     "Celle-là est plus timide que moi. Fais comme si tu ne savais pas qu'elle est là.",
    farmImpactLight:    "Le bleu qu'elle veut ne pousse pas ici. Il faudra descendre le chercher.",
    farmImpactSimmer:   "Ça sent le sucre chaud. Elle viendra.",
    farmImpactCarry:    "Va vite, ça refroidit.",
    farmImpactLure:     "Elle a peur de tes mains. Il lui faut quelque chose qui brille plus fort.",
    farmImpactCool:     "Ce n'est pas une des nôtres — c'est du métal de ciel. Ça, ça se travaille.",
    /* Chapitre 2 — le cratère. `craterHot` couvre trois minutes d'attente pure. */
    craterHot:          "Elle est encore dedans. Laisse le trou refroidir.",
    /* 2026-09-02 (lot A) — LA VOIX DE LA PETITE ÉTOILE SUR LES TROIS NOUVEAUX
       ÉTATS. ⚠️ C'est elle qui EXPLIQUE le lien narratif que la mécanique pose :
       la lumière qu'on porte à la grande est celle de la petite. Sans ces trois
       phrases, « va chercher 80 bonbons » serait une corvée sans raison — et la
       raison est très exactement ce que Guillaume demande depuis le début (les
       petites aident à atteindre la grande). */
    craterFeed:         "Elle est vide. Ce qu'elle veut, c'est ma lumière à moi — descends la chercher.",
    craterFeedPay:      "Tu portes un peu de moi. Verse-le au bord, elle saura.",
    craterWake:         "Elle a de quoi brûler, mais rien ne bat. Frappe avec son cœur, pas plus vite.",
    crater:             "Celle-là nous a menées ici. C'est elle qui sait où on va.",
    craterAlone:        "Un seul dos ne suffira pas pour elle. Trouve-lui quelqu'un — ou quelque chose qui y ressemble.",
    /* 2026-09-02 (lot A2) — C'EST LA REINE QUI PARLE, et c'est elle qui apprend au
       joueur que la discrète existe : sans ces deux phrases, la sixième sœur
       apparaîtrait dans le bandeau sans que personne l'ait annoncée. */
    townShyAway:        "Une de mes sœurs est descendue en ville. Elle ne veut pas qu'on la voie.",
    townShy:            "Elle croit qu'un chapeau suffit à la cacher. Regarde qui ne bouge pas comme les autres.",
    /* 2026-09-03 (lot A3) — LA VERTE, PAR LA REINE. ⚠️ ELLE DIT CE QU'ELLE SENT,
       jamais où aller (règle du chapeau de `frame`) : le bandeau donne le signe,
       elle donne la raison de le chercher. Sans ces phrases, la cinquième sœur
       apparaîtrait dans le bandeau sans que personne ait dit qu'elle existe —
       c'est ce qu'on a corrigé pour la discrète au lot A2. */
    townGreenAway:      "La verte a pris la couleur des feuilles. Je ne la sens que de l'autre côté du rail.",
    townGreen:          "Elle est verte, alors elle se croit invisible dans un buisson. Un buisson qui remue sans vent, c'est elle.",
    townGreenLed:       "Je vais devant. Reste derrière moi, et regarde les plantes.",
    townWait:           "C'est de l'autre côté du rail que ça se passe maintenant.",
    townWaitThere:      "Reste près de moi. Personne ici ne me voit.",
    /* 2026-09-03 (lot C) — texte de Guillaume (master prompt), repris mot pour
       mot : c'est la phrase qui déclenche tout ce chapitre, elle ne s'invente
       pas. `starGoalKey` la fait passer devant le chantier naval une seule fois
       (jusqu'à ce qu'elle soit trouvée). */
    evilSeek:           "La septième étoile a perdu presque toute son énergie. Elle est prisonnière d'un liquide qui la corrompt ; elle s'éteint. Trouve-la.",
    /* Chapitre 3 — LE CHANTIER. ⚠️ CHAQUE PHRASE RAMÈNE AU BATEAU, sans exception :
       c'est là que la quête se perdait, et une compagne qui philosophe pendant
       qu'on attend des planches ferait exactement le contraire de ce qu'on lui
       demande. Elle DIT L'ÉTAPE SUIVANTE à sa façon, elle ne médite pas. */
    engineer:           "Il nous faut des plans avant des planches. Va chercher l'ingénieur.",
    engineerTravel:     "Il arrive. Sans ses plans, ton bois ne sera que du bois.",
    engineerWork:       "Il dessine la coque. Quand il aura fini, on saura quoi demander à Tristan.",
    mayor:              "La cale est sur son quai : sans sa signature, personne ne montera rien dessus. Et ne lui parle pas de moi.",
    timberOrder:        "Tristan sait faire toutes les pièces — il lui faut du bois, et une raison.",
    timberWait:         "Il scie. Chaque trait, c'est un morceau de bateau en moins à attendre.",
    timberRaise:        "Elle est arrivée. Monte-la toi-même.",
  },
  guide: {
    go: "L'étoile reine prend la tête. Suis sa lumière.",
    offer: "L'étoile reine s'écarte du groupe. Elle veut te montrer le chemin.",
    stop: "L'étoile reine revient dans la constellation.",
    arrived: "L'étoile reine s'arrête ici. Le reste est à toi.",
    none: "Rien à chercher pour l'instant.",
    noQueen: "La grande étoile jaune n'est pas encore avec toi.",
  },
  chapter: {
    field:  "Chapitre Un — Les huit impacts",
    crater: "Chapitre Deux — Le cratère",
    /* ⚠️ ZIP 469 — trois chapitres au lieu de cinq. `build` remplace `note` :
       ce qui ferme la quête n'est plus une note trouvée, c'est un bateau fini. */
    build:  "Chapitre Trois — Le chantier",
    end:    "Le Bateau des Étoiles",
  },
  /* HORS-ZIP — L'OVERLAY DE VICTOIRE. Demande de Guillaume : une carte de
     félicitations pour les étapes difficiles du chapitre 3 (l'audience chez
     le maire, la commande à Kerguélen), qui restaient jusqu'ici sans le
     moindre repère à l'écran — seul un message de chat, vite noyé, disait
     qu'on venait de franchir la partie la plus dure de la quête.
     ⚠️ MÊME MISE EN SCÈNE QUE LA CARTE DE CHAPITRE (fondu, fermeture seule,
     même file d'attente `starShowCard`) : c'est la même chose, un texte plein
     écran qui marque un instant. Seul l'habillage change (`.win` en CSS). */
  win: {
    mayor:    { title: "Félicitations !", sub: "Le maire soutient le projet." },
    engineer: { title: "Les plans sont prêts !", sub: "Kerguélen a dessiné le navire." },
    budget: { title: "Budget voté !", sub: "La mairie finance une part de la reconstruction." },   // 2026-09-13 (lot 2)
  },
  fall: {
    agency: "L’Agence nationale d’astronomie avait prévu huit sites sur la ferme.",
    first: "Premier impact. Un site sur huit.",
    chain: "Deux autres fragments tombent coup sur coup.",
    aftershocks: "Cinq secousses encore, plus loin. Huit sites sont à explorer.",
    /* ⚠️ « d'est en ouest », comme l'anglais depuis le 448 : le sillon est plus
       profond à son bout ouest, donc la course s'y arrête. Le texte suit l'image. */
    line1: "Le ciel se déchire, d'est en ouest.",
    line2: "Cette fois, ce n’est pas un fragment.",
    line3: "Tous les oiseaux de la vallée s'envolent d'un coup.",
    /* ⚠️⚠️ ZIP 455 — CETTE PHRASE ÉTAIT DEVENUE FAUSSE LE JOUR MÊME OÙ ON L'A
       ENFIN AFFICHÉE. Elle disait « Personne ne sort regarder. Personne n'en dit
       un mot. » — or depuis ce zip toute la vallée l'attendait, et tous les PNJ
       ont un « ! » au-dessus de la tête à l'instant du contact. *Quand la fiction
       change, le texte qui la raconte fait partie de la livraison* (452).
       ⚠️ ET ELLE DIT MIEUX LE THÈME QU'AVANT : le silence n'est plus une absence,
       c'est un écart. Ils ont tous vu tomber la pierre ; pas un ne verra ce qui
       en est sorti. */
    quiet: "Tout le monde a vu tomber la pierre. Personne ne verra ce qu'il y avait dedans.",
    /* ╔═══════════════════════════════════════════════════════════════════════
       ║ ZIP 458 — CE QUI TOMBE DANS LE CHAMP N'EST QU'UN ÉCLAT, ET ON LE DIT.
       ╚═══════════════════════════════════════════════════════════════════════
       ⚠️⚠️ DEMANDE DE GUILLAUME : « clairement faire comprendre que ce qui
       s'écrase à la ferme n'est qu'un fragment de la comète, mais que le vrai
       cratère est tombé quelque part autour de Valley Town ».
       ⚠️ LE CODE LE DISAIT DÉJÀ ET LE TEXTE, NON : `starFragments` fend la comète
       en vol depuis le 455, et on VOIT trois morceaux se séparer au-dessus du
       champ — mais aucune phrase ne reliait cette image à ce qu'on trouvait
       ensuite. Un joueur en concluait que tout était tombé chez lui, cherchait la
       suite dans ses champs, et ne prenait le train que parce que le bandeau le
       lui disait. *Une image qui n'est pas nommée ne raconte rien.*
       ⚠️ ELLE SE DIT À LA FERME SEULEMENT : en ville, on voit tomber le gros
       morceau, et lui annoncer qu'il n'a qu'un éclat serait faux. */
  },
  /* ╔═══════════════════════════════════════════════════════════════════════════
     ║ ZIP 455 — LE TAMPON. LA PIERRE EST PUBLIQUE, L'ÉTOILE RESTE SECRÈTE.
     ╚═══════════════════════════════════════════════════════════════════════════
     ⚠️⚠️⚠️ LA RÈGLE D'ÉCRITURE DE CE BLOC EST LA SEULE CHOSE À EN RETENIR, ET
     `verify-quete` LA TIENT : **aucune de ces phrases ne peut nommer l'étoile, ni
     dire où aller, ni dire quoi faire.** Les habitants parlent d'un CAILLOU
     annoncé par des astronomes ; ils ne savent rien d'autre, et ils ne sauront
     jamais rien d'autre. C'est ce qui permet à cette demande de coexister avec le
     thème du secret au lieu de le remplacer (voir l'en-tête de `quete.js`).
     ⚠️⚠️ LES `hint` SONT L'EXCEPTION QUI CONFIRME LA RÈGLE : ils annoncent une
     ÉTAPE À VENIR sans jamais dire qu'elle en est une. « Un ingénieur breton a
     posé ses valises » est un ragot de village ; il se trouve qu'il sera vrai. Un
     joueur qui a écouté a une minute d'avance, un joueur qui n'a rien écouté ne
     perd rien — c'est très exactement ce qu'on veut d'un indice, et c'est ce qui
     sépare un tampon JOUABLE d'un tampon décoratif.
     ⚠️ ET ILS SONT FIGÉS PAR PNJ (`starNerveSay`) : le même habitant redit
     toujours la même chose, donc on peut retourner le voir. Un tirage à chaque
     approche aurait fait une machine à phrases dont personne ne retient rien. */
  warn: {
    /* ⚠️⚠️ AUTORITÉ 2026-09-12 — CE N'EST PLUS UN CHOIX POSÉ HORS CONTEXTE, C'EST
       UN PANNEAU QU'ON LIT. Le chantier naval se motive indépendamment des
       étoiles : l'ancien pop-up « Commencer la quête ? Oui/Plus tard »
       supposait qu'on démarre une histoire magique de son plein gré ; l'avis de
       l'observatoire est maintenant un désastre qui s'abat SUR un chantier déjà
       réel, pas un choix. Le chevron mène au tableau des nouvelles ; ces trois
       clés habillent l'avis « à lire » qui y apparaît (host seul, §3 de
       `CLAUDE.md`), et le clic envoie `{kind:"starWarn"}`.
       ⚠️⚠️ ZIP 478 (audit 477, défaut #13) — « ENQUÊTE » DEVIENT « QUÊTE », ET CE
       N'EST PAS UN SYNONYME. Le libellé d'origine était celui de Guillaume mot pour
       mot, mais il datait de la quête CADASTRALE du 442, supprimée au 444 : on
       n'enquête sur rien ici, on répare un bateau. Un mot qui survit à la mécanique
       qu'il nommait ne décrit plus le jeu — il décrit le jeu d'avant, et le joueur
       est le seul à ne pas savoir lequel des deux il joue. */
    boardNewTitle: "☄ Un avis vient d'être affiché",
    boardNewBody: "Des astronomes annoncent une pluie d'astéroïdes au-dessus de la vallée, cette nuit ou la prochaine.",
    boardNewCta: "Lire l'avis",
    /* LA CARTE D'ANNONCE, plein écran, sur fondu enchaîné. ⚠️ Elle ne dit PAS
       « quête commencée » : elle dit ce que la vallée apprend. Un panneau qui
       annonce une quête transforme une histoire en tâche.
       ⚠️ AUTORITÉ 2026-09-12 — RENOMMÉE « LA PANIQUE » (`QUETE.md`, tête de
       fichier, chapitre 2) : elle titrait encore « La Belle Étoile », un nom de
       quête qui n'existe plus nulle part ailleurs (le titre par défaut est
       « Le Bateau des Étoiles », `L.star.title`). Ce bandeau couvre exactement
       la fenêtre entre l'avis lu et la chute — les PNJ nerveux, les rumeurs. */
    cardTitle: "La Panique",
    cardSub: "Les astronomes ont prévenu. La vallée regarde le ciel, inquiète.",
    chat: "Les astronomes ont prévenu la vallée : une pluie d'astéroïdes, cette nuit ou la prochaine.",
    /* L'AFFICHE. ⚠️ Elle se lit sur le tableau des nouvelles de Valley Town, qui
       existe depuis le 427 : zéro dessin, zéro message, et une raison d'aller en
       ville pendant le tampon. */
    boardTitle: "AVIS DE L'OBSERVATOIRE",
    boardBody: "Une pluie d'astéroïdes est attendue au-dessus de la vallée. Le risque est jugé ÉLEVÉ. Rentrez les bêtes. Ne restez pas sous les grands arbres. Ne regardez pas la lumière en face.",
    /* LES RUMEURS. ⚠️ De la peur, jamais un renseignement. */
    rumor: [
      "Les astronomes ont écrit à la mairie. Ils ont peur, eux aussi.",
      "Une pluie d'astéroïdes. C'est le mot qu'ils ont employé. Une pluie.",
      "J'ai rentré les bêtes deux heures plus tôt. On ne sait jamais.",
      "Ils disent que ça passera peut-être à côté. Peut-être.",
      "Je n'arrive plus à dormir. Je regarde le ciel toute la nuit.",
      "Le maire dit de rester calme. Il n'a pas l'air calme.",
      "Cette nuit, très loin, il y a eu un bruit. Personne n'a rien vu.",
      "Et si ça tombe sur les champs ? On recommencera, voilà tout.",
    ],
    /* LES INDICES. ⚠️ Chacun annonce une étape à venir, aucun ne le sait.
       ⚠️⚠️ ZIP 478 (audit 477, défaut #7) — TROIS DES SIX ENVOYAIENT VERS DES
       CHAPITRES SUPPRIMÉS AU 469 (la cloche fondue, la pie du verrier, le fond du
       lac). Un indice qui survit à son chapitre ne devient pas inoffensif : il
       envoie le joueur CURIEUX — celui qu'on veut — vers du décor muet, et c'est le
       seul joueur qui écoute les PNJ. Ils repartent vers les trois étapes encore
       vivantes qui n'avaient pas d'indice : la PLAQUE qu'on arrose, la CALE du lac,
       et TRISTAN. ⚠️ Les trois qui restent sont vérifiés vivants, pas supposés :
       l'ingénieur (chapitre 3), les lumières qui bougent (la chute), et le verre
       vert — qui décrit le bassin du grand cratère (s2.empty, craterPool), donc
       il annonce toujours quelque chose.
       ⚠️ ILS DISENT « BATEAU » ET JAMAIS « NAVIRE » : le mot de charpentier est
       banni par le banc du secret, celui du village ne l'est pas — et c'est le bon
       registre de toute façon. La pierre est publique, l'étoile reste secrète. */
    hint: [
      "Il paraît qu'un brillant ingénieur breton a posé ses valises à Valley Town.",
      "J'ai vu des étoiles bizarres dans le ciel, les nuits d'avant. Elles bougeaient.",
      "Mon grand-père arrosait les pierres tombées du ciel. Elles durcissaient noir.",
      "La cale du lac n'a pas vu une quille depuis vingt ans. Elle attend encore.",
      "Tristan dit qu'il saurait bâtir un bateau. Personne ne le lui a demandé.",
      "Quand une pierre brûlante tombe dans le sable, le sable devient du verre vert.",
    ],
  },
  /* ⚠️⚠️ ZIP 457 — POURQUOI ON REFROIDIT, ET CE QUE « VERS L'EST » VEUT DIRE.
     Retour de Guillaume après une vraie séance : le mini-jeu de l'arrosoir est
     agréable mais gratuit tant que rien ne dit pourquoi refroidir un bout
     d'étoile a un intérêt, et `east` était un vers énigmatique que même lui ne
     décodait plus. `tooHot` porte maintenant la raison AVANT le mini-jeu (un
     matériau pareil, une fois dur, vaut une proue increvable — une contrainte
     de CONSTRUCTION, pas un mystère gratuit), `got` la confirme APRÈS, et
     `east` dit clairement où aller (la ville) tout en plantant la graine du
     chantier des îles (§13 de CLAUDE.md) : les étoiles guideront un jour le
     navigateur. Un peu de magie, jamais au prix de la clarté — c'est le
     principe demandé. */
  s1: {
    coolTitle: "Fais-le refroidir",
    coolHint: "Garde la lueur dans le repère. Arrose à petits coups — un grand le fend.",
    coolCrack: "Crac. On recommence, plus doucement.",
    /* ⚠️⚠️ ZIP 478 (audit 477, défaut #6) — DEUX FAÇONS DE PERDRE, DEUX PHRASES.
       Les DEUX échecs par le haut (la surchauffe, et la manche qui s'achève hors
       du repère) rappelaient `coolHint`, c'est-à-dire LA CONSIGNE DE DÉPART. Or
       le cadre du canevas peint déjà `coolHint` en sous-titre en permanence : le
       joueur qui ratait voyait donc la MÊME phrase apparaître au pied de l'écran,
       à l'endroit où le jeu est censé lui dire ce qui vient de se passer. Il
       n'avait aucun moyen de savoir laquelle des deux fautes il faisait —
       mesuré : quatre manches d'affilée sans comprendre.
       ⚠️ LE PARTAGE EST MAINTENANT NET, ET C'EST LUI QUI COMPTE : le SOUS-TITRE
       porte la règle (permanente, on peut la relire), le PIED porte ce qui vient
       d'arriver (fugace). Une seule consigne à l'écran, jamais deux fois la même.
       ⚠️ ET CHAQUE FAUTE A AUSSI SON DESSIN : la fêlure avait déjà ses deux traits
       (458), la surchauffe a maintenant sa bouffée blanche — parce qu'un joueur
       qui regarde l'éclat ne lit pas le pied de l'écran au même instant. */
    coolBurn: "Elle repasse au blanc : tu n'arroses pas assez. Verse plus souvent.",
    coolMiss: "La manche s'achève hors du repère. Termine la descente dans l'anneau.",
    coolWin: "Le blanc devient orange, puis rouge, puis bleu. Ça ne siffle plus.",
    got: "La plaque noire et le bois de Tristan forment désormais une coque capable d'encaisser un choc immense.",
  },
  s2: {
    tooHot: "Le trou fume encore. Ce qui est au fond ne remontera pas.",
    empty: "Le cratère est vide. Du sable chaud, devenu du verre vert.",
    peek: "Quelque chose bouge au coin de l'œil. Tu regardes. C'est parti.",
    /* ╔═════════════════════════════════════════════════════════════════════
       ║ ZIP 456 — LES QUATRE ÉTATS DE LA POSTURE. UNE PHRASE PAR ÉTAT.
       ╚═════════════════════════════════════════════════════════════════════
       ⚠️⚠️ DEMANDE DE GUILLAUME : « on ne comprend pas si on fait les choses bien
       ou ce qu'il faut faire de ce cratère. » Le chapitre entier tenait sur une
       posture que rien ne commentait. Ces quatre phrases sont l'unique endroit du
       jeu qui répond en direct à « est-ce que je fais bien » — elles sortent de
       `starCalmStep` (une seule source, jamais deux listes) et s'affichent
       AU-DESSUS DU JOUEUR, pas au-dessus de l'étoile : l'étoile n'existe pas
       encore, c'est tout le sujet du chapitre.
       ⚠️ AUCUNE NE DIT CE QU'IL Y A AU FOND. Elles disent le GESTE, jamais la
       chose — le mystère du chantier n'est pas « quelle posture », il est
       « qu'est-ce que c'est » (§3 de `QUETE.md`). */
    calmHint: "Elle ne sort pas tant qu'on la regarde.",
    calmIn: "Descends jusqu'au fond du trou.",
    /* ⚠️⚠️ ZIP 476 (audit 2026-08-24, défaut #18) — `calmIn` NE VAUT QUE POUR LE
       CRATÈRE DE VALLEY TOWN, un vrai creux qu'on descend. `starCalmUi` sert
       aussi les cinq impacts de la FERME, de simples marques au sol : ce sont
       les mêmes états (« far » = pas encore assez près), pas le même décor. */
    calmNear: "Approche-toi de l'impact.",
    calmStill: "Ne bouge plus.",
    calmTurn: "Tourne-lui le dos.",
    calmHold: "Quelque chose remonte derrière toi.",
    calmBoth: "Tous les deux. Dos tourné. Ne bougez plus.",
    calmSolo: "Tout seul, c'est long. Reste retourné.",
    /* ╔═════════════════════════════════════════════════════════════════════
       ║ ZIP 479 — LES TROIS ÉTATS PROPRES À LA REINE (lot 3b, défaut 3).
       ╚═════════════════════════════════════════════════════════════════════
       ⚠️⚠️ SON GESTE N'EST PLUS CELUI DES PETITES : il faut DEUX présences, aux
       bords OPPOSÉS. Les trois états qui manquaient sont donc « il n'y a personne
       en face », « tu es au fond » et « vous êtes du même côté » — les trois seules
       façons de tout faire bien et de n'obtenir aucun résultat, c'est-à-dire les
       trois seules qui donneraient « le jeu est cassé ».
       ⚠️ LES QUATRE AUTRES ÉTATS RÉUTILISENT LES PHRASES DE LA POSTURE
       (`calmStill`, `calmTurn`, `calmHold`) : le geste est le même une fois qu'on
       est placé, et deux textes pour une seule chose auraient été deux textes à
       faire vieillir. */
    queenAlone: "Il faut quelqu'un en face. Un joueur — ou un épouvantail.",
    queenEdge: "Pas au fond : remonte sur la lèvre du cratère.",
    queenSide: "Du même côté, elle vous voit tous les deux. Va au bord d'en face.",
    /* ── LA LUMIÈRE BLEUE. ⚠️ ELLE DIT LE PRIX EN CHIFFRES : c'est le seul geste
       de la quête qui retire quelque chose au joueur, et un prix qu'on découvre en
       le payant est la définition du « le jeu propose et refuse » (426). */
    lightShort: (have, need) => `Il t'en faut ${nfr(need)} rapportés depuis la chute. Tu en as ${nfr(have)}.`,
    lightGiven: "La lumière bleue coule au fond du trou. Maintenant, tourne-toi.",
    /* ╔═════════════════════════════════════════════════════════════════════
       ║ 2026-09-02 (lot A) — `lightGiven` DISAIT « MAINTENANT, TOURNE-TOI »
       ║ AUX DEUX ÉTOILES, ET C'EST DEVENU FAUX POUR LA REINE.
       ╚═════════════════════════════════════════════════════════════════════
       ⚠️⚠️ C'est le défaut du 475 / 478 / 479 pris de vitesse : une phrase qui
       couvrait un geste en couvre soudain deux, et elle envoie faire l'étape
       d'APRÈS. La bleue se prend en se retournant, la reine demande encore un
       réveil — deux gestes, donc deux phrases, choisies par le lieu côté hôte
       (voir `starLightGiven`/`starQueenFed`, FermeGame.js).
       ⚠️ ELLE ANNONCE LE GESTE SUIVANT SANS DÉCRIRE LA MÉCANIQUE : l'anneau qui
       bat au-dessus du trou l'explique mieux qu'une phrase ne le ferait. */
    queenFed: "Les lumières coulent en elle. Elle a de quoi brûler — mais rien ne bat encore.",
    wokeHer: "Un battement. Puis un autre. Elle ouvre les yeux, et elle est jaune.",
    /* ⚠️ LE SEUL TEXTE QUI DÉCRIVE LA MÉCANIQUE, ET IL NE S'AFFICHE QU'UNE FOIS,
       À L'OUVERTURE DU GESTE : l'anneau fait le reste. Il dit la RÈGLE (frapper
       quand l'anneau touche la marque) et son piège (marteler ne sert à rien),
       parce que c'est très exactement ce qu'un joueur essaie en premier. */
    wakeHint: "Frappe (E ou Espace) quand l'anneau touche la marque. Marteler la fait retomber.",
    /* ── LE PLAT. ⚠️⚠️ AUCUNE NE NOMME UNE RECETTE : ce qu'on cuisine ne regarde
       personne, et l'inventer aurait demandé un ingrédient, donc un prix, donc un
       arbitrage que Guillaume n'a pas tranché. Le geste est le CHEMIN. */
    dishCook: "Le chaudron chauffe. Ça sent quelque chose qu'aucun livre ne donne.",
    dishSimmer: "Ça mijote.",
    dishReady: "C'est prêt, et ça fume.",
    dishTaken: "Tu portes le plat. Il refroidit à chaque pas.",
    dishPass: (who) => `${who} reprend le plat. Il est brûlant à nouveau.`,
    dishCooling: "Il refroidit. Presse le pas.",
    dishCold: "Le plat a refroidi. Elle n'a même pas levé la tête. Recommence.",
    /* ── DÉFAUT 10 : ELLE SE CACHE, ET LE JEU LE DIT UNE FOIS. ⚠️ « Elle
       disparaît » aurait été un constat d'affichage ; celle-ci est une raison, et
       c'est ce qui transforme une absence en intention. */
    hideOnly: "Elle glisse dans ton dos et s'éteint. Elle ne veut exister que pour toi.",
    /* ╔══════════════════════════════════════════════════════════════════════════
       ║ 2026-09-03 (lot A3) — LES INDICES DE LA REINE. C'EST ELLE QUI PARLE.
       ╚══════════════════════════════════════════════════════════════════════════
       ⚠️⚠️ LA TEMPÉRATURE ET LE CAP SONT DEUX PHRASES QU'ON ASSEMBLE, et ce n'est
       pas de la paresse : cinq températures × huit caps feraient quarante phrases
       à écrire, à traduire et à relire — c'est-à-dire quarante occasions de se
       tromper pour une information qui en porte deux. La reine dit ce qu'elle
       sent, puis d'où elle le sent.
       ⚠️ AUCUNE NE DONNE DE DISTANCE EN CASES : un nombre transformerait la piste
       en calcul, et Guillaume a demandé « chaud froid », pas un télémètre. */
    hintTemp: {
      burning: "Elle est là. À portée de main, et elle ne bouge plus.",
      hot: "Chaud. Elle est tout près — cherche une plante qui remue.",
      warm: "Tiède. Elle est dans ce coin de la ville.",
      cold: "Froid. Tu la cherches loin d'elle.",
      icy: "Glacé. Tu es à l'autre bout de la ville.",
    },
    hintWay: { n: "vers le nord", ne: "vers le nord-est", e: "vers l'est", se: "vers le sud-est",
               s: "vers le sud", sw: "vers le sud-ouest", w: "vers l'ouest", nw: "vers le nord-ouest" },
    /* ⚠️ ON ASSEMBLE ICI, PAS DANS LA VUE : deux fabriques de phrase (une par
       langue) qui vivraient dans `FermeGame.js` seraient un texte à trous rempli
       par du code, c'est-à-dire le défaut du 481 (« Scrutin dans Lui jours »). */
    hintSay: (temp, way) => way ? `${temp} Elle est ${way}.` : temp,   // 2026-11-07 — vu en jeu : « …de la ville. vers l'est. »
    hintLeft: (n) => n > 0 ? `Il reste ${n} indice${n > 1 ? "s" : ""}.` : "C'était le dernier indice. Demande encore, et je te mènerai.",
    hintLead: "Alors viens. Je passe devant — E pour t'arrêter, E pour repartir.",
    hintAway: "Elle n'est pas de ce côté du rail. Descends en ville d'abord.",
    /* ⚠️ ELLE SE TROUVE, ELLE NE SE GAGNE PAS : la phrase de la trouvaille dit
       ce qu'on a vu (une plante qui bougeait), pas ce qu'on a réussi. */
    greenGot: "Le buisson s'écarte tout seul. Elle était là depuis le début, verte sur vert.",
    noScarecrow: "Il te faut un épouvantail à planter. Il s'en achète un à la boutique.",
    /* ⚠️⚠️ ZIP 459 — LES DEUX PHRASES DE L'EFFORT, ET ELLES EXISTENT À CAUSE DU
       456 : *un geste continu qui ne rend rien ne se distingue pas d'un jeu
       bloqué.* Tenir une direction trois secondes en dérapant, c'est exactement
       ça — sauf que la jauge monte et que ces deux lignes disent laquelle des
       deux moitiés manque : garder le cap, puis ne pas lâcher.
       ⚠️ AUCUNE NE NOMME UNE TOUCHE. La direction, on la tient déjà ; nommer
       « ↑ » ferait croire à une commande neuve alors que le geste est le même
       que marcher (c'est le reproche du 456 à « E : ne plus bouger »). */
    slipHold: "Ça glisse. Garde le même cap, il va trouver une prise.",
    slipClimb: "Il tient. Ne lâche pas la direction.",
    meet1: "Celle-ci est plus grande que les autres. Sa lumière jaune remplit le cratère.",
    meet2: "Les petites étoiles de la ferme se rapprochent d'elle sans hésiter.",   // 2026-11-07 — audit M10 : elles sont trois, plus deux
    meet3: "L'étoile reine trace dans la poussière la silhouette d'un navire achevé, toutes voiles dehors.",   // 2026-11-07 — audit G3 : il n'est pas brisé à cette heure-là
    /* ⚠️ « Elle n'en a que … » A ÉTÉ ÉCARTÉ : l'élision (« qu'un », « que deux »)
       demanderait une règle de grammaire dans une table de textes. « Elle en a
       un » dit la même chose et tient dans toutes les langues du fichier. */
    name: (n, total) => `Son bateau s'est cassé en tombant. ${Nfr(total)} morceaux. Elle en a ${nfr(n)}.`,
  },
  /* ╔══════════════════════════════════════════════════════════════════════════
     ║ ZIP 469 — CE QUI SURVIT DE `s3`, `s4` ET `s5` : LE COMPTE ET LA FIN.
     ╚══════════════════════════════════════════════════════════════════════════
     ⚠️⚠️ TROIS BLOCS DE TEXTE SONT PARTIS AVEC LE DÉCHANT, ET ILS PORTAIENT DEUX
     PHRASES QUI N'ONT RIEN À VOIR AVEC LE CHANT : le compte de morceaux qui monte
     (`got`), et **la résolution** — la seule scène de fin de toute la quête. Les
     laisser partir aurait rendu la fin MUETTE, ce qui est le défaut du 453 pris à
     l'envers : une scène sans texte au lieu d'un texte sans scène.
     ⚠️ `turn1..4` NE SONT PAS RESTÉES : elles racontaient le retournement (« il
     n'y a pas de cinquième, elle est tombée avant que son bateau ait une cloche »),
     qui n'existe plus. La scène `turn` est retirée avec elles. */
  ship: {
    got: (n, total) => `${Nfr(n)} morceaux sur ${nfr(total)}. Le bateau grandit.`,
    last: (n, total) => `${Nfr(n)} morceaux sur ${nfr(total)}. Il ne manque plus qu'une pièce.`,
    bellStar: "🔔 La cloche est fondue dans les deux plaques d'étoile. Elle sonne clair sur sa chaise.",   // 2026-11-07 — audit G4
  },
  /* ── LE RUBAN DE JALON (2026-09-01). ⚠️⚠️ IL NE DOUBLE PAS `ship.got` : le
     toast dit « le bateau grandit » PARTOUT, y compris à trois cents cases de
     la cale ; le ruban MONTRE la pièce sur le navire. Deux phrases pour deux
     rôles, jamais deux fois la même information — et c'est pour ça que le
     ruban ne compte pas, lui : il pointe.
     ⚠️ TROIS LIGNES COURTES, ET C'EST UN PLAFOND. Un accusé de réception qui
     tient quatre secondes se lit d'un regard ou ne se lit pas ; ce qui ne
     rentre pas ici n'a rien à y faire. */
  ribbon: {
    kicker: "Sur la cale",
    title: (name) => `${name} — en place`,
    /* La cinquième pièce ne compte plus : à ce moment-là il n'y a plus rien à
       compter, il y a un bateau. */
    last: "Le navire est entier.",
  },
  end: {
    end1: "Une à une, les sept étoiles quittent le navire.",   // 2026-11-08 — le plan de nuit de la fête : elles sont sept
    /* ⚠️⚠️ 2026-08-31 — « IL FLOTTE ENFIN » ÉTAIT FAUX, ET C'EST LE TEXTE QUI AVAIT
       TORT, PAS LE DESSIN. Le placement du navire est délibérément une CALE à
       terre : `starShipPos` balaie jusqu'à une case libre, praticable et au bord
       de l'eau, `STAR_SHIP_WATER_MAX` bornant la distance à trois cases (voir sa
       note — « un navire posé au milieu d'un pré est un décor absurde »). Rien
       ne le met jamais à l'eau. On lisait donc, au moment le plus important de
       la quête, une phrase que l'écran contredisait. La coque prête à descendre
       dit la même fierté sans mentir — et elle prépare le départ d'Eduardo. */
    /* ⚠️⚠️ D11 — RÉÉCRITE : LE BATEAU N'ATTEND PLUS, IL EST PARTI. L'ancienne
       phrase (« calé sur la grève, prêt à descendre ») décrivait un chantier
       fini ; l'inauguration publique de D11 vient de le mettre à l'eau devant
       tout le monde quelques minutes plus tôt — la garder aurait affirmé le
       contraire de ce que le joueur vient de voir (§4 de CLAUDE.md, « un texte
       n'est pas un décor : il AFFIRME »). Fonction, pas chaîne : le nom vient du
       baptême (D1), jamais recopié en dur (§8). */
    end2: (name) => `Au loin, « ${name} » fend déjà l'eau sombre, toutes voiles dehors.`,
    end3: "Ensemble, elles nous ont guidés jusqu'ici.",
    /* D11 (d) — le message de la Brebis, en français dans le texte de Guillaume :
       « les étoiles rejoignent la constellation de la Brebis ; ensemble elles
       nous ont guidés, et elles guideront les matelots futurs ». Aucun habitant
       ne les nomme (consigne D11) : c'est la narration de la scène qui parle,
       jamais une réplique de PNJ. */
    end4: "Elles rejoignent la Brebis, là-haut. Elles guideront les matelots qui viendront après nous.",
    /* ⚠️ ZIP 479 — LA SEULE PHRASE DU JEU QUI NOMME DEUX JOUEURS. Elle ne se dit
       que si quelqu'un a vraiment tenu l'autre bord (ou porté le plat la moitié du
       chemin) : voir `found[*].with`. */
    together: (names) => `Ce qu'elle a reçu, elle l'a reçu à plusieurs mains : ${names}.`,
  },
  plan: {
    /* ── LA MAIRIE. */
    hallIntro: "Un architecte naval ? Il en reste un, oui. Célestin Kerguélen. Il ne se dérange pas pour rien.",
    hallFee: (gold, crops, fish) => `Ses conditions : ${nFr(gold)} or, ${nFr(crops)} récoltes et ${nFr(fish)} poissons. Payables d'avance.`,
    hallWhy: "Il dit qu'un plan se paie en une fois ou pas du tout. Il n'a jamais expliqué pourquoi.",
    hallSendBtn: "Faire venir l'ingénieur",
    /* ╔═══════════════════════════════════════════════════════════════════════
       ║ ZIP 458 — LA TRANSACTION SE VOIT, SE COMPOSE, ET SE VALIDE.
       ╚═══════════════════════════════════════════════════════════════════════
       ⚠️⚠️ REPROCHE DE GUILLAUME : *« il me dit que je suis short alors que je
       crois tout avoir »*. Il avait raison de le croire : l'or se prend sur la
       CAISSE COMMUNE, les récoltes et les poissons dans SON SAC — trois
       provenances différentes, aucune écrite nulle part, et un refus d'une seule
       ligne (« il te manque de quoi payer ») qui ne disait ni QUOI ni COMBIEN.
       ⚠️ Ces libellés sont donc au nombre de trois familles : ce qu'on POSE sur
       la table (`dealHave`), ce qui MANQUE (`dealShort`), et ce que ça VEUT dire
       (`dealFrom*`). Aucune ne remplace l'arbitrage de l'hôte : il refuse
       toujours, mais il ne refuse plus en silence. */
    dealTitle: "La transaction",
    dealAdd: "Ajouter",
    dealAdded: "Posé sur la table",
    dealClear: "Tout reprendre",
    dealValidate: "Valider la transaction",
    dealGold: "Or",
    dealCrops: "Récoltes",
    dealFish: "Poissons",
    dealFromPurse: "caisse commune",
    dealFromBag: "ton sac",
    dealFromBagPool: "ton sac + réserve commune",
    dealHave: (have, need) => `${nFr(Math.min(have, need))} / ${nFr(need)}`,   // 2026-11-08 (M15) : espaces, et la jauge plafonnée au besoin
    dealShort: (n, what) => `Il manque ${nFr(n)} ${what}.`,
    dealReady: "Kerguélen compte. Tout y est.",
    dealNotReady: "Il ne prendra pas la moitié. Complète, ou reviens plus tard.",
    hallPoor: "Il te manque de quoi payer. Il ne fera pas crédit.",
    hallSent: "C'est envoyé. Il prendra le premier train.",
    hallTravel: (d) => `Kerguélen est en route. Il arrive dans ${d}.`,
    hallWork: (d) => `Kerguélen dessine, sur la grève. Il rendra ses plans dans ${d}.`,
    hallReady: "Kerguélen a rendu ses plans et il est reparti.",
    /* ── L'INGÉNIEUR. Il est sec, précis, et il ne pose aucune question — c'est ce
       qui le rend supportable dans une histoire secrète. */
    engName: "Célestin Kerguélen",
    engRole: "architecte naval",
    engHello: "Ne me racontez rien. Montrez-moi la cale et laissez-moi travailler.",
    engWork: (d) => `Il mesure, il rature, il recommence. Encore ${d}.`,
    engBubble: "…et si la quille porte, le reste suivra.",
    /* ⚠️ ZIP 454 — CES DEUX PHRASES COMPTENT, DONC CE SONT DES FONCTIONS. Écrites
       « cinq pièces », elles auraient été la faute du 452 commise par le zip qui
       vient d'écrire la règle : un compteur ajouté ne recompte pas les phrases déjà
       écrites. `verify-quete` les a refusées à la première exécution. */
    /* ⚠️⚠️ ZIP 478 — « DANS CET ORDRE » DÉCRIVAIT LA FILE D'ATTENTE SUPPRIMÉE.
       Kerguélen ne dicte plus une séquence : il rend une LISTE, et chaque pièce
       demande du bois plus une chose que la ferme produit. C'est ce qui remplace
       les sabliers — la durée du chantier devient une fonction de la ferme, pas
       une constante (audit 477, écart n°1). */
    engDone: (total) => `Voilà. ${Nfr(total)} pièces, et ce qu'il faut pour chacune. Trouvez-vous un bon bûcheron.`,
    engGone: "Il a plié ses feuilles et il est parti sans se retourner.",
    /* ── LE PLAN. */
    ready: "Les plans sont à toi. Ouvre-les (P) pour voir le bateau.",
    openBtn: "📐 Le plan",
    /* 2026-09-13 (lot 1) — `name` vaut `null` tant que le navire n'est pas baptisé
       (`Q.starShipName`, D1 b) : le plan ne dit pas « La Belle Étoile » avant la fin. */
    panelTitle: (name) => name ? `📐 Plans de construction — ${name}` : "📐 Plans de construction du navire",
    panelHint: (total) => `${Nfr(total)} pièces. Leur état suit directement les commandes de Tristan et la cale.`,
    panelAtLake: "Déplie-le au bord du lac : le bateau apparaîtra sur sa cale.",
    lakeToast: "Tu déplies le plan devant la cale. Le bateau se dessine dans l'air, en entier.",
    lakeClose: "Tu replies le plan. Le bateau s'efface.",
    none: "Tu n'as pas de plan. Personne ne sait à quoi ce bateau ressemblait.",
    /* ── LES CINQ PIÈCES. ⚠️ UN NOM DE PIÈCE, PAS UNE DESCRIPTION : elles sont
       lues dans un tableau de commande, à côté d'un prix et d'une durée. */
    part: (k) => ({
      hull: "Le bordé de la coque", rudder: "Le safran et sa barre",
      mast: "Le mât", sail: "La vergue", bell: "La chaise de cloche",
    }[k] || k),
    /* ╔═══════════════════════════════════════════════════════════════════════
       ║ 2026-09-07 — LA PLAQUE DU CHANTIER (§12.2 de QUETE.md, point « 0 bis »).
       ╚═══════════════════════════════════════════════════════════════════════
       ⚠️⚠️ « L'IDÉE QUI RESTE, ET ELLE EST BONNE » : nommer les cinq pièces sans
       rien donner (§4 de CLAUDE.md, « la porte n'est jamais la caisse »). Elle
       réutilise `part(k)` ci-dessus au lieu d'inventer un second vocabulaire —
       une jointure, jamais deux listes (449). Lisible dès qu'on s'approche de
       la cale, avec ou sans les plans en poche : c'est un DÉCOR, pas une étape,
       donc rien ici ne dépend de l'avancement de la quête. */
    plaqueTitle: (name) => name ? `⚓ Chantier naval — ${name}` : "⚓ Chantier naval de Valley Town",
    plaqueIntro: "Une main a gravé les noms des pièces à venir, dans l'ordre où la coque prendra forme.",
    progressTitle: "Progression de la construction",
    progressPart: (k) => ({
      hull: "Coque", rudder: "Gouvernail", mast: "Mât", sail: "Voile", bell: "Cloche",
    }[k] || k),
    progressState: (state) => ({
      done: "ASSEMBLÉ", ready: "À MONTER", building: "EN FABRICATION",
      available: "À COMMANDER", locked: "À VENIR",
    }[state] || state),
    progressDetail: (state, detail) => state === "done" ? "En place sur la cale."
      : state === "ready" ? "Bois livré ; montage sur la cale."
      : state === "building" ? `Tristan travaille · ${detail}`
      : state === "available" ? detail
      : detail === "noPlan" ? "Plans nécessaires."
      : detail === "noMayor" ? "Accord du maire nécessaire."
      // 2026-09-13 — les deux verrous du chantier en deux moitiés, voir starTimberBlock.
      // 2026-09-13 (lot 2) — le saccage a tout détruit : le chantier attend Kerguélen, puis le budget.
      : detail === "repair" ? "Le chantier attend Kerguélen."
      : detail === "noBudget" ? "Le budget attend l'accord du maire."
      : detail === "hullFirst" ? "Plus tard : Kerguélen veut d'abord voir la coque tenir l'eau."
      : detail === "hullBefore" ? "Le safran se fixe à la coque : monte d'abord la coque."   // 2026-11-07 — audit G13
      : "Étape encore verrouillée.",
    /* ⚠️ AUDIT 2026-09-12 — LA MÊME RAISON, DITE EN TOAST. Le plan déplié
       explique déjà chaque verrou (`progressDetail`) ; l'invite de la cale en a
       besoin aussi depuis que le garde-fou du ciel se tient sur le MONTAGE
       (`Q.starRaiseBlock`). On la DÉRIVE au lieu d'écrire une seconde table de
       raisons, qui aurait divergé au premier verrou ajouté (§8 de CLAUDE.md). */
    blockWhy(d) { return this.progressDetail("locked", d); },
    progressNext: (part) => `Prochaine transformation visible : ${part}.`,
    progressComplete: "Construction terminée : toutes les pièces sont sur la cale.",
    /* ── TRISTAN. */
    orderTitle: (name) => `🪵 Le chantier de ${name}`,
    /* ⚠️⚠️ ZIP 478 — CETTE PHRASE DÉCRIVAIT LA RÈGLE QU'ON VIENT DE SUPPRIMER.
       « Une pièce à la fois, et il ne commence pas la suivante avant d'avoir fini »
       était vrai, et c'était très exactement les 24 minutes de file d'attente que
       l'audit 477 a chiffrées. Les cinq berceaux se commandent maintenant ensemble ;
       ce qui limite n'est plus l'horloge, c'est la réserve. */
    /* 2026-11-07 — audit M3/G6 : « les cinq de front » pendant que trois pièces attendent la coque ; et rien n'annonçait la scie à deux. */
    orderHint: "Pour commander une pièce, tu la scies avec lui : chacun tire à son tour. Il en mène plusieurs de front.",
    orderSawing: "🪚 Tristan y travaille",
    /* ⚠️ ZIP 478 — TROIS LIGNES, JAMAIS QUATRE (voir `STAR_TIMBER`). Le troisième
       terme est vide pour le mât, qui n'est que du bois — et la phrase le supporte
       sans cas particulier parce que l'appelant ne passe rien. */
    orderCost: (wood, d, extra) => `${wood} bois${extra ? ` · ${extra}` : ""} · ${d} de travail`,
    /* ⚠️ LE NOM DE LA CHOSE EN PLUS SE DÉRIVE DE LA TABLE, il n'est pas recopié :
       `STAR_TIMBER` porte `{kind, idx, n}`, cette fonction porte les mots. Deux
       listes auraient divergé au premier réglage (§8 de CLAUDE.md). */
    extraName: (ex) => !ex ? "" :
      ex.kind === "stone" ? `${ex.n} pierre`
      : ex.kind === "fish" ? `${ex.n} poissons`
      : ex.kind === "product" ? `${ex.n} ${["œufs", "laits de chèvre", "laine", "truffes", "laits"][ex.idx | 0] || "produits"}`
      : "",
    extraWhy: (ex) => !ex ? "" :
      ex.kind === "stone" ? "le lest, au fond de la coque"
      : ex.kind === "fish" ? "l'huile qui graisse la barre"
      : (ex.idx | 0) === 2 ? "la toile de la voile"
      : "la colle et le vernis",
    orderPoorExtra: (n, what) => `Il manque ${what}. ${n} en tout, dans la réserve ou dans ton sac.`,
    orderBtn: "Commander",
    orderSent: (part, d) => `${part} : Tristan s'y met. Ce sera prêt dans ${d}.`,
    /* ⚠️⚠️ ZIP 459 — CE QU'IL DIT EN RECEVANT LA COMMANDE, au-dessus de sa tête et
       pendant six secondes. Demande de Guillaume : « rends plus explicite la
       commande auprès de Tristan ». Une ligne de chat passe et se perd ; une bulle
       sur SA tête relie la dépense (140 bois) à quelqu'un.
       ⚠️ IL NOMME LA PIÈCE. « Je m'y mets » tout seul laisserait le joueur se
       demander laquelle des cinq — et c'est la question qu'il se pose, puisqu'il
       vient de choisir dans une liste. */
    tristanGo: (part) => `${part} ? Compte sur moi. J'attaque tout de suite.`,
    orderPoor: (wood) => `Il faut ${wood} bois dans la réserve. Abats des arbres, ou laisse-le en abattre.`,
    orderWait: (d) => `en cours — ${d}`,
    orderDone: "✅ livrée",
    /* ⚠️ CHAQUE REFUS DIT SA RAISON. Un bouton grisé sans explication, c'est « le
       jeu propose et refuse » (426) avec un pas d'avance. */
    blockNoPlan: "🔒 Il faut d'abord les plans",
    /* ⚠️ ZIP 480 — sans ce libellé, `noMayor` retombait sur `blockNoPlan` et le
       panneau réclamait des plans qu'on a déjà dans la poche. Un repli poli qui
       affirme une chose fausse est pire qu'un bouton muet (448). */
    blockNoMayor: "🔒 Le quai est public : il faut l'accord du maire",
    /* ⚠️⚠️ ZIP 478 — `blockPrev` (« la pièce précédente d'abord ») EST SUPPRIMÉE
       AVEC LA RÈGLE QU'ELLE EXPLIQUAIT, et pas laissée « au cas où » : une phrase
       sans chemin d'affichage est un lecteur qui ne s'exécute jamais (leçon 453).
       Sa place est prise par l'état qui la remplace : le bois est arrivé, il attend
       un marteau sur la cale. */
    blockRaise: "🔨 Livrée — va la monter sur la cale",
    /* ⚠️⚠️ 2026-09-13 — LES DEUX VERROUS DU CHANTIER EN DEUX MOITIÉS
       (`starTimberBlock`). `blockNoShard` (un éclat qui n'existe plus depuis le
       469) et `blockNeedStars` (un verrou qui ne gardait rien) sont partis avec
       leurs raisons. Ils parlent le langage du chantier, jamais « chapitre 3 ». */
    blockRepair: "🔒 Le chantier attend Kerguélen",
    blockHullFirst: "🔒 Plus tard : la coque doit d'abord tenir l'eau",
    /* ╔═══════════════════════════════════════════════════════════════════════
       ║ 2026-09-13 (lot 2) — LA RECONSTRUCTION : PAYER, OU ATTENDRE ET AIDER.
       ╚═══════════════════════════════════════════════════════════════════════ */
    blockNoBudget: "🔒 Le budget attend l'accord du maire",
    rebuildHint: (pct) => (pct > 0 ? `La mairie prend ${pct} % du prix à sa charge. ` : "")
      + "Payer lance Tristan tout de suite ; attendre les fonds ne coûte rien, mais c'est long.",
    rebuildPay: (gold) => `💰 Payer ${gold} or`,
    rebuildWaitBtn: (d) => `⏳ Attendre les fonds (${d})`,
    rebuildPoor: (gold) => `Il faut ${gold} or dans la caisse commune.`,
    orderWaitFund: (d) => `fonds de la mairie — ${d}`,
    hurryBtn: (left, d) => `🪚 Aider Tristan (${left}×) — ${d}`,
    hurryNone: "Tristan n'a plus besoin d'aide sur cette pièce.",
    hurryChat: (who, part, d) => `${who} aide Tristan à la scie : ${part}, ${d} de gagnées.`,
    /* ⚠️ ZIP 478 — LIVRER N'EST PLUS POSER. Tristan dépose le bois au pied de la
       cale ; c'est le joueur qui monte la pièce, au marteau. Les deux phrases sont
       donc deux ÉVÉNEMENTS distincts, à deux moments différents et souvent par deux
       personnes — écrire une seule phrase pour les deux serait le défaut du 475
       (une phrase pour plusieurs états) rejoué sur le chantier. */
    delivered: (part) => `${part} — le bois est sur la cale. Il ne manque qu'un marteau.`,
    raised: (part, who) => `${part} — ${who} vient de la poser. Le bateau grandit pour de bon.`,
    raiseTitle: (part) => `🔨 Monter ${String(part).charAt(0).toLowerCase()}${String(part).slice(1)}`,   // 2026-11-07 — audit M3 : « Monter Le safran »
    raiseSub: (n, total) => `coup ${n} sur ${total}`,
    raiseHint: "Frappe quand le maillet passe sur la zone claire. Un coup à côté ne compte pas.",
    raiseWin: "La pièce est en place. Elle ne bougera plus.",
    raiseFail: "Le bois a glissé. Reprends-le calmement.",
    /* ⚠️⚠️ AUTORITÉ 2026-09-12 (repasse) — LE MARTEAU DE LA RÉPARATION. Même
       mini-jeu que `raise*` (`BarnMinigame`, demande initiale de Guillaume au
       478 : « le même mini jeu marteau que pour l'amélioration de la grange »),
       textes distincts pour un geste distinct : on ne MONTE pas une pièce
       neuve, on RETIENT une coque qui prend l'eau, avec Kerguélen à côté. */
    fixTitle: "🔨 Sauver l'épave, avec Kerguélen",   // 2026-09-13 (lot 2) — le saccage a tout détruit : le marteau retient ce qui reste
    fixSub: (n, total) => `coup ${n} sur ${total}`,
    fixHint: "Frappe en rythme avec lui : vise la zone claire, vite mais juste.",
    fixWin: "L'épave ne coulera pas. Kerguélen souffle — mais tout est à refaire.",
    fixFail: "Le maillet a raté sa prise. Kerguélen serre les dents — on recommence.",
    lastOne: "La dernière pièce est en place. Le bateau est fini.",
    noTristan: "Personne à la ferme ne sait travailler le bois comme ça.",
    unbuilt: (n, total) => `La cloche a répondu, mais il manque encore du bois : ${n} pièces sur ${total}.`,
  },
  /* ╔═══════════════════════════════════════════════════════════════════════════
     ║ LOT E — LE SCIAGE CHEZ TRISTAN.
     ╚═══════════════════════════════════════════════════════════════════════════
     ⚠️ TOUT CE QUE LE JOUEUR LIT PENDANT LA MANCHE EST ICI, y compris les quatre
     verdicts : `scierie.js` ne connaît que des CLÉS (« perfect », « bind »),
     parce que c'est l'hôte qui les rejoue et qu'un arbitre ne doit pas dépendre
     d'une langue. C'est la même séparation que `maire.js`.
     ⚠️ LA PHRASE D'AIDE DIT LA RÈGLE ENTIÈRE EN UNE LIGNE, et elle le doit : le
     coincement est la seule sanction du jeu qui punisse un geste ACTIF, et un
     joueur qui ne sait pas pourquoi sa planche casse conclut que c'est aléatoire. */
  saw: {
    title: (part) => `${part} — au trait de scie`,
    him: (name) => `${name} cale le madrier sur les chevalets et te tend l'autre poignée.`,
    himSide: "lui",
    usSide: "toi",
    planks: (n, total) => `planche ${Math.min(n + 1, total)} sur ${total}`,
    broken: (n, max) => `${n} planche${n > 1 ? "s" : ""} fendue${n > 1 ? "s" : ""} sur ${max}`,
    combo: (n) => `${n} traits d'affilée`,
    stress: "Ce que la planche encaisse",
    pull: "TIRER",
    hint: "Tire quand la lame arrive chez lui. Tirer pendant qu'il tire coince la lame.",   // 2026-11-07 — audit G6 : « revient de son côté » se lisait à l'envers
    quit: "← Laisser tomber",
    flat: "L'atelier ne s'affiche pas sur cette machine, mais la scie fonctionne : suis la lame sur la piste.",
    camHint: "Glisse pour regarder autour · Espace ou clic pour tirer",
    view: { poste: "\u{1FA9A} au poste", face: "\u{1F464} en face", atelier: "\u{1F3DA} l'atelier" },
    verdict: {
      perfect: "PARFAIT", good: "BON", weak: "MOU", bind: "ÇA COINCE !",
      dead: "", plank: "PLANCHE !", break: "ELLE SE FEND !",
    },
    /* ── CE QU'ON LIT EN SORTANT. ⚠️ LA NOTE EST TRADUITE EN MOTS, PAS EN
       POURCENTAGE : « 62 % » ne dit pas si c'est bien, et le joueur n'a aucun
       barème en tête à sa première manche. */
    grade: (n) => ["Il reprendra tout au rabot.", "Ça ira.", "Du beau travail.", "Du travail d'atelier."][n | 0] || "",
    stars: (n) => "★".repeat(n | 0) + "☆".repeat(3 - (n | 0)),
    win: (part, d) => `${part} : le bois est débité. Ce sera prêt dans ${d}.`,
    faster: (pct) => `Trait franc : ${pct} % de temps gagné sur la pièce.`,
    slower: (pct) => `Trait hésitant : ${pct} % de temps en plus.`,
    extraWood: (n) => `${n} bois partis dans les planches fendues.`,
    lost: "Trois planches fendues. La scie retourne au mur — rien n'a été prélevé, tu peux recommencer.",
    quitToast: "Tu reposes la poignée. Aucune commande n'est passée.",
    timeoutToast: "Tristan s'essuie le front : trois minutes, on n'a pas fini. Rien n'est commandé, reprends quand tu veux.",   // 2026-11-07 — audit G6
    /* ⚠️ CE REFUS EXISTE PARCE QUE L'HÔTE REJOUE (voir `starTimberSaw`) : si sa
       manche ne finit pas comme la nôtre, il refuse — et il doit le DIRE, sinon
       le joueur voit un bouton qui ne fait rien. */
    refused: "La commande n'a pas été enregistrée. Reprends la scie.",
  },
  /* ⚠️ ZIP 453 — LE NAVIRE PREND LA MER AVEC EDUARDO (décision de Guillaume).
     Ces deux phrases REMPLACENT `voyagerDeparted` / `voyagerReturned` une fois
     la quête finie : elles ne coûtent donc pas un `send()` de plus, elles
     changent celui qui partait déjà (§3 de `CLAUDE.md`). */
  sail: {
    away: (d) => `Eduardo emmène le bateau des étoiles au large. Il veut voir ce qu'il y a de l'autre côté (retour dans ${d}).`,
    back: (goods) => `Le bateau des étoiles est rentré. Eduardo rapporte : ${goods}.`,
  },
  /* ⚠️⚠️ AUTORITÉ 2026-09-12 (repasse) — LE VANDALE, EN DEUX TEMPS. Le toast est
     vu par toute la salle (`broadcastGlobalToast`, FermeGame.js) au moment où
     la reine sort. `urgentBubble` tourne au-dessus de la tête de Kerguélen,
     agité, tant que la coque n'est pas réparée (`Q.starEngineerUrgent`) —
     remplace `engBubble` pendant cette fenêtre, plus fréquente (voir
     `VANDAL_URGENT_BUBBLE_MS`). Les trois répliques (`starTell`) se lisent
     maintenant APRÈS le mini-jeu du marteau, jamais avant : demande de
     Guillaume, en jouant — l'urgence se VIT (on répare), elle ne s'explique
     pas d'abord. Jamais de nom, jamais de visage — QUETE.md l'interdit
     explicitement pour cette quête. */
  vandal: {
    // 2026-09-13 (lot 2) — le saccage est TOTAL (D4 de Guillaume) : le marteau sauve l'épave, il ne répare rien.
    toast: "Nouvelles du chantier : le navire a été saccagé cette nuit — Kerguélen a besoin d'aide, VITE, sur le quai !",
    urgentBubble: "VITE !! VITE !! Venez m'aider, le bateau va couler !!",
    say1: "Kerguélen essuie son front, encore essoufflé.",
    say2: "« Merci… on a sauvé la quille de la noyade. Mais le reste… quelqu'un a tout cassé cette nuit. Tout. »",
    say3: "« Tout de noir vêtu, capuche rabattue. Je n'ai pas vu son visage. Il faudra tout refaire — et je ne sais pas avec quel argent. »",
  },
  /* ╔═══════════════════════════════════════════════════════════════════════════
     ║ 2026-09-13 (lot 1) — LA PROPOSITION DU CHANTIER : LA MAIRIE ET EDUARDO.
     ╚═══════════════════════════════════════════════════════════════════════════
     ⚠️⚠️ DÉCISION DE GUILLAUME : « du point de vue du joueur, la quête doit être une
     quête de construction navale dans un premier temps, même quand il lui est
     proposé de la lancer. Pas de spoil trop rapide » — et ce, « tant que l'annonce
     de l'observatoire n'est pas tombée ». AUCUNE DE CES PHRASES NE PARLE DU CIEL :
     un port ensablé, une vieille carte, trois îles. La rumeur commence avec l'avis.
     ⚠️ Deux voix, une seule porte (`Q.starYardOffer`) : la mairie donne la raison
     PUBLIQUE (rouvrir le port), Eduardo la raison PRATIQUE.
     ⚠️⚠️ CORRIGÉ LE JOUR MÊME PAR GUILLAUME (« un peu wtf la vieille carte ? Fais
     simple ») : Eduardo rapporte DÉJÀ des produits sans bateau ; il veut le sien pour
     tenir ses stocks — et c'est une vraie récompense de jeu, pas une promesse : le
     navire achevé, ses limites par produit doublent (`C.VOYAGER_SHIP_LIMIT_K`). */
  yard: {
    title: "Le chantier naval",
    boardTitle: "⚓ Avis de la mairie — rouvrir le port",
    boardBody: "La passe du lac est ensablée depuis vingt ans : plus aucun bateau ne sort de Valley Town. La mairie étudie la réouverture du port et cherche une ferme pour relancer le chantier naval de la vieille cale.",
    boardCta: "Proposer notre ferme",
    // 2026-09-16 (demande Guillaume) : troisième porte vers la même offre,
    // affichée en approchant du quai (voir starNearby, FermeGame.js).
    dockTitle: "⚓ La vieille cale",
    dockBody: "La passe du lac est ensablée depuis vingt ans. Relancer le chantier naval ici, sur ce quai ?",
    boardTaken: (who) => `⚓ Chantier naval : confié à la ferme (${who}).`,   // 2026-11-07 — audit G3 : « le maire attend votre visite » restait affiché après la visite
    // La bulle au-dessus d'Eduardo quand on s'approche — et, depuis le
    // 2026-09-23, ce qui l'arrête et le tourne vers toi pendant qu'il la dit
    // (voir `starYardHookActive`/`starNerveHalt`, FermeGame.js). ⚠️ Courte :
    // une bulle se lit d'un regard. Il ne propose plus Oui/Non lui-même — il
    // renvoie au quai, où l'offre (`dockTitle`/`dockBody`) et celle de la
    // mairie (`boardTitle`/`boardBody`) portent la vraie décision.
    eduHook: "Un bateau à moi, ça changerait tout pour mes voyages… Va donc jeter un œil au vieux quai, en ville : tu t'en feras une idée.",
    eduTitle: "⚓ Le bateau d'Eduardo",
    eduMapBtn: "⚓ Son projet de bateau",
    eduShipLimit: (n) => `⛵ Avec son propre navire, Eduardo embarque jusqu'à ${n} de chaque produit.`,
    eduYes: "⚓ On s'en occupe",
    eduNo: "Pas maintenant",
    eduThanks: "« Merci. Commencez par le maire : la cale est sur son quai. »",
    chat: (who) => `${who} a accepté de relancer le chantier naval de Valley Town.`,
  },
  /* Diffusée à tout le salon : elle se lit dans la langue de chacun. */
  devChat: (who, what) => `${who} a touché à la quête de l'étoile : ${what}.`,
  trace: {
    dawnBell: "La vieille cloche sonne une fois à l'aube. Elle a toujours fait ça, paraît-il.",
    newStar: "Il y a une étoile de plus au-dessus de la vallée. Une brillante. Elle vient du lac.",
    craterPool: "Le cratère a refroidi en bassin de verre vert. Il luit un peu la nuit.",
  },
  chat: {
    start: "Quelque chose est tombé du ciel.",
    found: (who, n, total) => `${who} a trouvé un morceau. ${nfr(n)} sur ${nfr(total)}.`,
    chapter: (t) => `${t}`,
    crater: (who) => `${who} a apprivoisé l'étoile reine.`,
    // 2026-09-02 (lot A2) — la chasse s'arrête pour TOUT LE MONDE quand elle est
    // repérée : c'est ce qui justifie une ligne de chat (voir la note côté hôte).
    shySpotted: (who) => `${who} a démasqué la petite étoile au chapeau.`,
    /* 2026-09-03 (lot A3) — même exception motivée que `shySpotted` : la chasse
       s'arrête pour TOUT LE MONDE, et sans cette ligne l'autre joueur continuerait
       de fouiller les buissons d'un quartier vide. */
    greenTracked: (who) => `${who} a débusqué la petite étoile verte dans son buisson.`,
    tamed: (who) => `${who} a apprivoisé une petite étoile.`,
    /* ⚠️⚠️ ZIP 479 — LE SECOND JOUEUR EST NOMMÉ, ET C'EST LA MOITIÉ DU DÉFAUT
       « il ne reçoit rien » de l'audit 477. Il a tenu l'autre bord du cratère (ou
       porté le plat la moitié du chemin) et le chat annonçait le geste sous le
       seul nom de l'autre. Une variante à deux noms coûte une ligne ; ne pas
       l'écrire coûtait la seule chose qu'un second joueur emportait de la scène. */
    /* ⚠️ ZIP 479 — LE CHAUDRON SE DIT, L'OFFRANDE NON. Ce qui part au chat est ce
       dont l'AUTRE joueur a besoin pour agir : un plat qui mijote, il peut aller le
       chercher. La lumière bleue est un geste privé entre un joueur et une étoile,
       et l'annoncer aurait volé la seule scène intime de la quête. */
    cooking: (who) => `${who} met quelque chose au chaudron. Ça sent l'étoile.`,
    craterBoth: (a, b) => `${a} et ${b} ont apprivoisé l'étoile reine, chacun d'un bord.`,
    tamedBoth: (a, b) => `${a} et ${b} ont apprivoisé une petite étoile, à eux deux.`,
    /* ⚠️ ZIP 469 — `dug` REMPLACE `lean` ET `duet`. C'est la seule annonce de chat
       que la fouille produise, et elle ne dit JAMAIS ce qu'il y avait dedans :
       l'autre joueur apprend qu'un trou est retourné, il va voir lui-même. */
    dug: (who, left) => left > 0
      ? `${who} a fouillé un cratère. Il en reste ${nfr(left)}.`
      : `${who} a fouillé le dernier cratère de la ferme.`,
    /* ⚠️ ZIP 453 — « Le bateau a pris la mer » ÉTAIT FAUX : il restait à quai.
       Il est fini ; il partira avec Eduardo (voir `sail`). */
    done: "Le bateau est fini. L'étoile est rentrée.",
  },
  /* ═══════════════════════════════════════════════════════════════════════
     D11 — LA FINALE : LE MAIRE CONVOQUE, LE BAPTÊME, L'INAUGURATION.
     ───────────────────────────────────────────────────────────────────────
     ⚠️ `summonToast`/`missing` accompagnent le bandeau et le chevron (dérivés
     de l'état, jamais un message de plus — voir `announceFinaleSummon` et
     `starFinaleGoalKey`) ; les trois `hud.goal.*` vivent dans leur table
     habituelle plus bas, comme tous les autres objectifs de la quête. */
  finale: {
    summonToast: "Le maire te fait dire de passer à son bureau — rien d'urgent, juste pour parler du bateau.",   // 2026-11-07 — audit G5 : sans « le voir » ; M1 : tutoiement
    /* Qui manque, pour la porte gardée par D13 (le bureau du maire, la cale). */
    missing: (names) => `Pas sans tout le monde : il manque ${names}.`,
  },
  /* ═══════════════════════════════════════════════════════════════════════
     2026-11-08 — LA FÊTE DU NAVIRE (G9-G11, `fete.js`).
     ───────────────────────────────────────────────────────────────────────
     Le maire VOUVOIE (comme dans tout son bureau) ; le bandeau tutoie. Les bulles sont COURTES : une bulle se lit pendant
     qu'on regarde autre chose. Les listes (`dance`, `contest`…) sont lues par indice (`fete.js`, `feteBubbles`) : l'ordre
     n'a pas de sens, seule la longueur compte (une ligne de plus est une voix de plus dans la foule). Le public est large,
     enfants compris : on s'indigne, on ne s'insulte pas. */
  fete: {
    hour: (h, m) => `${h} h ${String(m).padStart(2, "0")}`,
    atHour: (when, tomorrow) => (tomorrow ? `Demain soir, ${when}.` : `Ce soir, ${when}.`),
    fixedToast: (when, tomorrow) => `🎉 La fête du navire est fixée ${tomorrow ? "à demain soir" : "à ce soir"}, ${when}. Rendez-vous au quai !`,
    fixedChat: (when, tomorrow) => `La fête du navire : ${tomorrow ? "demain soir" : "ce soir"}, ${when}, au quai.`,
    postponedToast: (when, tomorrow) => `🌙 Personne n'est venu donner le signal : la fête est reportée ${tomorrow ? "à demain soir" : "à ce soir"}, ${when}.`,
    prepToast: "🔨 Les ouvriers parent le quai pour la fête.",
    readyToast: "🎉 La foule est au quai : il ne manque plus que vous !",
    startChat: (who) => `${who} a donné le signal : la fête commence !`,
    namedChat: (name) => `Le navire est baptisé « ${name} ».`,
    sunkChat: "La foudre a coulé le navire… Il faudra recommencer.",
    endChat: (name) => `« ${name} » a jeté l'ancre dans la baie. Pour toujours.`,
    // les cartes de vote
    voteNameTitle: "Comment s'appellera le navire ?",
    voteVerdictTitle: "La foule n'est pas d'accord…",
    cardListen: "Écouter la foule",
    cardKeep: "Maintenir le nom",
    voted: (n, total) => `${n} sur ${total} ont choisi`,
    mine: "ton choix",
    retry: "Recommencer",
    retryHint: "Revenir à la contestation",
    // le maire
    speech: [
      "Mes amis ! Ce soir, Valley Town a un navire.",
      "Il est tombé du ciel en morceaux, une nuit d'étoiles…",
      "…et nos fermiers l'ont rebâti, pièce par pièce.",
      "Le bois de Tristan, les plans de Kerguélen, et vous !",
      "Il ne lui manque plus qu'une chose : un nom !",
    ],
    voteName: "Alors ? Comment l'appelez-vous ?",
    draw: "Égalité ! Je tire au sort…",
    announce: (name) => `Je te baptise « ${name} » !`,
    mayorBottle: "Bon, je m'en charge !",
    contestMayor: "Hum… la foule n'a pas l'air d'accord.",
    voteVerdict: "Que décidez-vous ?",
    rename: "La foule a parlé : ce sera « La Belle Étoile » !",
    keep: "Comme vous voudrez… On le met à l'eau.",
    storm: "Oh là là… Le ciel tourne.",
    sunk: "… Il a coulé.",
    held: "Il a tenu ! Revenez, tout le monde !",
    depart: "Larguez les amarres !",
    home: "Le voilà chez lui.",
    // la foule
    dance: ["Quelle fête !", "Hourra !", "Allez, on danse !", "Bravo les fermiers !", "Vive le navire !"],
    cheer: (name) => [`Vive « ${name} » !`, "Hourra !", "Bravo !", "Quel beau nom !", "Hip hip hip !", "Hourra !"],
    contest: ["Quoi ?!", "C'est une blague ?", "Un nom pareil, jamais !", "Quelle honte…",
              "On ne nomme pas un navire comme ça !", "Rendez-lui un vrai nom !", "Mais enfin !", "C'est non !", "Pauvre navire…"],
    syco: ["Bravo ! Quel nom audacieux !", "Magnifique choix, vraiment !", "J'adore ! Très… original.", "Le maire a toujours raison !"],
    leave: ["Moi, je rentre.", "Quelle honte…", "Venez, les enfants."],
    sheepish: ["Bon… il flotte.", "On s'y fera.", "Finalement, ça lui va."],
    farewell: ["Bon vent !", "Au revoir !", "Reviens vite !", "Bonne mer !", "Hourra !"],
  },
  /* 2026-09-03 (lot C) — LA SEPTIÈME SŒUR. Deux voix distinctes, comme le reste
     de la quête (§4 de `CLAUDE.md` : chaque geste dit pourquoi il compte) :
     `trapped` est ELLE, depuis l'eau — jamais la reine, qui n'y est pas — donc un
     toast plutôt qu'une bulle positionnée sur un compagnon qui n'existe pas
     encore ; `needRod` est la reine, quelques secondes après (`starTell`, la même
     fonction qui échelonne déjà d'autres suites de phrases). Les deux se disent
     UNE fois pour toute la table (déclenchées sur la transition `e.evilFound`
     dans `starWatch`), pas à chaque joueur qui s'approche séparément. */
  evil: {
    trapped: "⭐ « ...Sauve-moi... »",
    needRod: "Il te faudra ta canne — mais l'eau qui la retient corrompt tout ce qu'on y trempe.",
    missionTitle: "Objectif",
    missionBody: "Trouver la septième étoile.",
    /* Le piège de la canne nue (§3 de QUETE.md) : trois phrases pour trois
       instants (armée / cassée à l'instant / déjà cassée), jamais la même
       répétée — la leçon des « trois états sous une seule phrase » (§4). */
    rodArming: "L'eau corrompue s'infiltre dans ta ligne...",
    rodBroken: "Ta canne s'est brisée dans cette eau maudite.",
    rodStillBroken: "Ta canne est cassée ici. Protège-la avant de retenter.",
    /* 2026-09-13 (D10) — LA PROTECTION AU CHAUDRON. `rodNeedsProtect` suit
       `rodArming` au tout premier lancer nu (elle annonce ce qui va se
       passer dans 3 s) ; `rodMiss` accompagne chaque poisson-squelette une
       fois protégée, sans jamais nommer l'espèce à l'avance (même pudeur que
       `evilFishBite`, qui ne dit pas non plus ce qu'on va sortir de l'eau). */
    rodNeedsProtect: "Pour la prochaine, il faudra la protéger : direction le chaudron.",
    rodProtected: "Un enduit violet et noir recouvre ta ligne. Elle tiendra dix minutes.",
    rodProtectExpired: "L'enduit protecteur s'est dissipé.",
    rodMiss: "La ligne se tend, puis mollit d'un coup — ce n'est encore qu'un débris.",
    cauldronRodTitle: "Enduit protecteur",
    cauldronRodEffect: "Protège la canne, dix minutes durant, de l'eau qui la corrompt.",
    cauldronRodBtn: "Enduire la canne",
    cauldronRodReady: (mmss) => `Ta canne est protégée encore ${mmss}.`,
    rodSlotTip: "Canne protégée contre l'eau corrompue.",
    /* 2026-09-04 — LE HALAGE. `hookToast` remplace le silence qui suivait le
       lancer spécial (rien à pêcher là, avant ce lot) : elle mord, et le
       geste commence. `haulHint` reste affiché tout du long (HUD, pas un
       toast qui défile). `haulSlip` accompagne chaque glissade — bref, pour
       ne pas noyer l'écran si le joueur en enchaîne plusieurs. `haulWon`
       clôt la scène ; elle ne dit pas « sauvée », qui appartient à un
       chantier qu'on n'a pas encore construit (la ramasser, la sortir du
       monde maléfique). */
    hookToast: "Ça mord fort — c'est elle ! Tiens bon : sa lumière tient les créatures à l'écart.",
    haulHint: "Maintiens Espace pour tirer. Relâche avant que la ligne ne casse.",
    haulSlip: "Elle tire fort... tu perds du terrain !",
    haulWon: "Tu la tires enfin sur la rive, hors de l'eau corrompue.",
    /* 2026-09-04 (lot E) — points 9-10 de QUETE.md §3 : la ramasser, sortir du
       monde maléfique, la poser, la réanimer. */
    pickedUp: "Tu la portes contre toi, fragile, presque éteinte.",
    placed: "Tu la poses doucement au sol.",
    revived: "Son cœur reprend enfin. La septième sœur est sauvée.",
  },
  /* ⚠️ ZIP 479 — LE BOUTON DU CHAUDRON. Il nomme le plat sans donner de recette :
     ce qu'on met dedans ne regarde personne, et l'inventer aurait demandé un
     ingrédient, donc un prix, donc un arbitrage qui n'a pas été tranché. */
  cauldronBtn: "🍲 Cuisiner le plat de l'étoile",
  prompt: (k) => ({
    /* ⚠️⚠️ ZIP 469 — `impact` EST LA MÊME INVITE SUR LES CINQ CRATÈRES, ET C'EST
       LA CORRECTION DE FOND DE CETTE PASSE. Avant, `tame` et `material`
       s'affichaient AVANT la fouille : les deux cratères vides se reconnaissaient
       donc à leur invite, et on ne les ouvrait jamais. Elles ne servent plus qu'une
       fois le trou retourné. */
    impact: "E : fouiller le cratère",
    impactDig: "Fouille en cours…",
    /* ⚠️⚠️ ZIP 476 (audit 2026-08-24, défaut #19) — CETTE INVITE S'AFFICHE UNE
       FOIS L'IMPACT VIDÉ (voir `starNearby`, la branche `Q.starHas` juste après
       `Q.starDug`) : il n'y a plus rien à examiner, `E` ne fait plus que répéter
       `farm.seen`. « E : examiner les débris » promettait un geste que le trou
       ne peut plus rendre — même défaut que `impact`/`material` avant le 469,
       sur l'état d'après plutôt que d'avant. Sans « E : », comme `impactDig`
       juste au-dessus : les deux sont des CONSTATS, pas des invites. */
    impactSeen: "Site déjà fouillé",
    material: "E : examiner la matière noire",
    tame: "Tourne-lui le dos, ne bouge plus (E : pourquoi ?)",
    /* ╔═══════════════════════════════════════════════════════════════════════
       ║ ZIP 479 — LES SIX INVITES DES DEUX NOUVEAUX VERBES.
       ╚═══════════════════════════════════════════════════════════════════════
       ⚠️ MÊME RÈGLE QU'AU 456 : une invite nomme la TOUCHE quand il y en a une, et
       n'en nomme pas quand le geste est une posture ou une attente. `dishWait` est
       un CONSTAT, comme `impactDig` — sans « E : », parce qu'il n'y a rien à
       presser et qu'un joueur qui presse pour rien croit sa touche cassée. */
    light: "E : lui offrir de la lumière bleue",
    warm: "Elle attend quelque chose de chaud (E : pourquoi ?)",
    // 480 bis — la blanche : pas de touche non plus (une posture, la
    // proximité), même discipline que `tame`/`warm`.
    lure: "Elle se sauve sans la fiole (E : pourquoi ?)",
    lureHave: "Tu as la fiole : approche du trou, elle viendra (E)",   // 2026-11-07 — audit M10
    cook: "E : cuisiner le plat de l'étoile",
    dishWait: "Ça mijote…",
    dishTake: "E : prendre le plat encore fumant",
    dishPass: "E : reprendre le plat",
    dishGive: "E : lui donner le plat",
    // 2026-09-04 (lot E) — points 9-10 de QUETE.md §3.
    evilPlace: "E : la poser au sol",
    evilRevive: "E : la réanimer",
    effigy: "E : planter l'épouvantail au bord",
    /* ⚠️⚠️ ZIP 456 — LE CRATÈRE NE PROMET PLUS UNE TOUCHE. « E : ne plus bouger »
       décrivait le seul geste du jeu qui n'A PAS de touche, avec le préfixe de
       toutes celles qui en ont une : le joueur pressait E, lisait deux phrases, et
       il ne se passait rien — donc il croyait la touche cassée. C'est le défaut du
       426 (« le jeu propose et refuse ») retourné : ici il proposait la mauvaise
       CHOSE. L'invite dit maintenant la posture, et garde E pour ce que E fait
       vraiment — expliquer POURQUOI. */
    /* ⚠️⚠️ ZIP 479 — LE CRATÈRE DEMANDE DEUX BORDS, DONC SON INVITE LE DIT. Elle
       disait la posture d'une seule personne, ce qui reste vrai et ne suffit plus :
       tout faire juste, tout seul, au même bord, ne donnait RIEN et n'expliquait
       rien — le « le jeu propose et refuse » du 426 sur la scène finale du
       chapitre 2. */
    crater: "Chacun un bord, dos à dos (E : pourquoi ?)",
    craterHot: "E : attendre que ça refroidisse",
    /* 2026-09-02 (lot A) — DEUX INVITES, DEUX TOUCHES RÉELLES. ⚠️ Contrairement à
       `crater` juste au-dessus (une posture, pas une touche), ces deux-là FONT
       quelque chose quand on presse E — donc elles le disent, règle du 456. */
    feed: "E : lui offrir la lumière bleue",
    wake: "E : la réveiller",
    /* 2026-09-02 (lot A2) — LA SEULE INVITE DE LA QUÊTE QUI SOIT UNE RÉCOMPENSE :
       la voir, c'est l'avoir. Elle ne s'affiche que si l'on est assez près, donc
       la lire signifie qu'on a déjà gagné la chasse. */
    shy: "E : lui dire que tu l'as reconnue",
    /* 2026-09-03 (lot A3) — MÊME FAMILLE QUE `shy` : la lire, c'est avoir gagné.
       Elle nomme le BUISSON et pas l'étoile, parce que c'est un buisson qu'on a
       sous les yeux — on ne l'a pas encore vue. */
    track: "E : écarter le feuillage",
    engineer: "E : parler à l'ingénieur",
    /* ⚠️ ZIP 478 — LA CALE. Elle nomme la TOUCHE et le GESTE (règle du 455 :
       OÙ, QUOI, COMMENT), et pas la pièce : le mini-jeu la nomme deux dixièmes de
       seconde plus tard, et une invite qui changerait de mot à chaque pièce
       clignoterait pendant qu'on tourne autour du chantier. */
    raise: "E : monter la pièce sur la cale",
    // 2026-09-07 — la plaque du chantier (voir sa note dans `plan.plaqueTitle`).
    /* ⚠️⚠️⚠️ AUDIT 2026-09-12 — CETTE CLÉ MANQUAIT, ET LE REPLI `|| "E"` DE CETTE
       TABLE L'A CACHÉE. Trouvée EN JEU, pas par un banc : debout devant un
       Kerguélen qui hurle « VITE !! VITE !! », l'invite affichait un « E » NU,
       sans un mot pour dire ce que la touche allait faire — sur le seul geste
       de la quête qui ouvre un mini-jeu qu'on n'attend pas.
       ⚠️ LA LEÇON EST SUR LE REPLI, PAS SUR LA CLÉ : `({...})[k] || "E"` rend une
       invite PLAUSIBLE pour n'importe quelle clé inconnue, donc il ment mieux
       qu'il ne planterait (§10 de CLAUDE.md, le stub menteur). `verify-quete`
       vérifie que chaque clé lue EXISTE — elle « existe » toujours, grâce au
       repli. C'est pourquoi le banc gagne du même coup un contrôle qui compare
       les clés `p:` de `FermeGame.js` à cette table SANS passer par le repli.
       ⚠️ 2026-11-07 — AUDIT G12 : CE CONTRÔLE N'AVAIT JAMAIS ÉTÉ ÉCRIT (la clé `dock`
       manquait, banc vert). Il existe maintenant : `verify-quete`, « chaque invite de
       `starNearby` a son texte ». Une phrase qui dit qu'un banc existe se vérifie. */
    kerguelenVandal: "E : réparer la coque avec lui",
    /* AUDIT 2026-09-12 — un CONSTAT, pas une invite : le bois est livré, le
       montage attend le ciel. Sans « E : », comme `impactDig` (règle du 456) —
       mais E reste branché pour DIRE pourquoi (`plan.blockWhy`). */
    raiseWait: "Cette pièce attend son tour (E : pourquoi ?)",   // 2026-11-07 — audit G13 : plus de « signe du ciel », la raison est la coque
    dock: "E : voir le vieux chantier naval",   // 2026-11-07 — audit G12 : la clé manquait, le repli affichait un « E » nu
    plaque: "E : lire la plaque du chantier",
    // 2026-11-08 — la fête, à la cale. `finaleGather` reste sans « E : » quand la porte D13 refuse : E ne fait alors que
    // DIRE qui manque (même discipline que `raiseWait`, un CONSTAT, pas une promesse).
    feteStart: "E : donner le signal de la fête",
    feteBottle: "E : briser la bouteille",
    finaleGather: "Il manque du monde (E : qui ?)",
  })[k] || "E",
};

/* ⚠️ ZIP 453 — voir la note de `NUM_FR` : les nombres de morceaux ne s'écrivent
   plus dans une phrase, ils arrivent en paramètre. */
const NUM_EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"];
const nen = (n) => NUM_EN[n | 0] || String(n | 0);
const Nen = (n) => { const s = nen(n); return s.charAt(0).toUpperCase() + s.slice(1); };

/* 2026-12-30 — sorti de `STAR_EN` : ce sont les textes d'un outil, pas de la quête. En français : `devQuete`, dans le bloc `fr`. */
const STAR_DEV_EN = {
    section: "⭐ Star — The Star Boat",
    /* ⚠️ 2026-09-13 — le menu suit la nouvelle trame (voir `devYard`, quete.js) : le
       dire ici évite qu'un bouton qui s'arrête au maire passe pour un bouton cassé. */
    /* 2026-10-04 — la frise : « aller à » un événement (voir STAR_DEV_STEPS, quete.js).
       La ligne rouge du 444 est levée par Guillaume : la frise signe le maire. */
    hint: "Click an event to go there: everything before it is done (mayor and budget signed included), the event itself is left to play — its setup is laid out (purse, dish, vial, appointment, timber delivered). The rain and the meteor play on click. Clicking an event that's already done restarts the quest from scratch and walks back to it. Nothing here gives gold or items.",
    notStarted: "Not started",
    chapterAt: (k, n, total) => `Chapter ${k} · ${n}/${total} pieces`,
    // 2026-09-13 — before the rain the quest has no chapter number, but it has a state.
    phaseYard: (n, total) => `Shipyard, before the rain · ${n}/${total} pieces`,
    phaseWarn: "The Panic · the rain has been announced",
    blocked: (why) => ({
      needMayor: "blocked: the mayor's audience comes first (appointment booked)",
      hullFirst: "blocked: mast, sail and bell wait for the hull repair with Kerguélen",
      repair: "blocked: the hull waits for its repair with Kerguélen",
      allRaised: "nothing left: every piece is already on the slipway",
    }[why] || "blocked: " + why),
    op: (op) => ({
      reset: "↺ Wipe it",
      start: "▶ Start (the fall)",
      /* ⚠️ ZIP 455 — deux boutons pour deux choses : « Start » saute le tampon
         (annonce + chute d'un coup), « Announce » ne joue QUE le tampon. Sans le
         second, juger les PNJ nerveux demanderait une ferme à quatre artisans et
         cinq minutes d'attente réelle — c'est-à-dire qu'on ne les jugerait pas. */
      warn: "📣 Announce it (the buffer)",
      chapter: "⏭ Finish this chapter",
      skip: "⏩ Skip ahead one",
      /* ⚠️ ZIP 469 — `hint` (le croisement d'ombres) est sorti de STAR_DEV_OPS.
         « All but the duet » devient « All but the ending » : il n'y a plus de duo,
         et ce que le bouton laisse à jouer est bien la scène finale. */
      all: "⏭⏭ All but the ending",
      /* ⚠️ ZIP 454 — les deux étapes qui se comptent en MINUTES RÉELLES (15 pour
         les plans, 24 pour les cinq pièces de bois). Sans ces boutons, on ne
         regarderait le plan et le fantôme qu'une fois, donc on ne les jugerait
         qu'une fois — la raison d'être de tout ce menu. */
      plans: "📐 Hand me the plans",
      /* ⚠️ AUTORITÉ 2026-09-12 — même famille que `queen`..`rescue` : pose le
         décor (crater cold, six sisters tamed, plan done), leaves the reveal
         itself to be triggered by walking up to Kerguélen and pressing E
         (pair with "Stand at Kerguélen" below). */
      vandal: "🥷 Kerguélen ready to talk (the reveal itself stays to play)",
      /* ⚠️ ZIP 478 — deux boutons pour deux états : « deliver » s'arrête AVANT le
         marteau (c'est le seul moyen de juger le mini-jeu de montage sans huit
         minutes de scie), « timber » pose les cinq pièces. */
      deliver: "🔨 Timber delivered, not yet raised",
      // 2026-09-13 — before the repair, only hull and rudder are allowed (see devStar).
      timber: "🪵 Raise every piece the shipyard allows now",
      // 2026-11-08 — la fête du navire, chacun de ses chemins sur commande
      feteNow: "🎉 Party in 25 s (skip the wait)",
      feteVote: "🗳 Party: skip to the name vote",
      feteName1: "🤪 Party: force a silly name",
      feteKeepSink: "⛈ Party: keep the name — it sinks",
      feteKeepPass: "🌤 Party: keep the name — it holds",
      feteDepart: "⛵ Party: jump to the departure",
      feteReset: "↺ Party: replay it from the start",
      appt: "🎩 An appointment with the Mayor, right now",
      unslam: "🚪 Make him forget the slammed door",
      /* ⚠️ ZIP 479 — les deux raccourcis des nouveaux verbes. Ils sautent la
         PRÉPARATION (une course de trois minutes, vingt secondes de cuisson) et
         jamais la scène : l'offrande reste à faire, le trajet reste à courir. */
      candy: "🍬 60 candies of blue light (the purse only)",
      dish: "🍲 A hot dish, ready to pick up",
      // 480 bis — same family: skips the mining + brewing, never the hold.
      lure: "✨ A Star Essence vial (the taming stays)",
      /* 2026-09-02 (lot A) — même famille que `candy`/`dish`/`lure` : on saute la
         corvée, jamais le geste. Le trou est froid et les lumières sont dans le
         flux ; l'offrande, le réveil au rythme et la posture restent à jouer.
         ⚠️ AUCUN CHIFFRE DANS LE LIBELLÉ : le prix vit dans `starOfferPrice`, et un
         « 80 » écrit ici serait faux le jour où il bouge (§8 de CLAUDE.md). */
      queen: "👑 The queen: cold crater + her lights (feed/wake stay)",
      /* 2026-09-02 (lot A2) — il apprivoise la reine et LAISSE LA CHASSE : le geste
         de la discrète est de la trouver, donc le bouton ne la trouve pas. */
      shy: "🕶️ Queen tamed — the hidden sister is still out there",
      /* 2026-09-03 (lot A3) — the green one needs her OWN shortcut: without it,
         judging her hunt would mean winning the hidden one's hunt first. Queen and
         hidden sister tamed, green one untouched, hints untouched. */
      green: "🌿 Queen + hidden one tamed — the green one is still hiding",
      /* 2026-09-03 (lot C) — closes the whole chapter (all six companions) and
         resets the rod-break timer, since lot D (protection) doesn't exist yet
         to repair it any other way. Does NOT reset `evilFound` — see the note
         next to op "evil" in quete.js. */
      evil: "🌊 All six tamed — evil lake unlocked, rod reset",
      /* 2026-09-04 — same family as `evil`, one step further: also marks her
         as seen, so this single click opens the haul straight away instead
         of requiring a fresh special cast every test. Does not start the
         haul itself (purely local state, see evilHaulRef in FermeGame.js) —
         pair with the "Stand at the rescue spot" teleport below, then cast. */
      hook: "🎣 She's been seen — ready for the haul",
      /* 2026-09-04 (lot E) — same family, one step further: also marks her
         as hauled onto the shore, so this single click opens pickup/place/
         revive straight away instead of replaying the haul every test. */
      rescue: "🌊➡️🏖️ Hauled onto the shore — ready to carry home",
    }[op] || op),
    scene: (s) => ({ warn: "🎬 The announcement", fall: "🎬 The eight farm impacts", townFall: "🎬 The Valley Town meteor", end: "🎬 The ending" }[s] || s),
    // 2026-09-30 — « juste l'animation » (Guillaume) : dit ce que le bouton ne fait PAS.
    sceneLabel: "Replay a scene — animation only, the quest doesn't move",
    stand: "📍 Stand at the next little star",
    /* ⚠️ ZIP 481 — le téléport « Mairie — l'étage » dépose dans le COULOIR ; le
       bureau est deux pièces plus loin, derrière une porte. Sans ce bouton, chaque
       essai de l'audience commence par une promenade. */
    standMayor: "🎩 Stand at the Mayor's desk",
    /* ⚠️ AUTORITÉ 2026-09-12 — même raison que `standMayor` : la seconde fenêtre
       de Kerguélen (le vandale) se joue à quatre cases précises de la cale, sur
       le quai ; sans ce bouton, chaque essai recommence par une traversée de la
       ville depuis l'arrêt de téléport le plus proche. Local only — see the
       function next to devStandAtMayorDesk. */
    standKerguelen: "🥷 Stand at Kerguélen (the dock)",
    // AUDIT 2026-09-12 — le refus se DIT (voir devStandAtKerguelen) : ce menu
    // n'est pas traduit (§ dev), donc une seule phrase pour les deux langues.
    standKerguelenFar: "Kerguélen is at the Valley Town dock — take the train first (or the \u{1F689} teleport).",
    /* ⚠️ LOT E — cet arrêt naît le MÊME JOUR que la scène de sciage. Leçon du
       425, écrite dans `CLAUDE.md` : un lieu qu'il faut quarante minutes de
       quête pour atteindre est un lieu qu'on ne va pas regarder — donc qu'on
       ne juge qu'une fois. */
    saw: "\u{1FA9A} Open Tristan's saw",
    // 2026-10-04 — la frise.
    toolsLabel: "Tools — the quest doesn't move forward",
    act: (a) => ({
      yard: "I · The shipyard", rain: "II · The announcement and the rain", farm: "III · The farm stars",
      town: "IV · Valley Town", wreck: "V · The wreck", evil: "VI · The seventh sister", end: "VII · The ending",
    }[a] || a),
    step: (k) => ({
      yard: "The town hall's notice: reopen the port",
      mayor: "🎩 Mayor's audience — the shipyard",
      plans: "📐 The engineer's plans",
      hull: "🔨 Hull and rudder on the slipway",
      warn: "📣 The observatory's notice (the panic)",
      fall: "☄ The rain on the farm — plays",
      digs: "⛏ The other farm craters dug",
      blue: "💙 The blue one (candies of light)",
      rose: "🌹 The rose one (the hot dish)",
      white: "🤍 The white one (the vial)",
      townFall: "☄ The Valley Town meteor — plays",
      queen: "👑 The queen (the crater)",
      shy: "🕶️ The hidden one",
      green: "🌿 The green one",
      vandal: "🥷 Kerguélen and the wreck (the hammer)",
      budget: "🎩 Mayor's audience — the budget",
      evilSeen: "🌊 The seventh, seen in the evil lake",
      evilHaul: "🎣 The seventh, hauled ashore",
      evilRevive: "✨ The seventh, revived",
      rebuild: "⛵ The ship rebuilt",
      agree: "🎩 The mayor's summons (the party)",
      fete: "🎉 The party (the signal)",
      inaug: "⚓ Party over — the ship at anchor",
      done: "🏅 Quest complete — the medal",
    }[k] || k),
    stepTip: (k) => ({
      mayor: "Books an appointment due now: the audience stays to play.",
      hull: "Timber delivered, not raised: the hammer stays to play.",
      blue: "Hole dug, purse filled: the offering stays to play.",
      rose: "Hole dug, dish cooked: the run stays to play.",
      white: "Hole dug, one vial in your bag: the taming stays to play.",
      queen: "Cold crater, her lights in the flow: feed and wake stay to play.",
      budget: "Books the budget appointment, due now.",
      evilSeen: "Rod reset: cast in the evil lake.",
      evilHaul: "Rod reset: the haul stays to play.",
      rebuild: "Every piece delivered, none raised: the hammer stays to play.",
      agree: "The quest is won: the mayor's summons stays to play (then the party, 25 s later).",
      fete: "The party starts now: the whole ceremony plays.",
      done: "Everything done; the medal.",
    }[k] || ""),
};
const STAR_EN = {
  title: "The Star Boat",
  net: {
    hostAway: "The host is in the background, some residents may slow down.",
  },
  farm: {
    mapImpact: (n) => `Impact ${n}`,
    mapImpactSeen: (n) => `Impact ${n} — searched`,
    seen: "This impact site has already been searched.",
    starPeek: "A little light shrinks into the crater whenever you look at it.",
    /* ⚠️ ZIP 479 — voir la note française : c'est une demi-minute depuis le 478. */
    tameSolo: "Turn your back and keep still. Alone, count half a minute.",
    tameDuo: "There are several of you on the farm. Ten seconds without looking will do.",
    material1: "Under the ash: a black plate, smooth only along the break.",
    material2: "It took the whole impact without passing the blow into the soil beneath.",
    material3: "Tap it and it rings clear, like a bell. Cool it down: it will make the ship's bell.",
    materialKeep: (n, total) => n < total
      ? "You keep the star plate. With a second one, the ship's bell can be cast."
      : "Both star plates are ready: they will become the ship's bell.",
  },
  /* ── LE PISTEUR. Une icône, des pastilles, UNE phrase. Jamais deux. */
  dig: {
    hint: "Stay still: you're scraping the ash away.",
    blocked: "The search stops: an announcement is on screen. Close it (Esc) to start again.",
    stopped: "You stood back up. The crater is still there.",
    titleStarLight: "A blue star.",
    titleStarWarm: "A pink star.",
    titleStarLure: "A white star.",
    titleMaterial: "A black plate.",
    titleEmpty: "Nothing.",
    bodyStarLight: "A small blue light huddles at the bottom the moment you look at it.",
    bodyStarWarm: "A small pink light. It does not shrink back: it sniffs towards you.",
    // hors-zip — see the FR block: she dives underground on the spot now, not sideways.
    bodyStarLure: "A small white light. It dives underground the moment you approach empty-handed.",
    bodyMaterial: "Under the ash: smooth only where it broke. The crust has set; the core still burns.",
    bodyEmpty: "Warm ash, glassed sand, and nothing inside. Not every light was hiding something.",
    /* ⚠️ ZIP 479 — voir la note française : l'overlay enseigne le geste, et il
       n'est pas le même selon la couleur. */
    nextStarLight: "It will not come out while anyone watches — and it is cold. Offer it blue light: 60 candies from the escape run, brought back since the fall.",
    nextStarWarm: "Quiet does nothing for this one. It comes to heat: cook something at the cauldron and carry it over before it goes cold.",
    nextStarLure: "It flees bare-handed. It needs a Star Essence: search the corners of the evil world, you'll find a pile of comet shards there — white and violet, glowing. Bring them with an amethyst to the cauldron to prepare it, then come back: with the vial, it will come on its own. Stay alert.",
    nextMaterial: "It has to cool all the way through before you can touch it.",
    nextEmpty: "One site fewer to rule out.",
    left: (n) => n > 0
      ? `${Nen(n)} crater${n > 1 ? "s" : ""} left to search on the farm.`
      : "All eight farm sites have been searched.",
  },
  hud: {
    /* ╔═══════════════════════════════════════════════════════════════════════
       ║ ZIP 449 — UNE PHRASE PAR OBJECTIF, PLUS UNE PAR CHAPITRE.
       ╚═══════════════════════════════════════════════════════════════════════
       ⚠️⚠️ CES CINQ PHRASES ÉTAIENT CLASSÉES PAR CHAPITRE, ET DEUX CHAPITRES SUR
       CINQ EN CONTIENNENT PLUSIEURS : le bandeau redisait « Find where the rest
       of it fell. » longtemps après qu'on ait sorti l'étoile du cratère. Elles
       sont maintenant classées par OBJECTIF et choisies par `Q.starGoalKey`,
       qui lit la même liste que le chevron.
       ⚠️ ET ELLES NOMMENT L'ENDROIT, C'EST TOUT LE CHANTIER (demande de
       Guillaume : « moins mystérieux, plus guidant, sinon le jeune public va
       abandonner »). La règle qu'on se donne : **une phrase de bandeau dit OÙ
       et QUOI, jamais pourquoi.** Le mystère reste entier dans les bulles et
       dans les scènes, qui sont l'endroit où il fait plaisir ; il ne coûte plus
       une demi-heure d'errance et un aller-retour en train pour rien.
       ⚠️⚠️ ELLES SONT COURTES PARCE QUE LE BANDEAU EST ÉTROIT, ET C'EST MESURÉ :
       520 px pour deux lignes de 12 px, l'icône et les pastilles déduites. Au
       delà, `text-overflow` les coupe **en silence** — la famille exacte du
       « canevas qui découpe ce qui dépasse » (§4 de CLAUDE.md). `verify-quete`
       compte les signes, comme il le fait déjà pour les titres de mini-jeu. */
    goal: {
      /* ⚠️ ZIP 454 — « west field » → « north field » : le sillon a déménagé loin
         des potagers (voir `STAR_FURROW_X/Y`). Une phrase de bandeau qui nomme un
         endroit doit nommer le BON, sinon elle envoie chercher ailleurs — et c'est
         le seul texte qu'un joueur perdu relit. */
      /* ╔═══════════════════════════════════════════════════════════════════
         ║ ZIP 455 — PLUS CLAIRES, ET ELLES DISENT LE GESTE.
         ╚═══════════════════════════════════════════════════════════════════
         ⚠️⚠️ DEMANDE DE GUILLAUME : « Les indications des étoiles guide ne doivent
         pas être trop évasives, je préfère qu'elles soient plus claires. Qu'on
         sache quoi faire. Genre trouver l'ingénieur par exemple. ouvrir le plan
         avec P etc. » La règle du 449 (« OÙ et QUOI, jamais pourquoi ») tenait ;
         il lui manquait le troisième terme, **COMMENT** — la touche à presser.
         ⚠️ ET C'EST GRATUIT EN MYSTÈRE : ce que ces phrases disent est ce que le
         joueur ferait de toute façon, dix minutes plus tard, en tâtonnant. Le
         mystère du chantier n'est pas « quelle touche », il est « qu'est-ce que
         c'est » — et ça, aucune de ces phrases ne le dit.
         ⚠️ LE PLAFOND DE 80 SIGNES N'A PAS BOUGÉ : le bandeau rabote en silence
         (449), donc c'est le TEXTE qui tient la contrainte, jamais la coupe. */
      farmImpacts: "Eight impacts lie on both riverbanks. Open the map and search them.",
      /* ⚠️ ZIP 475 — voir la note française : un trou déjà fouillé n'a plus
         « fouille-les » à dire, qu'il attende un apprivoisement ou un
         refroidissement. */
      /* ⚠️ ZIP 479 — voir la note française : sept phrases pour deux étoiles, une
         par ÉTAT, parce qu'elles ne font plus le même geste. */
      farmImpactLight: "It wants blue light. Cross the evil world to find it.",
      farmImpactLightPay: "You have its light. Go and offer it at the hole (E).",
      farmImpactTame: "A star is hiding in that dug-up hole. Turn your back and wait.",
      farmImpactWarm: "The pink one comes to heat. Cook it a dish at the cauldron (E).",
      farmImpactSimmer: "It is simmering. Do not wander off, it will be ready soon.",
      farmImpactTake: "The dish is ready at the cauldron. Take it (E) and get going.",
      farmImpactCarry: "Carry the dish to its crater before it goes cold (E).",
      farmImpactLure: "It flees bare-handed. Brew a Star Essence at the cauldron (E).",
      // hors-zip — see the FR block: no "(E)", the gesture is a plain hold, not a keypress.
      farmImpactLureGive: "You have the Star Essence. Go near the white hole — she will come on her own.",
      farmImpactCool: "The black plate is cooling. Examine it here (E) to continue.",
      // hors-zip — see the FR block: no more "the star insists", and a concrete
      // suggestion instead of vague "keep busy"; two lines, one for before the
      // train, one for a player already there (see starGoalKey, quete.js).
      townWait: "Take the train to Valley Town. Stay active for 2 min: walk or interact.",
      townWaitThere: "Stay active in Valley Town for 2 min: walk, explore, or interact.",
      craterHot: "East of Valley Town the hole still burns. Wait for it to cool.",
      /* ⚠️ ZIP 479 — voir la note française : le fond du trou est l'endroit où le
         nouveau geste ne marche pas, ce texte y envoyait. */
      /* 2026-09-02 (lot A) — see the FR block: three gestures, three lines. */
      craterFeed: "The queen has gone out. Bring her 80 lights from the escape run.",
      craterFeedPay: "You have her lights. Go and offer them at the crater rim (E).",
      craterWake: "Fed, but still asleep. Wake her to the beat of her heart (E).",
      crater:    "The crater has cooled. One on each rim, backs turned: it will rise.",
      craterAlone: "Nobody across from you? Plant your scarecrow on the far rim (E).",
      /* 2026-09-02 (lot A2) — see the FR block: neither line says where she is. */
      townShyAway: "One of her sisters hides in Valley Town. Take the train.",
      townShy: "Hat and sunglasses, between the square and the park. Watch the passers-by.",
      // 2026-09-03 (lot A3) — see the French note: no district, only a sign and a
      // resource. The green one is TRACKED, the hidden one is SPOTTED.
      townGreenAway: "The green one stayed in Valley Town. Take the train.",
      townGreen: "A plant stirring with no wind. Ask the queen for a hint (G).",
      townGreenLed: "The queen leads. E to stop, E to set off again.",
      /* ⚠️ ZIP 469 — voir la note française : sept objectifs partent avec le déchant. */
      /* ⚠️⚠️ ZIP 454 — LES DEUX OBJECTIFS DE LA CONSTRUCTION. Ils suivent la même
         règle que les huit autres — OÙ et QUOI, jamais pourquoi — et ils sont plus
         courts que la moyenne parce qu'ils portent un NOM PROPRE, qui ne se coupe
         pas sans devenir illisible (le bandeau rabote en silence, 449). */
      // 2026-09-03 (lot C) — see the French note: takes priority over the shipyard chain until found.
      evilSeek: "A light is fading at the bottom of the evil lake. Go look.",
      engineer:       "Ask the town hall for a naval engineer (E).",
      engineerTravel: "Kerguélen has been notified. He'll reach Valley Town shortly.",
      engineerWork:   "Kerguélen is drawing by the pier. He'll hand over his plans soon.",
      mayor:          "The shipyard starts with the mayor: ask for an audience (town hall).",
      mayorBooked:    "Audience booked: go up to the mayor's office on time (town hall).",
      /* ⚠️ ZIP 475 — voir la note française : la commande passe par le menu
         Employés, pas par un lieu. */
      timberOrder:    "Order the pieces from Tristan (Employees menu). He can run all five.",
      timberWait:     "Tristan is sawing. The timber goes to the lake slipway, Valley Town.",
      timberRaise:    "A piece is waiting on the lake slipway. Go raise it (E).",
      // AUTORITÉ 2026-09-12 mirror — see the FR block for context.
      kerguelenBack:   "Go see Kerguélen at the shipyard dock (E).",
      vandalChaseTown: "Someone's fleeing toward the station — look around!",
      vandalChaseFarm: "He made it to the farm. Where did he go?",
      vandalEscaped:   "He gave us the slip… But who is this vandal?",
      // 2026-09-13 mirror — the prelude before the rain, and the seventh sister's two gestures.
      yardGrow:  "Hull and rudder are in. Recruit Eduardo, Tristan and some artisans.",
      yardCalm:  "Hull and rudder are in. Let a few days go by.",
      warnRead:  "The observatory posted a notice on the Valley Town news board.",
      warnWait:  "An asteroid shower is due tonight or the next. The valley waits.",
      evilHaul:   "Cast at the glow in the lake, haul her ashore. Let's hope your rod holds…",
      evilRodProtect: "Your rod didn't hold. Protect it at the cauldron, then come back and cast.",
      evilRevive: "Carry the seventh star to the farm, set her down, revive her (E).",
      budget:       "The shipyard is wrecked. It needs a budget: ask the mayor for an audience.",
      budgetBooked: "Budget appointment booked: go up to the mayor's office at the set time.",
      rebuildOrder: "Restart the pieces with Tristan: pay, or wait for the funds (Staff).",
      rebuildWait:  "The funds are coming. Help Tristan at the saw to speed up (Staff).",
      // D11 — the epilogue's three steps. 80-character ceiling, held by the text.
      finaleSummon: "The mayor wants to see you. Head up to their office and press E.",
      finaleWait: "The ship's party is being set up on the quay.",
      finaleGo: "Everyone is waiting on the quay: give the signal (E).",
    },
    // Chevron fallback while the cauldron hasn't been picked up yet — see the
    // FR block for why this one line is allowed to run past the usual 80-char cap.
    cauldronPassage: "Search the cursed forest: a magic cauldron is hidden there. Stay on your guard.",
    candyCount: (have, need) => `(${have}/${need} 🍬)`,
    pipsImpacts: (n, total) => `Farm craters searched: ${n} of ${total}`,
    pipsShip: (n, total) => `Ship pieces in place: ${n} of ${total}`,
    // hors-zip — tooltip for the clickable chapter-1 pips, see the FR block.
    focusTip: (mine, shared) => (mine ? "Your personal target — click again to clear it" : "Aim for this hole first, without waiting on the others")
      + (shared ? " · a friend is aiming for the same one" : ""),
    // hors-zip — the multiplayer toast that announces the clickable pips, see the FR block.
    focusHint: "There's more than one of you. Click a dot to pick a hole of your own.",
    // The big meteor's countdown — host-side only, see the FR block for why.
    townFallCountdown: (mmss) => `Impact in ${mmss} of activity in town.`,
    /* Le rappel de reprise. ⚠️ UNE FOIS PAR SESSION, jamais deux — un « où en
       étions-nous » qui revient à chaque écran est une notification. */
    againTitle: "Your next step",
    againClose: "Resume the quest",
    again: (n, total, stars) => (n <= 0
      ? `None of the ship's ${nen(total)} parts has been installed yet.`
      : `${nen(n)} of the ship's ${nen(total)} parts ${n === 1 ? "is" : "are"} installed.`)
      + (stars ? " The stars are still with you." : ""),
  },
  /* ╔═══════════════════════════════════════════════════════════════════════════
     ║ ZIP 449 — LE FAMILIER QUI MÈNE. Trois lignes, pas une de plus.
     ╚═══════════════════════════════════════════════════════════════════════════
     ⚠️ IL NE PARLE PAS, ET C'EST TOUT L'INTÉRÊT (voir la note de `STAR_GUIDE_*`
     dans `quete.js`) : le thème de la quête est le secret, et un guide muet le
     garde. Ces phrases décrivent donc ce qu'on VOIT l'animal faire — elles ne
     sont jamais dans sa bouche.
     ⚠️ `offer` EST LE DÉPART SPONTANÉ, et il se lit comme une gentillesse plutôt
     que comme un aveu d'échec : le jeu ne dit jamais « tu es perdu ». */
  /* Voir la note de `frame` côté français : indexé par la clé d'objectif, jamais
     par le chapitre, et une clé sans phrase est un silence voulu. */
  frame: {
    farmImpacts:        "They fell with me. I can feel them under the soil, but not which is where.",
    farmImpactTame:     "That one is shyer than I am. Act as if you did not know it was there.",
    farmImpactLight:    "The blue it wants does not grow here. You will have to go down and fetch it.",
    farmImpactSimmer:   "It smells of hot sugar. She will come.",
    farmImpactCarry:    "Go quickly, it is cooling.",
    farmImpactLure:     "It is afraid of your hands. It needs something that shines brighter.",
    farmImpactCool:     "That is not one of us — that is sky metal. That can be worked.",
    craterHot:          "She is still inside. Let the hole cool down.",
    /* 2026-09-02 (lot A) — see the FR block: the little star explains that the
       light carried to the big one is her own. */
    craterFeed:         "She is empty. What she wants is my own light — go down and fetch it.",
    craterFeedPay:      "You are carrying a piece of me. Pour it at the rim; she will know.",
    craterWake:         "She has fuel, but nothing beats. Strike with her heart, no faster.",
    crater:             "That one led us here. She is the one who knows where we are going.",
    craterAlone:        "One back will not be enough for her. Find her someone — or something that looks like one.",
    /* 2026-09-02 (lot A2) — see the FR block: the queen is the one who tells you. */
    townShyAway:        "One of my sisters went down to the town. She does not want to be seen.",
    townShy:            "She thinks a hat is enough to hide her. Look for whoever does not move like the others.",
    // 2026-09-03 (lot A3) — the queen names the sign, never the place.
    townGreenAway:      "The green one took the colour of leaves. I only feel her past the rails.",
    townGreen:          "She is green, so she believes a bush makes her invisible. A bush stirring with no wind is her.",
    townGreenLed:       "I will go first. Stay behind me, and watch the plants.",
    townWait:           "It happens on the other side of the rails now.",
    townWaitThere:      "Stay close to me. Nobody here can see me.",
    // 2026-09-03 (lot C) — Guillaume's exact wording, translated. See the French note.
    evilSeek:           "The seventh star has lost nearly all her light. She is trapped in a liquid that is corrupting her; she is fading. Find her.",
    /* Voir la note côté français : au chapitre 3, chaque line brings it back to
       the boat. She names the next step in her own way; she does not muse. */
    engineer:           "We need plans before we need planks. Go and fetch the engineer.",
    engineerTravel:     "He is coming. Without his plans your timber is only timber.",
    engineerWork:       "He is drawing the hull. When he is done we will know what to ask Tristan for.",
    mayor:              "The slipway is on his quay: without his signature nobody raises anything on it. And do not tell him about me.",
    timberOrder:        "Tristan can make every piece — he needs wood, and a reason.",
    timberWait:         "He is sawing. Every stroke is one less piece of boat to wait for.",
    timberRaise:        "It has arrived. Raise it yourself.",
  },
  guide: {
    go: "The queen star takes the lead. Follow its light.",
    offer: "The queen star drifts away from the group. It wants to show you the way.",
    stop: "The queen star returns to the constellation.",
    arrived: "The queen star stops here. The rest is yours.",
    none: "Nothing to look for right now.",
    noQueen: "The large yellow star is not with you yet.",
  },
  /* ── LES CARTES DE CHAPITRE. Le seul endroit du chantier où le jeu prend
     l'écran entier pour dire un titre. */
  chapter: {
    field:  "Chapter One — The Eight Impacts",
    crater: "Chapter Two — The Crater",
    build:  "Chapter Three — The Slipway",
    end:    "The Star Boat",
  },
  win: {
    mayor:    { title: "Congratulations!", sub: "The mayor supports your project." },
    engineer: { title: "The plans are ready!", sub: "Kerguélen has drawn up the ship." },
    budget: { title: "Budget voted!", sub: "The town hall funds part of the rebuild." },
  },
  /* ── LA CHUTE. Personne d'autre ne la commente : c'est le thème (§3 de
     QUETE.md). Le silence de la ville EST la première chose étrange. */
  fall: {
    agency: "The National Astronomy Agency predicted eight sites across the farm.",
    first: "First impact. One site out of eight.",
    chain: "Two more fragments fall one after the other.",
    aftershocks: "Five more tremors, farther away. Eight sites remain to explore.",
    /* ⚠️⚠️ ZIP 448 — « west to east » ÉTAIT FAUX, ET ÇA S'EST VU À L'ÉCRAN AVANT
       DE SE VOIR ICI : la comète descend d'EST EN OUEST (le sillon est plus
       profond à son bout ouest, c'est là que la course s'arrête, et les deux
       modèles de Guillaume la montrent arrivant du haut-droite). Le texte disait
       donc le contraire de l'image, sous l'image. Un texte n'est pas un décor :
       il AFFIRME, et une affirmation fausse coûte plus cher qu'un dessin
       approximatif. */
    line1: "The sky tears open, east to west.",
    line2: "This time, it is not a fragment.",
    line3: "Every bird in the valley goes up at once.",
    quiet: "Everyone saw the stone fall. Nobody will ever see what was inside it.",
    /* ⚠️⚠️ ZIP 458 — voir la note française : ce qui tombe dans le champ n'est
       qu'un éclat, et le gros est passé au-dessus, vers Valley Town. */
  },
  /* ╔═══════════════════════════════════════════════════════════════════════════
     ║ ZIP 455 — LE TAMPON. LA PIERRE EST PUBLIQUE, L'ÉTOILE RESTE SECRÈTE.
     ╚═══════════════════════════════════════════════════════════════════════════
     ⚠️⚠️⚠️ LA RÈGLE D'ÉCRITURE DE CE BLOC EST LA SEULE CHOSE À EN RETENIR, ET
     `verify-quete` LA TIENT : **aucune de ces phrases ne peut nommer l'étoile, ni
     dire où aller, ni dire quoi faire.** Les habitants parlent d'un CAILLOU
     annoncé par des astronomes ; ils ne savent rien d'autre, et ils ne sauront
     jamais rien d'autre. C'est ce qui permet à cette demande de coexister avec le
     thème du secret au lieu de le remplacer (voir l'en-tête de `quete.js`).
     ⚠️⚠️ LES `hint` SONT L'EXCEPTION QUI CONFIRME LA RÈGLE : ils annoncent une
     ÉTAPE À VENIR sans jamais dire qu'elle en est une. « Un ingénieur breton a
     posé ses valises » est un ragot de village ; il se trouve qu'il sera vrai. Un
     joueur qui a écouté a une minute d'avance, un joueur qui n'a rien écouté ne
     perd rien — c'est très exactement ce qu'on veut d'un indice, et c'est ce qui
     sépare un tampon JOUABLE d'un tampon décoratif.
     ⚠️ ET ILS SONT FIGÉS PAR PNJ (`starNerveSay`) : le même habitant redit
     toujours la même chose, donc on peut retourner le voir. Un tirage à chaque
     approche aurait fait une machine à phrases dont personne ne retient rien. */
  warn: {
    boardNewTitle: "☄ A new notice is posted",
    boardNewBody: "Astronomers are announcing a shower of asteroids over the valley, tonight or the next.",
    boardNewCta: "Read the notice",
    cardTitle: "The Panic",
    cardSub: "The astronomers have warned us. The valley is watching the sky, uneasy.",
    chat: "The astronomers have warned the valley: a shower of asteroids, tonight or the next.",
    boardTitle: "OBSERVATORY NOTICE",
    boardBody: "A shower of asteroids is expected over the valley. The risk is judged HIGH. Bring your animals in. Do not stand under tall trees. Do not look straight at the light.",
    rumor: [
      "The astronomers wrote to the town hall. They're frightened too.",
      "A shower of asteroids. That's the word they used. A shower.",
      "I brought the animals in two hours early. You never know.",
      "They say it might pass us by. Might.",
      "I can't sleep any more. I watch the sky all night.",
      "The mayor says stay calm. He doesn't look calm.",
      "Last night, far away, there was a noise. Nobody saw anything.",
      "And if it lands on the fields? We start again, that's all.",
    ],
    hint: [
      "They say a brilliant engineer from Brittany has moved into Valley Town.",
      "I saw odd stars in the sky, the nights before. They were moving.",
      "My grandfather watered stones fallen from the sky. They hardened black.",
      "The lake slipway hasn't seen a keel in twenty years. It's still waiting.",
      "Tristan says he could build a boat. Nobody has ever asked him.",
      "When a burning stone lands in sand, the sand turns to green glass.",
    ],
  },
  /* ── ÉTAPE 1 : LE CHAMP. */
  /* ⚠️⚠️ ZIP 457 — voir la note française : `tooHot`/`got` disent maintenant
     pourquoi on refroidit (une proue increvable, pas un mystère gratuit), et
     `east` dit clairement où aller tout en plantant le futur navigateur. */
  s1: {
    coolTitle: "Cool it down",
    /* ⚠️⚠️ ZIP 449 — LES CONSIGNES DISENT LE BUT, PAS SEULEMENT LE GESTE
       (demande de Guillaume). Celle-ci savait déjà dire « à petits coups » ;
       elle ne disait pas ce qu'on VISE, c'est-à-dire la bande. Un joueur qui ne
       sait pas qu'il y a une cible à tenir croit qu'il faut vider l'arrosoir.
       ⚠️ ET AUCUNE NE NOMME UNE TOUCHE, décision de Guillaume : le reste du jeu
       n'écrit jamais ses commandes, et une consigne qui le ferait ici sonnerait
       comme un didacticiel collé sur un conte. */
    coolHint: "Keep the glow inside the mark. Pour in short bursts — a long one cracks it.",
    coolCrack: "Crack. Start again, gentler.",
    /* ⚠️⚠️ ZIP 478 — voir la note française : deux façons de perdre, deux phrases. */
    coolBurn: "It flares back to white: you're not pouring enough. Pour more often.",
    coolMiss: "The round ended outside the mark. Finish the descent inside the ring.",
    coolWin: "The white goes orange, then red, then blue. It stops hissing.",
    got: "The black plate and Tristan's timber now form a hull able to take an immense impact.",
  },
  /* ── ÉTAPE 2 : LE CRATÈRE. */
  s2: {
    /* ⚠️ ZIP 446 — LE CRATÈRE FUME AVANT DE RENDRE QUOI QUE CE SOIT. La phrase
       doit dire les DEUX choses en une ligne : rien à faire, et ça va passer.
       Une phrase qui ne dirait que « trop chaud » enverrait chercher un seau. */
    tooHot: "The hole is still smoking. Whatever is down there won't come up yet.",
    empty: "The crater is empty. Warm sand, turned to green glass.",
    peek: "Something moves at the edge of your eye. You look. It's gone.",
    calmHint: "It won't come out while it's being watched.",
    /* ⚠️ ZIP 456 — voir la note en face, côté français : les quatre états de la
       posture, dits au-dessus du joueur pendant qu'il les tient. */
    calmIn: "Climb down to the bottom.",
    calmNear: "Get closer to the impact.",
    calmStill: "Stop moving.",
    calmTurn: "Turn your back on it.",
    calmHold: "Something is climbing up behind you.",
    calmBoth: "Both of you. Backs turned. Don't move.",
    calmSolo: "Alone, this takes a while. Stay turned around.",
    /* ⚠️ ZIP 479 — voir la note française : les trois états propres à la reine, et
       les quatre autres réutilisent les phrases de la posture. */
    queenAlone: "Someone has to stand across. A player — or a scarecrow.",
    queenEdge: "Not at the bottom: climb back up to the rim.",
    queenSide: "Same side, and it sees you both. Go to the far rim.",
    lightShort: (have, need) => `You need ${nen(need)} brought back since the fall. You have ${nen(have)}.`,
    lightGiven: "Blue light pools at the bottom of the hole. Now turn around.",
    /* 2026-09-02 (lot A) — see the FR block: one line per gesture, because the
       queen still needs waking where the blue one only needed a turned back. */
    queenFed: "The lights pour into her. She has fuel now — but nothing beats yet.",
    wokeHer: "One beat. Then another. She opens her eyes, and she is yellow.",
    wakeHint: "Strike (E or Space) when the ring meets the mark. Hammering makes her sink back.",
    dishCook: "The cauldron heats up. It smells of something no book ever wrote down.",
    dishSimmer: "It is simmering.",
    dishReady: "It is ready, and steaming.",
    dishTaken: "You are carrying the dish. It cools with every step.",
    dishPass: (who) => `${who} takes the dish over. It is scalding again.`,
    dishCooling: "It is cooling. Pick up the pace.",
    dishCold: "The dish went cold. It did not even look up. Start again.",
    hideOnly: "It slips behind you and goes out. It only wants to exist for you.",
    /* 2026-09-03 (lot A3) — the queen's hints. Temperature and bearing are two
       sentences we assemble: five by eight would be forty lines to write, translate
       and keep in step, for information that carries two facts. */
    hintTemp: {
      burning: "She is here. Within arm's reach, and she has stopped moving.",
      hot: "Warm. She is very close — look for a plant that stirs.",
      warm: "Lukewarm. She is somewhere in this part of town.",
      cold: "Cold. You are looking far from her.",
      icy: "Freezing. You are at the other end of town.",
    },
    hintWay: { n: "to the north", ne: "to the north-east", e: "to the east", se: "to the south-east",
               s: "to the south", sw: "to the south-west", w: "to the west", nw: "to the north-west" },
    hintSay: (temp, way) => way ? `${temp} She is ${way}.` : temp,
    hintLeft: (n) => n > 0 ? `${n} hint${n > 1 ? "s" : ""} left.` : "That was the last hint. Ask again and I will lead you.",
    hintLead: "Then come. I will go ahead — E to stop, E to set off again.",
    hintAway: "She is not on this side of the rails. Go down to town first.",
    greenGot: "The bush parts on its own. She was there all along, green on green.",
    noScarecrow: "You need a scarecrow to plant. The shop sells them.",
    /* ⚠️ ZIP 459 — voir la note en face, côté français : les deux moitiés de
       l'effort, dites pendant qu'on le fournit. */
    slipHold: "You're sliding. Keep the same heading — he'll find a grip.",
    slipClimb: "He's holding on. Don't let go of the direction.",
    meet1: "This one is larger than the others. Its yellow light fills the crater.",
    meet2: "The little farm stars move toward it without hesitation.",
    meet3: "The queen star traces the outline of a finished ship in the dust, every sail set.",
    name: (n, total) => `Its boat broke when it fell. ${Nen(total)} pieces. It has ${nen(n)}.`,
  },
  /* ── ÉTAPE 3 : LE LAC. */
  ship: {
    got: (n, total) => `${Nen(n)} of ${nen(total)} pieces. The boat is growing.`,
    last: (n, total) => `${Nen(n)} of ${nen(total)} pieces. Only one piece left.`,
    bellStar: "🔔 The bell is cast from the two star plates. It rings clear on its cradle.",
  },
  /* ── voir la note française : le toast COMPTE, le ruban MONTRE. */
  ribbon: {
    kicker: "On the slipway",
    title: (name) => `${name} — in place`,
    last: "The boat is whole.",
  },
  end: {
    end1: "One by one, the seven stars leave the ship.",
    /* D11 — see the French note: the boat has already sailed by this point
       (the public inauguration just launched it), so the line names it
       instead of describing a launch that already happened off-screen. */
    end2: (name) => `Far out, “${name}” is already cutting through the dark water, every sail set.`,
    end3: "Together, they have guided us this far.",
    // D11 (d) — no resident ever names them; this is the scene's own narration.
    end4: "They join the Ewe, up above. They will guide the sailors who come after us.",
    /* ⚠️ ZIP 479 — voir la note française : la seule phrase qui nomme deux joueurs. */
    together: (names) => `What it was given, it was given by more than one pair of hands: ${names}.`,
  },
  plan: {
    hallIntro: "A shipwright? There's one left, yes. Célestin Kerguélen. He doesn't travel for nothing.",
    hallFee: (gold, crops, fish) => `His terms: ${nEn(gold)} gold, ${nEn(crops)} crops and ${nEn(fish)} fish. Paid up front.`,
    hallWhy: "He says a plan is paid all at once or not at all. He has never explained why.",
    hallSendBtn: "Send for the shipwright",
    /* ⚠️⚠️ ZIP 458 — voir la note française : la transaction se voit, se compose
       et se valide, et un refus dit QUOI et COMBIEN. */
    dealTitle: "The deal",
    dealAdd: "Add",
    dealAdded: "On the table",
    dealClear: "Take it all back",
    dealValidate: "Close the deal",
    dealGold: "Gold",
    dealCrops: "Crops",
    dealFish: "Fish",
    dealFromPurse: "common purse",
    dealFromBag: "your bag",
    dealFromBagPool: "your bag + common store",
    dealHave: (have, need) => `${nEn(Math.min(have, need))} / ${nEn(need)}`,
    dealShort: (n, what) => `${nEn(n)} ${what} short.`,
    dealReady: "Kerguélen counts it. It's all there.",
    dealNotReady: "He won't take half of it. Make it up, or come back later.",
    hallPoor: "You're short. He doesn't give credit.",
    hallSent: "It's sent. He'll take the first train.",
    hallTravel: (d) => `Kerguélen is on his way. He arrives in ${d}.`,
    hallWork: (d) => `Kerguélen is drawing, down on the shore. His plans will be ready in ${d}.`,
    hallReady: "Kerguélen handed over his plans and left.",
    engName: "Célestin Kerguélen",
    engRole: "naval architect",
    engHello: "Don't tell me anything. Show me the slipway and let me work.",
    engWork: (d) => `He measures, crosses out, starts again. ${d} to go.`,
    engBubble: "…and if the keel holds, the rest follows.",
    engDone: (total) => `There. ${Nen(total)} pieces, and what each one needs. Go and find yourself a good lumberjack.`,
    engGone: "He folded his sheets and left without looking back.",
    ready: "The plans are yours. Open them (P) to see the boat.",
    openBtn: "📐 The plan",
    panelTitle: (name) => name ? `📐 Building plans — ${name}` : "📐 Building plans for the ship",
    panelHint: (total) => `${Nen(total)} pieces. Their status comes straight from Tristan's orders and the slipway.`,
    panelAtLake: "Unfold it by the lake and the boat will stand on its slipway.",
    lakeToast: "You unfold the plan in front of the slipway. The whole boat draws itself in the air.",
    lakeClose: "You fold the plan away. The boat fades out.",
    none: "You have no plan. Nobody knows what this boat looked like.",
    part: (k) => ({
      hull: "Hull planking", rudder: "Rudder and tiller",
      mast: "The mast", sail: "The yard", bell: "The bell cradle",
    }[k] || k),
    plaqueTitle: (name) => name ? `⚓ Shipyard — ${name}` : "⚓ Valley Town shipyard",
    plaqueIntro: "A hand carved the names of the pieces to come, in the order the hull will take shape.",
    progressTitle: "Construction progress",
    progressPart: (k) => ({
      hull: "Hull", rudder: "Rudder", mast: "Mast", sail: "Sail", bell: "Bell",
    }[k] || k),
    progressState: (state) => ({
      done: "ASSEMBLED", ready: "TO BE RAISED", building: "BEING MADE",
      available: "TO ORDER", locked: "UPCOMING",
    }[state] || state),
    progressDetail: (state, detail) => state === "done" ? "In place on the slipway."
      : state === "ready" ? "Timber delivered; raise it on the slipway."
      : state === "building" ? `Tristan is working · ${detail}`
      : state === "available" ? detail
      : detail === "noPlan" ? "Plans required."
      : detail === "noMayor" ? "The mayor's approval is required."
      // 2026-09-13 mirror — the two locks of the two-halves shipyard, see starTimberBlock.
      : detail === "repair" ? "The shipyard is waiting for Kerguélen."
      : detail === "noBudget" ? "The budget is waiting for the mayor's approval."
      : detail === "hullFirst" ? "Later: Kerguélen first wants to see the hull hold the water."
      : detail === "hullBefore" ? "The rudder hangs on the hull: raise the hull first."
      : "This step is still locked.",
    /* ⚠️ AUDIT 2026-09-12 — LA MÊME RAISON, DITE EN TOAST. Le plan déplié
       explique déjà chaque verrou (`progressDetail`) ; l'invite de la cale en a
       besoin aussi depuis que le garde-fou du ciel se tient sur le MONTAGE
       (`Q.starRaiseBlock`). On la DÉRIVE au lieu d'écrire une seconde table de
       raisons, qui aurait divergé au premier verrou ajouté (§8 de CLAUDE.md). */
    blockWhy(d) { return this.progressDetail("locked", d); },
    progressNext: (part) => `Next visible change: ${part}.`,
    progressComplete: "Construction complete: every piece is on the slipway.",
    orderTitle: (name) => `🪵 ${name}'s workshop`,
    orderHint: "To order a piece, you saw it with him: each of you pulls in turn. He can run several at once.",
    orderSawing: "🪚 Tristan is on it",
    orderCost: (wood, d, extra) => `${wood} wood${extra ? ` · ${extra}` : ""} · ${d} of work`,
    extraName: (ex) => !ex ? "" :
      ex.kind === "stone" ? `${ex.n} stone`
      : ex.kind === "fish" ? `${ex.n} fish`
      : ex.kind === "product" ? `${ex.n} ${["eggs", "goat milk", "wool", "truffles", "milk"][ex.idx | 0] || "produce"}`
      : "",
    extraWhy: (ex) => !ex ? "" :
      ex.kind === "stone" ? "ballast, down in the hull"
      : ex.kind === "fish" ? "oil for the tiller"
      : (ex.idx | 0) === 2 ? "cloth for the sail"
      : "glue and varnish",
    orderPoorExtra: (n, what) => `${what} missing. ${n} in all, from the store or your bag.`,
    orderBtn: "Order it",
    orderSent: (part, d) => `${part}: Tristan gets to it. Ready in ${d}.`,
    /* ⚠️ ZIP 459 — voir la note en face, côté français : ce qu'il dit en recevant
       la commande, au-dessus de sa tête, et il nomme la pièce. */
    tristanGo: (part) => `${part}? You've got it. Starting right now.`,
    orderPoor: (wood) => `You need ${wood} wood in the stores. Fell some trees, or let him fell them.`,
    orderWait: (d) => `under way — ${d}`,
    orderDone: "✅ delivered",
    blockNoPlan: "🔒 You need the plans first",
    blockNoMayor: "🔒 The quay is public: you need the mayor's approval",
    blockRaise: "🔨 Delivered — go raise it on the slipway",
    blockRepair: "🔒 The shipyard is waiting for Kerguélen",
    blockNoBudget: "🔒 The budget is waiting for the mayor's approval",
    rebuildHint: (pct) => (pct > 0 ? `The town hall covers ${pct}% of the price. ` : "")
      + "Paying starts Tristan right away; waiting for the funds costs nothing, but it takes a while.",
    rebuildPay: (gold) => `💰 Pay ${gold} gold`,
    rebuildWaitBtn: (d) => `⏳ Wait for the funds (${d})`,
    rebuildPoor: (gold) => `You need ${gold} gold in the shared purse.`,
    orderWaitFund: (d) => `town hall funds — ${d}`,
    hurryBtn: (left, d) => `🪚 Help Tristan (${left}×) — ${d}`,
    hurryNone: "Tristan doesn't need more help on this piece.",
    hurryChat: (who, part, d) => `${who} helps Tristan at the saw: ${part}, ${d} saved.`,
    // AUTORITÉ 2026-09-12 (repasse) mirror — see the FR block for context.
    blockHullFirst: "🔒 Later: the hull must hold the water first",
    delivered: (part) => `${part} — the timber is on the slipway. All it needs is a hammer.`,
    raised: (part, who) => `${part} — ${who} just raised it. The boat is growing for real now.`,
    raiseTitle: (part) => `🔨 Raise ${String(part).charAt(0).toLowerCase()}${String(part).slice(1)}`,
    raiseSub: (n, total) => `blow ${n} of ${total}`,
    raiseHint: "Strike when the mallet crosses the bright band. A blow off the mark doesn't count.",
    raiseWin: "The piece is home. It won't move again.",
    raiseFail: "The timber slipped. Take it up again, calmly.",
    // AUTORITÉ 2026-09-12 (repasse) mirror — see the FR block for context.
    fixTitle: "🔨 Save the wreck, with Kerguélen",
    fixSub: (n, total) => `blow ${n} of ${total}`,
    fixHint: "Strike in rhythm with him: aim for the bright band, fast but true.",
    fixWin: "The wreck won't sink. Kerguélen breathes out — but everything has to be redone.",
    fixFail: "The mallet missed its mark. Kerguélen grits his teeth — again.",
    lastOne: "The last piece is in place. The boat is finished.",
    noTristan: "Nobody on the farm can work timber like that.",
    unbuilt: (n, total) => `The bell has answered, but the wood is short: ${n} pieces of ${total}.`,
  },
  /* ⚠️ See the French note: the four verdicts are KEYS in `scierie.js` because
     the host replays them, and an arbiter must not depend on a language. */
  saw: {
    title: (part) => `${part} — on the saw line`,
    him: (name) => `${name} sets the beam on the trestles and hands you the far grip.`,
    himSide: "him",
    usSide: "you",
    planks: (n, total) => `board ${Math.min(n + 1, total)} of ${total}`,
    broken: (n, max) => `${n} board${n > 1 ? "s" : ""} split of ${max}`,
    combo: (n) => `${n} strokes in a row`,
    stress: "What the board is taking",
    pull: "PULL",
    hint: "Pull when the blade reaches his side. Pulling while he pulls jams the blade.",
    quit: "← Leave it",
    flat: "The workshop will not draw on this machine, but the saw works: follow the blade on the track.",
    camHint: "Drag to look around · Space or click to pull",
    view: { poste: "\u{1FA9A} at the grip", face: "\u{1F464} across", atelier: "\u{1F3DA} the workshop" },
    verdict: {
      perfect: "PERFECT", good: "GOOD", weak: "SLACK", bind: "JAMMED!",
      dead: "", plank: "BOARD!", break: "IT SPLITS!",
    },
    grade: (n) => ["He will plane all of that again.", "That will do.", "Fine work.", "Workshop work."][n | 0] || "",
    stars: (n) => "★".repeat(n | 0) + "☆".repeat(3 - (n | 0)),
    win: (part, d) => `${part}: the timber is cut. Ready in ${d}.`,
    faster: (pct) => `Clean line: ${pct}% off the piece.`,
    slower: (pct) => `Ragged line: ${pct}% added.`,
    extraWood: (n) => `${n} wood lost in the split boards.`,
    lost: "Three boards split. The saw goes back on the wall — nothing was spent, you can try again.",
    quitToast: "You put the grip down. No order was placed.",
    timeoutToast: "Tristan wipes his brow: three minutes and the cut isn't done. Nothing is ordered, try again whenever you like.",
    refused: "The order was not recorded. Take the saw again.",
  },
  /* ⚠️ ZIP 453 — voir la note française : elles remplacent `voyagerDeparted` /
     `voyagerReturned` une fois la quête finie, donc zéro `send()` de plus. */
  sail: {
    away: (d) => `Eduardo takes the star boat out to sea. He wants to see what's on the other side (back in ${d}).`,
    back: (goods) => `The star boat is back. Eduardo brings: ${goods}.`,
  },
  // AUTORITÉ 2026-09-12 (repasse) mirror — see the FR block for context.
  vandal: {
    toast: "News from the shipyard: the ship was wrecked overnight — Kerguélen needs help, FAST, at the dock!",
    urgentBubble: "QUICK !! QUICK !! Come help me, the boat's going to sink !!",
    say1: "Kerguélen wipes his brow, still out of breath.",
    say2: "\"Thanks… we kept the keel from sinking. But the rest… someone smashed everything last night. Everything.\"",
    say3: "\"Dressed all in black, hood up. I didn't see their face. It all has to be rebuilt — and I don't know with what money.\"",
  },
  // 2026-09-13 (lot 1) — the shipyard offer: the town hall and Eduardo. Nothing about the sky before the observatory notice (see the FR block).
  yard: {
    title: "The Shipyard",
    boardTitle: "⚓ Town hall notice — reopening the port",
    boardBody: "The lake channel has been silted up for twenty years: no boat leaves Valley Town anymore. The town hall is looking into reopening the port and wants a farm to restart the shipyard on the old slipway.",
    boardCta: "Offer our farm",
    // 2026-09-16 — third door to the same offer, shown near the dock.
    dockTitle: "⚓ The old slipway",
    dockBody: "The lake channel has been silted up for twenty years. Restart the shipyard here, on this quay?",
    boardTaken: (who) => `⚓ Shipyard: entrusted to the farm (${who}).`,
    eduHook: "A boat of my own would change everything for my trips… Go take a look at the old quay, in town — you'll get an idea there.",
    eduTitle: "⚓ Eduardo's boat",
    eduMapBtn: "⚓ His boat project",
    eduShipLimit: (n) => `⛵ With his own ship, Eduardo can load up to ${n} of each good.`,
    eduYes: "⚓ We'll handle it",
    eduNo: "Not now",
    eduThanks: "\"Thank you. Start with the mayor: the slipway is on his quay.\"",
    chat: (who) => `${who} agreed to restart Valley Town's shipyard.`,
  },
  /* ── CE QUE LA VILLE GARDE. */
  devChat: (who, what) => `${who} touched the star quest: ${what}.`,
  trace: {
    dawnBell: "The old bell rings once at dawn. It always has, people say.",
    newStar: "There's a new star over the valley. Bright one. It came from the lake.",
    craterPool: "The crater cooled into a pool of green glass. It glows a little at night.",
  },
  /* ── LE MENU DÉVELOPPEUR. ⚠️ Il est en anglais lui aussi : c'est un outil, il
     ne se traduit pas, et le 442 le laissait déjà bilingue pour rien. */
  /* ── LES ANNONCES DE CHAT. ⚠️ SANS EMOJI EN TÊTE : `broadcastChat` en écrit
     déjà un, et le 442 a livré « 🔍 🔍 Joueur1 a trouvé… » sur six libellés
     avant qu'une séance à deux clients ne le montre. */
  chat: {
    start: "Something fell out of the sky.",
    found: (who, n, total) => `${who} found a piece. ${nen(n)} of ${nen(total)}.`,
    chapter: (t) => `${t}`,
    crater: (who) => `${who} tamed the queen star.`,
    // 2026-09-02 (lot A2) — see the FR block: the hunt ends for everyone.
    shySpotted: (who) => `${who} saw through the little star in the hat.`,
    // 2026-09-03 (lot A3) — same motivated exception as `shySpotted`: the hunt ends
    // for everyone, so the other player must not keep searching an empty district.
    greenTracked: (who) => `${who} flushed the little green star out of its bush.`,
    tamed: (who) => `${who} tamed a little star.`,
    /* ⚠️ ZIP 479 — voir la note française : le second joueur est nommé. */
    /* ⚠️ ZIP 479 — voir la note française : le chaudron se dit, l'offrande non. */
    cooking: (who) => `${who} puts something in the cauldron. It smells of star.`,
    craterBoth: (a, b) => `${a} and ${b} tamed the queen star, one on each rim.`,
    tamedBoth: (a, b) => `${a} and ${b} tamed a little star between them.`,
    dug: (who, left) => left > 0
      ? `${who} searched a crater. ${Nen(left)} left.`
      : `${who} searched the last crater on the farm.`,
    /* ⚠️ ZIP 453 — « The boat sailed » était faux : il restait à quai. */
    done: "The boat is finished. The star went home.",
    // D11 — the epilogue's three announcements, one per step reached.
  },
  finale: {
    summonToast: "The mayor sends word to come see them — nothing urgent, just to talk about the boat.",
    missing: (names) => `Not without everyone: still missing ${names}.`,
  },
  // 2026-11-08 — the ship's party (see the French table for the rules).
  fete: {
    hour: (h, m) => { const hh = ((h + 11) % 12) + 1; return `${hh}:${String(m).padStart(2, "0")} ${h < 12 || h >= 24 ? "am" : "pm"}`; },
    atHour: (when, tomorrow) => (tomorrow ? `Tomorrow evening, ${when}.` : `Tonight, ${when}.`),
    fixedToast: (when, tomorrow) => `🎉 The ship's party is set for ${tomorrow ? "tomorrow evening" : "tonight"}, ${when}. Meet on the quay!`,
    fixedChat: (when, tomorrow) => `The ship's party: ${tomorrow ? "tomorrow evening" : "tonight"}, ${when}, on the quay.`,
    postponedToast: (when, tomorrow) => `🌙 Nobody came to give the signal: the party is moved to ${tomorrow ? "tomorrow evening" : "this evening"}, ${when}.`,
    prepToast: "🔨 The workers are dressing the quay for the party.",
    readyToast: "🎉 The crowd is on the quay: they're only waiting for you!",
    startChat: (who) => `${who} gave the signal: the party begins!`,
    namedChat: (name) => `The ship is christened “${name}”.`,
    sunkChat: "Lightning sank the ship… Time to start over.",
    endChat: (name) => `“${name}” has dropped anchor in the bay. For good.`,
    voteNameTitle: "What will the ship be called?",
    voteVerdictTitle: "The crowd doesn't agree…",
    cardListen: "Listen to the crowd",
    cardKeep: "Keep the name",
    voted: (n, total) => `${n} of ${total} have chosen`,
    mine: "your pick",
    retry: "Start over",
    retryHint: "Back to the protest",
    speech: [
      "My friends! Tonight, Valley Town has a ship.",
      "It fell from the sky in pieces, one starry night…",
      "…and our farmers rebuilt it, piece by piece.",
      "Tristan's timber, Kerguélen's plans, and you!",
      "It only lacks one thing: a name!",
    ],
    voteName: "Well? What will you call it?",
    draw: "A tie! I'll draw lots…",
    announce: (name) => `I name you “${name}”!`,
    mayorBottle: "Fine, I'll do it!",
    contestMayor: "Hmm… the crowd doesn't look happy.",
    voteVerdict: "What do you decide?",
    rename: "The crowd has spoken: “La Belle Étoile” it is!",
    keep: "As you wish… Into the water it goes.",
    storm: "Oh dear… The sky is turning.",
    sunk: "… It sank.",
    held: "It held! Come back, everyone!",
    depart: "Cast off!",
    home: "There it is, home at last.",
    dance: ["What a party!", "Hooray!", "Come on, let's dance!", "Well done, farmers!", "Long live the ship!"],
    cheer: (name) => [`Long live “${name}”!`, "Hooray!", "Bravo!", "What a lovely name!", "Hip hip!", "Hooray!"],
    contest: ["What?!", "Is this a joke?", "A name like that, never!", "How embarrassing…",
              "You can't name a ship that!", "Give it a real name!", "Come on!", "No way!", "Poor ship…"],
    syco: ["Bravo! What a daring name!", "A magnificent choice, truly!", "I love it! So… original.", "The mayor is always right!"],
    leave: ["I'm going home.", "How embarrassing…", "Come along, kids."],
    sheepish: ["Well… it floats.", "We'll get used to it.", "It suits it, actually."],
    farewell: ["Fair winds!", "Goodbye!", "Come back soon!", "Safe sailing!", "Hooray!"],
  },
  // 2026-09-03 (lot C) — see the French note: two distinct voices, fired once
  // for the whole table on the e.evilFound transition (starWatch).
  evil: {
    trapped: "⭐ \"...Save me...\"",
    needRod: "You will need your rod — but the water holding her corrupts anything dipped in it.",
    missionTitle: "Objective",
    missionBody: "Find the seventh star.",
    rodArming: "The corrupted water seeps into your line...",
    rodBroken: "Your rod snapped in this cursed water.",
    rodStillBroken: "Your rod is broken here. Protect it before trying again.",
    rodNeedsProtect: "Next time it will need protecting: head for the cauldron.",
    rodProtected: "A purple and black coating covers your line. It will hold for ten minutes.",
    rodProtectExpired: "The protective coating has worn off.",
    rodMiss: "The line goes taut, then slack all at once — just debris, still.",
    cauldronRodTitle: "Protective coating",
    cauldronRodEffect: "Protects the rod, for ten minutes, from the water that corrupts it.",
    cauldronRodBtn: "Coat the rod",
    cauldronRodReady: (mmss) => `Your rod is protected for ${mmss} more.`,
    rodSlotTip: "Rod protected against the corrupted water.",
    hookToast: "Something bites hard — it's her! Hold on: her light keeps the creatures away.",
    haulHint: "Hold Space to pull. Release before the line snaps.",
    haulSlip: "She's pulling hard... you're losing ground!",
    haulWon: "You finally drag her onto the shore, out of the corrupted water.",
    pickedUp: "You hold her close, fragile, barely glowing.",
    placed: "You gently set her down.",
    revived: "Her heart beats again at last. The seventh sister is saved.",
  },
  /* ── LES INVITES, UNE SEULE CLÉ-FONCTION. ⚠️ Le préfixe `star:` est lu une
     fois, ici — six `if` répartis dans trois boucles de rendu finiraient par ne
     pas dire la même chose (c'est la convention posée par `enqPrompt` au 442,
     et c'est la seule chose de l'enquête qui survit telle quelle). */
  /* ⚠️ ZIP 479 — voir la note française. */
  cauldronBtn: "🍲 Cook the star's dish",
  prompt: (k) => ({
    impact: "E: search the crater",
    impactDig: "Searching…",
    impactSeen: "Site already searched",
    material: "E: examine the black matter",
    /* ⚠️ ZIP 479 — voir la note française : `dishWait` est un CONSTAT, pas une
       invite, donc il ne nomme aucune touche. */
    light: "E: offer it blue light",
    warm: "It is waiting for something warm (E: why?)",
    lure: "It flees without the vial (E: why?)",
    lureHave: "You have the vial: go near the hole, she will come (E)",
    cook: "E: cook the star's dish",
    dishWait: "Simmering…",
    dishTake: "E: take the steaming dish",
    dishPass: "E: take the dish over",
    dishGive: "E: give it the dish",
    evilPlace: "E: set her down",
    evilRevive: "E: revive her",
    effigy: "E: plant the scarecrow on the rim",
    tame: "Turn your back, stand still (E: why?)",
    /* ⚠️ ZIP 479 — voir la note française : deux bords, pas une posture solitaire. */
    crater: "One on each rim, backs turned (E: why?)",
    craterHot: "E: wait for it to cool",
    // 2026-09-02 (lot A) — two real keys, see the FR block.
    feed: "E: offer it the blue light",
    wake: "E: wake her",
    // 2026-09-02 (lot A2) — see the FR block: reading it means you already won the hunt.
    shy: "E: tell her you recognised her",
    // 2026-09-03 (lot A3) — it names the BUSH, not the star: that is what is in
    // front of the player. She has not been seen yet.
    track: "E: part the leaves",
    engineer: "E: talk to the shipwright",
    raise: "E: raise the piece on the slipway",
    // AUDIT 2026-09-12 — voir la note française : clé absente, masquée par le
    // repli `|| "E"` de cette table, trouvée en jeu.
    kerguelenVandal: "E: repair the hull with him",
    raiseWait: "This piece has to wait its turn (E: why?)",
    dock: "E: look at the old shipyard",
    plaque: "E: read the shipyard plaque",
    // D11 — see the French note: same discipline as `raiseWait` when D13 refuses.
    feteStart: "E: give the signal for the party",
    feteBottle: "E: break the bottle",
    finaleGather: "Some are missing (E: who?)",
  })[k] || "E",
};
/* ⚠️ LE MENU DÉVELOPPEUR EST LA MÊME TABLE DES DEUX CÔTÉS — pointée, jamais
   recopiée (voir la note au-dessus de `STAR_EN`). `verify-strings` apparie les
   clés : il voit `dev` des deux côtés, et il a raison, c'est le même objet. */

/* ═══════════════════════════════════════════════════════════════════════════
   ZIP 480 — LES TEXTES DE L'AUDIENCE, EN FRANÇAIS, UNE SEULE FOIS.
   ───────────────────────────────────────────────────────────────────────────
   ⚠️⚠️ CETTE TABLE EST DÉFINIE UNE FOIS ET RÉFÉRENCÉE PAR LES DEUX LANGUES,
   exactement comme `STAR_EN` l'a été au 444 (dans l'autre sens). C'est la façon
   la moins dangereuse de livrer une passe « français seulement » : la clé
   `maire` existe des deux côtés, `verify-strings` l'apparie, le jeu ne plante
   pas chez un anglophone, il n'existe qu'UN texte donc il ne peut pas diverger,
   et l'état « pas encore traduit » se voit d'un coup d'œil au lieu de se cacher
   dans deux cents lignes qui se ressemblent.
   ⚠️ LA TRADUCTION FUTURE : dupliquer cette table, la traduire, remplacer
   `maire: MAIRE_FR` par `maire: MAIRE_EN` dans le bloc `en`. Une ligne.

   ⚠️⚠️⚠️ AUCUN TIRET QUADRATIN DANS LE TEXTE FRANÇAIS (règle du site). Les
   répliques sont donc entre guillemets français, et la didascalie qui les
   précède est une phrase à part entière.

   ⚠️⚠️ LE TON, ET C'EST UNE CONSIGNE DE GUILLAUME : « si les arguments sont
   drôles c'est encore mieux, mais faut garder à l'esprit que le ton est celui
   d'une réunion avec un élu ». Le comique est donc TOUJOURS dans le fond et
   jamais dans la forme : personne ne fait de mot d'esprit, tout le monde est
   poli, et c'est la situation qui est drôle. Un maire qui dit « j'ai un tiroir
   entier de choses qu'on verrait le moment venu » ne plaisante pas ; c'est nous
   qui rions. La seule réplique franchement énorme de l'arbre (« Dites votre
   prix ») est aussi la seule qui mette fin à l'entretien sur-le-champ, et c'est
   voulu : on paie ce qu'on s'est permis.

   ⚠️ CHAQUE RÉPLIQUE A SA JUSTIFICATION (`tell`), SANS EXCEPTION. Demande de
   Guillaume : « toujours avoir une justification de la réaction du maire ». Le
   banc refuse une clé de réplique sans `tell` ; c'est ce qui empêche d'écrire
   une bonne vanne dont personne ne comprend pourquoi elle marche.
   ═══════════════════════════════════════════════════════════════════════════ */
const MAIRE_FR = {
  /* ── le cadre ──────────────────────────────────────────────────────────── */
  title: "Audience",
  gauge: "Adhésion",
  streakHold: "Il ne décroche plus.",
  streakGain: "Il finit vos phrases.",
  slip: "Vous venez de perdre la salle.",
  bare: "Vous n'avez rien à poser sur ce bureau.",
  audienceDay: "C'est son jour d'audience. Il est préparé, et il a le temps.",
  busyDay: "Ce n'est pas son jour d'audience. Vous le prenez entre deux dossiers.",
  race: (d) => `Élections municipales dans ${d} jours.`,
  triesAt: (n) => n === 1 ? "Vous êtes déjà venu une fois." : `Vous êtes déjà venu ${n} fois.`,

  /* ── ZIP 481 — LE RENDEZ-VOUS, L'HUMEUR, ET LA PORTE ─────────────────────
     ⚠️ LA SECRÉTAIRE NE DIT PAS UN NIVEAU DE DIFFICULTÉ, ELLE DIT CE QU'ELLE A
     VU. « Il a ri au téléphone tout à l'heure » et « difficulté : facile » sont
     la même information ; une seule des deux est une mairie. */
  mood: {
    great: "Très favorable",
    good:  "Favorable",
    mid:   "Moyenne",
    bad:   "Mauvaise",
    awful: "Très mauvaise",
  },
  moodSay: {
    great: "« Vous tombez bien. Il a ri au téléphone il y a dix minutes, ça n'arrive pas tous les jours. »",
    good:  "« Il est de bonne composition ce matin. Le conseil s'est bien passé. »",
    mid:   "« Comme d'habitude. Ni bien ni mal. Il vous écoutera. »",
    bad:   "« Je vous préviens : la dernière réunion s'est mal terminée. Il n'est pas commode. »",
    awful: "« Franchement, je ne vous le conseille pas. Mais c'est vous qui voyez. »",
  },
  moodSour: "« Ah. C'est vous. » Elle ne dit rien de plus, et note quelque chose.",
  clerkAsk: "🎩 Demander une audience au maire",
  bookedWhen: (mmss) => `Il vous reçoit dans ${mmss}.`,
  bookedNow: "C'est l'heure. Son bureau est à l'étage, au fond du couloir.",
  bookedStale: "Vous avez laissé passer l'heure. Il faudra en redemander une.",
  bookedBy: (n) => `${n} a rendez-vous avec le maire.`,
  blockedFor: (mmss) => `Il ne vous recevra pas avant ${mmss}. « Il a demandé à ne pas être dérangé. »`,
  doorNotYet: "Le maire n'est pas disponible. Prenez rendez-vous à l'accueil.",
  doorWait: (mmss) => `Vous avez rendez-vous dans ${mmss}. Revenez à l'heure dite.`,   // 2026-11-07 — audit M11 : on est déjà dans le bureau
  doorOther: (n) => `C'est ${n} qui a rendez-vous, pas vous.`,

  slam: "🚪 Se lever et claquer la porte",
  slamHint: "Vous ne pourrez plus le voir avant un quart d'heure, et il s'en souviendra.",

  /* ── la caméra, et c'est la seule chose du jeu qui s'explique en un mot ── */
  camHint: "Glissez pour regarder autour de vous · molette pour approcher",
  camSeat: "🪑 Ma chaise",
  camWide: "🖼️ La pièce",
  camDesk: "📄 Le bureau",

  /* ── le spectateur ────────────────────────────────────────────────────── */
  watch: (n) => `👀 Voir la scène de ${n}`,
  watching: (n) => `Vous regardez l'audience de ${n}.`,
  watchEnd: "L'audience est terminée.",
  watchLeave: "Fermer",
  watchNoSay: "Vous regardez. C'est lui qui parle.",

  /* ── les boutons ───────────────────────────────────────────────────────── */
  layPlans: "📐 Dérouler les plans sur le bureau",
  settle: "🤝 « Je crois qu'on s'est compris. »",
  settleHint: "Signer maintenant. Vous ne saurez jamais jusqu'où il serait allé.",
  leave: "Se lever et partir",
  /* ── 2026-09-13 (lot 2) — LE SECOND ENTRETIEN : LE BUDGET, APRÈS LE SACCAGE. ── */
  layPlansBudget: "📐 Déplier les plans chiffrés sur la liasse",
  budgetTopic: "Objet : le budget du chantier naval, après la chute et le saccage.",

  /* ── hors-zip — LA REPRISE, UNE FOIS PAR AUDIENCE. Demande de Guillaume :
     « si on déconne et on le vexe, permettre une seconde chance ». Offerte
     seulement sur une réponse qui casse quelque chose (`grade==="fault"`),
     avant qu'elle ne parte — décliner ne coûte rien, le budget ne se dépense
     qu'en la prenant. ── */
  redoOffer: "Vous avez contrarié le maire. Voulez-vous vous reprendre ?",
  redoYes: "↩️ Oui, je me reprends",
  redoNo: "Non, j'assume",

  /* ── les familles d'argument ───────────────────────────────────────────── */
  type: { money: "L'argent", risk: "La sûreté", town: "La ville", self: "Lui", heart: "Le fond" },

  /* ── les raisons, affichées à chaque coup ──────────────────────────────── */
  why: {
    "affinity+": (t) => `${t} : c'est son terrain. Il écoute autrement.`,
    "affinity-": (t) => `${t} : ce n'est pas son sujet, et ça s'entend.`,
    "race+": (d) => `Scrutin dans ${d} jours. Tout ce qui se verra pèse double.`,
    "race-": (d) => `Scrutin dans ${d} jours. Il ne veut surtout pas passer pour dépensier.`,
    again: "Deuxième fois de suite sur le même terrain. Il l'a remarqué, et il le montre.",
    slam: "Il ne vous recevra pas avant un quart d'heure, et il sera d'une humeur de chien.",
    heartAgain: "On ne se confie qu'une fois. La seconde, c'est un procédé.",
    burnt: "Il vous a déjà entendu dire ça, la dernière fois.",
    bareRisk: "Sans un plan sur la table, la sûreté n'est qu'une opinion.",
    plansNow: "Vous déroulez les plans à la seconde où il demandait à voir. Il se penche.",
    plansLate: "Il jette un œil au rouleau et ne le déroule pas. Ce n'était pas la question.",
  },

  /* ── ce qu'il demande ──────────────────────────────────────────────────── */
  ask: {
    m1: "Il ne lève pas les yeux tout de suite. Il finit sa ligne, repose son stylo, se cale en arrière. « Vous êtes le fermier du nord. On m'a annoncé un quart d'heure. Je vous écoute. »",
    m2: "« Avant qu'on aille plus loin. Pourquoi vous ? Pourquoi pas un armateur, un chantier, quelqu'un dont c'est le métier ? »",
    m3: "Du bout de l'index, il tapote la pile de dossiers ficelés posée à sa droite. « Un navire. Bien. Vous voyez ce tas ? C'est l'entretien du pont sud. On le repousse depuis deux ans, faute de six mille. Alors dites-moi qui paie le vôtre, et dites-le vite. »",
    m4: "« Admettons. Et après ? Un bateau, ça se répare, ça se cale, ça se garde, et ça se paie encore quand ça ne sert plus. Vous comptez laisser ça sur mon quai et rentrer chez vous ? »",
    m5: "« Qu'est-ce que vous voulez construire, au juste ? Une barque ? Un chalutier ? Vous me parlez d'un navire depuis dix minutes et je ne sais toujours pas de quoi il s'agit. »",
    /* 2026-11-07 — audit G3 : le joueur ne connaît pas encore Kerguélen au premier entretien (les plans viennent APRÈS la
       signature) ; c'est le maire qui le SUGGÈRE, et deux répliques sur trois ne supposent plus qu'on l'a rencontré. */
    m6: "Il repose son stylo pour de bon. « Un navire, ça se dessine avant de se construire. Il y a un architecte naval en ville, Célestin Kerguélen. Celui-là ne se dérange pas pour rien. Vous comptez aller le voir ? »",
    m7: "Il tapote le sous-main, deux fois, du plat de la main. « Et si ça coule ? Qui signe, en bas de la page ? »",
    m8: "« Le quai est public. Vous savez ce que ça veut dire ? Que si quelqu'un se casse une jambe sur vos madriers, c'est la commune qui paie l'avocat. »",
    m9: "« Et qui va le mener en mer, votre navire ? Vous ? »",
    m10: "« Bon. Admettons que je signe. Qu'est-ce que la ville y gagne, elle ? »",
    m11: "Il ne sourit pas. « Et moi ? Vous n'avez pas fait la route pour le bien de Valley Town. Qu'est-ce que vous voulez de moi, exactement ? »",
    m12: "Il se lève, va à la fenêtre, et reste là, dos à vous. « Vous voyez le quai, d'ici ? »",
    /* 2026-09-13 (lot 2) — le budget. La liasse du cratère a pris la place du pont sud. */
    b1: "Il ne vous fait pas asseoir tout de suite. Sur le bureau, à la place du dossier du pont sud, une liasse neuve, ficelée de rouge, tamponnée CRATÈRE EST. « Vous revenez pour votre bateau. Moi, j'ai un trou de trente mètres à reboucher à l'entrée de ma ville. »",
    b2: "Il fait glisser la liasse vers vous, sans la lâcher. « Voirie, conduites d'eau, la fontaine fêlée, les vitres du beffroi. Trente et un mille. Et vous voulez que la commune rachète des planches ? »",
    b3: "« Kerguélen m'a écrit. Un saboteur, sur un quai municipal, en pleine nuit. Si je remets de l'argent là-dessus, qui me dit qu'il ne reviendra pas ? »",
    b4: "Il se frotte les yeux. « Et vous ne savez toujours pas qui c'est. »",
    b5: "Il déplie une vieille carte de la vallée sur la liasse, un doigt sur la passe ensablée. « Rouvrir le port. C'était votre argument, la première fois. Il tient encore, après tout ça ? »",
    b6: "« Imaginons que je trouve une part. Laquelle ? La moitié ? Le quart ? Vous savez ce que pèse un quart, en conseil municipal, l'année d'un cratère ? »",
    b7: "Il va à la fenêtre. À l'est, les échafaudages du cratère dépassent des toits. « Les gens me demandent de reboucher le trou. Personne ne me demande un bateau. »",
    b8: "Il revient s'asseoir, prend son stylo, et ne signe pas encore. « Si je fais ça, je veux quelque chose en échange. »",
  },

  /* ── la phrase que le maire élu ajoute, et lui seul ────────────────────── */
  tint: {
    m2: {
      vasseur:   "Elle regarde vos mains avant de regarder votre visage. « Bon. »",
      lantier:   "« Le nord. Vous passez par le pont est, alors. Il tient toujours ? »",
      bonnefoy:  "Elle ouvre un registre, y note quelque chose, le referme. « Bien. »",
      delaunay:  "« Le nord. Vous descendez au lac, quelquefois ? »",
      toussaint: "« La ferme Vallée. Nous avons des relevés de chez vous qui datent de 1890. Personne ne les a jamais demandés. »",
    },
    m7: {
      vasseur:   "« J'ai signé pour un fossé de drainage, il y a vingt ans. Il a emporté trois hectares. J'y pense tous les matins. »",
      lantier:   "« J'ai fait construire deux ponts. Le premier, je l'ai signé sans le lire. »",
      bonnefoy:  "« Ma signature engage la commune. C'est écrit dans le code, pas dans ma tête. »",
      delaunay:  "« Il y a eu un noyé sur ce lac il y a onze ans. Vous ne le savez pas. Moi, si. »",
      toussaint: "« Tout est archivé, vous savez. Les bonnes décisions et les autres. Surtout les autres. »",
    },
    m12: {
      vasseur:   "« Mon père y a débarqué des betteraves pendant quarante ans. Il n'y a plus de betteraves. »",
      lantier:   "« Je l'ai fait repaver en première année. Vingt-deux mille. Pour quatre barques. »",
      bonnefoy:  "« Il figure à l'inventaire comme équipement portuaire. Il n'y a pas de port. »",
      delaunay:  "« Quand j'étais petite, il y avait des voiles. Trois, quatre. Plus maintenant. »",
      toussaint: "« Il existe une photo de 1911 aux archives. On y voit un mât. Un seul, mais un mât. »",
    },
    b7: {
      vasseur:   "« Mon père disait qu'un village qui ne regarde que ses trous finit par tomber dedans. »",
      lantier:   "« J'ai reconstruit deux ponts après la crue de 98. On m'a remercié pour le premier. Personne ne se souvient du second. »",
      bonnefoy:  "« Le cratère est au budget. Le bateau, lui, n'est nulle part. Un budget, c'est ce qu'on choisit de voir. »",
      delaunay:  "« Ma mère a vu la dernière voile quitter le lac. Elle ne m'a jamais dit où elle allait. »",
      toussaint: "« Il y a aux archives une lettre de 1911 qui demande un bateau pour le lac. Elle n'a jamais reçu de réponse. »",
    },
  },

  /* ── ce qu'on répond ───────────────────────────────────────────────────── */
  say: {
    m1a: "« Je viens vous proposer un chantier. Pas vous demander une faveur. »",
    m1b: "« Honnêtement, je ne sais pas par où commencer. Il faudrait que je vous montre. »",
    m1c: "« Un quart d'heure ? J'ai fait deux heures de route pour venir vous voir. »",

    m2a: "« Parce que personne d'autre ne l'a proposé. Vous en avez vu passer beaucoup, des armateurs, ces dix dernières années ? »",
    m2b: "« Parce que j'ai le bois, les bras et le temps. C'est déjà plus que ce qu'a la commune. »",
    m2c: "« Parce que vous n'avez personne d'autre sous la main. »",

    m3a:  "« J'ai déjà payé. Vingt-quatre mille à Kerguélen, de ma poche. Le reste, c'est du bois et des bras. »",
    m3a0: "« Moi. Je n'ai pas encore le chiffre exact, mais la commune ne sortira pas un centime. »",
    m3b:  "« Votre pont sud tiendra bien deux ans de plus. Le mien, non. »",
    m3c:  "« Moi. Tout. La commune ne sortira pas un sou, jamais. »",

    m4a: "« Il ne restera pas sur votre quai. Il part. C'est même toute l'idée. »",
    m4b: "« Je l'entretiendrai. Vous pouvez l'écrire dans l'arrêté. »",
    m4c: "« On verra ça le moment venu. »",

    m5a:  "« Trente-deux pieds, coque de chêne, gréement aurique. Tout est chiffré, planche par planche. »",
    m5a0: "« Quelque chose capable de sortir du lac. C'est la seule chose qui compte. »",
    m5b:  "« Quelque chose qui tienne la mer. Je ne sais pas mieux le dire. »",
    m5c:  "« Ça, c'est mon affaire. Vous, vous signez. »",

    m6a:  "« Non. Il ne se dérange pas pour rien. Il s'est dérangé. »",
    m6a0: "« C'est à lui que je compte m'adresser. »",
    m6b:  "« S'il ne se dérange pas pour rien, il saura dire si mon bateau tient l'eau. »",
    m6c:  "« Kerguélen ? Il m'a parlé de vous en très bons termes. »",

    m7a: "« Vous. Et c'est exactement pour ça que je suis venu avant d'abattre le premier arbre. »",
    m7b: "« Ça ne coulera pas. »",
    m7c: "« Personne n'a besoin de signer. On dira que le chantier était là avant vous. »",

    m8a: "« Alors faites-en un chantier de la commune. Barrières, panneau, arrêté, horaires. Je m'y plie. »",
    m8b: "« J'assurerai le chantier à mes frais. »",
    m8c: "« Franchement, personne ne va sur ce quai. Il n'y a rien à y voir. »",

    m9a: "« Eduardo Da Fonseca. Demandez-lui vous-même, il ne vous dira pas autre chose. »",
    m9b: "« Quelqu'un qui a déjà navigué. Pas moi. »",
    m9c: "« Est-ce que ça vous regarde ? »",

    m10a: "« Un chantier. Tristan occupé tout l'hiver, du monde sur le quai le dimanche, et quelque chose à regarder. »",
    m10b: "« Du commerce. Ce qui part d'ici finit toujours par revenir. »",
    m10c: "« Une belle ligne dans votre bilan de mandat. »",

    m11a: "« Votre nom en bas d'un arrêté que personne n'a osé prendre avant vous. »",
    m11b: "« Une signature. Rien d'autre. »",
    m11c: "« Dites votre prix. »",

    m12a: "« Je le vois. C'est pour ça que j'ai demandé ce rendez-vous, et pas un autre. »",
    m12b: "« On le verrait de la place, un mât. Même de loin. »",
    m12c: "« De là, on doit bien voir le pont sud, aussi. »",

    b1a: "« Je reviens pour la ville. Ce chantier est la seule chose qu'on a commencée ensemble, et quelqu'un vient de le détruire. »",
    b1b: "« On a tout perdu en une nuit. Je ne savais pas à qui d'autre venir le dire. »",
    b1c: "« Le trou n'est pas sur mon quai. Ça ne me regarde pas. »",

    b2a: "« Pas des planches : un port qui rapporte. Un bassin rouvert paie des taxes. Un cratère, jamais. »",
    b2b: "« Je ne demande pas tout. Une part, et un calendrier. »",
    b2c: "« Vous avez bien trouvé trente et un mille pour un trou. Vous en trouverez pour un bateau. »",

    b3a: "« La cale sera fermée et éclairée, et Kerguélen dort sur le quai jusqu'au lancement. Le prochain qui vient, on le verra arriver. »",
    b3b: "« Justement : un chantier à l'abandon, c'est ce qui attire ce genre de visite. »",
    b3c: "« Il ne reviendra pas. Il a eu ce qu'il voulait. »",

    b4a: "« Non. Mais toute la ville l'a vu courir vers la gare. Un chantier qui repart, c'est la seule réponse qu'ils verront tous. »",
    b4b: "« Non. C'est pour ça que je veux reconstruire vite, et sous vos fenêtres. »",
    b4c: "« Ce n'est pas plutôt à la mairie de le trouver ? »",

    b5a: "« Plus que jamais. On a appris le prix exact de chaque pièce en la construisant. Tout est sur les plans, ligne par ligne. »",
    b5b: "« Eduardo n'attend que ça : son propre navire, pour ne plus louer de place sur ceux des autres. »",
    b5c: "« Le port, c'est surtout pour l'image. Ce qui compte, c'est le bateau. »",

    b6a: "« Assez pour que ce soit le bateau de Valley Town. Le reste, la ferme le paiera, ou l'attendra. »",
    b6b: "« Ce que vous pourrez. On attendra les fonds pour le reste. »",
    b6c: "« Tout. Après ce qui s'est passé, c'est la moindre des choses. »",

    b7a: "« Parce que personne n'ose. Le trou, n'importe qui l'aurait rebouché. Le bateau, c'est vous qu'on retiendra. »",
    b7b: "« Ils vous le demanderont quand ils le verront franchir la passe. »",
    b7c: "« Mettez la différence sur ma note. Entre nous, personne n'en saura rien. »",

    b8a: "« Le lancement. Une inauguration sur le quai, avec toute la ville. Ce sera votre bateau autant que le nôtre. »",
    b8b: "« Tout ce que vous voudrez, dans la limite du raisonnable. »",
    b8c: "« Je me doutais que ça viendrait. Combien ? »",
  },

  /* ── pourquoi il réagit comme ça. Une par réplique, sans exception. ────── */
  tell: {
    m1a: "Vous êtes le premier de la matinée à ne pas demander une faveur. Il en a refusé quatre avant vous.",
    m1b: "Ça ne le braque pas. Mais il vous a donné un quart d'heure, et vous venez d'en dépenser une partie à annoncer que vous alliez parler.",
    m1c: "Vous lui présentez une facture avant d'avoir dit bonjour. Il reçoit soixante personnes par semaine, et toutes ont fait de la route.",

    m2a: "Il ne répond pas tout de suite. Non, il n'en a pas vu passer. Vous ne lui avez pas dit qu'il était démuni : vous lui avez dit que la ville l'était.",
    m2b: "C'est vrai, et c'est utile. Ça reste un inventaire. Il attendait une raison.",
    m2c: "Un mot d'écart avec ce qu'il fallait dire. « Personne ne l'a proposé » parle de la ville. « Vous n'avez personne » parle de lui, et c'est comme ça qu'il l'entend.",

    m3a:  "Vingt-quatre mille. Quatre fois son pont. Il ne demandait pas une promesse, il demandait une preuve, et la vôtre est plus grosse que son problème.",
    m3a0: "« Pas encore le chiffre exact » est la formule qu'il entend chaque fois qu'un chantier va coûter le double. Il vous croit. Pas assez.",
    m3b:  "C'est exact, et il le sait mieux que vous. On ne dit pas à un maire que ses priorités peuvent attendre. Surtout quand c'est vrai.",
    m3c:  "Vous venez de lui décrire un chantier privé sur un quai public. C'est l'objection qu'il cherchait depuis dix minutes, et vous la lui avez apportée vous-même.",

    m4a: "Il n'avait pas envisagé qu'on lui propose quelque chose qui s'en aille. Tout ce qu'on lui demande, d'habitude, reste, et il faut l'entretenir.",
    m4b: "Il note. Une promesse qu'on accepte de voir écrite vaut mieux qu'une promesse. Il ne signe pas des arrêtés pour se rassurer.",
    m4c: "C'est mot pour mot ce qu'on lui répond toute la journée. Il a un tiroir entier de choses qu'on verrait le moment venu.",

    m5a:  "Trois chiffres et un mot de métier. Il ignore ce qu'est un gréement aurique, et c'est précisément pour ça que ça marche : quelqu'un, quelque part, a fait le travail.",
    m5a0: "C'est une intention, pas un bateau. Assez pour qu'il ne vous mette pas dehors. Pas assez pour qu'il prenne un crayon.",
    m5b:  "Il apprécie qu'on n'invente pas. Il aurait quand même préféré une longueur.",
    m5c:  "Vous venez de lui expliquer son métier. Sa signature engage la commune sur un objet dont il ne connaît pas la taille, et c'est exactement ce qu'un maire n'a pas le droit de faire.",

    m6a:  "Sept mots. Il regarde le rouleau, puis vous. Il connaît les honoraires de Kerguélen : vous venez de lui dire ce que vaut votre sérieux sans prononcer un chiffre.",
    m6a0: "« Compter s'adresser » n'est pas « s'être adressé ». Il en a reçu, des projets au conditionnel.",
    m6b:  "Il hoche la tête. Un homme de métier pour répondre de la sûreté, c'est déjà quelqu'un d'autre que vous. Ça ne lui donne pas encore de quoi signer.",
    m6c:  "Kerguélen n'a parlé de personne. Un maire reconnaît un compliment inventé à la même chose que tout le monde : il est trop bien tourné.",

    m7a: "Il se cale en arrière. Vous venez demander avant, pas après. C'est la première fois de la semaine, et il n'a rien à répondre à ça.",
    m7b: "Il aimerait vous croire. Ce n'est pas une réponse à la question qu'il a posée.",
    m7c: "Vous lui proposez de se couvrir. Autrement dit, vous venez de supposer qu'il a quelque chose à cacher, et vous l'avez dit à voix haute dans son bureau.",

    m8a: "Vous venez de lui rendre le quai. Un chantier qu'il encadre est un chantier qu'il contrôle, et un maire préfère toujours contrôler que subir.",
    m8b: "Correct. Une assurance règle un accident. Elle ne règle pas le conseil municipal.",
    m8c: "C'est vrai. C'est son quai, dans sa ville, et vous venez de lui expliquer que personne n'y va. Un fait exact peut être une insulte.",

    m9a: "Un nom, et quelqu'un à qui vérifier. Il note le nom. C'est la première chose de tout l'entretien qu'il peut contrôler sans vous.",
    m9b: "Il apprécie que vous ne vous imaginiez pas capitaine. Ça reste quelqu'un sans nom.",
    m9c: "Oui. Il délivre l'autorisation d'un navire qui partira de sa commune. Savoir qui le mène est très exactement son travail.",

    m10a: "Du travail, une promenade et un spectacle en une seule phrase. Il refait le calcul dans sa tête et ne trouve rien à retirer.",
    m10b: "Vrai à long terme. Un mandat dure trente jours.",
    m10c: "Il l'avait pensé. Il n'aime pas qu'on le pense à sa place, et encore moins qu'on le dise avant lui.",

    m11a: "Il a demandé. C'est le seul moment de l'entretien où lui parler de lui répond à sa question, et vous ne lui promettez pas une statue : vous lui promettez un risque.",
    m11b: "Sobre, et un peu court. Il vous tendait une perche.",
    m11c: "Il ne dit rien pendant trois secondes. Puis il se lève, ouvre la porte, et attend. Vous ne saurez jamais ce qu'il allait répondre.",

    m12a: "Il ne se retourne pas tout de suite. Vous venez de lui dire que vous étiez venu le voir lui, pour ça, et il n'a aucune raison d'en douter.",
    m12b: "Il aime l'image. Il aimerait aussi savoir combien elle coûte.",
    m12c: "Il rêvait. Vous venez de lui rappeler, au mot près, la seule chose qu'il n'a pas réussi à faire en deux ans.",

    b1a: "Il vous regarde enfin. Vous n'êtes pas venu réclamer votre dû : vous êtes venu lui annoncer une perte commune. Ça, il sait l'entendre.",
    b1b: "C'est sincère, et il le voit. Mais il a lui-même trente et un mille de mauvaises nouvelles sur le bureau.",
    b1c: "Le trou est à l'entrée de SA ville. Vous venez de lui dire que ses problèmes ne vous concernent pas, dans le bureau où il les règle.",

    b2a: "Il lâche la liasse. Vous avez mis un chiffre qui entre en face d'un chiffre qui sort, et c'est la seule langue que parle un conseil municipal.",
    b2b: "Raisonnable. Un peu court : il attendait une raison de dépenser, pas une manière de dépenser moins.",
    b2c: "Vous venez de lui dire qu'il sait trouver de l'argent quand il veut. C'est exactement ce que son opposition répète depuis la chute.",

    b3a: "Des barrières, une lumière, un homme sur place. Il n'a plus d'objection à formuler, seulement une signature à envisager.",
    b3b: "L'argument est juste, mais il le retourne en une seconde : un chantier qu'on abandonne ne coûte rien, un chantier qu'on relance coûte tout.",
    b3c: "Vous parlez du saboteur comme de quelqu'un que vous connaissez. Il le note, et il ne l'oubliera pas.",

    b4a: "Il n'y avait pas pensé : ce ne sont pas des planches qu'il finance, c'est une réponse publique. Et une réponse publique se signe.",
    b4b: "Il apprécie la franchise. « Sous mes fenêtres » l'inquiète un peu, quand même.",
    b4c: "Vous venez de lui confier une enquête qu'il n'a ni les moyens ni l'envie de mener. C'est le piège qu'il vous tendait.",

    b5a: "Il pose le doigt sur la carte, puis sur vos plans. Un projet qui connaît son prix au centime n'est plus un rêve, c'est un devis.",
    b5b: "C'est vrai, et c'est l'affaire d'Eduardo. Pas celle de la commune.",
    b5c: "Il a défendu le port devant le conseil, la première fois. Vous venez de lui dire que c'était une façade.",

    b6a: "Vous ne lui demandez pas un chiffre, vous lui proposez un titre : « le bateau de Valley Town ». Le chiffre, il le trouvera tout seul.",
    b6b: "Il aime qu'on ne l'accule pas. Il aurait aimé savoir ce que « ce que vous pourrez » veut dire.",
    b6c: "« Tout », l'année d'un cratère. Il vous regarde comme on regarde quelqu'un qui n'a jamais lu un budget.",

    b7a: "Il ne se retourne pas. C'est le seul moment de l'entretien où parler de lui répond à sa question, et vous lui offrez ce qu'aucun trou rebouché ne donne : qu'on se souvienne.",
    b7b: "Il sourit à moitié. C'est une promesse, et il en a déjà beaucoup sur le bureau.",
    b7c: "Il se retourne lentement, ouvre la porte, et attend. Proposer une enveloppe à un maire, dans son bureau, l'année d'un cratère.",

    b8a: "Il pose le stylo et vous tend la main par-dessus la liasse. Une inauguration, c'est une photo, un discours et une ville réunie : il vient d'obtenir plus qu'il ne demandait.",
    b8b: "Il n'aime pas les chèques en blanc, même quand c'est lui qui les reçoit.",
    b8c: "Il ne demandait pas d'argent. Vous venez de supposer qu'il en voulait, et c'est pire que de refuser.",
  },

  /* ── comment ça finit ──────────────────────────────────────────────────── */
  end: {
    plain: "Il tire le tampon vers lui, souffle dessus par habitude, et l'abat sur le coin de la feuille. « C'est un chantier de la commune. Ne me le faites pas regretter. »",
    good: "Il tamponne, signe, puis relit ce qu'il vient de signer, ce qu'il ne fait jamais. « Tenez-moi au courant. Vraiment. »",
    full: "Il tamponne sans regarder la feuille, parce qu'il vous regarde vous. « Quand vous aurez autre chose à me demander, prenez rendez-vous directement. Pas la peine de passer par l'accueil. »",
    out: "Il consulte l'horloge de la cheminée, se lève, et vous tend la main. « J'ai un conseil dans dix minutes. Repassez me voir. Je ne dis pas non, je dis pas aujourd'hui. »",
    walked: "Il ne dit plus rien depuis un moment. Il repousse le rouleau vers vous, du bout des doigts, et rouvre son dossier. L'entretien est fini, personne ne l'a annoncé.",
    slam: "Vous vous levez au milieu de sa phrase. La porte claque assez fort pour que la vitre du trumeau tremble. Dans le couloir, on a entendu.",
    thrown: "Il se lève, ouvre la porte de son bureau, et attend, la main sur la poignée, sans un mot.",
  },
  /* 2026-09-13 (lot 2) — les trois signatures du BUDGET. Les fins sans signature
     (`out`, `walked`, `slam`, `thrown`) restent celles de `end`, communes aux deux sujets. */
  endBudget: {
    plain: "Il tamponne la délibération sans enthousiasme. « Une part sera prise sur le budget du cratère. Ne revenez pas me voir pour la même chose. »",
    good: "Il signe, relit, puis ajoute une ligne à la main en bas de la feuille. « J'ai mis la commune un peu plus loin que prévu. Tenez vos délais. »",
    full: "Il signe sans relire. « Le conseil suivra. Et le jour du lancement, je veux être sur le quai. »",
  },
  /* ⚠️ CE QUE LE JEU DIT APRÈS, ET C'EST LÀ QUE LA CONFIANCE DEVIENT VISIBLE.
     Une récompense qui ne se lit nulle part n'existe pas (leçon du 453 : chaque
     chose qu'un document dit visible doit avoir un chemin de code qui l'affiche). */
  after: {
    signed: "Le chantier naval est autorisé. Le quai est à vous.",   // 2026-11-07 — audit G3 : l'étape suivante est l'architecte, pas Tristan (voir `needPlans`)
    needPlans: "Pour les plans, demandez l'architecte naval à l'accueil.",
    budgetSigned: "Le budget est voté. Tristan peut reprendre : payez les pièces, ou attendez les fonds de la mairie.",
    trust1: "Le maire se souviendra de vous.",
    trust2: "Le maire vous a à la bonne. La prochaine fois sera plus courte.",
    trust3: "Vous avez ses coudées franches. La prochaine fois, il écoutera avant de compter.",
    again: "Vous pouvez redemander une audience à l'accueil. Il se souvient de ce que vous lui avez déjà dit.",
    /* ⚠️⚠️ 2026-08-31 — CETTE LIGNE MANQUAIT, ET C'ÉTAIT LA SEULE FIN SUR SIX SANS
       CONCLUSION. `MaireScene` aiguille `over === "slam"` ici (et l'exclut de
       `again` juste après), donc la porte claquée affichait sa narration puis un
       blanc : le joueur voyait la vitre trembler et n'apprenait nulle part ce que
       ça lui coûtait. La sanction, elle, existait depuis le 480 — c'est la
       famille « un mécanisme sans affichage » du §4. */
    slam: "Il ne vous recevra pas avant un quart d'heure. Ninon vous redonnera un rendez-vous quand vous voudrez — mais il se souviendra de la porte.",
  },
  chat: {
    signed: (n) => `${n} a obtenu la signature du maire : le chantier naval est autorisé.`,
    failed: (n) => `${n} sort de la mairie sans signature.`,
    thrown: (n) => `${n} s'est fait raccompagner à la porte du bureau du maire.`,
    slam: (n) => `${n} a claqué la porte du bureau du maire.`,
    booked: (n) => `${n} a obtenu un rendez-vous avec le maire.`,
    budgetSigned: (n) => `${n} a obtenu le budget du maire : le chantier naval peut reprendre.`,
  },
  /* ═══════════════════════════════════════════════════════════════════════
     D11 — LA CONVOCATION : UNE SCÈNE COURTE, SANS JAUGE NI RENDEZ-VOUS.
     ───────────────────────────────────────────────────────────────────────
     Trois répliques qu'on lit à son rythme (`next`), puis l'accord (`agree`),
     jamais un score : D11 le dit mot pour mot, « sans jauge ni rendez-vous ».
     `line1` est repris par la surcharge féminine (MAIRE_FR_F) pour le seul mot
     qui change de genre ; les deux autres ne désignent personne par un pronom. */
  finale: {
    head: "L'inauguration",
    line1: "Il se lève dès que vous passez la porte, un sourire aux lèvres. « Enfin ! Toute la ville ne parle que de votre bateau. »",
    line2: "« Il faut fêter ça comme il se doit : une inauguration publique, sur le quai, avec tous les habitants. Et la mise en mer, bien sûr. »",
    // 2026-11-08 — la fête a un RENDEZ-VOUS (B2) : le soir, sur le quai, paré par les ouvriers ; et c'est vous qui choisirez son nom (vrai, désormais : on le vote).
    line3: "« Ce soir, à la tombée de la nuit, sur le quai. Mes ouvriers vont le parer. Et c'est vous qui choisirez son nom. »",
    next: "Continuer",
    agree: "« Alors, on est d'accord ! » Il vous raccompagne déjà vers la porte, pressé d'aller prévenir le crieur public.",
    done: "C'est entendu !",
  },
};

/* ═══════════════════════════════════════════════════════════════════════════
   HORS-ZIP 2026-09-02 — QUAND LE MAIRE EST UNE FEMME.
   ───────────────────────────────────────────────────────────────────────────
   Demande de Guillaume : « créer une version féminine, quand le maire est une
   femme ».

   ⚠️⚠️⚠️ CE N'ÉTAIT PAS UNE VERSION À INVENTER, C'ÉTAIT UNE INCOHÉRENCE À
   RÉPARER. `L.candName` nomme **Odile** Vasseur, **Séverine** Bonnefoy et
   **Ninon** Delaunay depuis le 480 — TROIS maires sur cinq — pendant que la
   table ci-dessus écrivait « Il ouvre un registre, y note quelque chose » et que
   `buildMayor` ne savait dessiner qu'un homme. Le nom, le corps et le texte
   racontaient trois personnages différents, et personne ne pouvait le voir en
   relisant l'un des trois.

   ⚠️⚠️ LA FORME EST UNE SURCHARGE ÉPARSE, PAS UNE SECONDE TABLE. Recopier les
   cent quatre-vingt-douze clés au féminin aurait produit deux textes à tenir
   d'accord — c'est-à-dire le défaut décrit trois fois dans ce fichier (la quête
   restée anglaise, `MAIRE_EN` recopié, le chiffre de banc à deux endroits). Ici
   on n'écrit QUE ce qui change : les répliques du maire ne bougent pas d'un mot
   (ce qu'elle dit ne dépend pas de son sexe), seules changent les DIDASCALIES
   et les tournures qui la désignent.
   ⚠️ `verify-strings` vérifie que chaque clé de cette table existe dans
   `MAIRE_FR` : une clé mal orthographiée ici serait un texte féminin que
   personne ne verrait jamais, et rien ne le dirait.
   ⚠️ CE QUI N'EST **PAS** ICI, ET C'EST DÉLIBÉRÉ :
     · `say` — c'est LE JOUEUR qui parle, et les « il/lui » qu'on y lit désignent
       Kerguélen ou Eduardo, pas le maire. Les féminiser aurait changé de sujet ;
     · `tint` — ces répliques sont déjà indexées PAR MAIRE, donc les trois
       féminines se corrigent à leur place, dans la table de base. Une surcharge
       aurait été une seconde adresse pour la même ligne ;
     · `triesAt` — « vous êtes déjà venu » parle de VOUS.
   ═══════════════════════════════════════════════════════════════════════════ */
const MAIRE_FR_F = {
  streakHold: "Elle ne décroche plus.",
  streakGain: "Elle finit vos phrases.",
  audienceDay: "C'est son jour d'audience. Elle est préparée, et elle a le temps.",
  busyDay: "Ce n'est pas son jour d'audience. Vous la prenez entre deux dossiers.",
  moodSay: {
    great: "« Vous tombez bien. Elle a ri au téléphone il y a dix minutes, ça n'arrive pas tous les jours. »",
    good:  "« Elle est de bonne composition ce matin. Le conseil s'est bien passé. »",
    mid:   "« Comme d'habitude. Ni bien ni mal. Elle vous écoutera. »",
    bad:   "« Je vous préviens : la dernière réunion s'est mal terminée. Elle n'est pas commode. »",
  },
  clerkAsk: "🎩 Demander une audience à madame le maire",
  bookedWhen: (mmss) => `Elle vous reçoit dans ${mmss}.`,
  bookedBy: (n) => `${n} a rendez-vous avec madame le maire.`,
  blockedFor: (mmss) => `Elle ne vous recevra pas avant ${mmss}. « Elle a demandé à ne pas être dérangée. »`,
  doorNotYet: "Madame le maire n'est pas disponible. Prenez rendez-vous à l'accueil.",
  slamHint: "Vous ne pourrez plus la voir avant un quart d'heure, et elle s'en souviendra.",
  watchNoSay: "Vous regardez. C'est elle qui parle.",
  settleHint: "Signer maintenant. Vous ne saurez jamais jusqu'où elle serait allée.",
  redoOffer: "Vous avez contrarié madame le maire. Voulez-vous vous reprendre ?",
  /* ⚠️ SEUL `self` CHANGE : les quatre autres familles d'argument n'ont pas de
     genre. Recopier les cinq aurait été quatre phrases identiques déguisées en
     traduction, et le banc les compte comme telles. */
  type: { self: "Elle" },
  why: {
    "affinity+": (t) => `${t} : c'est son terrain. Elle écoute autrement.`,
    "race-": (d) => `Scrutin dans ${d} jours. Elle ne veut surtout pas passer pour dépensière.`,
    again: "Deuxième fois de suite sur le même terrain. Elle l'a remarqué, et elle le montre.",
    slam: "Elle ne vous recevra pas avant un quart d'heure, et elle sera d'une humeur de chien.",
    burnt: "Elle vous a déjà entendu dire ça, la dernière fois.",
    plansNow: "Vous déroulez les plans à la seconde où elle demandait à voir. Elle se penche.",
    plansLate: "Elle jette un œil au rouleau et ne le déroule pas. Ce n'était pas la question.",
  },
  ask: {
    m1: "Elle ne lève pas les yeux tout de suite. Elle finit sa ligne, repose son stylo, se cale en arrière. « Vous êtes le fermier du nord. On m'a annoncé un quart d'heure. Je vous écoute. »",
    m3: "Du bout de l'index, elle tapote la pile de dossiers ficelés posée à sa droite. « Un navire. Bien. Vous voyez ce tas ? C'est l'entretien du pont sud. On le repousse depuis deux ans, faute de six mille. Alors dites-moi qui paie le vôtre, et dites-le vite. »",
    m6: "Elle repose son stylo pour de bon. « Un navire, ça se dessine avant de se construire. Il y a un architecte naval en ville, Célestin Kerguélen. Celui-là ne se dérange pas pour rien. Vous comptez aller le voir ? »",
    m7: "Elle tapote le sous-main, deux fois, du plat de la main. « Et si ça coule ? Qui signe, en bas de la page ? »",
    m11: "Elle ne sourit pas. « Et moi ? Vous n'avez pas fait la route pour le bien de Valley Town. Qu'est-ce que vous voulez de moi, exactement ? »",
    m12: "Elle se lève, va à la fenêtre, et reste là, dos à vous. « Vous voyez le quai, d'ici ? »",
    b1: "Elle ne vous fait pas asseoir tout de suite. Sur le bureau, à la place du dossier du pont sud, une liasse neuve, ficelée de rouge, tamponnée CRATÈRE EST. « Vous revenez pour votre bateau. Moi, j'ai un trou de trente mètres à reboucher à l'entrée de ma ville. »",
    b2: "Elle fait glisser la liasse vers vous, sans la lâcher. « Voirie, conduites d'eau, la fontaine fêlée, les vitres du beffroi. Trente et un mille. Et vous voulez que la commune rachète des planches ? »",
    b4: "Elle se frotte les yeux. « Et vous ne savez toujours pas qui c'est. »",
    b5: "Elle déplie une vieille carte de la vallée sur la liasse, un doigt sur la passe ensablée. « Rouvrir le port. C'était votre argument, la première fois. Il tient encore, après tout ça ? »",
    b7: "Elle va à la fenêtre. À l'est, les échafaudages du cratère dépassent des toits. « Les gens me demandent de reboucher le trou. Personne ne me demande un bateau. »",
    b8: "Elle revient s'asseoir, prend son stylo, et ne signe pas encore. « Si je fais ça, je veux quelque chose en échange. »",
  },
  tell: {
    m1a: "Vous êtes le premier de la matinée à ne pas demander une faveur. Elle en a refusé quatre avant vous.",
    m1b: "Ça ne la braque pas. Mais elle vous a donné un quart d'heure, et vous venez d'en dépenser une partie à annoncer que vous alliez parler.",
    m1c: "Vous lui présentez une facture avant d'avoir dit bonjour. Elle reçoit soixante personnes par semaine, et toutes ont fait de la route.",
    m2a: "Elle ne répond pas tout de suite. Non, elle n'en a pas vu passer. Vous ne lui avez pas dit qu'elle était démunie : vous lui avez dit que la ville l'était.",
    m2b: "C'est vrai, et c'est utile. Ça reste un inventaire. Elle attendait une raison.",
    m2c: "Un mot d'écart avec ce qu'il fallait dire. « Personne ne l'a proposé » parle de la ville. « Vous n'avez personne » parle d'elle, et c'est comme ça qu'elle l'entend.",
    m3a:  "Vingt-quatre mille. Quatre fois son pont. Elle ne demandait pas une promesse, elle demandait une preuve, et la vôtre est plus grosse que son problème.",
    m3a0: "« Pas encore le chiffre exact » est la formule qu'elle entend chaque fois qu'un chantier va coûter le double. Elle vous croit. Pas assez.",
    m3b:  "C'est exact, et elle le sait mieux que vous. On ne dit pas à un maire que ses priorités peuvent attendre. Surtout quand c'est vrai.",
    m3c:  "Vous venez de lui décrire un chantier privé sur un quai public. C'est l'objection qu'elle cherchait depuis dix minutes, et vous la lui avez apportée vous-même.",
    m4a: "Elle n'avait pas envisagé qu'on lui propose quelque chose qui s'en aille. Tout ce qu'on lui demande, d'habitude, reste, et il faut l'entretenir.",
    m4b: "Elle note. Une promesse qu'on accepte de voir écrite vaut mieux qu'une promesse. Elle ne signe pas des arrêtés pour se rassurer.",
    m4c: "C'est mot pour mot ce qu'on lui répond toute la journée. Elle a un tiroir entier de choses qu'on verrait le moment venu.",
    m5a:  "Trois chiffres et un mot de métier. Elle ignore ce qu'est un gréement aurique, et c'est précisément pour ça que ça marche : quelqu'un, quelque part, a fait le travail.",
    m5a0: "C'est une intention, pas un bateau. Assez pour qu'elle ne vous mette pas dehors. Pas assez pour qu'elle prenne un crayon.",
    m5b:  "Elle apprécie qu'on n'invente pas. Elle aurait quand même préféré une longueur.",
    m5c:  "Vous venez de lui expliquer son métier. Sa signature engage la commune sur un objet dont elle ne connaît pas la taille, et c'est exactement ce qu'un maire n'a pas le droit de faire.",
    m6a:  "Sept mots. Elle regarde le rouleau, puis vous. Elle connaît les honoraires de Kerguélen : vous venez de lui dire ce que vaut votre sérieux sans prononcer un chiffre.",
    m6a0: "« Compter s'adresser » n'est pas « s'être adressé ». Elle en a reçu, des projets au conditionnel.",
    m6b:  "Elle hoche la tête. Un homme de métier pour répondre de la sûreté, c'est déjà quelqu'un d'autre que vous. Ça ne lui donne pas encore de quoi signer.",
    // m6c : retirée le 2026-11-07 (audit G5, « un maire ») — devenue identique au masculin, elle n'a plus rien à surcharger.
    m7a: "Elle se cale en arrière. Vous venez demander avant, pas après. C'est la première fois de la semaine, et elle n'a rien à répondre à ça.",
    m7b: "Elle aimerait vous croire. Ce n'est pas une réponse à la question qu'elle a posée.",
    m7c: "Vous lui proposez de se couvrir. Autrement dit, vous venez de supposer qu'elle a quelque chose à cacher, et vous l'avez dit à voix haute dans son bureau.",
    m8a: "Vous venez de lui rendre le quai. Un chantier qu'elle encadre est un chantier qu'elle contrôle, et un maire préfère toujours contrôler que subir.",
    m9a: "Un nom, et quelqu'un à qui vérifier. Elle note le nom. C'est la première chose de tout l'entretien qu'elle peut contrôler sans vous.",
    m9b: "Elle apprécie que vous ne vous imaginiez pas capitaine. Ça reste quelqu'un sans nom.",
    m9c: "Oui. Elle délivre l'autorisation d'un navire qui partira de sa commune. Savoir qui le mène est très exactement son travail.",
    m10a: "Du travail, une promenade et un spectacle en une seule phrase. Elle refait le calcul dans sa tête et ne trouve rien à retirer.",
    m10c: "Elle l'avait pensé. Elle n'aime pas qu'on le pense à sa place, et encore moins qu'on le dise avant elle.",
    m11a: "Elle a demandé. C'est le seul moment de l'entretien où lui parler d'elle répond à sa question, et vous ne lui promettez pas une statue : vous lui promettez un risque.",
    m11b: "Sobre, et un peu court. Elle vous tendait une perche.",
    m11c: "Elle ne dit rien pendant trois secondes. Puis elle se lève, ouvre la porte, et attend. Vous ne saurez jamais ce qu'elle allait répondre.",
    m12a: "Elle ne se retourne pas tout de suite. Vous venez de lui dire que vous étiez venu la voir elle, pour ça, et elle n'a aucune raison d'en douter.",
    m12b: "Elle aime l'image. Elle aimerait aussi savoir combien elle coûte.",
    m12c: "Elle rêvait. Vous venez de lui rappeler, au mot près, la seule chose qu'elle n'a pas réussi à faire en deux ans.",
    b1a: "Elle vous regarde enfin. Vous n'êtes pas venu réclamer votre dû : vous êtes venu lui annoncer une perte commune. Ça, elle sait l'entendre.",
    b1b: "C'est sincère, et elle le voit. Mais elle a elle-même trente et un mille de mauvaises nouvelles sur le bureau.",
    b1c: "Le trou est à l'entrée de SA ville. Vous venez de lui dire que ses problèmes ne vous concernent pas, dans le bureau où elle les règle.",
    b2a: "Elle lâche la liasse. Vous avez mis un chiffre qui entre en face d'un chiffre qui sort, et c'est la seule langue que parle un conseil municipal.",
    b2b: "Raisonnable. Un peu court : elle attendait une raison de dépenser, pas une manière de dépenser moins.",
    b2c: "Vous venez de lui dire qu'elle sait trouver de l'argent quand elle veut. C'est exactement ce que son opposition répète depuis la chute.",
    b3a: "Des barrières, une lumière, un homme sur place. Elle n'a plus d'objection à formuler, seulement une signature à envisager.",
    b3b: "L'argument est juste, mais elle le retourne en une seconde : un chantier qu'on abandonne ne coûte rien, un chantier qu'on relance coûte tout.",
    b3c: "Vous parlez du saboteur comme de quelqu'un que vous connaissez. Elle le note, et elle ne l'oubliera pas.",
    b4a: "Elle n'y avait pas pensé : ce ne sont pas des planches qu'elle finance, c'est une réponse publique. Et une réponse publique se signe.",
    b4b: "Elle apprécie la franchise. « Sous mes fenêtres » l'inquiète un peu, quand même.",
    b4c: "Vous venez de lui confier une enquête qu'elle n'a ni les moyens ni l'envie de mener. C'est le piège qu'elle vous tendait.",
    b5a: "Elle pose le doigt sur la carte, puis sur vos plans. Un projet qui connaît son prix au centime n'est plus un rêve, c'est un devis.",
    b5c: "Elle a défendu le port devant le conseil, la première fois. Vous venez de lui dire que c'était une façade.",
    b6a: "Vous ne lui demandez pas un chiffre, vous lui proposez un titre : « le bateau de Valley Town ». Le chiffre, elle le trouvera toute seule.",
    b6b: "Elle aime qu'on ne l'accule pas. Elle aurait aimé savoir ce que « ce que vous pourrez » veut dire.",
    b6c: "« Tout », l'année d'un cratère. Elle vous regarde comme on regarde quelqu'un qui n'a jamais lu un budget.",
    b7a: "Elle ne se retourne pas. C'est le seul moment de l'entretien où parler d'elle répond à sa question, et vous lui offrez ce qu'aucun trou rebouché ne donne : qu'on se souvienne.",
    b7b: "Elle sourit à moitié. C'est une promesse, et elle en a déjà beaucoup sur le bureau.",
    b7c: "Elle se retourne lentement, ouvre la porte, et attend. Proposer une enveloppe à un maire, dans son bureau, l'année d'un cratère.",
    b8a: "Elle pose le stylo et vous tend la main par-dessus la liasse. Une inauguration, c'est une photo, un discours et une ville réunie : elle vient d'obtenir plus qu'elle ne demandait.",
    b8b: "Elle n'aime pas les chèques en blanc, même quand c'est elle qui les reçoit.",
    b8c: "Elle ne demandait pas d'argent. Vous venez de supposer qu'elle en voulait, et c'est pire que de refuser.",
  },
  end: {
    plain: "Elle tire le tampon vers elle, souffle dessus par habitude, et l'abat sur le coin de la feuille. « C'est un chantier de la commune. Ne me le faites pas regretter. »",
    good: "Elle tamponne, signe, puis relit ce qu'elle vient de signer, ce qu'elle ne fait jamais. « Tenez-moi au courant. Vraiment. »",
    full: "Elle tamponne sans regarder la feuille, parce qu'elle vous regarde vous. « Quand vous aurez autre chose à me demander, prenez rendez-vous directement. Pas la peine de passer par l'accueil. »",
    out: "Elle consulte l'horloge de la cheminée, se lève, et vous tend la main. « J'ai un conseil dans dix minutes. Repassez me voir. Je ne dis pas non, je dis pas aujourd'hui. »",
    walked: "Elle ne dit plus rien depuis un moment. Elle repousse le rouleau vers vous, du bout des doigts, et rouvre son dossier. L'entretien est fini, personne ne l'a annoncé.",
    thrown: "Elle se lève, ouvre la porte de son bureau, et attend, la main sur la poignée, sans un mot.",
  },
  endBudget: {
    plain: "Elle tamponne la délibération sans enthousiasme. « Une part sera prise sur le budget du cratère. Ne revenez pas me voir pour la même chose. »",
    good: "Elle signe, relit, puis ajoute une ligne à la main en bas de la feuille. « J'ai mis la commune un peu plus loin que prévu. Tenez vos délais. »",
    full: "Elle signe sans relire. « Le conseil suivra. Et le jour du lancement, je veux être sur le quai. »",
  },
  after: {
    trust1: "Madame le maire se souviendra de vous.",
    trust2: "Madame le maire vous a à la bonne. La prochaine fois sera plus courte.",
    trust3: "Vous avez ses coudées franches. La prochaine fois, elle écoutera avant de compter.",
    again: "Vous pouvez redemander une audience à l'accueil. Elle se souvient de ce que vous lui avez déjà dit.",
    slam: "Elle ne vous recevra pas avant un quart d'heure. L'accueil vous redonnera un rendez-vous quand vous voudrez — mais elle se souviendra de la porte.",
  },
  chat: {
    signed: (n) => `${n} a obtenu la signature de madame le maire : le chantier naval est autorisé.`,
    thrown: (n) => `${n} s'est fait raccompagner à la porte du bureau de madame le maire.`,
    slam: (n) => `${n} a claqué la porte du bureau de madame le maire.`,
    booked: (n) => `${n} a obtenu un rendez-vous avec madame le maire.`,
    budgetSigned: (n) => `${n} a obtenu le budget de madame le maire : le chantier naval peut reprendre.`,
  },
  // D11 — seuls les deux pronoms qui la désignent changent ; les guillemets
  // (ce qu'elle DIT) sont identiques dans MAIRE_FR, ligne pour ligne.
  finale: {
    line1: "Elle se lève dès que vous passez la porte, un sourire aux lèvres. « Enfin ! Toute la ville ne parle que de votre bateau. »",
    agree: "« Alors, on est d'accord ! » Elle vous raccompagne déjà vers la porte, pressée d'aller prévenir le crieur public.",
  },
};

/* ⚠️⚠️ LA FUSION EST FAITE UNE FOIS ET MISE EN CACHE, ET ELLE NE DESCEND QUE
   D'UN ÉTAGE — c'est tout ce dont cette table a besoin, et une fusion profonde
   générique serait du code qu'on ne peut pas relire. Chaque valeur de la
   surcharge remplace la sienne ; chaque sous-objet est fusionné clé à clé.
   ⚠️ ELLE NE MODIFIE JAMAIS `MAIRE_FR` : un étalement recopie les références des
   sous-objets, donc écrire dans le résultat écrirait dans la table de base — le
   défaut exact payé le 2026-08-31 sur `POSE.closed` (« une table de référence
   qu'on étale à plat est une table qu'on modifie »). On construit un objet neuf
   pour chaque sous-table touchée. */
const MAIRE_MERGED = {};
function maireFor(fem) {
  if (!fem) return MAIRE_FR;
  if (MAIRE_MERGED.f) return MAIRE_MERGED.f;
  const out = { ...MAIRE_FR };
  for (const k in MAIRE_FR_F) {
    const v = MAIRE_FR_F[k];
    out[k] = (v && typeof v === "object" && !Array.isArray(v) && typeof v !== "function")
      ? { ...MAIRE_FR[k], ...v } : v;
  }
  MAIRE_MERGED.f = out;
  return out;
}

/* ⚠️⚠️ ZIP 480 — L'AUDIENCE EST BILINGUE LE JOUR DE SA NAISSANCE, ET C'EST LE
   BANC QUI L'A EXIGÉ. Le premier jet référençait `MAIRE_FR` des deux côtés,
   sous une note qui expliquait bien pourquoi c'était acceptable ; `verify-strings`
   a refusé, et il avait raison : c'est très exactement le défaut qu'il a été
   écrit pour attraper (la quête est restée anglaise des deux côtés pendant six
   zips sous une note tout aussi bien tournée). *Une exception qu'on s'accorde à
   soi-même dans le zip où on écrit le texte est une exception qu'on n'écrira
   jamais.* Quatre-vingt-dix phrases traduites le jour même coûtent une heure ;
   traduites six zips plus tard, elles coûtent une relecture complète.
   ⚠️ Le comique reste dans le FOND, jamais dans la forme : personne ne fait de
   mot d'esprit, tout le monde est poli, c'est la situation qui est drôle. */
const MAIRE_EN = {
  title: "Audience",
  gauge: "Support",
  streakHold: "He has stopped drifting.",
  streakGain: "He is finishing your sentences.",
  slip: "You have just lost the room.",
  bare: "You have nothing to put on that desk.",
  audienceDay: "It is his audience day. He is prepared, and he has time.",
  busyDay: "This is not his audience day. You are catching him between two files.",
  race: (d) => `Municipal elections in ${d} days.`,
  triesAt: (n) => n === 1 ? "You have been here once before." : `You have been here ${n} times before.`,

  mood: {
    great: "Very favourable",
    good:  "Favourable",
    mid:   "Average",
    bad:   "Poor",
    awful: "Very poor",
  },
  moodSay: {
    great: "\"You have picked your day. He laughed on the telephone ten minutes ago, and that does not happen often.\"",
    good:  "\"He is in a good frame of mind this morning. The council went well.\"",
    mid:   "\"The usual. Neither one thing nor the other. He will hear you out.\"",
    bad:   "\"Fair warning: the last meeting ended badly. He is not easy today.\"",
    awful: "\"Frankly, I would not advise it. But that is your business.\"",
  },
  moodSour: "\"Ah. It is you.\" She says nothing more, and writes something down.",
  clerkAsk: "🎩 Request an audience with the Mayor",
  bookedWhen: (mmss) => `He will see you in ${mmss}.`,
  bookedNow: "It is time. His office is upstairs, at the end of the corridor.",
  bookedStale: "You let the hour go by. You will have to ask for another one.",
  bookedBy: (n) => `${n} has an appointment with the Mayor.`,
  blockedFor: (mmss) => `He will not see you before ${mmss}. \"He asked not to be disturbed.\"`,
  doorNotYet: "The Mayor is not available. Make an appointment at the front desk.",
  doorWait: (mmss) => `Your appointment is in ${mmss}. Come back at the set time.`,
  doorOther: (n) => `It is ${n} who has the appointment, not you.`,

  slam: "🚪 Stand up and slam the door",
  slamHint: "He will not see you for a quarter of an hour, and he will remember.",

  camHint: "Drag to look around · wheel to move closer",
  camSeat: "🪑 My chair",
  camWide: "🖼️ The room",
  camDesk: "📄 The desk",

  watch: (n) => `👀 Watch ${n}'s audience`,
  watching: (n) => `You are watching ${n}'s audience.`,
  watchEnd: "The audience is over.",
  watchLeave: "Close",
  watchNoSay: "You are watching. He is the one talking.",

  layPlans: "📐 Unroll the plans on the desk",
  settle: "🤝 \"I think we understand each other.\"",
  settleHint: "Sign now. You will never know how far he would have gone.",
  leave: "Stand up and leave",
  layPlansBudget: "📐 Spread the costed plans over the bundle",
  budgetTopic: "Subject: the shipyard's budget, after the fall and the wrecking.",

  redoOffer: "You've upset the mayor. Do you want to take that back?",
  redoYes: "↩️ Yes, take it back",
  redoNo: "No, I'll own it",

  type: { money: "Money", risk: "Liability", town: "The town", self: "Himself", heart: "The truth" },

  why: {
    "affinity+": (t) => `${t}: that is his ground. He listens differently.`,
    "affinity-": (t) => `${t}: not his subject, and you can hear it.`,
    "race+": (d) => `Election in ${d} days. Anything that will be seen counts double.`,
    "race-": (d) => `Election in ${d} days. The last thing he wants is to look like a spender.`,
    again: "Second time running on the same ground. He noticed, and he lets you see that he noticed.",
    slam: "He will not see you for a quarter of an hour, and he will be in a foul temper.",
    heartAgain: "You only confide once. The second time it is a technique.",
    burnt: "He has heard you say that before, last time.",
    bareRisk: "With no drawing on the table, safety is just an opinion.",
    plansNow: "You unroll the plans the very second he asked to see. He leans in.",
    plansLate: "He glances at the roll and does not unroll it. That was not the question.",
  },

  ask: {
    m1: "He does not look up right away. He finishes his line, puts down his pen, leans back. \"You are the farmer from the north. I was told a quarter of an hour. I am listening.\"",
    m2: "\"Before we go any further. Why you? Why not a shipowner, a yard, someone who does this for a living?\"",
    m3: "With one fingertip he taps the stack of tied folders at his right. \"A ship. Fine. You see that pile? That is the south bridge maintenance. We have been putting it off for two years for want of six thousand. So tell me who pays for yours, and tell me quickly.\"",
    m4: "\"Say I grant that. And then? A boat gets repaired, chocked, guarded, and it still costs money once it is no use to anyone. Do you intend to leave that on my quay and go home?\"",
    m5: "\"What is it you want to build, exactly? A dinghy? A trawler? You have been saying the word ship for ten minutes and I still do not know what we are talking about.\"",
    m6: "He puts his pen down for good. \"A ship gets drawn before it gets built. There is a naval architect in town, Célestin Kerguélen. That one does not travel for nothing. Do you mean to go and see him?\"",
    m7: "He taps the desk pad twice, flat-handed. \"And if it sinks? Who signs, at the bottom of the page?\"",
    m8: "\"The quay is public. Do you know what that means? It means that if somebody breaks a leg on your timbers, the commune pays the lawyer.\"",
    m9: "\"And who is going to take it to sea, this ship of yours? You?\"",
    m10: "\"Right. Say I sign. What does the town get out of it?\"",
    m11: "He does not smile. \"And me? You did not make that journey for the good of Valley Town. What is it you want from me, exactly?\"",
    m12: "He stands, walks to the window, and stays there with his back to you. \"Can you see the quay from here?\"",
    b1: "He does not ask you to sit straight away. On the desk, where the south-bridge file used to be, a new bundle tied with red string, stamped EAST CRATER. \"You are back for your boat. I have a thirty-metre hole to fill at the entrance to my town.\"",
    b2: "He slides the bundle towards you without letting go of it. \"Roads, water mains, the cracked fountain, the belfry windows. Thirty-one thousand. And you want the commune to buy back planks?\"",
    b3: "\"Kerguélen wrote to me. A saboteur, on a municipal quay, in the middle of the night. If I put money back into that, who tells me he won't come back?\"",
    b4: "He rubs his eyes. \"And you still do not know who it was.\"",
    b5: "He unfolds an old map of the valley over the bundle, one finger on the silted channel. \"Reopening the port. That was your argument, the first time. Does it still hold, after all this?\"",
    b6: "\"Say I find a share. Which one? Half? A quarter? Do you know what a quarter weighs in a council meeting, the year of a crater?\"",
    b7: "He walks to the window. To the east, the crater's scaffolding shows above the roofs. \"People ask me to fill the hole. Nobody asks me for a boat.\"",
    b8: "He sits back down, picks up his pen, and does not sign yet. \"If I do this, I want something in return.\"",
  },

  tint: {
    m2: {
      vasseur:   "He looks at your hands before he looks at your face. \"Right.\"",
      lantier:   "\"The north. So you come over the east bridge. Is it still holding?\"",
      bonnefoy:  "He opens a register, writes something in it, closes it again. \"Good.\"",
      delaunay:  "\"The north. Do you ever come down to the lake?\"",
      toussaint: "\"Valley Farm. We hold survey records of your land going back to 1890. Nobody has ever asked for them.\"",
    },
    m7: {
      vasseur:   "\"I signed for a drainage ditch, twenty years ago. It took three hectares with it. I think about it every morning.\"",
      lantier:   "\"I have had two bridges built. The first one I signed without reading it.\"",
      bonnefoy:  "\"My signature binds the commune. That is written in the code, not in my head.\"",
      delaunay:  "\"A man drowned in that lake eleven years ago. You do not know that. I do.\"",
      toussaint: "\"Everything is archived, you know. The good decisions and the other kind. Especially the other kind.\"",
    },
    m12: {
      vasseur:   "\"My father landed beet on it for forty years. There is no beet any more.\"",
      lantier:   "\"I had it repaved in my first year. Twenty-two thousand. For four rowing boats.\"",
      bonnefoy:  "\"It is listed in the inventory as harbour equipment. There is no harbour.\"",
      delaunay:  "\"When I was small there were sails on it. Three, four of them. Not any more.\"",
      toussaint: "\"There is a photograph from 1911 in the archive. You can see a mast in it. One mast, but a mast.\"",
    },
    b7: {
      vasseur:   "\"My father used to say a village that only looks at its holes ends up falling into them.\"",
      lantier:   "\"I rebuilt two bridges after the flood of ninety-eight. They thanked me for the first. Nobody remembers the second.\"",
      bonnefoy:  "\"The crater is in the budget. The boat is nowhere. A budget is what you choose to see.\"",
      delaunay:  "\"My mother saw the last sail leave the lake. She never told me where it went.\"",
      toussaint: "\"There is a letter from 1911 in the archive asking for a boat for the lake. It never got an answer.\"",
    },
  },

  say: {
    m1a: "\"I have come to offer you a public works project. Not to ask you a favour.\"",
    m1b: "\"Honestly, I do not know where to start. I would rather show you.\"",
    m1c: "\"A quarter of an hour? I travelled two hours to come and see you.\"",

    m2a: "\"Because nobody else has offered. How many shipowners have you seen come through here in the last ten years?\"",
    m2b: "\"Because I have the timber, the hands and the time. That is already more than the commune has.\"",
    m2c: "\"Because you have got nobody else to hand.\"",

    m3a:  "\"I have already paid. Twenty-four thousand to Kerguélen, out of my own pocket. The rest is timber and labour.\"",
    m3a0: "\"I do. I do not have the exact figure yet, but the commune will not put in a penny.\"",
    m3b:  "\"Your south bridge will hold another two years. Mine will not.\"",
    m3c:  "\"I do. All of it. The commune will not pay a single coin, ever.\"",

    m4a: "\"It will not stay on your quay. It leaves. That is the entire point of it.\"",
    m4b: "\"I will maintain it. You can put that in the order.\"",
    m4c: "\"We will deal with that when the time comes.\"",

    m5a:  "\"Thirty-two feet, oak hull, gaff rig. Every plank is costed.\"",
    m5a0: "\"Something that can get out of the lake. That is the only thing that matters.\"",
    m5b:  "\"Something that will hold the sea. I cannot put it better than that.\"",
    m5c:  "\"That is my business. Yours is to sign.\"",

    m6a:  "\"No. He does not travel for nothing. He travelled.\"",
    m6a0: "\"He is the man I intend to approach.\"",
    m6b:  "\"If he does not travel for nothing, he will be able to say whether my boat holds the water.\"",
    m6c:  "\"Kerguélen? He spoke very warmly of you.\"",

    m7a: "\"You do. And that is exactly why I came before felling the first tree.\"",
    m7b: "\"It will not sink.\"",
    m7c: "\"Nobody needs to sign. We will say the yard was there before you.\"",

    m8a: "\"Then make it a commune works site. Barriers, a notice, an order, opening hours. I will comply.\"",
    m8b: "\"I will insure the site at my own expense.\"",
    m8c: "\"Frankly, nobody goes on that quay. There is nothing to see.\"",

    m9a: "\"Eduardo Da Fonseca. Ask him yourself, he will tell you the same.\"",
    m9b: "\"Somebody who has sailed before. Not me.\"",
    m9c: "\"Is that any of your business?\"",

    m10a: "\"A works site. Tristan busy all winter, people on the quay on Sundays, and something to look at.\"",
    m10b: "\"Trade. What leaves this place always comes back to it.\"",
    m10c: "\"A very good line in your record of office.\"",

    m11a: "\"Your name at the bottom of an order nobody before you dared to sign.\"",
    m11b: "\"A signature. Nothing else.\"",
    m11c: "\"Name your price.\"",

    m12a: "\"I can see it. That is why I asked for this meeting and not another one.\"",
    m12b: "\"You would see a mast from the square. Even from that far.\"",
    m12c: "\"You must be able to see the south bridge from up here too.\"",

    b1a: "\"I am back for the town. This shipyard is the only thing we started together, and someone has just destroyed it.\"",
    b1b: "\"We lost everything in one night. I did not know who else to tell.\"",
    b1c: "\"The hole isn't on my quay. It's not my problem.\"",
    b2a: "\"Not planks: a port that pays. A reopened harbour pays taxes. A crater never does.\"",
    b2b: "\"I'm not asking for everything. A share, and a schedule.\"",
    b2c: "\"You found thirty-one thousand for a hole. You'll find it for a boat.\"",
    b3a: "\"The slipway will be fenced and lit, and Kerguélen sleeps on the quay until the launch. We'll see the next one coming.\"",
    b3b: "\"Exactly: an abandoned site is what attracts that kind of visit.\"",
    b3c: "\"He won't be back. He got what he wanted.\"",
    b4a: "\"No. But the whole town saw him run for the station. A shipyard that starts again is the only answer they'll all see.\"",
    b4b: "\"No. That's why I want to rebuild fast, under your windows.\"",
    b4c: "\"Isn't it rather the town hall's job to find him?\"",
    b5a: "\"More than ever. We learned the exact price of every piece by building it. It's all on the plans, line by line.\"",
    b5b: "\"Eduardo is waiting for exactly that: his own ship, so he stops renting space on other people's.\"",
    b5c: "\"The port is mostly for show. The boat is what matters.\"",
    b6a: "\"Enough for it to be Valley Town's boat. The rest, the farm will pay for, or wait for.\"",
    b6b: "\"Whatever you can. We'll wait for the funds for the rest.\"",
    b6c: "\"All of it. After what happened, it's the least you can do.\"",
    b7a: "\"Because nobody dares. Anyone would have filled the hole. The boat is what they'll remember you for.\"",
    b7b: "\"They will, when they see it cross the channel.\"",
    b7c: "\"Put the difference on my account. Between us, nobody will ever know.\"",
    b8a: "\"The launch. An inauguration on the quay, with the whole town. It will be your boat as much as ours.\"",
    b8b: "\"Whatever you like, within reason.\"",
    b8c: "\"I thought this was coming. How much?\"",
  },

  tell: {
    m1a: "You are the first person this morning not to ask him for a favour. He turned down four before you.",
    m1b: "It does not put him off. But he gave you a quarter of an hour, and you have just spent part of it announcing that you were about to speak.",
    m1c: "You have handed him an invoice before saying good morning. He receives sixty people a week, and every one of them travelled.",

    m2a: "He does not answer straight away. No, he has not seen any. You did not tell him he was helpless: you told him the town was.",
    m2b: "True, and useful. It is still an inventory. He was waiting for a reason.",
    m2c: "One word away from the right answer. \"Nobody has offered\" is about the town. \"You have nobody\" is about him, and that is how he hears it.",

    m3a:  "Twenty-four thousand. Four times his bridge. He was not asking for a promise, he was asking for proof, and yours is bigger than his problem.",
    m3a0: "\"Not the exact figure yet\" is the phrase he hears every time a project is about to cost double. He believes you. Not enough.",
    m3b:  "It is accurate, and he knows it better than you do. You do not tell a mayor his priorities can wait. Least of all when it is true.",
    m3c:  "You have just described a private yard on a public quay. That is the objection he has been hunting for ten minutes, and you brought it to him yourself.",

    m4a: "It had not occurred to him that anyone might offer him something that leaves. Everything people ask him for stays, and has to be maintained.",
    m4b: "He makes a note. A promise you are willing to see written down beats a promise. He does not sign orders to reassure himself.",
    m4c: "That is word for word what people answer him all day long. He has an entire drawer of things to be dealt with when the time comes.",

    m5a:  "Three figures and one word of trade. He has no idea what a gaff rig is, and that is precisely why it works: somebody, somewhere, did the work.",
    m5a0: "That is an intention, not a boat. Enough not to be shown the door. Not enough for him to pick up a pen.",
    m5b:  "He appreciates that you are not making things up. He would still have preferred a length.",
    m5c:  "You have just explained his own job to him. His signature binds the commune to an object whose size he does not know, which is exactly what a mayor is not allowed to do.",

    m6a:  "Seven words. He looks at the roll, then at you. He knows what Kerguélen charges: you have just told him what your seriousness is worth without naming a figure.",
    m6a0: "\"Intend to approach\" is not \"have approached\". He has had his share of projects in the conditional.",
    m6b:  "He nods. A man of the trade to answer for safety is already someone other than you. It does not yet give him anything to sign.",
    m6c:  "Kerguélen spoke of nobody. A mayor recognises an invented compliment the same way everyone else does: it is too well turned.",

    m7a: "He leans back. You are here to ask before, not after. That is a first this week, and he has nothing to say to it.",
    m7b: "He would like to believe you. It is not an answer to the question he asked.",
    m7c: "You are offering to cover for him. Which is to say you have just assumed he has something to hide, and said so out loud in his office.",

    m8a: "You have just handed him back the quay. A site he supervises is a site he controls, and a mayor would always rather control than endure.",
    m8b: "Correct. Insurance settles an accident. It does not settle the town council.",
    m8c: "It is true. It is his quay, in his town, and you have just explained to him that nobody goes there. An accurate fact can be an insult.",

    m9a: "A name, and somebody he can check with. He writes the name down. It is the first thing in the whole meeting he can verify without you.",
    m9b: "He appreciates that you do not imagine yourself a captain. It is still somebody without a name.",
    m9c: "Yes. He grants clearance for a ship leaving his commune. Knowing who takes it out is precisely his job.",

    m10a: "Work, a walk and a spectacle in a single sentence. He runs the sum again in his head and cannot find anything to take out of it.",
    m10b: "True in the long run. A term of office lasts thirty days.",
    m10c: "He had thought it himself. He does not care for having it thought on his behalf, and still less for hearing it said before he says it.",

    m11a: "He asked. This is the one moment in the meeting when talking about him answers his question, and you are not promising him a statue: you are promising him a risk.",
    m11b: "Plain, and a little short. He was holding out a hand.",
    m11c: "He says nothing for three seconds. Then he stands, opens the door, and waits. You will never know what he was about to say.",

    m12a: "He does not turn round straight away. You have just told him you came to see him, for this, and he has no reason to doubt it.",
    m12b: "He likes the picture. He would also like to know what it costs.",
    m12c: "He was daydreaming. You have just reminded him, word for word, of the one thing he failed to do in two years.",

    b1a: "He finally looks at you. You did not come to claim what you are owed: you came to report a shared loss. That, he knows how to hear.",
    b1b: "It is sincere, and he can see it. But he has thirty-one thousand worth of bad news on his own desk.",
    b1c: "The hole is at the entrance to HIS town. You have just told him his problems don't concern you, in the office where he solves them.",
    b2a: "He lets go of the bundle. You put a figure coming in against a figure going out, and that is the only language a town council speaks.",
    b2b: "Reasonable. A little short: he was waiting for a reason to spend, not a way to spend less.",
    b2c: "You have just told him he can find money whenever he wants. That is exactly what his opponents have been saying since the fall.",
    b3a: "Fences, a light, a man on site. He has no objection left to raise, only a signature to consider.",
    b3b: "The argument is fair, but he turns it around in a second: an abandoned site costs nothing, a restarted one costs everything.",
    b3c: "You talk about the saboteur like someone you know. He notes it, and he will not forget.",
    b4a: "He had not thought of it: it is not planks he is funding, it is a public answer. And a public answer gets signed.",
    b4b: "He appreciates the honesty. \"Under your windows\" worries him a little, all the same.",
    b4c: "You have just handed him an investigation he has neither the means nor the wish to run. That was the trap he was laying.",
    b5a: "He puts a finger on the map, then on your plans. A project that knows its price to the penny is no longer a dream, it's a quote.",
    b5b: "True, and that's Eduardo's business. Not the commune's.",
    b5c: "He defended the port in front of the council, the first time. You have just told him it was a facade.",
    b6a: "You are not asking him for a figure, you are offering him a title: \"Valley Town's boat\". He will find the figure on his own.",
    b6b: "He likes not being cornered. He would have liked to know what \"whatever you can\" means.",
    b6c: "\"All of it\", the year of a crater. He looks at you the way you look at someone who has never read a budget.",
    b7a: "He does not turn around. It is the only moment of the meeting where talking about him answers his question, and you offer him what no filled hole gives: being remembered.",
    b7b: "He half smiles. It is a promise, and he already has plenty on his desk.",
    b7c: "He turns slowly, opens the door, and waits. Offering an envelope to a mayor, in his office, the year of a crater.",
    b8a: "He puts down his pen and reaches across the bundle to shake your hand. An inauguration is a photograph, a speech and a town gathered together: he has just got more than he asked for.",
    b8b: "He does not like blank cheques, even when he is the one receiving them.",
    b8c: "He was not asking for money. You have just assumed he wanted some, and that is worse than refusing.",
  },

  end: {
    plain: "He pulls the stamp towards him, blows on it out of habit, and brings it down on the corner of the sheet. \"It is a commune works site. Do not make me regret it.\"",
    good: "He stamps, signs, then rereads what he has just signed, which he never does. \"Keep me informed. I mean that.\"",
    full: "He stamps without looking at the sheet, because he is looking at you. \"Next time you need something from me, book with me directly. No need to go through the front desk.\"",
    out: "He checks the mantel clock, stands, and holds out his hand. \"I have a council meeting in ten minutes. Come back and see me. I am not saying no, I am saying not today.\"",
    walked: "He has not said anything for a while. He pushes the roll back across to you with his fingertips and reopens his file. The meeting is over; nobody announced it.",
    slam: "You stand up in the middle of his sentence. The door slams hard enough to rattle the glass in the pier mirror. They heard it in the corridor.",
    thrown: "He stands, opens his office door, and waits with his hand on the handle, without a word.",
  },
  endBudget: {
    plain: "He stamps the resolution without enthusiasm. \"A share will come out of the crater budget. Do not come back to me for the same thing.\"",
    good: "He signs, rereads, then adds a handwritten line at the bottom of the sheet. \"I have put the commune a little further in than planned. Keep to your deadlines.\"",
    full: "He signs without rereading. \"The council will follow. And on launch day, I want to be on the quay.\"",
  },
  after: {
    signed: "The shipyard is authorised. The quay is yours.",
    needPlans: "For the plans, ask the front desk for the naval architect.",
    budgetSigned: "The budget is voted. Tristan can start again: pay for the pieces, or wait for the town hall's funds.",
    trust1: "The mayor will remember you.",
    trust2: "The mayor has taken to you. Next time will be shorter.",
    trust3: "You have a free hand with him. Next time he will listen before he counts.",
    again: "You can ask the front desk for another audience. He remembers what you have already told him.",
    slam: "He will not see you for a quarter of an hour. Ninon will book you again whenever you like — but he will remember the door.",
  },
  chat: {
    signed: (n) => `${n} secured the mayor's signature: the shipyard is authorised.`,
    failed: (n) => `${n} leaves the town hall without a signature.`,
    thrown: (n) => `${n} was shown the door of the mayor's office.`,
    slam: (n) => `${n} slammed the door of the Mayor's office.`,
    booked: (n) => `${n} got an appointment with the Mayor.`,
    budgetSigned: (n) => `${n} secured the mayor's budget: the shipyard can start again.`,
  },
  // D11 — see the French note: three lines read at your own pace, then the
  // agreement — never a score. Gender-neutral throughout ("they"), matching
  // the rest of this table (`maireFor` always returns MAIRE_EN).
  finale: {
    head: "The inauguration",
    line1: "They stand up the moment you step in, beaming. \"At last! The whole town is talking about your ship.\"",
    line2: "\"We must celebrate properly: a public inauguration, right on the quay, with every resident there. And the launch, of course.\"",
    line3: "\"Tonight, at nightfall, on the quay. My workers will dress it up. And you will choose its name.\"",
    next: "Continue",
    agree: "\"Then it's settled!\" They're already walking you to the door, eager to send word to the town crier.",
    done: "Agreed!",
  },
};

export const FERME_STR = {
  fr: {
    /* ⚠️⚠️ ZIP 450 — LA QUÊTE EST TRADUITE. Cette ligne disait `star: STAR_EN`, et
       c'était la seule des 1 081 clés du fichier à ne pas être bilingue : le public
       visé ne pouvait lire aucune ligne de la seule histoire du jeu. */
    star: STAR_FR,
    /* 2026-10-04 — les médailles de la ferme (voir medailles.js). ⚠️ AUCUN SPOIL
       AVANT L'AVIS : tant que la quête n'a pas annoncé la pluie, elle s'appelle
       « le chantier naval » (consigne transversale de QUETE.md). */
    medals: {
      hudTip: "Médailles de la ferme",
      title: "🏅 Médailles de la ferme",
      sub: "Chaque grande quête achevée laisse une médaille à la ferme. Elle reste, même quand on rejoue la quête.",
      name: { star: "Le Bateau des Étoiles" },
      nameEarly: { star: "Le chantier naval" },
      hidden: "Une histoire à venir…",
      stateNone: "Pas encore commencée.",
      stateRunning: "En cours.",
      stateReplay: "Rejouée en ce moment — la médaille est déjà gagnée.",
      wonOn: (day, date) => `Gagnée le jour ${day} · ${date}`,
      wonBy: (names) => `Par ${names}`,
      times: (n) => `Achevée ${n} fois`,
      replay: "↻ Rejouer la quête",
      replayConfirm: "La quête repart de zéro pour toute la ferme : le navire, les étoiles, les audiences. La médaille, elle, reste. Rejouer ?",
      wonToast: "🏅 La ferme reçoit une médaille : le Bateau des Étoiles !",
      againToast: (n) => `🏅 Le Bateau des Étoiles, achevé une ${n}e fois !`,
      wonChat: "La ferme a gagné la médaille du Bateau des Étoiles.",
      againChat: (n) => `Le Bateau des Étoiles a été achevé une ${n}e fois.`,
      replayToast: (who) => `${who} relance le Bateau des Étoiles. La médaille reste.`,
      close: "Fermer",
    },
    /* 2026-10-04 — les bousculades (voir RESIDENT_TEMPERS, fermeConstants.js). Trois
       caractères, trois registres : le bougon mord, le patient soupire, le doux
       s'excuse (même quand c'est vous qui lui êtes rentré dedans). */
    resBump: {
      grumpy: ["Non mais regarde où tu marches !", "Eh ! Tu veux ma place, aussi ?", "Ça va, je te dérange pas ?", "La rue est large, pourtant.", "Mes pieds ! Mes pieds !", "On se connaît, peut-être ?"],
      patient: ["Eh, doucement…", "Oh là, on se calme.", "Deux fois, ça commence à faire.", "Tu me cherches, ou quoi ?", "Je t'avais vu, moi."],
      kind: ["Oh, pardon !", "Excuse-moi, j'étais dans la lune.", "Oups, toutes mes excuses !", "Pardon, pardon, je passe.", "Oh ! Je regardais ailleurs."],
    },
    /* ⚠️ ZIP 480 — l audience chez le maire. Une seule table, deux langues : voir
       la note au-dessus de MAIRE_FR. */
    maire: MAIRE_FR,
    /* ⚠️⚠️ HORS-ZIP 2026-09-02 — `maireFor(fem)` REND LA TABLE DU MAIRE **OU** DE
       LA MAIRE, et c'est par ELLE que la vue passe désormais. `maire` reste
       exposée (le masculin est le cas par défaut, et une clé qui disparaît est
       une clé que `verify-strings` réclame), mais tout ce qui s'affiche pendant
       une audience passe par `maireFor`.
       ⚠️ ELLE PREND UN BOOLÉEN, PAS UNE CLÉ DE MAIRE, et c'est délibéré : ce
       fichier n'importe RIEN (il est lu par le jeu, par les bancs et par les
       outils), et lui faire connaître `TOWN_CANDIDATES` créerait une seconde
       liste de qui est une femme — exactement le doublon que ce chantier vient
       de supprimer. L'unique source est `C.mayorIsFem` ; ici on ne fait que
       recevoir sa réponse. */
    maireFor: (fem) => maireFor(fem),
    /* ⚠️ LA SURCHARGE BRUTE, POUR LE BANC ET POUR LUI SEUL. `maireFor` rend la
       table FUSIONNÉE : on ne peut donc plus y distinguer ce qui a été décliné
       de ce qui a été hérité, et un contrôle qui compare la fusion à la base
       trouve forcément que « tout existe » — c'est-à-dire un contrôle qui ne
       peut pas échouer (441). Ce qu'il faut vérifier, c'est la LISTE de ce
       qu'on a écrit : chaque clé désigne-t-elle une clé réelle, et chacune
       change-t-elle vraiment quelque chose ? */
    maireFem: () => MAIRE_FR_F,
    // --- Mise à jour gare 2026-07 (créatures marines, canards, gare, visiteurs, saisons) ---
    seaCaught: (n) => `Prise rare : ${n} !`,
    seaBite: (n) => `Quelque chose d'inhabituel mord... ${n} ?!`,
    stationName: "Gare du village",
    promptStation: "E : panneau d'annonces de la gare",
    adsTitle: "🚉 Panneau d'annonces",
    adsIntro: "Affiche ce que la ferme vend pour attirer des visiteurs par le train. Chaque nouvelle annonce coûte des frais d'affichage (caisse commune). Les prix ne sont pas affichés : les visiteurs font leurs offres.",
    adsFee: (c) => `Frais : ${c} or par nouvelle annonce`,
    adsSave: "Afficher les annonces",
    adsSaved: (c) => c > 0 ? `Annonces affichées (${c} or de frais).` : "Annonces mises à jour.",
    adCatCrops: "🌾 Cultures et légumes",
    adCatAnimal: "🥚 Produits de la ferme",
    adCatFish: "🐟 Poissons et pêche",
    adCatResources: "🪵 Bois et pierre",
    adsBlacklistTitle: "🚫 Liste noire",
    adsBlacklistEmpty: "Personne n'est banni pour l'instant.",
    adsBlacklistHint: "Un visiteur banni ne reviendra plus jamais par le train.",
    visitorArrived: (n) => `🚂 ${n} arrive par le train !`,
    visitorsArrived: (ns) => `🚂 Des visiteurs arrivent par le train : ${ns} !`,
    visitorLeftChat: (n) => `${n} repart vers la gare.`,
    promptVisitor: (n) => `Q : parler à ${n}`,
    visitorPanelTitle: (n) => `🧳 ${n}`,
    visitorWantsBuy: (n, q, c, p) => `${n} veut acheter ${q} × ${c} et propose ${p} or pièce.`,
    visitorRichBonus: (b) => `Et ${b} or de prime si l'affaire est conclue !`,
    visitorWantsChat: (n) => `${n} est simplement venu(e) voir la ferme et discuter.`,
    visitorDemand: (n, g0) => `${n} exige ${g0} or de la caisse, sinon nos récoltes et notre or vont y passer !`,
    visitorUrgent: "URGENT",
    visitorAccept: "Conclure la vente",
    visitorChatBtn: "Discuter",
    visitorPayBtn: (g0) => `Payer ${g0} or`,
    visitorRefuseBtn: "Refuser",
    visitorBlacklistBtn: "Bannir ce visiteur",
    visitorNotEnough: "Tu n'as pas assez de cette culture sur toi.",
    visitorDealDone: (n, g0) => `Vente conclue avec ${n} : +${g0} or dans la caisse !`,
    visitorChatDone: (n) => `${n} a apprécié la discussion. (amitié +1)`,
    visitorPaid: (n, g0) => `${n} empoche ${g0} or et repart. Quel personnage...`,
    visitorRelation: (r) => `Amitié : ${r}`,
    visitorStock: (h, n) => `Tu portes ${h} / ${n} demandés.`,
    visitorEasyNote: "Commande facile : c'est déjà en stock, petit prix.",
    visitorPrepNote: "Commande à préparer : plus longue, mieux payée.",
    visitorRewardGift: (g) => `En plus de l'or, ${g} si l'affaire est conclue !`,
    visitorGiftGranted: (n, g) => `🎁 ${n} laisse un cadeau : ${g} !`,
    visitorGiftQueued: (n, g) => `🎁 ${n} promet un cadeau : ${g}. Il sera livré dès que possible !`,
    visitorGiftPromised: (n, g) => `🎁 ${n} promet de t'envoyer un cadeau : ${g}. Il arrivera dans quelques minutes !`, // zip 250
    visitorGiftDelivered: (n, g) => `🎁 Le cadeau promis par ${n} vient d'arriver dans ton sac : ${g} !`, // zip 250
    giftSeed: (s) => `des graines uniques (${s})`,
    giftDecor: (d) => `une décoration unique (${d})`,
    giftPet: (pt) => `un animal de compagnie (${pt})`,
    meetBtn: "Rejoindre à la mairie",
    // ⚠️ ZIP 392 : PLUS LUE NULLE PART. L'ancien empilement coupait la liste à
    // 3 cartes et résumait le reste par cette ligne. Le panneau repliable les
    // montre TOUTES (liste défilante) et porte le total sur sa pastille : il
    // n'y a plus de « reste » à annoncer. Conservée et commentée plutôt que
    // supprimée, même convention qu'PASSAGE_PET_CATCH_CHANCE au zip 388 —
    // elle documente l'ancien comportement, et la retirer ferait mentir le
    // comptage de parité sans rien gagner.
    notifMore: (n) => `+${n} autre(s) visiteur(s) en attente`,
    visitorChatSaid: (n, l0) => `${n} : ${l0}`,
    visitorChatLines: [
      [
        "Belle journée pour une balade, non ?",
        "Le train était plein aujourd'hui, votre ferme fait parler d'elle !",
        "Ça sent bon la terre fraîche par ici.",
        "Je ne fais que passer, mais l'endroit est charmant.",
      ],
      [
        "Content(e) de vous revoir ! Je pense souvent à cette ferme.",
        "J'ai raconté vos récoltes à tout le wagon, ils étaient jaloux.",
        "Vous m'offrez toujours un bon moment ici.",
        "La place de la mairie est mon coin préféré de la vallée.",
      ],
      [
        "Entre amis, pas besoin de marchander longtemps !",
        "Je garde toujours une place pour vous dans mes bagages... et un cadeau parfois.",
        "Cette ferme, c'est un peu ma deuxième maison maintenant.",
        "Si vous passez un jour à Valley Town, ma porte vous est ouverte.",
      ],
    ],
    // --- Zip 376 : Carla Garfield ---
    // Ses répliques de conversation remplacent visitorChatLines pour elle
    // seule (voir chatLinesFor dans FermeGame.js). MÊME FORME que le pool
    // générique — 3 paliers d'amitié x VISITOR_CHAT_LINES lignes — parce que
    // resolveVisitorChat tire l'indice sans savoir de qui il s'agit : changer
    // la forme casserait le tirage. Progression voulue : elle juge, puis elle
    // s'attendrit, puis elle laisse entendre qu'elle a une idée derrière la
    // tête (la proposition viendra à son propre chantier).
    carlaChatLines: [
      [
        "Ne le prenez pas mal, mais tout le monde ici s'habille comme un sac à patates.",
        "J'ai vu votre ferme depuis le train. J'ai surtout vu ce que vous portez.",
        "De la bonne terre, de belles bêtes, et pas un vêtement qui tienne debout. Quel gâchis.",
        "Carla Garfield. Retenez ce nom, vous en aurez besoin un jour.",
      ],
      [
        "Vous, au moins, vous m'écoutez. Ça vous changera de la coupe que vous avez là.",
        "Je commence à comprendre cet endroit. Il lui manque peu de chose, en vérité.",
        "Leo, note : la ferme a du potentiel. Non, pas sur ce carnet-là, l'autre !",
        "Un jour, je vous montrerai ce qu'on peut faire d'une silhouette pareille.",
      ],
      [
        "Je ne dis pas ça à tout le monde : vous, vous pourriez porter quelque chose de bien.",
        "J'ai des collections que personne dans cette vallée n'a jamais vues.",
        "Gardez vos pierres précieuses. Vous saurez bientôt quoi en faire.",
        "Nous reparlerons de tout ça, vous et moi. Leo, on y va — les malles ne se portent pas seules.",
      ],
    ],
    // Rembarrages lancés à Leo en pleine balade (bulle cosmétique, jouée
    // localement, aucun message réseau — voir C.CARLA_SCOLD_MS).
    carlaScoldLines: [
      "Leo. Les cartons. DROITS.",
      "Non, Leo, pas dans la boue.",
      "Tu respires trop fort, Leo.",
      "Plus vite, Leo, on n'a pas la journée.",
    ],
    carlaAssistant: "Accompagnée de Leo, son assistant.",
    leoName: "Leo",
    visitorThanks: (n) => `${n} vous remercie et flâne encore un peu sur la place.`,
    visitorHomeChat: (n) => `${n} rentre à la gare, ravi(e) de sa visite.`,
    visitorArrivalGift: (n, g) => `🎁 ${n} est venu(e) avec un cadeau : ${g} !`,
    visitorTotal: (t) => `${t} or au total`,
    visitorPerUnit: (p) => `${p} or / unité`,
    visitorPocket: "En poche",
    visitorCloseBtn: "Plus tard",
    visitorChatTitle: "Discussion",
    promptTrainRide: "E : prendre le train pour Valley Town",
    promptTrainBack: "E : reprendre le train vers la ferme",
    trainToTownToast: "🚆 Bienvenue à Valley Town !",
    train: { passer: "E : passer le voyage", ferme: "LA FERME", ville: "VALLEY TOWN" },   // 2026-12-24 — le voyage en train (`trainJeu.js`) ; les deux noms sont peints sur les gares
    trainToFarmToast: "🚆 Retour à la ferme.",
    promptTownHouse: (n) => `Maison de ${n}`,
    promptTownHouseSale: "Maison à vendre",
    promptTownSleep: "E : dormir chez soi",
    promptTownSleepFull: "Chez soi (pas fatigué)",
    // 2026-10-16 — l'intérieur des maisons (docs/PROJETS.md §6, lot 1)
    promptTownHome: "E : entrer chez soi",
    promptHomeExit: "E : sortir dans la rue",
    // 2026-10-18 (lot 2b) — le catalogue et les cartons
    promptHomeCatalog: "E : feuilleter le catalogue",
    promptHomeUnbox: "E : déballer le carton",
    homeCatalogTitle: "Catalogue Maison",
    homeCatalogEdition: (saison) => `Édition de ${saison} — livré demain matin, devant ta porte`,
    homeCatalogPage: (p) => ({ sejour: "Séjour", chambre: "Chambre", entree: "Entrée", murs: "Aux murs", fenetres: "Fenêtres", colette: "🧵 Chez Colette" })[p],
    homeCatalogOrder: "Commander",
    homeCatalogDelivery: "La caisse commune paie. Le carton arrive demain matin.",
    homeCatalogFull: "L'entrée déborde de cartons : déballe d'abord ceux qui sont là.",
    homeCatalogCartons: (enRoute, livres) => `📦 En route : ${enRoute} · Livrés : ${livres}`,
    homeOrdered: (nom) => `📦 ${nom} : commandé. Livraison demain matin, devant la porte.`,
    homeUnboxed: (nom) => `📦 ${nom} : déballé, il t'attend au garde-meuble (B).`,
    // 2026-10-21 (lot 2c) — les lumières, le feu, les objets de mur, la revente
    promptHomeSwitchOn: "E : allumer la pièce",
    promptHomeSwitchOff: "E : éteindre la pièce",
    promptHomeLampOn: "E : allumer la lampe",
    promptHomeLampOff: "E : éteindre la lampe",
    promptHomeFireOn: "E : allumer le feu",
    promptHomeFireOff: "E : éteindre le feu",
    promptHomeFireRevive: "E : remettre une bûche",
    homeSellBtn: (prix) => `Vendre ${prix}`,
    homeThrowBtn: "Jeter",
    homeSellConfirm: (prix) => `Vendre pour ${prix} ?`,
    homeThrowConfirm: "Jeter pour de bon ?",
    homeSellNo: "Offert avec la maison : il ne se vend pas.",
    homeSold: (nom, prix) => `💰 ${nom} vendu ${prix} or — la moitié de son prix revient à la caisse commune.`,
    homeThrown: (nom) => `🗑️ ${nom} : jetée.`,
    // 2026-10-22 (lot 2d) — Colette : les rideaux, la teinture
    promptHomeDrapeClose: "E : tirer les rideaux",
    promptHomeDrapeOpen: "E : ouvrir les rideaux",
    homeTeinteName: (id) => ({ sauge: "sauge", canard: "canard", rouille: "rouille", lin: "lin", prune: "prune", moutarde: "moutarde", nuit: "bleu nuit", poudre: "rose poudré", bouteille: "vert bouteille", perle: "gris perle", bordeaux: "bordeaux", ciel: "bleu ciel",
      cognac: "cognac", chocolat: "chocolat", vert: "vert anglais", marine: "marine", noir: "noir" })[id],
    homeTeinteDe: (nom, t) => `${nom} — teint ${t}`,
    homeColetteHello: "« Un rideau qui tombe bien, c'est la moitié d'une pièce. Apporte-moi ce que tu veux changer, je te le rends demain matin. »",
    homeColetteMesure: "Rideaux sur mesure",
    homeColetteMesureHint: (prix) => `Dans la teinte de ton choix — ${prix} or, livrés demain matin.`,
    homeColetteDye: "Teinture",
    homeColetteDyeHint: "Le meuble part chez Colette et revient teint demain matin, dans un carton devant la porte.",
    homeColetteDyeEmpty: "Rien à teindre au garde-meuble : ranges-y d'abord un canapé, un fauteuil, un lit ou des rideaux (B).",
    homeColetteDyeBtn: (prix) => `Teindre — ${prix} or`,
    homeColetteSans: "🧵 Une couturière à la ferme ferait des rideaux sur mesure et teindrait tes tissus.",
    homeDyed: (nom, t) => `🧵 ${nom} part chez Colette : retour en ${t} demain matin, dans un carton.`,
    homeDecoHelpRideau: "Clic près d'une fenêtre : y pendre les rideaux · Suppr : les ranger · Échap : lâcher",
    homeDecoOrphelin: "décrochés (la façade a changé)",
    // 2026-10-22 (lot 4) — la sonnette, le double des clés, s'asseoir
    promptHomeRing: (n) => `E : sonner chez ${n}`,
    promptHomeKeyDoor: (n) => `E : entrer chez ${n} (ton double des clés)`,
    promptHomeSit: "E : s'asseoir",
    promptHomeStand: "E ou un pas : se lever",
    promptHomeKeysHook: "E : le crochet à clés",
    homeRang: (n) => `🔔 Tu as sonné chez ${n}…`,
    homeBellNone: (n) => `🔔 Personne ne répond chez ${n}.`,
    homeNobody: (n) => `🚪 Personne à la maison : ${n} n'est pas là.`,
    homeBellWait: "🔔 Tu viens de sonner : patiente un peu.",
    homeNoInterior: (n) => `🚪 La maison de ${n} n'a pas encore d'intérieur.`,
    homeBellAsk: (n) => `${n} sonne chez toi.`,
    homeBellOpen: "Ouvrir",
    homeBellRefuse: "Refuser",
    homeBellLate: "Trop tard : la sonnette s'est tue.",
    homeBellYes: (n) => `🚪 ${n} t'ouvre. Entre !`,
    homeBellNo: (n) => `🚪 ${n} ne peut pas t'ouvrir pour l'instant.`,
    homeKeyOpen: (n) => `🔑 Tu entres chez ${n} avec ton double.`,
    homeNoKey: "🔑 Ce double ne t'appartient plus.",
    homeKeyIn: (n) => `🔑 ${n} entre chez toi avec son double.`,
    homeGuestHere: (n) => `${n} est chez toi`,
    homeShowOutBtn: "Raccompagner",
    homeShownOut: (n) => `🚪 ${n} te raccompagne à la porte.`,
    homeKeysTitle: "Le crochet à clés",
    homeKeysHint: (reste, tout) => `Un double ouvre ta porte sans sonner, même quand tu n'es pas là. Au crochet : ${reste} sur ${tout}.`,
    homeKeysNobody: "Personne d'autre n'a encore rejoint la ferme.",
    homeKeysGive: "Confier un double",
    homeKeysTake: "Reprendre le double",
    homeKeyGiven: (n) => `🔑 Tu confies un double de tes clés à ${n}.`,
    homeKeyTaken: (n) => `🔑 Tu reprends le double de ${n}.`,
    homeKeyGot: (n) => `🔑 ${n} te confie un double de ses clés : sa porte s'ouvre pour toi.`,
    homeKeyLost: (n) => `🔑 ${n} reprend son double des clés.`,
    promptHomeBed: "E : se coucher",
    promptHomeBedFull: "Le lit (pas fatigué)",
    homeEnterToast: "🏠 Chez soi. La maison est vide — pour l'instant.",
    homeExitToast: "🚪 Dans la rue.",
    homeNoMap: "🗺️ La carte se lit dehors.",
    // 2026-10-16 (lot 2a) — le mode déco
    homeDecoBtn: "Décorer (B)",
    homePlanBtn: "Plan de la maison (P)",      // 2026-10-17 (soir) : la vue du niveau entier, à la demande
    homePlanOn: "📐 Plan entier du niveau",
    homePlanOff: "🏠 Vue par pièce",
    homeDecoTitle: "Décorer",
    homeDecoTabMeubles: "Meubles",
    homeDecoTabMurs: "Murs et sols",
    homeDecoDone: "Terminé",
    homeDecoRotate: "Tourner",
    homeDecoStore: "Ranger",
    homeDecoEmpty: "Le garde-meuble est vide. Clique sur un meuble de la pièce pour le déplacer.",
    homeDecoPickRoom: "Clique sur une pièce pour choisir son papier, son lambris et son sol.",
    homeDecoHelp: "Clic : prendre / poser · R ou clic droit : tourner · Suppr : ranger au garde-meuble · Échap : lâcher, puis sortir",
    homeDecoHelpMurs: "Chaque changement se paie avec la caisse commune et se voit aussitôt.",
    homeDecoNotMine: "On ne décore que chez soi.",
    homeRefus: (r) => ({ sprite: "Ce meuble ne se pose pas ici.", niveau: "Ce niveau n'existe pas.", grille: "Position invalide.", dehors: "Hors de la pièce.", escalier: "Pas dans l'escalier.", mur: "Il touche un mur.", meuble: "Un autre meuble est déjà là.", porte: "Devant une porte : il faut pouvoir passer.", passage: "Il couperait le passage : une pièce ne serait plus accessible.", inconnu: "Ce meuble n'est plus là.", catalogue: "Hors catalogue.", piece: "Pas dans cette pièce.", deja: "C'est déjà le cas.", or: "Pas assez d'or dans la caisse.", equipement: "Il y a déjà un équipement de la maison ici.", cartons: "L'entrée déborde de cartons : déballe d'abord ceux qui sont là.", enRoute: "Ce carton est encore en route.",
      // 2026-10-21 (lot 2c) — les objets de mur, la revente
      ouverture: "Pas sur une porte ni sur une fenêtre.", applique: "Une applique est déjà là.", interrupteur: "L'interrupteur est là.", mural: "Un autre cadre est déjà là.", hauteur: "Le mur est trop bas ici.", depart: "Offert avec la maison : il ne se vend pas.",
      // 2026-10-22 (lot 2d) — les rideaux, la teinture
      fenetre: "Pas de fenêtre ici.", rideau: "Cette fenêtre a déjà ses rideaux.", teinte: "Colette n'a pas cette teinte.", colette: "Colette n'habite pas la ferme.",
      // 2026-10-22 (lot 4) — les visites
      invite: "Il faut être dans la maison.", cle: "On ne se confie pas ses propres clés.", doubles: "Plus aucun double au crochet : reprends-en un d'abord." })[r],
    homeDecorKind: (q) => ({ papier: "Papier", lambris: "Lambris", sol: "Sol" })[q],
    homeDecorName: (q, v) => (q === "papier" ? { platre: "Plâtre", rayures: "Rayures", fleurs: "Fleurettes", toile_bleue: "Toile bleue", vert_anglais: "Vert anglais", damas: "Damas", pois: "Pois" }[v]
      : q === "lambris" ? { "": "Aucun", creme: "Crème", sauge: "Sauge", bleu: "Bleu", bois: "Bois", faience: "Faïence" }[v]
      : { "parquet:chene": "Chêne", "parquet:miel": "Miel", "parquet:noyer": "Noyer", "parquet:blanchi": "Blanchi", "parquet:brut": "Brut", "ciment:classique": "Ciment", "ciment:bleu": "Ciment bleu", "tomettes:rouge": "Tomettes", "carreaux:blanc": "Cabochons" }[v]),
    homeMeubleName: (s) => ({ canape: "Canapé sauge", canape_canard: "Canapé canard", fauteuil: "Fauteuil club", fauteuil_vert: "Fauteuil vert", table_basse: "Table basse", tapis: "Kilim", tapis_bleu: "Kilim bleu", bibliotheque: "Bibliothèque", lampadaire: "Lampadaire", lampadaire_moutarde: "Lampadaire moutarde", poele: "Poêle à bois", plante_morte: "Plante morte", plante_verte: "Figuier lyre", gueridon: "Guéridon", portemanteau: "Portemanteau", lit: "Lit", tableau: "Tableau", escalier: "Escalier",
      // 2026-10-17 — les équipements de la maison (fixes : ils viennent avec elle, ne se déplacent pas)
      radiateur_8: "Radiateur en fonte", radiateur_11: "Radiateur en fonte", radiateur_14: "Radiateur en fonte", cheminee: "Cheminée de marbre",
      plan_travail_118: "Plan de travail", plan_travail_165: "Plan de travail", evier: "Évier", cuisiniere: "Cuisinière", baignoire: "Baignoire",
      lavabo: "Lavabo", wc: "Toilettes", poteau: "Poteau de charpente",
      // 2026-10-21 (lot 2c) — les objets de mur
      tableau_paysage: "Paysage aux peupliers", tableau_nature: "Nature morte aux fruits", tableau_portrait: "Portrait d'un aïeul", miroir_mural: "Miroir doré", horloge: "Horloge de cuisine",
      // 2026-10-22 (lot 2d) — les rideaux
      rideaux: "Rideaux de lin", rideaux_sauge: "Rideaux sauge", rideaux_rouille: "Rideaux rouille" })[s],
    devHomeDeliverBtn: "Livrer les cartons maintenant",
    devColetteBtn: "🧵 Colette emménage",   // 2026-10-22 (lot 2d)
    devColetteChat: (n, r) => (r === "ok" ? `${n} installe Colette à la ferme (menu développeur) : sa page s'ouvre au catalogue.` : r === "deja" ? `Colette habite déjà la ferme.` : `La ferme est pleine : Colette ne peut pas emménager.`),
    devHomeDeliverChat: (n, k) => `${n} : ${k} carton(s) livré(s) devant la porte (menu développeur).`,
    devHomeGiftChat: (n, k) => `${n} reçoit ${k} meubles au garde-meuble (menu développeur).`,
    homeLevelName: (k) => ({ rdc: "Rez-de-chaussée", etage: "Étage", combles: "Combles" })[k],
    homeRoomName: (k) => ({ cage: "Escalier", entree: "Entrée", sejour: "Séjour", cuisine: "Cuisine", palier: "Palier", bains: "Salle de bains", dressing: "Dressing", chambre: "Chambre", combles: "Sous les toits" })[k],
    toastYourHouse: "C'est votre maison à Valley Town. Aménagement intérieur à venir !",
    toastTheirHouse: (n) => `C'est la maison de ${n}.`,
    toastHouseSale: "Cette maison attend un nouveau fermier.",
    townSaleSign: "À vendre",
    /* Zip 425 — Valley Town refaite. ⚠️ LE MOT « MAIRIE » EST DÉSORMAIS PRIS :
       le bâtiment blanc à colonnes du zip 235 devient l'ÉGLISE (demande de
       Guillaume), et la mairie est un bâtiment NEUF, ailleurs. Les deux libellés
       doivent donc être aussi éloignés l'un de l'autre que les deux bâtiments. */
    promptTownChurch: "⛪ Église de Valley Town",
    promptTownHall: "🏛️ Hôtel de ville",
    /* 2026-12-29 — LE TRIBUNAL FERMÉ (`C.TRIBUNAL_FERME`). La raison est vraie dans le jeu : personne n'y a jamais rien jugé. Pas de date : une date dépassée mentirait. */
    tribunalFerme: {
      invite: "E : lire l'avis du tribunal (fermé)", titre: "Tribunal de Valley Town", sous: "FERMÉ POUR TRAVAUX", signe: "Le greffe",
      texte: ["Depuis son ouverture, ce tribunal n'a pas eu une seule affaire à juger. La vallée s'entend trop bien, et nos bancs sont restés vides.", "Nous en profitons pour refaire toutes les salles. À la réouverture, la justice aura un lieu digne d'elle, et enfin de quoi s'occuper.", "D'ici là, les querelles se règlent au boulodrome."],
      journal: "Tribunal : fermé pour travaux, faute d'affaires à juger. Réouverture prochaine.", mairie: "Juste à côté, de l'autre côté de l'esplanade. Il est fermé pour travaux.",
    },
    promptTownCourt: "⚖️ Tribunal de Valley Town",
    /* ⚠️ L'INVITE DE SAUT EST LA SEULE FAÇON D'APPRENDRE LA MÉCANIQUE. Elle
       n'apparaît QUE lorsque le saut est réellement possible (voir tryTownJump) :
       une invite affichée en permanence deviendrait du décor, et une invite qui
       ment une fois n'est plus jamais crue. */
    promptTownJump: "Espace : sauter du rebord",
    /* Zip 432 — le taxi. Les noms d'arrêts sont indexés par la CLÉ que
       townTaxiStops dérive des constantes de lieux : ajouter un monument,
       c'est ajouter une ligne ici, et rien d'autre. */
    promptTaxiBoard: "E : monter dans le taxi",
    taxiBtn: "Taxi", taxiBtnCall: "Appeler un taxi", taxiBtnCancel: "Annuler la course",
    taxiCalled: "🚕 Taxi appelé — il arrive.",
    taxiNoRoad: "Il faut être au bord d'une rue pavée pour héler un taxi.",
    taxiNotHere: "Le taxi ne circule qu'à Valley Town.",
    taxiUnreachable: "Aucune rue accessible d'ici pour le taxi.",
    taxiAsk: "Où allez-vous ?",
    taxiTitle: "Où allez-vous ?",
    taxiHint: "Le taxi vous dépose au trottoir le plus proche.",
    taxiCancel: "Annuler",
    taxiArrived: "🚕 Nous y voilà. Bonne journée !",
    taxiDropped: "🚕 Vous descendez du taxi.",
    taxiStop: (k) => ({
      home: "Chez moi", pool: "La piscine", boules: "Le boulodrome", salon: "Le salon de coiffure", ruin: "La maison hantée",
      plazaRink: "La patinoire de la grand-place", plazaSkate: "Le skatepark de la grand-place",
      station: "La gare", plaza: "La grand-place", market: "Le marché",
      hall: "L'hôtel de ville", church: "La cathédrale", court: "Le tribunal",
      boutique: "La Maison Garfield", park: "Le parc et son kiosque",
      lake: "Le lac et son ponton", belvedere: "Le belvédère",
      artisans: "Le quartier des artisans", cemetery: "Le cimetière",
    })[k] || k,
    taxiWalk: (n) => n <= 1 ? "au pied" : ("≈ " + n + " pas à pied"),
    /* ═══════════════════════════════════════════════════════════════════════
       ZIP 426 — L'INTÉRIEUR DU TRIBUNAL.
       ⚠️ CHAQUE PIÈCE DIT CE QU'ELLE FERA, ET DIT QU'ELLE NE LE FAIT PAS
       ENCORE. C'est la demande explicite de Guillaume (« expliquer que le
       tribunal sera opérationnel bientôt ») et c'est aussi la seule façon de
       livrer un bâtiment vide sans qu'il passe pour cassé : un joueur à qui
       l'on annonce la suite attend, un joueur devant une porte muette croit à
       un bug (même raisonnement que `bridgeNoDest`, zip 386). */
    promptCourtEnter: "E : entrer au tribunal",
    promptCourtExit: "E : ressortir en ville",
    promptCourtBoard: "E : lire le panneau d'affichage",
    promptCourtDoor: (n) => `${n} — E : lire la plaque`,
    promptCourtStairsUp: "Monter à l'étage",
    promptCourtStairsDown: "Descendre au sous-sol",
    courtFloorName: (k) => ({ ground: "Rez-de-chaussée", upper: "Étage", basement: "Sous-sol", hall: "Hôtel de ville", hallUp: "Hôtel de ville — étage", church: "Église", churchLoft: "Tribune d'orgue", churchTower: "Beffroi" }[k] || k),   // 444 — sans lui le bandeau affiche la clé brute
    /* ═══ ZIP 441 — L'ÉGLISE. ════════════════════════════════════════════════
       ⚠️ AUCUNE DE CES PHRASES NE PROMET UN SERVICE, et c'est la décision de
       Guillaume : « décor de haute tenue plus ambiance jouable, SANS service ».
       Une église qui dirait « bientôt » relancerait l'attente que le 439 vient
       justement d'éteindre pour la mairie et le tribunal. Elle ne promet rien,
       elle donne trois gestes, et les trois marchent. */
    churchEnterToast: "⛪ Église de Valley Town. Le silence, la pierre fraîche, et l'orgue là-haut.",
    churchExitToast: "⛪ Vous ressortez sur le parvis.",
    churchSitToast: "🪑 Vous vous asseyez. Une touche de direction pour repartir.",
    churchCandleToast: "🕯️ Tu allumes un cierge.",
    churchCandleFull: "🕯️ Le râtelier est plein — les cierges se consumeront d'ici demain.",
    churchOrganToast: "🎹 Vous posez les mains sur les claviers.",
    /* ⚠️ ET CELLE-CI DIT LA VÉRITÉ SUR UNE ABSENCE. Le morceau est un fichier à
       déposer dans `public/sounds/` (voir CHURCH_ORGAN_SRC) ; tant qu'il n'y est
       pas, `playFile` avale le 404 sans un mot. Un silence non expliqué se lit
       comme une touche cassée — c'est la leçon des portes du 426, appliquée à
       du son. */
    churchOrganMute: "🎹 Vous jouez, mais la soufflerie est muette (le morceau n'est pas encore installé).",
    promptChurchStand: "Se lever",
    promptChurchOrgan: "S'asseoir à l'orgue",
    promptChurchCandle: "Allumer un cierge",
    promptChurchPew: "S'asseoir",
    // ZIP 438 — l'hôtel de ville.
    promptTownHallEnter: "E : entrer à l'hôtel de ville",   // 2026-11-07 — audit M11 : un seul format, « E : … »
    promptPriceBoard: "Lire le tableau des cours",
    hallEnterToast: "🏛️ Hôtel de ville de Valley Town.",
    hallExitToast: "🏛️ Vous ressortez de l'hôtel de ville.",
    priceBoardTitle: "📈 Tableau des cours",
    priceBoardIntro: "La criée affiche les cours annoncés pour les prochains jours. Ils valent pour tout le monde et ne changent pas d'ici là — de quoi décider ce qu'on charge dans le train.",
    priceBoardFamily: "Denrée",
    priceBoardToday: "Aujourd'hui",
    priceBoardInDays: (k) => k === 1 ? "Demain" : `Dans ${k} jours`,
    priceBoardFooter: "🎪 marque les jours de marché, où les cours sont relevés.",
    courtRoomName: (k) => ({
      cadastre: "🗺️ Cadastre",
      civil: "💍 Salle des mariages",
      prices: "📈 Salle des cours",
      welcome: "💁 Accueil",
      council: "🏛️ Salle du conseil",
      mayor: "🎩 Bureau du maire",
      cityarch: "🗄️ Archives municipales",
      surveyor: "📐 Bureau du géomètre",
      courtroom: "⚖️ Salle d'audience",
      witness: "🪑 Salle des témoins",
      clerk: "📜 Greffe",
      robing: "🧥 Vestiaire des robes",
      reception: "💁 Accueil",
      judge: "👩‍⚖️ Cabinet du juge",
      jury: "🤝 Salle du jury",
      library: "📚 Bibliothèque juridique",
      landreg: "🗺️ Cadastre",
      permits: "📐 Bureau des permis",
      notary: "✒️ Étude du notaire",
      registry: "💍 État civil",
      archives: "🗄️ Archives",
      evidence: "🔖 Salle des scellés",
      cells: "🔒 Cellules de garde à vue",
      lostfound: "🧺 Objets trouvés",
      boiler: "🔥 Chaufferie",
    }[k] || k),
    // ⚠️ CES DESCRIPTIONS SONT DES PROMESSES, DONC ELLES ENGAGENT. Chacune
    // décrit un usage déduit d'une mécanique qui EXISTE déjà (parcelles à
    // vendre, constructions, échanges, pertes d'objets) — aucune n'invente un
    // système entier, ce qui serait la meilleure façon de ne jamais tenir.
    courtRoomDesc: (k) => ({
      cadastre: "Le plan de Valley Town, parcelle par parcelle. C'est ici que se vendront les terrains dont les panneaux « à vendre » jalonnent la ville.",
      civil: "Unions, noms de ferme, déclarations de familiers. La salle est prête et les chaises alignées ; il manque la cérémonie.",
      prices: "La criée. Les cours des prochains jours y sont affichés au tableau — c'est le seul guichet de la ville qui fonctionne déjà.",
      welcome: "Le guichet d'accueil : on y demande son chemin, et on repart avec un formulaire.",
      council: "Le conseil municipal délibère autour de la table ovale. Personne n'y siège encore.",
      mayor: "Le bureau du maire. Le fauteuil est tourné vers la fenêtre, comme s'il venait de sortir.",
      cityarch: "Les archives de la ville : registres, cadastres anciens, comptes de la commune.",
      surveyor: "Le géomètre trace les limites et instruit les permis de construire.",
      courtroom: "Les litiges entre fermiers s'y trancheront : promesses non tenues, dégâts, amendes. Le public s'assied derrière la barre.",
      witness: "On y patiente avant d'être appelé à la barre.",
      clerk: "Le greffe enregistrera les plaintes et délivrera les copies d'actes.",
      robing: "Les robes des avocats et du juge. Fermé au public — mais la porte n'est pas verrouillée.",
      reception: "Le guichet d'accueil orientera les visiteurs vers le bon bureau.",
      judge: "Le cabinet du juge de Valley Town. Il n'a pas encore pris ses fonctions.",
      jury: "Les jurés s'y retireront pour délibérer, à huis clos.",
      library: "Le droit de la vallée, en trente volumes que personne n'a lus.",
      landreg: "Le cadastre vendra et enregistrera les parcelles de Valley Town — les panneaux « à vendre » attendent ce bureau.",
      permits: "Les permis de construire : granges, ponts, puits, agrandissements de maison.",
      notary: "Les contrats entre joueurs : échanges garantis, dépôts, ventes de parcelles.",
      registry: "L'état civil : nom de ferme, unions, déclaration des familiers.",
      archives: "Toute l'histoire de votre ferme, jour par jour, y sera consultable.",
      evidence: "Les pièces saisies dorment ici sous scellés.",
      cells: "Trois cellules pour ceux que l'audience condamnera.",
      lostfound: "Ce que l'on perd en chemin y sera rapporté — et récupérable contre une petite taxe.",
      boiler: "La chaudière du bâtiment. Rien à y faire, tout à y entendre.",
    }[k] || ""),
    courtSoon: "⏳ Service bientôt opérationnel",
    courtBoardTitle: "⚖️ Tribunal de Valley Town",
    courtBoardIntro: "Le bâtiment est ouvert à la visite : les trois niveaux se parcourent librement. Les services, eux, ouvriront prochainement — voici ce qui s'installera derrière chaque porte.",
    courtBoardFooter: "Aucun guichet n'est encore ouvert. Les travaux d'aménagement se poursuivent d'une mise à jour à l'autre.",
    courtEnterToast: "⚖️ Tribunal de Valley Town — visite libre, services à venir.",
    courtExitToast: "⚖️ Vous ressortez du tribunal.",
    courtRoomToast: (n) => `${n} — bientôt opérationnel.`,
    // ⚠️ ZIP 439 — la plaque d'un guichet OUVERT ne dit plus « bientôt ». La
    // salle des cours annonçait « bientôt opérationnel » suivi, dans la même
    // bulle, de « c'est le seul guichet de la ville qui fonctionne déjà ».
    courtRoomToastLive: (n) => `${n} — ouvert.`,
    /* ═══ ZIP 439 — L'ACCUEIL, LES ÉLECTIONS, LES REGISTRES ═══════════════ */
    hallClerkName: "Léonie Sarrazin",
    hallClerkRole: "hôtesse d'accueil",
    promptHallClerk: "E : parler à l'accueil",
    promptMayorDoor: "E : s'adresser au maire",   // 2026-11-07 — audit M11 : l'invite vit au BUREAU (`nearMayorDesk`), on y est déjà entré
    hallClerkHello: "Bonjour ! Que puis-je faire pour vous ?",
    hallClerkAgain: "Autre chose ?",
    hallClerkClose: "Merci, au revoir",
    // Ce que le JOUEUR dit. ⚠️ Écrit à la première personne : c'est une réponse
    // qu'on lui envoie, pas un bouton de menu.
    hallTopicAsk: (k) => ({
      mayor: "J'aimerais rencontrer le maire.",
      election: "Où en sont les élections ?",
      registry: "Puis-je consulter les registres ?",
      prices: "Je viens pour les cours du marché.",
      where: "Où se trouve tel ou tel service ?",
      wedding: "Je voudrais me marier.",
      land: "Je voudrais acheter une parcelle.",
      ballot: "Je viens voter.",
      fonds: "C'est quoi, le fonds de la halle ?",
      engineer: "Connaissez-vous quelqu'un qui dessine des bateaux ?",
      fishPermit: "Je voudrais un permis de pêche.",
    }[k] || k),
    hallTopicTitle: (k) => ({
      mayor: "🎩 Rencontrer le maire",
      election: "🗳️ Les élections municipales",
      registry: "📇 Les registres de la ville",
      wedding: "💍 Les mariages",
      land: "🗺️ Le cadastre",
      ballot: "🗳️ Le scrutin",
      fonds: "📜 Le fonds de la halle",
      engineer: "📐 L'architecte naval",   // 469 — la ligne était écrite DEUX fois (préexistant)
      fishPermit: "🎣 Le permis de pêche",
    }[k] || k),
    hallMayorNow: (e, n) => `Le maire en exercice est ${e} ${n}.`,
    /* 2026-11-07 — audit G5 : le titre reste « le maire » (décision de Guillaume :
       « gardons le masculin, madame le maire »), mais le pronom suit la personne —
       « Le maire en exercice est Ninon Delaunay. Il reçoit… » se lisait comme une faute. */
    /* ⚠️ 2026-11-07 — audit M12 : « Il reçoit dans 3 jours » se lisait comme le délai
       du rendez-vous, affiché juste dessous (« Elle vous reçoit dans 4:59 ») — deux
       délais pour une question. C'est le JOUR D'AUDIENCE (le jour où le maire est
       préparé), et la phrase le dit maintenant. */
    hallMayorAudience: (d, k, fem) => k === 0
      ? `Aujourd'hui, c'est son jour d'audience : ${fem ? "elle est préparée" : "il est préparé"}, et a le temps.`
      : k === 1 ? `Prochain jour d'audience : demain (jour ${d}). Les autres jours, on le prend entre deux dossiers.`
      : `Prochain jour d'audience : dans ${k} jours (jour ${d}). Les autres jours, on le prend entre deux dossiers.`,
    hallMayorHint: "Montez l'escalier d'honneur : son bureau est au fond, à gauche. Frappez avant d'entrer.",
    hallElecNext: (d, k) => k === 0
      ? "Le scrutin a lieu AUJOURD'HUI. Le dépouillement est affiché ci-dessous."
      : `Prochain scrutin dans ${k} jour(s), au jour ${d}.`,
    hallElecTerm: (t) => `Mandat n° ${t}`,
    hallElecVotes: "voix",
    hallElecMine: (n) => `dont ${n} de vos résidents`,
    hallElecNoResidents: "Aucun de vos résidents n'a encore pris part au scrutin — ils votent dès qu'ils s'installent à la ferme.",
    hallElecFooter: "Les cinq candidats se représentent à chaque mandat. La ville compte plusieurs centaines d'électeurs : vos résidents pèsent, ils ne décident pas.",
    hallRegistryTitle: "📇 Registre des habitants",
    hallRegistryIntro: "L'état civil tient la liste de celles et ceux qui vivent à la ferme. Elle sert aux convocations, aux publications de bans et aux listes électorales.",
    hallRegistryEmpty: "Le registre est vide : personne ne s'est encore installé à votre ferme.",
    hallRegistryCount: (n) => `${n} habitant(s) inscrit(s).`,
    hallRegistryVote: (e, n) => `a voté ${e} ${n}`,
    hallFondsIntro: "C'est lui qui garantit qu'on ne vend jamais en ville à moindre prix qu'à sa propre ferme. Personne ici ne sait ce qui l'alimente — les services n'ont jamais pu établir l'origine du revenu, et la ville s'apprête à le clore faute de titulaire connu.",
    hallFondsWhere: "L'avis est affiché au tableau des nouvelles, sur la place. Allez le lire, vous en saurez autant que moi.",
    hallSoonWedding: "Les publications de bans sont prêtes et la salle est dressée — il manque l'officier d'état civil. Revenez à la prochaine mise à jour : la salle des mariages est la deuxième porte à gauche.",
    hallSoonLand: "Le plan est affiché au cadastre, première porte à gauche. La vente, elle, passera par le notaire du tribunal : on choisit ici, on signe là-bas.",
    /* ═══ 2026-09-04 — LE PERMIS DE PÊCHE EN VILLE ═══════════════════════ */
    hallFishPermitIntro: (p, v) => `« Il est interdit de pêcher dans les eaux de la commune sans autorisation. » Un permis coûte ${p} or et reste valable ${v}.`,
    hallFishPermitHave: (v) => `Vous avez un permis valide encore ${v}.`,
    hallFishPermitNone: "Vous n'avez actuellement aucun permis valide.",
    hallFishPermitBanned: (v) => `« Vous êtes interdit de retour en ville pour l'instant, encore ${v}. Revenez me voir après. »`,
    hallFishPermitDistrust: (v) => `« Après ce qui s'est passé, l'administration reste prudente encore ${v}. Vous pouvez toujours demander. »`,
    hallFishPermitAsk: "Demander le permis",
    townFishBannedToast: "🚫 Vous êtes interdit de retour en ville pour l'instant.",
    townFishNoPermit: "🚨 Pris en flagrant délit de pêche sans permis ! La prise est confisquée.",
    townFishPermitGranted: "🎣 Permis délivré par Léonie.",
    townFishPermitBanned: "« Vous êtes actuellement banni, je ne peux rien pour vous. »",
    townFishPermitDistrust: "« Après ce qui s'est passé, je préfère encore attendre. » — Léonie refuse.",
    townFishPermitNoGold: "Il vous manque d'or pour le permis.",
    chatTownFishCaught: (n, g) => `🚨 ${n} a été pris à pêcher sans permis — amende de ${g} or et banni du train.`,
    candName: (k) => ({
      vasseur: "Odile Vasseur", lantier: "Marceau Lantier", bonnefoy: "Séverine Bonnefoy",
      delaunay: "Ninon Delaunay", toussaint: "Basile Toussaint",
    }[k] || k),
    candPlatform: (k) => ({
      vasseur: "l'eau et les champs",
      lantier: "les ponts et les chemins",
      bonnefoy: "l'ordre et les comptes",
      delaunay: "le lac et le parc",
      toussaint: "l'école et les archives",
    }[k] || ""),
    hallBoardTitle: "🏛️ Hôtel de ville de Valley Town",
    hallBoardIntro: "Les services de la commune, étage par étage. L'accueil répond au rez-de-chaussée, à droite en entrant.",
    hallBoardFooter: "La salle des cours et l'accueil sont ouverts. Les autres guichets s'installent d'une mise à jour à l'autre.",
    courtOpenNow: "✅ Guichet ouvert",
    cropTipReady: "mûr !",
    cropTipWater: "à arroser",
    adsGiftsTitle: "🎁 Cadeaux promis",
    adsGiftsEmpty: "Aucun cadeau en attente.",
    adsGiftRow: (g, n) => `${g} (promis par ${n})`,
    hostileDamageChat: (n, g0, cr) => `⚠️ ${n} a frappé : ${g0} or volés, ${cr} culture(s) saccagée(s) ! Rassemblez-vous pour réparer !`,
    repairTitle: "🛠️ Réparer les dégâts",
    repairIntro: (n) => `${n} a saccagé la ferme ! Clique quand le curseur est dans la zone verte. Chaque joueur qui réussit rapproche la réparation totale.`,
    repairHits: (h, t) => `Réussites : ${h} / ${t}`,
    repairWin: "Bien joué ! Ta part de la réparation est faite.",
    repairFail: "Raté... réessaie si la fenêtre est encore ouverte.",
    repairProgress: (w0, n0) => `Réparation : ${w0} / ${n0} joueur(s). Encore un effort !`,
    repairDoneChat: (g0, cr) => `✅ Dégâts réparés ensemble : ${g0} or récupérés, ${cr} culture(s) replantée(s) !`,
    repairExpired: "La fenêtre de réparation est passée... les dégâts sont définitifs.",
    stayTitle: (n) => `🏠 ${n} veut s'installer !`,
    stayProposal: (n, j) => `${n} propose de rester vivre à la ferme et de contribuer : "${j}". Le vote doit être unanime. En cas d'égalité, un dé décidera.`,
    voteYes: "✅ Pour",
    voteNo: "❌ Contre",
    voteWaiting: "Vote enregistré, en attente des autres joueurs...",
    voteStayChat: (n) => `🎉 Vote unanime : ${n} s'installe à la ferme !`,
    residentStarted: (n, job) => `${n} s'installe dans une maison à vendre et se met au travail : ${job}.`,
    // Zip 252 : artisans / ateliers / produits.
    residentMovedIn: (n, job) => `🏡 ${n} a emménagé sur la ferme et va ${job}.`,
    residentNoRoom: "Plus de maison libre pour accueillir un résident.",
    artisanNoResident: "Il faut d'abord que l'artisan correspondant vive chez toi.",
    // Zip 302 : montgolfière (attraction touristique).
    balloonTitle: "🎈 Montgolfière",
    balloonPilotLabel: "Pilote",
    balloonNoPilot: "Aucun pilote désigné — le business est à l'arrêt.",
    balloonPilotAssigned: (n) => `🎈 ${n} prend les commandes de la montgolfière.`,
    balloonPilotRemoved: "🎈 Plus personne ne pilote la montgolfière pour l'instant.",
    balloonAssignBtn: "Désigner comme pilote",
    balloonUnassignBtn: "Retirer du poste",
    balloonPhaseIdle: (t) => `Prochain vol : ${t}`,
    balloonPhaseBoarding: (n, cap) => `Embarquement en cours — ${n}/${cap} places prises`,
    balloonPhaseFlying: "En plein vol au-dessus de la ferme...",
    balloonBoarding: (pilot) => `🎈 ${pilot} prépare la montgolfière — embarquement ouvert !`,
    balloonDeparted: (n, cap) => n > 0 ? `🎈 Décollage ! ${n}/${cap} passagers à bord.` : "🎈 La montgolfière décolle, sans passager cette fois.",
    balloonLanded: (n) => n > 0 ? `🎈 Atterrissage en douceur, ${n} passager${n > 1 ? "s" : ""} ravi${n > 1 ? "s" : ""} !` : "🎈 La montgolfière s'est posée.",
    balloonTicketSold: (name, n, cap) => `🎫 ${name} monte à bord (${n}/${cap}).`,
    balloonBuyBtn: (price) => `Réserver un tour — ${price}€`,
    balloonBuyForMeBtn: (price) => `Monter à bord (${price}€)`,
    balloonBuyForResidentBtn: (name, price) => `Envoyer ${name} (${price}€)`,
    balloonSoldToday: (n) => `${n} billet${n > 1 ? "s" : ""} vendu${n > 1 ? "s" : ""} aujourd'hui`,
    toastBalloonNotBoarding: "L'embarquement n'est pas ouvert pour l'instant.",
    toastBalloonFull: "La nacelle est complète (4 places) !",
    artisanBuilt: (b) => `🔨 ${b} construit(e) ! L'artisan peut se mettre à produire.`,
    buildingName: (bid) => ({ beehive: "Ruche", fromagerie: "Fromagerie", bakery: "Boulangerie", sawmill: "Scierie", sucrerie: "Sucrerie" }[bid] || bid),
    craftName: (item) => ({ honey: "Pot de miel", cheeseWheel: "Roue de fromage", cheesePortion: "Part de fromage", eclairChoco: "Éclair au chocolat", eclairVanilla: "Éclair à la vanille", flanVanilla: "Flan pâtissier vanille de Madagascar", gateauBasque: "Gâteau basque", butter: "Motte de beurre", bread: "Pain", croissant: "Croissant", chocolatine: "Chocolatine", painSuisse: "Pain suisse", yogurtNature: "Yaourt nature", yogurtVanilla: "Yaourt vanille" }[item] || item),
    craftSold: (name, n, gain) => `Vente : ${n} × ${name} (+${gain} or) ! Caisse commune enrichie.`,
    cheeseCut: (w, p) => `🧀 ${w} roue(s) découpée(s) en ${p} parts.`,
    promptResident: (n) => `Q — parler à ${n}`,
    recruitAsk: "Proposer d'emménager",
    residentGreet: (n, job) => `Bonjour ! Moi c'est ${n}. Mon métier, c'est ${job}.`,
    // Zip 262 (demande Guillaume) : les visiteurs À SKILL s'annoncent
    // clairement (« Je suis bûcheron et je souhaite vous aider à… »).
    skillLabel: (sk) => ({ beekeeper: "apiculteur", cheesemaker: "fromager", baker: "boulanger-pâtissier", breadmaker: "boulangère", lumberjack: "bûcheron", voyager: "marchand voyageur", sugarworker: "sucrier", stylist: "styliste", hairdresser: "coiffeur" }[sk] || sk),
    skillPitch: (sk, n) => ({
      beekeeper: `Bonjour ! Moi c'est ${n}, je suis apiculteur et je souhaite vous aider à récolter et mettre en pot le miel de la ferme.`,
      cheesemaker: `Bonjour ! Moi c'est ${n}, je suis fromager et je souhaite vous aider à transformer votre lait en fromage.`,
      baker: `Bonjour ! Moi c'est ${n}, je suis pâtissière et je souhaite vous aider à cuire pâtisseries et gâteaux.`,
      breadmaker: `${n}. Boulangère. Je fais le pain et les viennoiseries. Si vous avez du beurre, tant mieux ; sinon ce sera pain sec.`,
      lumberjack: `Bonjour ! Moi c'est ${n}, je suis bûcheron et je souhaite vous aider à abattre les arbres et casser les rochers.`,
      voyager: `Bonjour ! Moi c'est ${n}, je suis marchand voyageur et je souhaite parcourir le monde pour vous rapporter des denrées rares.`,
      // Zip suivant (demande Guillaume) : bio de Jérôme Martial, sucrier
      // martiniquais. Se présente sous son surnom, explique son parcours
      // (parti travailler ailleurs pour aider sa famille restée au pays) et
      // sa fierté d'apporter son savoir-faire à la ferme.
      sugarworker: `Bel bonjou ! Tu peux m'appeler Ti Jérôme. Je viens de Martinique — j'ai dû partir chercher du travail ailleurs pour aider ma famille restée au pays. Aujourd'hui je suis fier de faire partie de la ferme et d'y apporter mon savoir-faire de sucrier.`,
    }[sk] || `Bonjour ! Moi c'est ${n}.`),
    // Zip 299 (demande Guillaume) : petite réplique liée à son activité, affichée
    // en bulle au-dessus d'un artisan quand le joueur s'en approche.
    skillTalk: {
      beekeeper: ["Les abeilles sont de bonne humeur aujourd'hui !", "Encore quelques pots et le miel est prêt.", "Chut… n'effraie pas mes abeilles.", "Le miel coule bien cette saison."],
      cheesemaker: ["Ce fromage a besoin d'affiner encore un peu.", "Apporte-moi du lait, j'en fais des merveilles !", "Sens-moi cette meule, une pure merveille.", "La cave est à la bonne température."],
      baker: ["Bienvenue, quelle joie de te voir ! 🌞", "Le four est chaud, les gâteaux arrivent !", "Prends une brioche tant qu'elle est tiède, c'est offert !", "Ça sent bon la pâtisserie, non ? Sers-toi !"],
      // Zip 301 (demande Guillaume) : Rosalie, aigrie, parle rarement et de
      // façon désagréable (bulle affichée moins souvent, voir FermeGame.js).
      breadmaker: ["Quoi encore.", "Le pain sera prêt quand il sera prêt. Pas avant.", "Tu comptes rester planté là longtemps ?", "Pas de beurre, pas de viennoiseries. C'est comme ça.", "Hmph.", "Tu veux te battre, c'est ça ? Tu veux te battre ?", "...", "Tu veux que je te mette au four ?", "Recule"],
      lumberjack: ["J'abats, je scie, je casse du caillou !", "Encore un arbre et je fais une pause.", "Le bois part direct à la réserve commune.", "Ma hache n'a jamais été aussi affûtée."],
      voyager: ["Je repars bientôt pour des terres lointaines.", "J'ai rapporté des denrées rares du bout du monde.", "Passe commande, je te trouve ça !", "Le grand large me manque déjà."],
      // Zip suivant (demande Guillaume) : répliques créoles de Jérôme Martial
      // (sucrier), identiques FR/EN comme demandé — "Sawfe" (santé/salut) et
      // "pani tchak" restent en créole dans les deux langues.
      sugarworker: ["Bel bonjou !", "Sawfe", "pani tchak"],
    },
    // Zip 327 (demande Guillaume) : phases "renfermé"/bougon de René,
    // indépendantes du cycle travail/pause — voir RENE_GRUMPY_CYCLE_MS.
    skillTalkGrumpy: {
      beekeeper: ["...", "... Pas d'humeur, là, tout de suite. Me parle pas.", "Tu veux que je te pique ?"],
    },
    // Zip suivant (demande Guillaume) : scènes Chloé/Rosalie. Déclenchées quand
    // la bulle "rare" de Rosalie a fait 2 cycles à portée du joueur, Chloé
    // dehors (pas "à l'intérieur"). Chaque scène = suite de répliques
    // (who: "chloe"|"rosalie", text, ms) jouées en bulles successives.
    // La dernière (V11) est rare et évoque René, l'ex de Rosalie.
    chloeRosalieScenes: [
      [ // V1
        { who: "chloe", text: "ROSALIE ! Non mais on ne parle PAS comme ça aux gens, enfin !" },
        { who: "rosalie", text: "Je disais juste la vérité." },
        { who: "chloe", text: "On s'en fiche de la vérité, on est POLIS !" },
        { who: "rosalie", text: "...Bon, bon, ça va, j'ai compris." },
        { who: "chloe", text: "Pardon, elle a eu une nuit difficile..." },
      ],
      [ // V2
        { who: "chloe", text: "Alors là non, j'ai TOUT entendu depuis la boulangerie, figure-toi !" },
        { who: "rosalie", text: "J'ai le droit d'avoir un avis, non ?" },
        { who: "chloe", text: "Pas comme ça, tu ne parles pas aux clients comme ça, Rosalie, JAMAIS !" },
        { who: "rosalie", text: "C'est bon, c'est bon, j'ai compris..." },
        { who: "chloe", text: "Un peu de tenue, un tout petit peu !" },
        { who: "rosalie", text: "Il grogne, le levain, pas moi.", turn: true },
        { who: "chloe", text: "Pardon pour elle. Elle a bon fond, au fond du fond." },
        { who: "rosalie", text: "Hmph." },
      ],
      [ // V3
        { who: "chloe", text: "Encore UNE fois, une seule, et c'est TOI qui iras t'excuser au marché !" },
        { who: "rosalie", text: "Tu ne ferais jamais ça." },
        { who: "chloe", text: "Essaie voir." },
        { who: "rosalie", text: "...D'accord, d'accord, j'ai rien dit." },
        { who: "chloe", text: "Pardon pour elle. Le pain la rend... expressive." },
      ],
      [ // V4
        { who: "chloe", text: "Rosalie." },
        { who: "rosalie", text: "Quoi." },
        { who: "chloe", text: "Tu sais très bien quoi." },
        { who: "rosalie", text: "Je vois pas du tout." },
        { who: "chloe", text: "Rosalie." },
        { who: "rosalie", text: "...Bon, PEUT-ÊTRE que j'ai un peu exagéré." },
        { who: "chloe", text: "Désolée, c'était pas très gentil de sa part..." },
      ],
      [ // V5
        { who: "chloe", text: "On respecte les gens ici, Rosalie, un point c'est t—" },
        { who: "chloe", text: "OH MON PAIN !", ms: 1800 },
        { who: "rosalie", text: "...Sauvée par le gong.", turn: true },
        { who: "chloe", text: "Pardon quand même, hein !" },
      ],
      [ // V6
        { who: "chloe", text: "Alors ÇA, c'était vraiment, vraiment pas gentil !" },
        { who: "chloe", text: "Rosalie ?" },
        { who: "rosalie", text: "J'ai rien dit du tout." },
        { who: "chloe", text: "Justement. Tu vas t'excuser, un jour ?" },
        { who: "rosalie", text: "On verra.", turn: true },
        { who: "chloe", text: "...et moi, pardon pour le ton, mais fallait bien." },
      ],
      [ // V7
        { who: "chloe", text: "HÉ !", ms: 1600 },
        { who: "chloe", text: "C'est TOUT ce que t'as à dire pour ta défense ?!" },
        { who: "rosalie", text: "...Pardon." },
        { who: "chloe", text: "Bon. Voilà. C'était pas si compliqué." },
      ],
      [ // V8
        { who: "chloe", text: "On ne grogne pas sur les clients. ON. NE. GROGNE. PAS.", ms: 4200 },
        { who: "rosalie", text: "...T'as fini ta liste ?" },
        { who: "chloe", text: "Y'a un quatrième point si tu insistes." },
        { who: "rosalie", text: "Non, non, j'ai saisi l'esprit général." },
        { who: "chloe", text: "Pardon pour elle. Dure à l'extérieur, comme le seigle." },
        { who: "rosalie", text: "Merci... je crois." },
      ],
      [ // V9
        { who: "chloe", text: "Rosalie, sérieusement ! On ne parle pas comme ça aux gens !" },
        { who: "rosalie", text: "C'était rien du tout. Une remarque. Un fait." },
        { who: "chloe", text: "C'était pas rien." },
        { who: "chloe", text: "...Désolée quand même, c'était peut-être un peu fort." },
        { who: "rosalie", text: "...Bah. C'est rien." },
      ],
      [ // V10
        { who: "chloe", text: "NON MAIS OH ! On se CALME, Rosalie !" },
        { who: "rosalie", text: "Bon, ÇA VA, j'ai compris, pas la peine d'en faire un plat !" },
        { who: "chloe", text: "Pardon, je me suis emportée... viens là, un câlin ?" },
        { who: "rosalie", text: "NON." },
        { who: "chloe", text: "Bon, très bien, tant pis pour toi." },
      ],
      [ // V11 — RARE (René)
        { who: "chloe", text: "Rosalie, ÇA SUFFIT, tu ne peux pas passer tes nerfs sur tout le monde !" },
        { who: "rosalie", text: "Je passe rien du tout sur personne !" },
        { who: "chloe", text: "C'est pas parce que René t'a quittée que tu dois faire payer le village !" },
        { who: "rosalie", text: "On... on ne parle pas de René ici." },
        { who: "chloe", text: "Je sais. Mais tu ne peux pas rester fâchée avec la terre entière." },
        { who: "rosalie", text: "Je ne suis PAS fâchée. Je suis... occupée." },
        { who: "chloe", text: "Bien sûr." },
        { who: "rosalie", text: "...Retourne à ton four, Chloé.", turn: true },
        { who: "chloe", text: "Elle va mieux, en fait, croyez-le ou non." },
      ],
    ],
    // Chantier "rivalité Tristan/Jérôme" (2026-07, demande Guillaume) : scènes
    // de provocation jouées quand l'un débarque en trombe sur le stand de
    // l'autre (voir res.storming/stormKind==="tj"). Montée de tension en
    // bulles séquencées (who: "tristan"|"jerome") ; le jet de bagarre (30 %)
    // est tiré à CHAQUE étape franchie côté moteur (FermeGame.js), pas ici —
    // ces répliques ne décident donc jamais seules de l'issue. Insultes trop
    // crues rendues par une bulle de censure ("#%!&") plutôt que du texte cru.
    tristanJeromeScenes: [
      [ // T1 — Tristan vient chercher des noises
        { who: "tristan", text: "Encore à traîner autour de MA réserve de bois, Jérôme ?" },
        { who: "jerome", text: "Ta réserve ? Le village entier en profite, bûcheron du dimanche." },
        { who: "tristan", text: "Répète un peu ça." },
        { who: "jerome", text: "#%!&, tu m'as très bien entendu." },
        { who: "tristan", text: "C'est toi qui l'auras cherché." },
      ],
      [ // T2 — Jérôme vient chercher des noises
        { who: "jerome", text: "Tiens, le bûcheron qui pue la sciure. On vient renifler ma sucrerie ?" },
        { who: "tristan", text: "Je passais. Contrairement à toi, moi je TRAVAILLE." },
        { who: "jerome", text: "Travailler ? Tu casses des cailloux, Tristan, c'est pas un métier." },
        { who: "tristan", text: "Répète ça en face, pour voir." },
        { who: "jerome", text: "Avec plaisir, #%!& de bûcheron." },
        { who: "tristan", text: "Bon. Très bien." },
      ],
      [ // T3 — montée plus longue, plusieurs relances avant le clash
        { who: "tristan", text: "Jérôme." },
        { who: "jerome", text: "Quoi." },
        { who: "tristan", text: "Tu racontes quoi sur moi au marché, exactement ?" },
        { who: "jerome", text: "La vérité. Que t'as la carrure d'un bûcheron et la finesse d'une bûche." },
        { who: "tristan", text: "Très drôle. Vraiment très drôle." },
        { who: "jerome", text: "Je trouve aussi, oui." },
        { who: "tristan", text: "#%!&, tu vas voir ce que ça fait, une bûche." },
        { who: "jerome", text: "Essaie, pour voir." },
      ],
      [ // T4 — plus bref, clash quasi immédiat
        { who: "tristan", text: "T'as un problème avec moi, Jérôme ?" },
        { who: "jerome", text: "Toi, en entier, c'est mon problème." },
        { who: "tristan", text: "#%!&." },
        { who: "jerome", text: "Pareillement." },
      ],
      [ // T5 — demande Guillaume : Tristan traite Jérôme de mal élevé
        { who: "tristan", text: "T'as vraiment aucune éducation, Jérôme." },
        { who: "jerome", text: "Mal élevé, moi ? Au moins moi, je sais parler aux gens." },
        { who: "tristan", text: "Tu passes ton temps à insulter tout le village !" },
        { who: "jerome", text: "Et toi, tu passes le tien à rien faire d'utile." },
        { who: "tristan", text: "#%!&, répète ça." },
        { who: "jerome", text: "Volontiers." },
      ],
      [ // T6 — demande Guillaume : Jérôme traite Tristan d'inutile, jaloux qu'Ingrid l'apprécie
        { who: "jerome", text: "Franchement, Tristan, à quoi tu sers ici ?" },
        { who: "tristan", text: "Je bosse plus dur que toi, sucrier de pacotille." },
        { who: "jerome", text: "Tu bosses surtout à me suivre partout. T'es juste jaloux qu'Ingrid m'aime bien." },
        { who: "tristan", text: "N'importe quoi, ça n'a rien à voir !" },
        { who: "jerome", text: "Si, ça a tout à voir. T'es un inutile jaloux, voilà ce que t'es." },
        { who: "tristan", text: "#%!&, tu vas regretter d'avoir dit ça." },
        { who: "jerome", text: "On verra bien." },
      ],
      [ // T7 — scène plus longue : Tristan enchaîne "petit sucre" / "petit bonhomme ridicule"
        { who: "tristan", text: "Tiens, tiens. Le petit sucre d'orge qui sort enfin de sa boutique." },
        { who: "jerome", text: "Le petit sucre d'orge fait deux fois ton chiffre d'affaires, Tristan." },
        { who: "tristan", text: "Mon chiffre d'affaires, mon chiffre d'affaires... t'as que ce mot-là à la bouche." },
        { who: "jerome", text: "Parce que toi t'as que des bûches, justement." },
        { who: "tristan", text: "Répète un peu ça, espèce de petit bonhomme ridicule." },
        { who: "jerome", text: "Petit bonhomme ? T'as vu ta taille, toi, à côté de ton melon ?" },
        { who: "tristan", text: "#%!&, tu commences sérieusement à m'échauffer." },
        { who: "jerome", text: "Tant mieux, ça te changera de la sciure." },
        { who: "tristan", text: "C'est toi qui l'auras voulu." },
      ],
      [ // T8 — Jérôme charrie les muscles de Tristan, montée longue et comique
        { who: "jerome", text: "Alors, la bûche, on a bien dormi cette nuit ?" },
        { who: "tristan", text: "Toujours aussi charmant, Jérôme." },
        { who: "jerome", text: "Toujours aussi charmant. Et toi, toujours aussi... meuble." },
        { who: "tristan", text: "Un meuble ? Un meuble qui pourrait te plier en deux, tu veux dire." },
        { who: "jerome", text: "Essaie donc, gros bras, on verra qui plie qui." },
        { who: "tristan", text: "Pathétique petit bonhomme. Tu parles fort quand y'a du monde autour." },
        { who: "jerome", text: "Et toi tu réfléchis fort quand y'a personne pour t'entendre, apparemment." },
        { who: "tristan", text: "#%!&. Ça suffit, maintenant." },
        { who: "jerome", text: "Enfin une phrase courte, bravo." },
      ],
      [ // T9 — rancune Ingrid étirée sur plusieurs relances
        { who: "tristan", text: "Jérôme, j'ai entendu ce que t'as raconté à Ingrid hier." },
        { who: "jerome", text: "Ah oui ? Et alors, c'est pas comme si c'était faux." },
        { who: "tristan", text: "T'as dit que je savais compter que jusqu'à trois bûches." },
        { who: "jerome", text: "Et t'as prouvé le contraire depuis ?" },
        { who: "tristan", text: "Continue comme ça, petit sucre, continue." },
        { who: "jerome", text: "Petit sucre, petit sucre... t'as que ça en stock. La sucrerie, c'est moi, pas toi." },
        { who: "tristan", text: "Ridicule. Tu es ridicule, voilà ce que tu es." },
        { who: "jerome", text: "Ridicule mais aimé de tous. Toi t'es juste bûcheron. Et seul." },
        { who: "tristan", text: "#%!&, ça y est, t'as réussi ton coup." },
        { who: "jerome", text: "Enfin une victoire, aujourd'hui." },
      ],
      [ // T10 — bref et sec, clash quasi immédiat
        { who: "tristan", text: "Un problème, Jérôme ?" },
        { who: "jerome", text: "Toi. En intégralité. C'est mon problème depuis le début." },
        { who: "tristan", text: "Répète ça, espèce de pathétique petit bonhomme." },
        { who: "jerome", text: "Pathétique ? Regarde-toi, tu trembles déjà de rage." },
        { who: "tristan", text: "#%!&." },
        { who: "jerome", text: "Toujours aussi bavard, à ce que je vois." },
      ],
    ],
    // Toast global (visible par toute la room, PAS filtré par joueur — voir le
    // nouveau flag toast.broadcast) au départ en trombe de l'un vers l'autre :
    // sert de "cloche" pour venir assister au clash.
    toastTJStorm: (nom, cible) => `⚠️ ${nom} fonce droit sur ${cible}, ça va chauffer, venez voir !`,
    // Idem, au moment où la bagarre éclate réellement (pas à chaque scène : uniquement si le jet de 30 % réussit).
    toastTJBrawlStart: (nom1, nom2) => `💥 Bagarre entre ${nom1} et ${nom2} !`,
    // Chantier "bagarre = vrai événement, en public" (2026-07, demande
    // Guillaume) : commentaires inquiets des résidents/visiteurs attroupés
    // autour du clash, tant que la bagarre n'est pas encore résolue (voir
    // triggerTjCrowdReaction, FermeGame.js). Volontairement neutres (pas de
    // nom en dur) pour convenir à n'importe quel badaud.
    tjCrowdLines: [
      "Oh là là, ça chauffe !",
      "Ils vont vraiment en venir aux mains...",
      "Quelqu'un devrait les séparer !",
      "C'est pas beau à voir.",
      "Encore eux deux...",
      "J'espère que ça va s'arrêter là.",
      "Ça va mal finir.",
      "Restez calmes, tous les deux !",
      "Ohhhh !",
      "Ohhhh... ça, c'est envoyé.",
      "Ah j'aurais pas aimé qu'on m'dise çaaaaa, moi !",
      "Aïe aïe aïe, en plein dans le mille.",
      "Oh la la, ça pique !",
      "Direct dans l'ego, celle-là.",
      "Il a pas loupé sa sortie, dites donc.",
      "Ça, ça va laisser des traces.",
    ],
    // Mot de la fin, une fois la bagarre résolue (voir endTjCrowdReaction) —
    // avant que chacun ne reparte tranquillement à ses occupations.
    tjAfterLines: [
      "Bon, c'est fini...",
      "Il fallait s'y attendre.",
      "Pfff. Toujours pareil, ces deux-là.",
      "Bon, on retourne au travail.",
      "J'espère qu'ils vont se calmer, à la longue.",
      "Ah là là, ils savent y faire pour se blesser, ces deux-là.",
      "Franchement, j'aurais pas supporté qu'on m'parle comme ça.",
      "Bon sang, quel langage, ces deux-là.",
    ],
    // Idem, à l'issue : qui a écopé de l'ITT.
    toastTJBrawl: (perdant) => `🤕 ${perdant} en ressort méchamment sonné(e) et va rester cloué(e) sur place un moment.`,
    healResidentChat: (soigneur, blesse) => `🩹 ${soigneur} a bandé les plaies de ${blesse}, son immobilisation est réduite.`,
    healResidentPartialChat: (soigneur, blesse, mn) => `🩹 ${soigneur} a appliqué un pansement à ${blesse} : encore ${mn} min d'immobilisation (un autre pansement peut aider !)`,
    residentNeedBuilding: (b) => `Construis-moi une ${b} (achetable en or à la boutique) et je produirai pour la ferme !`,
    residentBuildingReady: (b) => `Ma ${b} tourne. Garde nos stocks remplis et je fais le reste !`,
    residentLumberjackLine: "Je coupe du bois, casse des cailloux et scie des planches toute la journée — tout va dans notre réserve commune.",
    residentCloseBtn: "À plus tard",
    // Chantier "relations entre résidents" (2026-07, demande Guillaume) :
    // petite section de la fiche listant qui il/elle apprécie ou évite.
    // Pensé pour évoluer au fil de l'histoire (voir RESIDENT_AFFINITIES).
    residentAffinitiesTitle: "Relations",
    residentAffinityAlly: (n) => `Ami(e) avec ${n}`,
    residentAffinityEnemy: (n) => `En froid avec ${n}`,
    // Demande Guillaume : interjection créole de Jérôme, parfois lâchée avant
    // de répondre à une remarque vexante de Tristan (pas systématique).
    jeromeInterjection: "Kisa i ka di mwen ?",
    // Zip 253 : fiche résident enrichie + onglet Employés.
    residentRoleTitle: "Production",
    residentNotWorkingYet: "Pas encore d'atelier — je m'installe.",
    residentProdHoney: (n) => `Ruche en route — ${n} pot(s) de miel en réserve.`,
    residentProdCheese: (w, p, b, yn, yv) => `Fromagerie active — ${w} roue(s), ${p} part(s), ${b | 0} beurre au frais, ${yn | 0} yaourt(s) nature, ${yv | 0} yaourt(s) vanille.`,
    residentProdPastry: (ec, ev, fl, gb) => `Le four tourne — ${ec} éclair(s) choco, ${ev} éclair(s) vanille, ${fl} flan(s) vanille Madagascar, ${gb} gâteau(x) basque prêt(s).`,
    // Zip 301 : filière pain + viennoiseries de Rosalie.
    residentProdBread: (pain, cr, ch, ps) => `Fournil — ${pain} pain(s), ${cr} croissant(s), ${ch} chocolatine(s), ${ps} pain(s) suisse(s).`,
    // Zip 301 : réglage du ratio fromage/beurre (fiche d'Ingrid).
    cheeseRatioTitle: "Répartition fromage / beurre",
    cheeseRatioLine: (cheese, butter) => `Fromage ${cheese}% · Beurre ${butter}%`,
    cheeseRatioButterShort: "Beurre",
    bakeryCustomerBought: (name, n, gain) => `Un client du matin a acheté ${n} × ${name} (+${gain} or) !`,
    bakeryPriceTitle: "Prix de vente",
    bakeryPriceLine: (name, price, def) => `${name} : ${price} or/pièce${price !== def ? ` (défaut ${def})` : ""}`,
    residentProdWood: (w, s, p) => `Réserve commune : ${w} bois, ${s} pierre(s), ${p} planche(s) rentrés.`,
    residentSeeBtn: "Voir",
    // Zip 258 : alerte pâtissière (rupture d'ingrédients en journée).
    bakeryAlertShort: "⚠️ Ingrédients manquants",
    // Petit changement (demande Guillaume) : on nomme les ingrédients qui
    // manquent au lieu d'un message générique. `list` est une chaîne déjà
    // formatée (ex. "farine, lait") produite par missingIngredientList().
    craftMissingIngredientName: (k) => ({
      flour: "farine", milk: "lait", egg: "œufs", cocoa: "cacao",
      vanilla: "vanille", tonka: "fève tonka", butter: "beurre",
    }[k] || "des ingrédients"),
    bakeryAlertLine: (list) => `⚠️ Four à l'arrêt — il me manque : ${list} !`,
    bakeryAlertTitle: "La pâtissière a besoin d'ingrédients",
    bakeryAlertMsg: (list) => `Impossible de continuer : il me manque ${list}. Remplis nos stocks et je m'y remets aussitôt !`,
    bakeryAlertToast: (list) => `🍰 La pâtissière n'a plus ${list} — production stoppée.`,
    bakeryNotifSee: "Voir",
    // Zip 280 : bijouterie (pas de rôle, ouverte à tous les joueurs).
    shopJewelryTitle: (cost) => `Bijouterie (${cost} or)`,
    shopJewelrySub: "Ouverte à tous — designe et vends des bijoux uniques.",
    shopJewelryOwned: "Construite",
    shopJewelryComingSoon: "Bientôt disponible — pas encore ouvert à l'achat.",
    comingSoonLabel: "À venir",
    jewelryDesignRowTitle: "Designer un bijou",
    jewelryDesignRowSub: "Choisis le type, la matière, la découpe et le prix.",
    jewelryDesignBtn: "Ouvrir",
    jewelryBuiltChat: "💍 La bijouterie est ouverte — à vos designs !",
    jewelryMadeChat: (name, typeName) => `💍 ${name} a designé : ${typeName}.`,
    jewelrySoldChat: (gain) => `💰 Bijou vendu : +${gain} or.`,
    jewelryTypeName: (id) => ({ earrings: "Boucles d'oreilles", bracelet: "Bracelet", necklace: "Collier", chain: "Chaîne en or" }[id] || id),
    jewelrySellTitle: "Bijoux en réserve (pool commun)",
    jewelryPieceTitle: (typeName, gemName) => `${typeName} (${gemName})`,
    jewelryMakerHint: (name) => `Designé par ${name}`,
    jewelrySellBtn: "Vendre",
    jewelryDesignTitle: "Designer un bijou",
    jewelryPreviewLine: (typeName, shapeName, gemName) => `${typeName} — découpe ${shapeName}, ${gemName}`,
    jewelryTypeLabel: "Type de bijou",
    jewelryMaterialLabel: "Matière (gemme)",
    jewelryShapeLabel: "Découpe",
    jewelryPriceLabel: "Prix de vente",
    jewelryStockLine: (goldHave, goldNeed, gemHave, gemNeed) => `Or disponible : ${goldHave}/${goldNeed} — Gemme choisie disponible : ${gemHave}/${gemNeed}`,
    jewelryNoGoldHint: "Pas assez d'or dans le stock commun.",
    jewelryNoGemHint: "Pas assez de cette gemme dans le stock commun.",
    jewelryMakeBtn: "Fabriquer",
    toastJewelryNoGold: "Pas assez d'or dans le stock commun.",
    toastJewelryNoGem: "Pas assez de cette gemme dans le stock commun.",
    toastCropWrongType: "Cette case a déjà une autre culture — récolte-la avant de semer autre chose.",
    toastCropMaxed: "Case déjà pleine (5 graines max).",
    // Zip 258 : Eduardo Da Fonseca, commerçant grand voyageur.
    voyagerStatusHome: "De retour au village — prêt à repartir en voyage.",
    voyagerStatusAway: (d) => `En voyage — retour dans ~${d}.`,
    voyagerOrderBtn: "Commander un voyage",
    voyagerSellBtn: "Revendre les produits",
    voyagerOrderTitle: "🌍 Commander un voyage à Eduardo",
    voyagerOrderHint: "Choisis les produits du monde à rapporter. Plus la région est lointaine, plus c'est cher et plus le voyage est long. Payé d'avance.",
    voyagerTripDays: (d) => `${d} jour(s) de voyage`,
    voyagerUnitCost: (c) => `${c} or/unité`,
    voyagerTotal: (c) => `Total : ${c} or`,
    voyagerSendBtn: "Envoyer Eduardo",
    voyagerCancelBtn: "Annuler",
    voyagerEmptyOrder: "Ajoute au moins un produit.",
    voyagerDeparted: (d) => `🐎 Eduardo part en voyage (retour dans ${d}). Bon vent !`,
    voyagerBusyToast: "Eduardo est déjà en voyage.",
    voyagerReturned: (goods) => `🧳 Eduardo est rentré avec : ${goods} !`,
    voyagerReturnNotifTitle: "Eduardo est de retour !",
    voyagerSurpriseTag: " (+ surprise)",
    voyagerSellTitle: "🌍 Produits du monde à revendre",
    voyagerSellRow: (name, n) => `${name} × ${n}`,
    // Zip 370 : `tonka` manquait ici alors que la fève de tonka est dans
    // WORLD_GOODS — la notification de retour d'Eduardo et le résumé de chat
    // affichaient la CLÉ INTERNE brute (« tonka ×3 »). Cette table doit couvrir
    // WORLD_GOODS en entier : tout produit ajouté là doit être ajouté ici, dans
    // les DEUX blocs, sans quoi l'échec est silencieux (`|| key`).
    worldGoodName: (key) => ({ vanilla: "Gousse de vanille", coffee: "Café", cinnamon: "Cannelle", cocoa: "Cacao", pineapple: "Ananas", coconut: "Noix de coco", tonka: "Fève de tonka" }[key] || key),
    voyagerProdLine: (n) => n > 0 ? `Comptoir du voyageur — ${n} produit(s) du monde en réserve.` : "Commerçant grand voyageur — prêt à partir.",
    // Zip 259 : exclusion d'un résident + retour de l'ex-résident.
    residentsSectionTitle: "Résidents",
    kickBtn: "Voter l'exclusion",
    kickTally: (n, m) => `Exclusion : ${n}/${m} voix`,
    kickedChat: (name) => `👋 ${name} a été exclu(e) et libère sa maison.`,
    kickVotedToast: "Ton vote d'exclusion est enregistré.",
    exileReturnChat: (name) => `${name} est revenu(e) au village et demande à vous parler…`,
    pleaTitle: (name) => `${name} est de retour`,
    pleaAccept: "Réintégrer",
    pleaRefuse: "Refuser",
    notifPlea: "revient vous parler",
    exileReacceptedChat: (name) => `🏡 ${name} réemménage — content(e) de le/la revoir !`,
    exileRefusedChat: (name) => `${name} repart pour de bon.`,
    exilePlea: (mood, vi) => (({
      touching: [
        "…Je ne comprends pas. J'étais si bien parmi vous. Est-ce que je peux revenir ? Je ferai des efforts, c'est promis.",
        "Vous m'avez manqué chaque jour. Cette ferme, c'était ma famille. Accordez-moi une seconde chance, je vous en supplie.",
        "Je n'ai pas fermé l'œil depuis mon départ. Dites-moi ce que j'ai mal fait et je le corrigerai, mais reprenez-moi.",
        "J'ai marché des heures pour revenir. Mon cœur est resté ici, avec vous. Laissez-moi rentrer à la maison…",
      ],
      bitter: [
        "Alors on jette les gens comme de vieux outils ? Vous le regretterez, croyez-moi.",
        "Je reviens, mais pas pour mendier. Vous avez été injustes, et vous le savez parfaitement.",
        "J'ai tout donné pour cette ferme, et voilà comment vous me remerciez. Minable.",
        "Ne croyez pas que j'oublierai. On récolte toujours ce que l'on sème.",
      ],
      healthy: [
        "Bonjour. Je respecte votre décision. Je passais juste dire au revoir proprement — et merci pour tout.",
        "Sans rancune, vraiment. J'ai adoré vivre ici. Si un jour une place se libère, pensez à moi.",
        "C'est la vie ! Je vais très bien. Je voulais simplement vous remercier avant de tourner la page.",
      ],
    }[mood] || [])[vi] || ""),
    exileYes: (mood) => ({ touching: "Oh, merci, merci ! Je ne vous décevrai pas cette fois, promis !", bitter: "…Bon. J'accepte. Mais qu'on ne m'y reprenne plus.", healthy: "Avec joie ! Merci de votre confiance — je reprends ma place le sourire aux lèvres." }[mood] || ""),
    exileNo: (mood) => ({ touching: "Je… je comprends. Prenez soin de la ferme. Adieu.", bitter: "C'est ça. Vous ne perdez rien pour attendre.", healthy: "Pas de souci, je m'y attendais. Portez-vous bien, sincèrement !" }[mood] || ""),
    artisanShopTitle: "🛠️ Ateliers d'artisans",
    artisanBuyBtn: "Construire",
    artisanOwnedBtn: "✅ Construit",
    artisanLockedRow: "🔒 Recrute l'artisan pour débloquer",
    craftSellTitle: "🧺 Produits d'artisans",
    craftRow: (name, n) => `${name} × ${n}`,
    craftPortionBtn: (n) => `Découper une roue → ${n} parts`,
    petFullTitle: "Sac de compagnons plein",
    // Zip 388 : le plafond était écrit « 2 » en dur, valeur d'avant le zip 368
    // (MAX_PETS est passé à 8 il y a vingt zips). Le texte mentait depuis.
    petFullSub: (petName, max) => `Un visiteur veut t'offrir ${petName}, mais tu as déjà ${max} compagnons. Libère-en un pour l'accueillir, ou refuse le cadeau.`,
    petFullRelease: "Libérer & accepter",
    petFullDecline: "Refuser le cadeau",
    voteDiceChat: (n, r, st) => `🎲 Vote partagé, le dé donne ${r} : ${n} ${st ? "reste !" : "repart..."}`,
    voteLeaveChat: (n) => `${n} repart, le vote n'a pas abouti.`,
    residentTag: (j) => `Habitant(e) : ${j}`,
    notifAsk: (n) => `${n} attend à la mairie`,
    notifWantsBuy: (q, c) => `Veut acheter ${q} × ${c}`,
    notifWantsChat: "Veut juste discuter",
    notifDemand: (g0) => `Exige ${g0} or !`,
    notifStay: "Demande à s'installer !",
    townhall: "Mairie",
    seaSectionHint: "Créature marine rare, se vend cher.",
    seasonSpring: "Printemps",
    seasonSummer: "Été",
    seasonAutumn: "Automne",
    seasonWinter: "Hiver",
    // Écran de code de ferme (hôte)
    codeTitle: "🌾 Ferme Vallée",
    codePrompt: "Entre un code de ferme pour continuer une partie existante, ou un nouveau code pour démarrer une nouvelle ferme. Le même code recharge toujours la même ferme.",
    codePlaceholder: "Code de la ferme (ex: potager)",
    codeLoad: "Ouvrir la ferme",
    codeLoading: "Chargement de la ferme…",
    codeEmpty: "Choisis un code de ferme.",
    codeDbError: "Sauvegarde des fermes indisponible. As-tu exécuté supabase/upgrade-005.sql ?",
    // Sélection de personnage
    csTitle: "🌾 Ferme Vallée",
    csSub: "Ferme coopérative : cultive, coupe, mine et vends avec ton équipe.",
    btnChangeChar: "🧑‍🌾 Changer de perso",
    namePlaceholder: "Ton prénom de fermier·e",
    fermier: "Fermier",
    fermiere: "Fermière",
    joinBtn: "Rejoindre la ferme !",
    connecting: "Connexion à la ferme…",
    waitWorld: "En attente de l'hôte pour ouvrir la ferme…",
    // HUD
    goldCommon: "or (caisse commune)",
    day: "Jour",
    playersOnline: (n) => `${n} joueur(s) en ligne`,
    // 2026-12-22 — le délai entre joueurs (`LiaisonHud.js`)
    /* 2026-12-22 — la piscine municipale (piscine.js, PiscineAnnonce.js) : l'affiche, le chantier, les potins. */
    // 2026-12-22 — les bains municipaux, à l'intérieur (`bainsJeu.js`, `BainsHud.js`)
    /* 2026-12-25 — L'ORGUE (`ConsoleOrgue.js`). Les noms des jeux ne se traduisent pas : ce sont ceux gravés sur la porcelaine. */
    orgue: {
      titre: "La console de l'orgue", quitter: "Se lever", sansSon: "Le son est coupé ou ce navigateur est trop ancien : l'orgue reste muet.",
      midiNon: "Ce navigateur ne sait pas lire un clavier MIDI. Chrome, Edge ou Firefox le peuvent.", midiVide: "Aucun clavier MIDI trouvé. Branche-le, il apparaîtra ici.",
      fixer: "Choisis un piston de 1 à 10 : il retiendra la registration tirée.", fixee: (n) => `Le piston ${n} retient cette registration.`, vent: "Vent",
      fam: { principal: "Principal : le timbre propre de l'orgue, clair et chantant.", flute: "Flûte ouverte : ronde, douce, sans éclat.", bourdon: "Bourdon : un tuyau bouché, donc deux fois plus court ; sombre et tendre.", gambe: "Gambe : un tuyau étroit qui imite l'archet, lent à parler.", anche: "Anche : une languette de laiton qui bat. L'éclat du grand-jeu.", cromorne: "Cromorne : une anche au corps cylindrique, creuse et nasale. Le soliste de Couperin.", hautbois: "Hautbois : une anche fine, faite pour chanter seule.", voix: "Voix humaine : une anche au corps très court. À tirer avec le tremblant.", mixture: "Mixture : plusieurs petits tuyaux par touche, qui couronnent le plein-jeu. Jamais seule.", mutation: "Mutation : elle sonne une quinte ou une tierce et colore un jeu de huit pieds.", cornet: "Cornet : cinq rangs de flûtes qui se fondent en une seule voix, à partir de l'ut du milieu.", celeste: "Voix céleste : accordée un peu haut, elle ondule contre la gambe." },
      accouple: (a, b) => `En jouant le ${b}, les touches du ${a} descendent aussi.`, tirasse: (a) => `Les pieds entraînent aussi les touches du ${a}.`,
      acc: { x_trem_pos: "Le vent du Positif se met à trembler.", x_trem_rec: "Le vent du Récit se met à trembler.", x_etoile: "Une étoile tourne au sommet du buffet et fait sonner des grelots.", x_rossignol: "Deux petits tuyaux renversés dans l'eau : un oiseau chante.", x_vent: "La soufflerie. Coupe-la en tenant un accord : l'orgue s'éteint en soupirant." },
      public: (n) => n > 1 ? `${n} personnes t'écoutent` : "Quelqu'un t'écoute", pomper: "Pomper", rouleau: "Le rouleau", reprendre: "Reprendre", pause: "Pause", arreter: "Arrêter", juste: (a, b) => `${a} justes, ${b} à côté`, bilan: (a, b, c) => `${a} notes justes, ${b} à côté${c ? `, ${c} manquées` : ""}.`, ok: "Fermer", attend: "L'orgue t'attend",
      cahier: "Partitions", piece: (p) => p.titre, sources: "Les sonates en trio et les fugues BWV 577 et 578 viennent de", extrait: { theme: "le thème, au pédalier", incipit: "les premières mesures", debut: "le début" }, oter: (t) => `Retirer ${t}`, apporter: "Ajouter une partition", formats: "MusicXML (.musicxml, .mxl) ou MIDI. Le MusicXML garde les voix et l'écriture exacte des notes. Tu peux aussi déposer le fichier sur la console.",
      ajoutee: (t, n) => `« ${t} » est au cahier (${n} notes).`, pleine: "La partition est ouverte, mais ce navigateur n'a plus la place de la garder.", illisible: (n) => `Impossible de lire ${n}. Il faut un fichier MusicXML ou MIDI.`,
      jeJoue: "Je joue", partie: { md: "main droite", mg: "main gauche", ped: "pédale" }, mode: { attend: "l'orgue attend mes notes", ensemble: "en mesure, il joue le reste" }, vitesse: (n) => `Vitesse : ${n} %`, jouer: "Jouer", ecouter: "Écouter",
      registre: "Registrations", reg: { fonds: "huit pieds doux, pour préluder", trio: "trois voix claires et égales", plein: "les principaux jusqu'aux mixtures", organo: "le plein-jeu et les anches de pédale", chant: "un chant et sa réponse, sur deux claviers", fugue: "clair aux mains, une anche douce au pédalier", clair: "les principaux, sans mixture", tierce: "un solo de Positif à la main gauche", cromorne: "un solo creux et nasal", cornet: "un solo ample à la main droite", voix: "avec le tremblant", celeste: "les gambes qui ondulent", grand: "les anches et le cornet", tutti: "tout l'orgue" }, annuler: "Tout repousser", annulerTxt: "le silence des tirants",
      pistons: "Sous les claviers, dix pistons rappellent dix registrations. Pour en garder une à toi : S, puis un numéro. Zéro repousse tout.", boite: (n) => `Boîte expressive du Récit : ouverte à ${n} %`,
      rouleaux: "Rouleaux", rouleauTxt: "L'orgue enregistre tes gestes, tirants compris, et les rejoue. Lance un rouleau, lève-toi et va t'écouter depuis la nef.", rec: "Enregistrer", finRec: "Arrêter l'enregistrement", recOn: "Enregistrement…", rouleauN: (n) => `Rouleau ${n}`,
      reglages: "Réglages", temperament: "Tempérament", temp: { werck: "du temps de Bach", kirn: "d'un élève de Bach", vallotti: "doux partout", meso: "tierces pures, tons lointains faux", egal: "celui du piano" }, diapason: "Diapason", dia: { 440: "440 Hz, moderne", 415: "415 Hz, baroque", 465: "466 Hz, ton de chœur" }, souplesse: (n) => `Souplesse du vent : ${n} %`,
      clavier: "Clavier de l'ordinateur", rangee: { haut: "Rangées du haut", bas: "Rangées du bas" }, lettres: "lettres sur les touches", tenir: "Tenir", tenirTxt: "Les notes restent enfoncées sans tes doigts. Rejoue une note pour la lever, Entrée pour tout lever.", touches: "Entrée : tenir les notes. Haut et bas : l'octave. Tab : le clavier. Avec Maj : les rangées du bas. Gauche et droite : le regard.",
      midi: "Clavier MIDI", midiAuto: "selon le canal", brancher: "Brancher un clavier MIDI", midiTxt: "Canal 1 : Grand-Orgue. 2 : Positif. 3 : Récit. 4 : Pédale. La force de frappe est ignorée, comme sur un vrai orgue. La pédale forte tourne la page.",
      regard: { jeu: "Claviers", pupitre: "Pupitre", gauche: "Tirants gauches", droite: "Tirants droits", pieds: "Pédalier", tout: "Vue entière" },
    },
    /* 2026-12-30 — LA MAISON GARFIELD, DEDANS (`garfieldJeu.js`). Carla est tranchante et juste, elle vouvoie ; Leo a peur d'elle, l'admire, et dit une bêtise de trop. Les verdicts : une phrase par article. */
    garfieldNeuf: {
      charge: "Maison Garfield", attente: ["Leo graisse la manivelle…", "Carla redresse un ourlet, puis Leo…", "On repasse le velours dans le bon sens…", "Bobine cherche le meilleur coussin…"], pasDeCarte: "Une seule pièce, et tout est à regarder : tu ne peux pas te perdre.",
      ferme: (d) => `💅 Fermé pour la nuit. Leo ouvre chaque jour de 9 h à 19 h. ${d === 0 ? "Carla est là aujourd'hui" : d === 1 ? "Carla sera là demain" : `Carla sera là dans ${d} jours`}.`, rendu: (n) => n > 1 ? "👗 Leo t'a rattrapé à la porte : ce que tu essayais est resté à la boutique." : "👗 Leo t'a rattrapé à la porte : ton essai est resté à la boutique.",
      essayer: (nom, prix) => (prix ? `E : essayer · ${nom} · ${prix} or` : `E : essayer · ${nom} · déjà à toi`),
      invites: { gaSortir: "E : sortir dans la rue", gaRideau: "E : passer derrière le rideau", gaMettre: "E : le mettre", gaEstrade: "E : monter devant les glaces", gaDescendre: "E : descendre de l'estrade", gaGarder: "E : le garder", gaLivre: "E : ouvrir le grand livre", gaLeo: "E : parler à Leo", gaCarla: "E : parler à Carla", gaCordon: "E : regarder l'étage", gaBobine: "E : caresser Bobine", gaClient: "E : engager la conversation", gaAsseoir: "E : s'asseoir et regarder", gaLever: "E : se lever" },
      hud: { rien: "Les glaces ne mentent pas. Elles sont polies, c'est tout.", garder: (p) => `Le garder · ${p} or`, porter: "C'est à toi : le porter", rendre: "Rendre", tourner: "Se tourner", descendre: "Descendre", fermer: "Refermer le livre", manque: (p, n) => `${p} or · il en manque ${n}`, porte: "Avant de sortir", impaye: (l) => l.length > 1 ? `Pas encore à toi : ${l.join(", ")}.` : `Pas encore à toi : ${l[0]}.`, payer: (p) => `Garder et sortir · ${p} or`, rendreTout: "Rendre et sortir", rester: "Rester", paie: "Leo encaisse…" },
      accueilCarla: ["Entrez. Essuyez vos pieds. Regardez tout.", "Vous arrivez bien : j'étais de bonne humeur il y a une minute.", "Ici, on n'achète pas un vêtement. On le mérite."],
      echoLeo: ["Et vos bottes ! Enfin… si vous voulez.", "Bienvenue ! Madame est ravie. Ça se voit au sourcil.", "Je suis Leo. Je tourne la manivelle."],
      accueilLeo: [(n) => `Bonjour ${n || ""} ! Madame n'est pas là. Tout va bien. Tout va TRÈS bien.`, () => "Entrez, entrez ! C'est moi qui ai les clés, aujourd'hui.", (n) => `${n || "Bonjour"} ! Touchez à tout, je ne dirai rien. Ne le dites pas non plus.`],
      commande: ["Tout de suite ! Je le fais descendre de l'atelier.", "La manivelle ! J'adore la manivelle.", "Ne bougez pas, il arrive par en haut."], mains: ["Une seconde, je n'ai que deux bras !", "J'ai les mains pleines de velours !"],
      fauxLeo: [(n) => `Et voilà ! ${n} ! Euh…`, (n) => `Votre commande : ${n}. Non ?`, (n) => `Tiens. ${n}. C'est joli aussi, remarquez.`], fauxCarla: ["Leo. Ce n'est pas ce qu'on vous a demandé.", "Leo ! On vous dit une robe, vous entendez la mer.", "En vitrine, celui-là. Et l'autre, tout de suite."], fauxSeul: ["Oubliez ce que vous avez vu. Je recommence.", "Madame ne saura rien. Hop, en vitrine !"],
      auRideau: ["C'est accroché au rideau, quand vous voulez.", "La cabine est à vous. Le crochet pince un peu."], auMiroir: ["Penchez-vous un peu… Je vous attends devant la glace.", "Venez devant les glaces, je vous le tends."], range: ["Je le remonte à l'atelier, il prenait froid."],
      porteLeo: ["Vous partez avec ? Alors on passe à la caisse. Enfin, la caisse, c'est moi.", "Attendez ! Ça, c'est encore à la maison."], apresVous: ["Après vous, je n'ai pas fini d'hésiter.", "Passez, passez. J'ai tout l'après-midi."],
      demande: [(n) => `Leo ? « ${n} », s'il vous plaît. Pour voir.`, (n) => `« ${n} ». Je l'ai vu en rêve, en plus grand.`], prend: ["Je le prends. Ne me dites pas le prix.", "C'est tout à fait moi, en mieux coupé.", "Je le garde sur moi."], renonce: ["C'est très beau. Sur quelqu'un d'autre.", "Je repasserai. Je dis toujours ça, et je repasse."],
      cherCarla: ["Il manque quelques pièces. L'élégance attendra, elle a l'habitude."], cherLeo: ["Il en manque un peu… Je peux le mettre de côté. Dans ma tête."], venduSeul: ["Ma première vente tout seul ! La quatrième. Mais tout seul.", "Je l'emballe ? Vous le portez déjà. Je ne l'emballe pas."], venduCarla: ["Très bon choix. Le mien, donc.", "Portez-le un jour de pluie, un jour de fête, et un jour sans raison."],
      verdictCarla: { gown: "Tenez-vous droit. Voilà. Maintenant c'est la robe qui a de la chance.", cape: "Une cape se porte comme un secret : ouverte devant.", suit: "On vous prêterait de l'argent. C'est tout ce qu'on demande à un tailleur.", poncho: "Celui-là vient d'ici. J'ai mis un an à l'admettre, et une heure à l'aimer.", tutu: "Ridicule sur tout le monde. Sauf, visiblement, sur vous.", beret: "Un doigt plus bas. Là. Vous avez l'air d'avoir une opinion.", capeline: "Avec ça, vous avez de l'ombre et du mystère. Surtout de l'ombre.", tophat: "Vous venez de prendre vingt centimètres et une dynastie.", beanie: "C'est un bonnet. Je l'ai fait très bien. N'en parlons plus.", crown: "La vallée n'a pas de reine. Je dis cela, je ne dis rien.", silk: "La soie ne tient pas chaud, elle tient compagnie.", feather: "On doit vous entendre arriver sans vous entendre.", fur: "Un peu trop. Donc exactement assez.", knit: "C'est la seule chose qui gratte que j'accepte ici.", tint: ["La bonne couleur ne se remarque pas. Elle vous fait remarquer.", "Oui. Celle-là vous répond."] },
      verdictLeo: { gown: "Oh ! Oh. Je vais chercher une chaise. Pour moi.", cape: "Faites un tour ! Encore un ! Moi, à votre place, je n'arrêterais pas.", suit: "J'ai envie de vous appeler Monsieur le directeur. Ou Madame la directrice. Ou les deux.", poncho: "Ma grand-mère a le même. Elle gagne toutes les disputes avec.", tutu: "Je l'ai essayé un soir, après la fermeture. Il vous va mieux.", beret: "Ça y est, vous savez peindre !", capeline: "On ne voit plus vos yeux. C'est très chic, et dangereux dans l'escalier.", tophat: "Attention au lustre. On n'a pas de lustre. Attention quand même.", beanie: "Le pompon, c'est moi qui l'ai cousu. Regardez surtout le pompon.", crown: "Votre Majesté ! Je peux dire Votre Majesté ? Je vais le dire.", silk: "Elle glisse, hein ? Je l'ai déjà perdue trois fois.", feather: "J'éternue, mais c'est d'émotion.", fur: "On dirait que Bobine vous a fait un câlin très long.", knit: "Celle-là, on y entre en novembre et on en sort en mars.", tint: ["C'est VOTRE couleur. Bon, je le dis souvent. Mais là, c'est vrai.", "Le bain de teinture a débordé, mais ça valait le coup."] },
      carla: ["Une couture droite, c'est une promesse tenue.", "J'ai habillé la capitale. La vallée, elle, a de l'allure sans savoir pourquoi.", "Ne demandez jamais si cela vous va. Demandez qui vous le fait croire.", "Leo a du goût. Il l'a caché, mais je l'ai trouvé."], leo: ["Vingt-deux articles, un seul volant. Je les connais tous au bruit.", "Madame dit que je me trompe une fois sur trois. Je crois que c'est un compliment.", "Tournez doucement, dit Madame. Mais c'est moins drôle."], leoSeul: ["Aujourd'hui, c'est moi le patron. Ça veut dire que je balaie aussi.", "J'ai rangé les écharpes par douceur. Fermez les yeux et essayez.", "Vous croyez qu'elle verra que j'ai touché à la vitrine ?"],
      cordonCarla: "L'étage n'est pas prêt. Rien de ce que je prépare n'est jamais tout à fait prêt.", cordonLeo: "Là-haut, Madame prépare quelque chose. J'ai vu un tapis. Très, très long. Je n'ai rien dit.", bobine: "Il s'appelle Bobine. Il a mangé la première.",
      clients: { g_eugenie: ["Je n'achète pas. Je regarde très fort.", "Le poncho me fait de l'œil depuis lundi.", "À mon mariage, j'avais des manches jusque là. On perdait les cuillères dedans."], g_basile: ["Je cherche un chapeau qui dise bonjour à ma place.", "On m'a dit que le noir amincit. J'attends.", "Si la manivelle s'arrête, faites comme moi : applaudissez."], g_violette: ["Rose thé ou prune ? Prune. Non. Attendez.", "Je viens pour Bobine. Les robes, c'est un prétexte.", "La vitrine change tous les jours. Moi aussi, du coup."], g_octave: ["Il me faut une écharpe. Pour l'attitude, pas pour le froid.", "Ma sœur a le même diadème. Enfin, elle le dit."], g_prudence: ["Je reprends mon souffle, et j'essaie le haut-de-forme.", "Carla m'a dit « peut-être ». J'en ai rougi trois jours."] },
      duo: [["Leo, la manivelle n'est pas un jouet.", "Non, Madame. Un peu, Madame."], ["Qui a rangé l'encre à côté de la mousse ?", "Le hasard, Madame. Je l'ai aidé."], ["Ce buste a pris du ventre.", "C'est moi, Madame. Je suis derrière."], ["Votre ourlet, Leo.", "Il est volontaire, Madame. Enfin, il l'est devenu."], ["J'ai rêvé d'un tapis rouge.", "Et moi d'une pause, Madame."]],
    },
    /* 2026-12-29 — CHEZ FROUFROU, DEDANS (`salonJeu.js`). Il exagère tout et ne se moque de personne ; Lison, l'apprentie, dit l'inverse en trois mots. */
    salonNeuf: {
      charge: "Chez Froufrou", attente: ["Froufrou choisit ses ciseaux…", "Lison fait mousser le shampoing…", "On range les flacons par humeur…", "Pompon s'installe sur son coussin…"], pasDeCarte: "Une seule pièce, mon trésor : tu ne peux pas te perdre.",
      invites: { slSortir: "E : sortir dans la rue", slFauteuil: "E : prendre place au fauteuil", slCatalogue: "E : ouvrir le cahier des coupes", slEncore: "E : changer encore de tête", slLever: "E : se lever", slVite: "E : aller plus vite", slSeul: "E : finalement, choisir moi-même", slAmi: "E : choisir la tête de ton ami", slFroufrou: "E : parler à Froufrou", slLison: "E : parler à Lison", slPompon: "E : caresser Pompon", slGazette: "E : lire une gazette", slAsseoir: "E : s'asseoir", slHabitue: "E : dire bonjour" },
      yeux: { voir: "Voir le salon par tes yeux, et te voir dans la glace (V)", court: "V", revenir: "Revenir", souris: "← → ou glisser l’image pour regarder autour de toi · ↓ pour te lever · V pour revenir", doigt: "Fais glisser l’image pour regarder autour de toi", seance: "Fais glisser l’image pour regarder autour de toi · V pour revenir", debout: "↑ ↓ marcher · ← → tourner · glisse pour regarder", doigtDebout: "La manette pour marcher, l’image pour regarder" },
      commencer: "Confier ma tête à Froufrou", blanche: "✨ Carte blanche à Froufrou", laisser: (l) => `🎁 Laisser ${l.length === 1 ? l[0] : "un ami"} choisir`, pour: (n) => `La tête de ${n}`, offrir: "C'est décidé !",
      surpriseFroufrou: "✨ Une création de Froufrou. Il ne regrette rien.", surpriseAmi: (n) => `🎁 C'est ${n} qui a tout choisi.`,
      accueil: [(n) => `${n || "Mon trésor"} ! Entrez, entrez, la lumière vous réclame !`, () => "Votre Majesté ! Un fauteuil vous attend. Il vous attend depuis toujours.", (n) => `Lison, une serviette ! C'est ${n || "quelqu'un d'important"} !`],
      tard: "Le salon ferme, mon cœur. Reste un peu : Pompon adore la compagnie du soir.", arret: "On s'arrête là ? Très bien. Une tête inachevée garde tout son mystère. Vous ne devez rien.", complot: "Un complot capillaire ! J'adore. Je cache la glace, plus personne ne bouge.",
      etapes: { cape: ["La cape ! Tout grand moment commence par une cape.", "Ne bougez plus. Je lis dans vos épis.", "Respirez. Je m'occupe de l'avenir."], bain: ["De la mousse ! Encore ! Il n'y a jamais assez de mousse.", "Fermez les yeux. Pensez à une meringue.", "L'eau est à la température d'une bonne nouvelle."], coupe: ["Et maintenant… le geste.", "Celle-ci, non. Celle-là, non plus. Celle-là, oh oui.", "Je ne coupe pas, je libère."], barbe: ["Le menton haut, comme sur une pièce de monnaie !", "Un poil de travers, et c'est toute une vie de travers."], couleur: ["Deux gouttes de plus. Trois. Soyons fous.", "Cette couleur n'existait pas ce matin.", "Ne regardez pas encore. J'ai dit PAS ENCORE."], casque: ["Cinq minutes sous le casque. En minutes de coiffeur.", "On laisse la couleur réfléchir."], voile: ["Trois… deux… un…"], tour: ["Et voilà !"], fin: ["Je pleure. C'est la beauté. Ça va passer. Non, ça ne passe pas.", "Que personne ne touche à rien. C'est parfait.", "Lison, note la date. Ce jour comptera."] },
      lisonEtapes: { cape: ["Bougez pas, je serre pas trop."], bain: ["C'est pas trop chaud ?", "Je frotte derrière les oreilles, tout le monde oublie."], coupe: ["Ma première coupe toute seule ! Enfin, ma quatrième.", "Je respire quand vous respirez."], barbe: ["Doucement… doucement…"], couleur: ["J'ai suivi la recette. Presque."], casque: ["Ça ronronne, c'est normal."], voile: ["Attention les yeux !"], tour: ["Tadam !"], fin: ["Froufrou, viens voir ! J'ai réussi !"] },
      bavarde: ["Verdi, mon trésor ! On ne coupe droit que sur du Verdi.", "Douze flacons, douze caractères. Le vert menthe est le plus susceptible.", "J'ai coiffé un évêque, une dompteuse et un coq. Le coq était le plus exigeant.", "Vous avez vu mes glaces ? Elles disent la vérité, mais gentiment.", "Pompon et moi, nous avons le même coiffeur. Moi.", "Mes chéris, une mèche rebelle a toujours une bonne raison."],
      lison: ["Froufrou dit que j'ai de l'or dans les mains. Pour l'instant c'est surtout du shampoing.", "Le secret, c'est la serviette tiède. Lui dirait le génie.", "Quand il chante faux, c'est que la coupe est difficile.", "Je dors au-dessus de la gare. Le premier train me réveille, c'est pratique."], lisonBalai: ["Attention à vos pieds, je balaie !", "On retrouve de toutes les couleurs, ici. Hier, du bleu.", "J'en garde un peu pour rembourrer le coussin de Pompon. Chut."],
      habitues: { s_colombe: ["Je viens tous les jours. À mon âge, on entretient les fondations.", "Pardon ? Sous ce casque, je n'entends que les compliments.", "Le platine, c'est du blanc qui a réussi."], s_augustin: ["Je suis venu pour la barbe en mars. J'y suis encore.", "On est au chaud, on est bien assis. Pourquoi rentrer ?"], s_rosalie: ["Le rose, j'hésitais. Froufrou n'hésite jamais.", "J'attends mon tour depuis midi. Je n'ai pas du tout envie qu'il arrive."], s_hector: ["Une petite coupe, toute simple. C'est ce que j'avais dit, la dernière fois.", "Ma femme m'a envoyé. Elle a dit : « et ne reviens pas pareil »."] },
      ragots: [["Il paraît que la surfaceuse a encore coincé un gant.", "Un gant ? On m'avait dit un chapeau."], ["Le maire change de coiffure avant chaque élection.", "Et de promesses juste après."], ["Barnabé remonte la pendule même quand elle marche.", "C'est de l'amour, ça, madame."], ["J'ai vu de la lumière dans la crypte, cette nuit.", "Moi, la nuit, je dors. Je recommande."], ["La sœur Marthe sait tout sur tout le monde.", "Oui, mais elle n'en dit que la moitié. C'est la bonne moitié qui manque."], ["À la piscine, on glisse plus vite avec les cheveux courts.", "Voilà un argument que Froufrou n'a pas encore trouvé."]],
      gazettes: ["📰 « La mèche qui descend plaît, la mèche qui monte étonne. » Page suivante : la recette de la meringue.", "📰 Test : quel flacon êtes-vous ? Réponse A partout : vous êtes Rose bonbon.", "📰 « J'ai laissé mon ami choisir ma coupe. » Témoignage en trois pages, avec photos.", "📰 Le conseil du mois : dormir. Froufrou a écrit « ou venir me voir » dans la marge."], pomponTeint: "Ouaf ! (Pompon porte ta couleur.)",
    },
    /* 2026-12-27 — L'HÔTEL DE VILLE, DEDANS (`mairieJeu.js`, `MairieHud.js`). `firmin` et `odile` sont des clés ; à l'écran, ce sont Barnabé et Clémence. */
    mairie: {
      charge: "L'hôtel de ville de Valley Town", attente: ["Barnabé remonte la pendule…", "Léonie range ses formulaires…", "Clémence taille ses crayons…", "On cire le parquet de la salle des mariages…"],
      bienvenue: "🏛️ L'hôtel de ville. Léonie est au comptoir, au fond du hall.", pasDeCarte: "Ici, demande ton chemin à Barnabé : il t'y mène.", tableau: "COURS DU JOUR", vous: "Toi",
      leonie: { jour: [(n) => `Bonjour ${n} ! Que puis-je pour toi ?`, (n) => `Ah, ${n} ! Le comptoir est ouvert.`, (n) => `Bonjour ${n}. Entre, le hall est à tout le monde.`], soir: [(n) => `Bonsoir ${n}. Je suis encore là.`, (n) => `Bonsoir ${n} ! Le hall est beau, la nuit.`] },
      firmin: { titre: "Barnabé, l'huissier", sous: "Il connaît chaque porte de la maison.", demande: "Où veux-tu aller ?", suivre: (l) => `Suis Barnabé ${l}`, seul: "J'y vais seul",
        part: ["Par ici, je te prie.", "Suis-moi, c'est tout près.", "Je passe devant."], attend: ["Je t'attends.", "Prends ton temps.", "Par ici !"],
        la: { accueil: "Voici le comptoir. Léonie a les plans, le registre et les élections.", cours: "Le tableau des cours. Une flèche verte, le prix monte demain.", maquette: "Notre ville, en miniature. Chaque drapeau est quelqu'un qui s'y promène.", conseil: "La salle du conseil. Trente pupitres, et jamais trente avis.", plans: "Les plans de la ville. Clémence les tient à jour.", maire: "Le bureau du maire. Frappe avant d'entrer.", mariages: "La salle des mariages. J'ai déjà pleuré deux fois ce mois-ci.", archives: "Les archives. Basile sait où tout est rangé. Lui seul.", jardin: "Le jardin. On y vient souffler. Ninon sert le café, sous la galerie." } },
      lieux: { accueil: "Au comptoir de Léonie", cours: "Au tableau des cours", maquette: "À la ville en miniature", conseil: "À la salle du conseil", plans: "À la salle des plans", maire: "Chez le maire", mariages: "À la salle des mariages", archives: "Aux archives", jardin: "Au jardin" },
      vers: { accueil: "jusqu'au comptoir", cours: "jusqu'au tableau des cours", maquette: "jusqu'à la ville en miniature", conseil: "jusqu'à la salle du conseil", plans: "jusqu'à la salle des plans", maire: "jusque chez le maire", mariages: "jusqu'à la salle des mariages", archives: "jusqu'aux archives", jardin: "jusqu'au jardin" },
      odile: { titre: "Clémence, la géomètre", sous: "Elle mesure la ville et dessine ses plans.", questions: { ville: "Combien y a-t-il de maisons ?", piscine: "Où en est la piscine ?", maquette: "C'est toi qui as fait la maquette ?" },
        ville: (q) => `J'en compte ${q.maisons} sur mes plans. Je les ai toutes mesurées.`, piscine: (q) => (q.piscine ? "Elle a son nom et son dossier. Le terrain est au nord-est." : "Le terrain est prêt, au nord-est. Il manque un dossier signé chez le maire."), maquette: "Oui, maison par maison. La nuit, j'y allume les fenêtres." },
      visiteurs: { m_ada: ["J'attends mon tour. On est bien, ici.", "Le soleil fait le tour du hall. Je le regarde passer."], m_paul: ["Je viens voir les cours avant d'aller au marché.", "Quand la flèche monte, je garde mes légumes un jour de plus."], m_rose: ["J'ai rendez-vous avec le maire. Je suis en avance.", "Barnabé remonte la pendule toutes les heures."], m_leon: ["Le maire reçoit derrière cette porte.", "Je regarde les poissons. Eux, ils n'ont pas de rendez-vous."],
        m_elie: ["Chut. Elle va jouer sa tour.", "Trois parties hier. J'ai gagné la quatrième, elle n'a pas voulu la compter."], m_josette: ["Il croit que je n'ai pas vu son fou.", "Je viens pour les échecs. Et pour le café de Ninon."], m_luce: ["Je travaille au premier. Je prends ma pause ici, tous les jours.", "Dix minutes. Enfin, quinze."], m_marius: ["Quand il pleut, on entend la pluie sur le verre. On est bien.", "Je venais pour un papier. C'était mardi."], m_iris: ["Ici, je lis mieux que chez moi.", "Encore un chapitre, et j'y vais."], m_gaspard: ["Il paraît que la plus vieille carpe a connu trois maires.", "J'écoute l'eau."] },
      ninon: ["Un café ? Installe-toi à une table, je te l'apporte.", "Assieds-toi où tu veux, j'arrive avec ta tasse.", "Le chocolat est à la noisette, aujourd'hui. Va t'asseoir.", "Pas de monnaie ici : c'est la ville qui régale."],
      basile: { travail: ["Rangé par année, puis par rue, puis par humeur.", "Le plus vieux papier de la ville est une facture. Elle n'est toujours pas payée.", "Tout ce que la ville a écrit est ici. Même les fautes."], pause: ["Je sens la poussière ? C'est normal, c'est du papier.", "Un café, un tour chez les carpes, et j'y retourne.", "Elles me reconnaissent. Surtout quand j'ai du pain."] },
      carpes: ["Quelques miettes, et elles arrivent toutes.", "La grande blanche passe toujours la première.", "Elles ont déjà mangé ce matin. Elles ne le diront pas."],
      ville: { mairie: ["L'hôtel de ville", "Tu es ici, sous la coupole."], tribunal: ["Le tribunal", "Juste à côté, de l'autre côté de l'esplanade."], cathedrale: ["La cathédrale", "On y joue de l'orgue, et l'on monte aux cloches."], marche: ["Le marché", "Tes récoltes s'y vendent aux cours du tableau."], place: ["La place", "Elle change de visage à chaque saison."], piscine: ["Le terrain de la piscine", "Au nord-est, au bout de la rue."], boules: ["Le boulodrome", "Le club y joue presque tous les jours."], gare: ["La gare", "Le train de la ferme s'arrête là."] },
      yeux: "Regarder par tes yeux (V)", pasIci: "D'ici, la vue par tes yeux ne s'ouvre pas : fais quelques pas dans la salle.", merci: "Merci, c'est tout", avant: "Lieu précédent", apres: "Lieu suivant", reculer: "Se redresser",
      invites: { mvPorte: "E : pousser la porte", mvSortir: "E : sortir sur la place", mvLeonie: "E : parler à Léonie", mvCours: "E : lire les cours", mvMaire: "E : frapper chez le maire", mvHuissier: "E : demander son chemin à Barnabé", mvMaquette: "E : se pencher sur la ville", mvGeometre: "E : parler à Clémence", mvVisiteur: "E : dire bonjour", mvAsseoir: "E : s'asseoir", mvLever: "E : se lever", mvQuitter: "E : se redresser", mvVis: "E : prendre le petit escalier", mvCafe: "E : demander un café à Ninon", mvArchiviste: "E : parler à Basile", mvCarpes: "E : jeter des miettes aux carpes" },
    },
    /* 2026-12-25 — LA CATHÉDRALE (`nefJeu.js`). Sœur Marthe parle à quelqu'un : des phrases entières, ses goûts, ses manies, un peu d'humour ; jamais un cartel de musée. */
    nef: {
      bienvenue: "⛪ La cathédrale de Valley Town", charge: "La cathédrale de Valley Town", vueVient: "Les yeux se lèvent : la vue arrive…", dehors: "⛪ Te revoilà sur le parvis.", pasDeCarte: "Pas de plan ici : lève plutôt les yeux.",
      /* 2026-12-25 — LA CHAMBRE DES CLOCHES (`clocherJeu.js`) */
      crypte: {
        bienvenue: "🕯️ La crypte. Elle est bien plus vieille que l’église. Attention à la marche, aucune n’est à la même hauteur.", bienvenueNuit: "🔦 Il n’y a plus que ta lampe. V pour voir par tes yeux ; E, à tout moment, pour remonter en courant.",
        ferme: "🔒 Fermée la nuit. La serrure a l’air fatiguée… à regarder de plus près (V), quand personne ne regarde.", marthe: ["C’est fermé, la nuit. Revenez demain, je laisserai la lumière.", "La crypte dort. Faites comme elle.", "Je vous vois, vous savez."], pale: "Vous êtes tout pâle. Vous avez couru ?", prise: "C’est fermé la nuit. Allons, laissez cette pauvre grille.",
        nuitTombe: "🔦 On éteint, là-haut. Heureusement, tu as ta lampe.", jourVient: "🕯️ Les lampes se rallument. Il fait jour, là-haut.",
        fiches: {
          mosaique: ["La mosaïque", "Le sol d’une maison romaine. On a bâti par-dessus, puis encore par-dessus ; elle, elle n’a pas bougé."], chauffage: ["Le chauffage de la maison", "Ces piles de briques portaient le sol. L’air chaud d’un feu passait dessous : on marchait pieds nus, même l’hiver."],
          oiseaux: ["Deux oiseaux à la coupe", "Ils boivent à la même coupe, entre deux pieds de vigne. La plaque fermait le chœur d’une église disparue ; quelqu’un l’a trouvée trop belle pour la jeter, et l’a mise dans le mur."], poisson: ["Un poisson et une ancre", "Griffonnés à la pointe, dans l’enduit encore frais. Deux signes que les premiers chrétiens dessinaient volontiers. Celui qui a fait ceux-ci n’avait pas beaucoup de temps."],
          chrisme: ["Le chrisme", "Deux lettres grecques l’une sur l’autre, le début du mot Christ. De chaque côté pendent l’alpha et l’oméga : le commencement et la fin."], tombeau: ["Le tombeau entrouvert", "Il était déjà comme ça quand on a rouvert la crypte. Dedans, il n’y a que de la poussière. On a regardé deux fois."],
          rinceaux: ["Les tombeaux aux vignes", "Des feuilles, des grappes et un chrisme, taillés dans une seule pierre. La corde est là pour les coudes des visiteurs."], source: ["La source", "Elle coulait avant tout le reste. C’est pour elle qu’on est venu s’installer ici, les uns après les autres. Elle va au lac."],
          breche: ["L’éboulement", "Un courant d’air vient de derrière. Il y a donc un derrière. Il faudrait des bras, des étais, et beaucoup de patience."], fondations: ["Un pied de la cathédrale", "Quand on a bâti l’église du dessus, il a fallu poser ses piliers quelque part. Personne n’a demandé l’avis des colonnes."],
        },
      },
      clocher: {
        bienvenue: "🔔 La chambre des cloches. Elles sont trois, et chacune a sa corde.", volee: "🔔 Les trois ensemble, à toute volée ! Les pigeons s’en souviendront.", voleeNef: "🔔 Là-haut, quelqu’un sonne à toute volée.",
        cloches: [["Aurore", "La grande. Elle se fait prier : il faut trois ou quatre bons coups avant qu’elle réponde."], ["Josèphe", "Celle du milieu. On la sonne pour les mariages, et pour appeler Théodore à table."], ["Luce", "La petite. Toujours prête la première, jamais fatiguée."]],
        aide: "E ou Espace quand la poignée redescend · une flèche pour lâcher", doigt: "Tire quand la poignée redescend", tirer: "Tirer", lacher: "Lâcher", juste: "Voilà !", presque: "Presque", contre: "Trop tôt, elle se retient", elan: (n) => `Élan de la cloche : ${n} %`,
        sonneurs: ["La planche des sonneurs", "On y grave son nom la première fois qu’on sonne un mariage. Il reste de la place en bas."],
        noms: ["1874 · Firmin Aubrac, qui n’a pas manqué un dimanche", "1902 · Les deux sœurs Vidal, ensemble sur Aurore", "1919 · Tout le village, une heure entière", "1951 · Marcel Roux, sourd comme un pot, toujours en rythme", "1988 · Théodore, pour voir", "2009 · Sœur Marthe. Une seule fois. C’était très bien."],
        rouages: ["L’horloge de la tour", "Elle perd une minute par mois, et Théodore la lui rend le lundi. C’est elle qui fait tourner, tout en bas, l’horloge aux deux ciels ; et c’est son marteau qui frappe Aurore aux heures justes."],
        balcon: ["Valley Town, vue d’en haut", "La mairie, la place, le parc et le lac. En plissant les yeux, à l’ouest, on voit les champs de la ferme."],
      },
      invites: { crRemonter: "E : remonter dans l’église", crFuir: "E : remonter en courant", nefCrypte: "E : descendre dans la crypte", nefGrille: "E : forcer la grille", cr_mosaique: "E : regarder la mosaïque", cr_chauffage: "E : regarder au fond de la fosse", cr_oiseaux: "E : regarder la plaque", cr_poisson: "E : regarder le dessin", cr_chrisme: "E : regarder le chrisme", cr_tombeau: "E : regarder le tombeau", cr_rinceaux: "E : regarder les tombeaux", cr_source: "E : regarder la source", cr_breche: "E : regarder l’éboulement", cr_fondations: "E : regarder cette énorme pile", clDescendre: "E : redescendre dans la nef", clSonner: "E : prendre la corde", clBalcon: "E : regarder Valley Town", clBalconNord: "E : regarder les toits et la forêt", clPlanche: "E : lire la planche des sonneurs", clHorloge: "E : regarder l’horloge tourner", nefSortir: "E : sortir sur le parvis", nefSoeur: "E : parler à sœur Marthe", nefAsseoir: "E : s’asseoir et lever les yeux", nefPrier: "E : s’agenouiller", nefLever: "E : se relever", nefOrgue: "E : monter à l’orgue", nefClocher: "E : monter au clocher", nefCierge: "E : allumer un cierge", nefPortrait: "E : regarder de près", nefVitrail: "E : regarder le vitrail", nefCloture: "E : regarder la clôture du chœur", nefStatue: "E : regarder la statue", nefHorloge: "E : regarder l’horloge", nefRose: "E : contempler la rose", nefLaby: "E : suivre le labyrinthe", nefFonts: "E : tremper les doigts dans l’eau", nefLutrin: "E : lire le grand livre" },
      accueil: { jour: ["Bonjour ! Entrez, il fait bon ici.", "Bonjour. Prenez votre temps, personne n’est pressé, ici.", "Ah, de la visite ! Installez-vous où vous voulez."], nuit: ["Bonsoir. C’est encore ouvert, entrez donc.", "Bonsoir. Le soir, j’allume tout, c’est mon moment préféré.", "Bonsoir ! Vous allez avoir toute l’église pour vous."] },
      orguePris: (n) => `🎹 ${n} est déjà au clavier. Installe-toi dans la nef : c’est là qu’on entend le mieux.`, place: "🎹 Maître Aurélien te laisse le banc : « Il est chaud. »", centre: "✨ Tu es au centre. On dit qu’il faut y penser à quelqu’un.",
      fonts: ["L’eau est fraîche, et elle sent un peu la pierre.", "Les ronds vont jusqu’au bord et reviennent.", "Quelqu’un a laissé une pièce au fond. Tu la laisses aussi."],
      soeurTitre: "Sœur Marthe", merci: "Merci, ma sœur", comment: "Lui demander", fermer: "Fermer", sousTitre: "Elle connaît chaque pierre de la maison.",
      /* 2026-12-26 — LE CONCERT (`concertJeu.js`, `ConcertHud.js`). ⚠️ Aucune heure écrite en dur : elle vient de `DEBUT` (concert.js). */
      concert: {
        descendre: "🎻 Le concert va commencer : l’orgue se ferme, tu redescends dans la nef.", orgueFerme: "🎻 L’orgue se tait, ce soir. C’est la troupe qui joue.",
        titre: (t, a) => `♪ ${t}`, sous: "La troupe invitée, au milieu de l’église", bravo: "Bravo !", plans: { titre: "D’où regarder le concert", place: "Ma chaise", debout: "D’ici", rang: "Premier rang", voix: "Les chanteurs", cordes: "La viole et les flûtes", archets: "Les cordes et les flûtes" },
        annonce: { bientot: "Concert à la cathédrale", portes: "Les portes sont ouvertes", commence: "Le concert commence !", joue: "Concert en cours", fini: "Le concert est fini", reste: (t) => `Le concert commence dans ${t}`, encore: (t) => `Encore ${t} : tu peux entrer sans bruit.`,
          ferme: "C’est à Valley Town : prends le train à la gare.", train: "Descends à Valley Town, puis va à la cathédrale.", ville: "La cathédrale t’attend, le grand portail est ouvert.", ici: { bientot: "Choisis ta chaise : le premier rang est libre.", portes: "Choisis ta chaise : le premier rang est libre.", commence: "Assieds-toi : de ta chaise, on voit tout.", fini: "" }, essai: "Essai lancé du menu développeur", arreter: "Arrêter", ranger: "Ranger l’annonce" },
        marthe: {
          monte: "Ah, voilà la troupe ! Ils montent l’estrade eux-mêmes, planche par planche. Le concert est dans trois minutes.",
          portes: "Entrez, entrez ! Il reste de la place devant. Et on éteint les chuchotements.", entre: "Chut… Ils ont commencé. Prenez une chaise, tout doucement.", chut: "Chut… Écoutez la viole. On parlera après.", bravo: "J’ai compté les cierges trois fois pour ne pas pleurer.",
          tropTard: "Il n’aura pas le temps de la finir : le concert va commencer.",
          ecart: "Laisse un peu de place aux musiciens. Tu peux faire le tour de l’estrade.",
          apres: (t, d) => `C’était beau, hein ? La troupe revient ${d <= 1 ? "demain" : `dans ${d} jours`}, avec « ${t} ».`,
          quand: (d, h, t) => `La messe, c’est le père Anselme, le dimanche. Et le concert, c’est ${d === 0 ? `aujourd’hui à ${h} heures` : d === 1 ? `demain à ${h} heures` : `dans ${d} jours, à ${h} heures`} : « ${t} ». Je ne dors plus.`,
        },
      },
      questions: { orgue: "On peut jouer de l’orgue ?", portraits: "Qui sont les dames des portraits ?", laby: "À quoi sert le labyrinthe ?", cierge: "Comment on fait, pour un cierge ?", messe: "Il y a des messes, des concerts ?" },
      reponses: {
        orgue: "Bien sûr ! La petite porte est au milieu du mur du fond, sous l’orgue. Si maître Aurélien répète, il vous laissera la place, il est très gentil.",
        portraits: (D) => (D.soeurs >= 7 ? "Ce sont sept sœurs. Vous les connaissez mieux que moi, je crois bien." : D.soeurs ? "Des sœurs, à ce qu’on dit. Chaque fois que vous en retrouvez une, un voile tombe dans la nuit. Je n’y suis pour rien !" : "On ne sait pas, elles sont voilées depuis toujours. Maître Aurélien dit qu’elles attendent quelqu’un."),
        laby: "À rien ! C’est pour ça que je l’aime. On ne peut pas s’y perdre, il n’y a qu’un seul chemin. On le suit, et au bout on va mieux.",
        cierge: "Vous en prenez un sur la table, vous l’allumez à celui du voisin, et vous pensez à quelqu’un. C’est tout. Il n’y a pas de mauvaise façon.",
        messe: "La messe, c’est le père Anselme, le dimanche matin. Il fait court, il a des ruches. Et bientôt, des concerts ! Un petit orchestre à l’ancienne, des bougies partout. Je ne dors plus.",
      },
      gens: {
        eulalie: ["Le troisième en partant de la gauche, c’est pour mon Lucien.", "Je les remets droits. Les gens les plantent n’importe comment.", "Prenez-en un, allez. Une petite lumière, ça ne fait jamais de mal."], theodore: ["Je balaie le bleu le matin, le rouge l’après-midi.", "Soixante-dix-sept mètres de long. Avec un balai, ça se sent.", "Les graines, c’est les pigeons. Ne me demandez pas par où ils entrent."],
        priere: ["…", "Je viens tous les jours à cette chaise. Elle est à la bonne distance."], dort: ["Hmm ? Je méditais.", "On dort très bien, sous un orgue."], soeurs: ["Je lisse la nappe, et je me sauve.", "Sœur Marthe vous a fait visiter ? Elle adore ça.", "Bonsoir… ou bonjour. Ici, on ne sait plus."], touriste: ["Vous l’avez trouvé, vous, le petit chien ?", "Sept fois que je fais le tour. Il paraît qu’il est minuscule.", "Il n’est pas dans le train. J’ai bien regardé le train."],
      },
      musique: (t) => `🎵 ${t}`, joueePar: (n) => `${n} est à l’orgue`, augustin: "Maître Aurélien répète", pieces: { titre: "Maître Aurélien", sous: "« Qu’est-ce qui vous ferait plaisir ? »", ici: "en ce moment", rien: "Rien, merci", autre: "Demander une autre pièce", parMarthe: "Vous croyez que maître Aurélien jouerait quelque chose pour nous ?", tourne: "Maître Aurélien cherche la page…", pour: (n) => `Maître Aurélien joue pour ${n}`, pourToi: "Maître Aurélien joue, comme tu l’as demandé" }, tuJoues: "L’orgue joue pour toi", taire: "Arrêter l’orgue", descendre: "Descendre",
      regard: { souris: "Fais glisser l’image, ou les flèches, pour regarder autour de toi · E pour te relever", doigt: "Fais glisser l’image pour regarder autour de toi", lever: "Se relever", yeux: "Voir la cathédrale par tes yeux, d’où tu es (V)", yeuxCourt: "V", revenir: "Revenir", sourisDebout: "↑ ↓ marcher · ← → tourner · glisse pour regarder", doigtDebout: "La manette pour marcher, l’image pour regarder" }, laby: (n) => `Le labyrinthe · ${n} %`, labyAide: "Avance : le chemin tourne tout seul.", quitterLaby: "Sortir du labyrinthe",
      voirHaut: "Regarder le vitrail au-dessus", voirBas: "Revenir au portrait", offert: "🕯️ Tu as un cierge à la main : pose-le sur le brûloir quand tu veux.",
      soeurs: [
        ["La sœur bleue", "Elle ne voulait rien d’autre que le bleu qui ne pousse pas ici. Le peintre lui a mis des lucioles dans un bocal, et il s’est arrêté là. Il trouvait que c’était assez."], ["La sœur rose", "Elle est venue pour la soupe, en faisant semblant de passer. C’est la seule des sept qui sourit : le bol était encore chaud quand il l’a peinte."],
        ["La sœur blanche", "Elle avait peur des mains. Alors il a peint les siennes grandes ouvertes, avec une lumière dedans, plus forte que la sienne."], ["La reine", "Il a fallu être deux pour la porter. Le peintre a laissé l’autre de dos, dans l’ombre : on ne saura pas qui c’était, sauf si c’était toi."],
        ["La discrète", "Elle pensait qu’un chapeau suffirait à la cacher. Le peintre a trouvé ça si drôle qu’il a ajouté des lunettes."], ["La sœur verte", "Elle avait pris la couleur des feuilles. Le lapin, lui, l’a trouvée tout de suite. Il est resté sur le tableau."], ["La septième", "Elle dormait au fond de l’eau, les yeux fermés. Le peintre n’a pas osé les ouvrir. Regarde ses mains : ça bat encore."],
      ],
      voile: ["Sous le voile", "Un drap violet, une étoile brodée. On devine quelqu’un dessous. Le voile tombera quand tu l’auras retrouvée."],
      vitraux: [
        ["Les cloches et la colombe", "La cloche sonne, la colombe s’en va. Sœur Marthe dit que c’est la même, et qu’elle revient à chaque Pâques."], ["Les semailles et la moisson", "Un homme sème, un autre récolte. Ils ont le même chapeau : c’est sûrement le même homme, six mois plus tard."], ["La vache et les poules", "Le maître verrier avait demandé un lion. On lui a envoyé une vache. Il s’est très bien débrouillé."],
        ["Le marché et le train", "Tout le marché est là, jusqu’aux trois couleurs de fruits. On dit qu’un petit chien s’y cache. Cherche bien : il guette quelque chose."], ["L’orgue et le semeur", "Neuf tuyaux, et un homme qui sème en dessous. La musique, c’est un peu pareil, disait le maître verrier."], ["Les cloches et l’orgue", "Celui-là, il faut le regarder pendant que l’orgue joue."],
        ["Le patineur et le bonhomme de neige", "L’hiver en deux ronds. Le verre blanc vient d’une autre église, qui n’en voulait plus."], ["La scierie et le navire", "Le bois part de la scierie et finit en navire. Il manque un rond entre les deux : on ne l’a jamais fait."], ["Les sept sœurs et le navire", "Sept étoiles, et un navire qui monte vers elles. Le vitrail est plus vieux que la ville. Personne ne l’explique."],
      ],
      rose: ["La grande rose", "Douze pétales, comme les mois. Tout le bleu de la vallée est passé dedans. Reste un moment : elle change avec le soleil."],
      /* 2026-12-26 — LES FICHES DES STATUES : qui c'est, et sa place dans l'année et dans la messe. Deux ou trois phrases, pas plus. Même ordre que `f` dans `STATUES` (nef.js).
         Vérifié avant d'écrire : le Vidi aquam (Ézéchiel 47, de Pâques à la Pentecôte), les Lamentations aux Ténèbres et les cierges éteints un à un, l'angélus et l'Annonciation, sainte Barbe et la foudre. */
      statues: [
        ["Isaïe", "« Un enfant nous est né » : la phrase est de lui, et on la lit la nuit de Noël. Le « Saint, saint, saint » de chaque messe vient aussi de son livre."],
        ["Jérémie", "Il a pleuré sur sa ville en ruine. On chante ses Lamentations les trois jours d’avant Pâques, en éteignant les cierges un par un."],
        ["Ézéchiel", "Il a vu une source sortir du Temple et devenir un fleuve. De Pâques à la Pentecôte, on chante cette eau pendant que le prêtre en jette sur tout le monde."],
        ["Daniel", "Celui de la fosse aux lions. Son livre garde le chant de trois garçons jetés au feu, qui remercient pour la pluie, la neige et les bêtes. C’est un chant du dimanche matin."],
        ["Saint Jean-Baptiste", "Il baptise : sa place est près des fonts. Il a montré l’Agneau de Dieu, et la messe reprend ses mots juste avant la communion. On le fête le 24 juin, quand les jours sont les plus longs."],
        ["Sainte Barbe", "La tour qu’elle porte est celle où son père l’avait enfermée. On la fête le 4 décembre, et on l’appelle quand l’orage approche : elle garde de la foudre."],
        ["Saint Pierre", "Il tient les clefs. Dans la grande prière de la messe, son nom vient en tête des apôtres. On le fête le 29 juin, avec Paul, qui est juste en face."],
        ["Saint Paul", "L’épée dit comment il est mort, le livre ce qu’il a laissé : des lettres. On en lit une presque chaque dimanche, avant l’Évangile."],
        ["La Vierge reine", "Une couronne, un sceptre, et l’air de penser à autre chose. Le soir, après la dernière prière, c’est à elle qu’on chante le Salve Regina."],
        ["Le Christ qui enseigne", "Il bénit d’une main et tient le Livre de l’autre. À la messe, on écoute les lectures assis, sauf une : pour l’Évangile, tout le monde se lève."],
        ["L’Annonciation", "L’ange apporte la nouvelle, Marie l’écoute. On la fête le 25 mars, neuf mois avant Noël. Et l’angélus la raconte trois fois par jour : trois fois trois coups, puis la volée."],
        ["Saint Nicolas", "Un évêque, avec sa crosse et sa mitre. On le fête le 6 décembre, en plein Avent. Les enfants du village n’ont jamais eu besoin qu’on leur rappelle la date."],
        ["Sainte Catherine", "La roue devait la tuer : c’est la roue qui s’est brisée. On la fête le 25 novembre, et les jardiniers disent qu’à la Sainte-Catherine, tout bois prend racine."],
        ["La Vierge à l’Enfant", "Elle penche la tête vers son fils, et c’est tout ce qu’elle fait. Sa grande fête est le 15 août, au milieu des moissons. Les fleurs à ses pieds viennent toujours d’un jardin du village."],
      ],
      sceneSuivante: "Scène suivante", cloture: [
        /* 2026-12-26 — refaites avec les scènes : chaque fiche traduit le latin écrit dessous (la Vulgate) et dit quand on lit cette page à l'église. */
        ["La Nativité", "Marie se repose, la joue dans la main. L’âne et le bœuf soufflent sur l’enfant. En dessous : « Aujourd’hui vous est né un Sauveur ». C’est l’ange qui parle, la nuit de Noël."],
        ["L’adoration des mages", "Le plus vieux des rois s’est agenouillé. Cherche sa couronne : il l’a posée par terre. En dessous : « Nous avons vu son étoile en Orient ». On le chante à l’Épiphanie."],
        ["Le baptême", "Le sculpteur ne savait pas faire l’eau transparente : il en a fait une montagne. En dessous : « Celui-ci est mon Fils bien-aimé ». On lit cette page juste après l’Épiphanie."],
        ["L’entrée à Jérusalem", "Un garçon coupe des branches, un homme étend son manteau. L’âne, lui, n’avait rien demandé. En dessous : « Hosanna au fils de David ». C’est le dimanche des Rameaux."],
        ["La Cène", "Le soir du Jeudi saint. Onze amis ont leur auréole ; le douzième est seul devant la table, une bourse à la main. En dessous : « Ceci est mon corps ». On le redit à chaque messe."],
      ],
      horloge: ["L’horloge aux deux ciels", "La grande aiguille d’or fait un tour par jour, pas deux. L’aiguille bleue met l’année entière. Au-dessus, c’est la lune de ce soir. Dessous, le calendrier de la vallée : les douze mois et leurs travaux, et une aiguille qui dit où l’on en est. À chaque heure juste, quelqu’un sort frapper."],
      livre: ["Le grand livre, à la page du jour", ""],
      pages: ["Celui qui plante un noyer ne pense pas à lui.", "Quand il neige, on entend mieux ses voisins.", "Il y a toujours une chaise de trop. Garde-la pour quelqu’un.", "La rivière n’a jamais demandé son chemin.", "On ne remercie pas assez ceux qui balaient.", "Le pain du voisin a toujours le goût du voisin.", "Une lampe à la fenêtre, et la route est moitié moins longue.", "Rien ne presse, sauf les cerises.", "Ce qu’on fait à deux pèse moins, et se raconte mieux.", "Le train repasse. C’est même pour ça qu’il y a des rails.", "Un silence partagé n’est pas un silence vide.", "Il faut deux mains pour porter un seau, et trois pour bien rire.", "La nuit aussi travaille : regarde le blé.", "On reconnaît un ami à ce qu’il revient."],
      visite: {
        concert: "Pas maintenant : c’est l’heure du concert.", demande: "Faire le tour avec elle", sous: "Quatre petites minutes, de l’eau aux cierges. On la suit sans rien faire, et on flâne si on veut.", seul: "Rien que nous deux", groupe: "À plusieurs", joindre: "Rejoindre la visite", occupee: "Elle est déjà en visite.",
        appelTitre: "La visite va partir", dans: (s) => `Départ dans ${s} s`, avec: (n) => (n ? `Avec ${n}` : "Les autres peuvent encore venir"), partir: "On y va !", quitter: "Quitter la visite", suite: "La suite", inviteTitre: (n) => `${n} part en visite`, inviter: "J’en suis !", titre: (i, n) => `Avec sœur Marthe · ${i} sur ${n}`, flane: "Prends ton temps : lâche les flèches, et tu la suis de nouveau.",
        bienvenue: "⛪ Tu marches derrière sœur Marthe, sans rien toucher.", rejoint: (n) => `⛪ ${n} rejoint la visite.`, ville: (n) => `⛪ ${n} attend du monde à la cathédrale pour la visite de sœur Marthe.`,
        noms: { rose: "La grande rose", nef: "La nef", orgue: "L’orgue", laby: "Le labyrinthe", fonts: "L’eau", vitraux: "Les vitraux", portraits: "Les portraits", horloge: "L’horloge", choeur: "Le chœur", cierges: "Les cierges" },
        dabord: "Avec plaisir ! Venez, on commence par l’eau, juste à côté.", appel: (s) => `Avec plaisir ! On laisse ${s} secondes aux autres, et on y va.`, attend: (n) => `On attend ${n}, on n’est pas aux pièces.`, attendVous: "Je suis là. Rien ne presse.", aurevoir: "Allez-y, promenez-vous. Je suis près de la porte si vous me cherchez.",
        route: { nef: ["Venez au milieu, c’est là qu’il faut être."], laby: ["On revient dans l’allée. J’adore le bruit que font les pas, ici."], vitraux: ["Contournez-le, ne marchez pas dessus. Enfin, si, marchez dessus si vous voulez."], rose: ["Encore quelques pas. Ne levez pas les yeux tout de suite."], horloge: ["Approchons du mur. Vous n’avez pas froid ? Moi, j’ai toujours un gilet dessous."], choeur: ["Par ici, il y a une marche. Je la rate une fois sur deux."], cierges: ["Et maintenant, le plus important, vous allez voir."] },
        croises: { eulalie: ["Eulalie, vous en avez rallumé combien, ce matin ?", "Tous ceux que votre courant d’air a éteints !"], theodore: ["Il reste une plume, là, Théodore.", "Je l’ai vue. C’est pour demain."], touriste: ["Toujours pas de petit chien ?", "Ne me dites rien ! Ne me dites rien."], dort: ["Chut, on passe doucement.", "Je médite, ma sœur."] },
        etapes: {
          rose: [(D) => (D.nuit ? "Levez les yeux. La nuit, la rose dort, on ne voit que son dessin. Il faudra revenir le matin, promettez-le-moi." : D.gris ? "Levez les yeux. Même quand il fait gris, elle trouve du bleu quelque part. Je ne sais pas comment elle fait." : "Levez les yeux. Voilà, c’est pour elle que je vous ai fait traverser toute l’église."), "Le premier jour où je suis entrée, je suis restée plantée là une heure. J’ai raté le repas."],
          nef: ["Ça monte, hein ? Trente mètres. Quand on est petit, on croit que ça continue.", (D) => (D.nuit ? "Le soir, avec les lampes, on dirait que les piliers rentrent dans le noir." : "Regardez par terre, les couleurs. Elles font le tour de l’église dans la journée. À midi, elles sont au milieu de l’allée."), "Un jour, asseyez-vous sur une chaise, n’importe laquelle, et ne faites rien. Vous verrez.", "Et bientôt, on y donnera des concerts ! Un petit orchestre à l’ancienne, juste là, derrière moi, avec des violes et des flûtes. J’ai déjà compté les chaises : il en manque.", { a: "eulalie", dit: "Vous avez choisi votre place, Eulalie ?", rep: "Au premier rang. Depuis mardi." }],
          orgue: [(D) => (D.joue ? `Et là-haut, c’est l’orgue. Vous entendez ? C’est ${D.joue} qui joue.` : "Et là-haut, accroché au mur comme un nid, c’est l’orgue. Personne ne sait comment ils l’ont monté."), "Il y a plus de mille tuyaux. Le plus grand est grand comme une maison, et le plus petit comme mon petit doigt.", (D) => (D.joue ? "Restons une minute, voulez-vous." : "La porte est derrière, dans le bas-côté. Vous pouvez monter et en jouer, vous savez. Même mal ! Surtout mal, au début."), { a: "eulalie", dit: "N’est-ce pas, Eulalie, que ça vous manque quand il se tait ?", rep: "Je lui ai demandé trois fois le canon." }],
          laby: ["Alors là, regardez à vos pieds. C’est un labyrinthe, mais on ne peut pas s’y perdre : il n’y a qu’un chemin.", "Il passe partout avant d’arriver au milieu. On croit qu’on y est, et il repart de l’autre côté. Ça m’a toujours fait rire.", { a: "theodore", dit: "Théodore le fait avec son balai, tous les matins.", rep: "C’est le plus court chemin pour ne rien oublier." }],
          fonts: ["C’est par ici qu’on entre dans la vie de l’église : on y baptise les enfants. L’eau est froide, je vous préviens, ils me le reprochent tous.", "Trempez un doigt. Voilà. On ne sait pas pourquoi, mais tout le monde le fait. Et la petite porte, là, monte aux cloches : elles sont trois, et n’importe qui peut les sonner. Moi, une fois. C’était très bien."],
          vitraux: ["Les vitraux racontent la vallée. Là, un homme sème, et au-dessous, le blé est mûr.", "Et dans celui du marché, juste à côté, il y a un petit chien. Un tout petit. Je ne vous dis pas où.", { a: "touriste", dit: "Ce monsieur le cherche depuis lundi.", rep: "Depuis dimanche." }],
          portraits: [(D) => (D.soeurs >= 7 ? "Les sept dames sont toutes là, maintenant. Vous vous rendez compte ? Je ne les avais jamais vues ensemble." : D.soeurs > 1 ? `Il y a sept portraits. ${D.soeurs} ont perdu leur voile, toujours la nuit, et toujours sans un bruit.` : D.soeurs === 1 ? "Il y a sept portraits. Un seul a perdu son voile, l’autre nuit. J’ai trouvé le drap plié sur une chaise." : "Il y a sept portraits, et sept voiles. On ne les soulève pas. Ce n’est pas interdit, mais personne ne le fait."), (D) => (D.soeurs ? "Moi, je leur dis bonjour en passant. À toutes, même à celles qu’on ne voit pas." : "On raconte qu’elles attendent quelqu’un. Moi, je leur dis bonjour en passant, ça ne coûte rien.")],
          horloge: [(D) => `Ça, c’est ma préférée. Il est ${D.heure} heures, à peu près. Elle a vingt-quatre heures sur un seul tour, on s’habitue.`, "Dessous, c’est le calendrier de la vallée : chaque mois a son travail. Cherchez l’aiguille, et vous saurez ce qu’il y a à faire dehors.", "En haut, c’est la vraie lune, celle de ce soir. Et si vous attendez l’heure juste, quelqu’un sort de la petite niche."],
          choeur: ["Ici, c’est le chœur. On parle moins fort sans le faire exprès, vous avez remarqué ?", (D) => (D.n > 1 ? "Si vous voulez vous agenouiller un moment, tous ensemble ou chacun votre tour, il y a de la place." : "Si vous voulez vous agenouiller un moment, il y a de la place. On peut aussi juste rester debout."), "C’est ici que le père Anselme dit la messe, le dimanche. Un brave homme. Il élève des abeilles, alors il sent le miel, et ses sermons sont courts parce qu’elles l’attendent.", (D) => (D.joue ? "Ces jours-là, maître Aurélien joue pour l’entrée et pour la sortie. À la sortie, il joue plus vite : c’est l’heure du repas." : "Ces jours-là, c’est maître Aurélien qui joue. Quand le père Anselme oublie la suite, l’orgue la joue pour lui. Personne ne s’en aperçoit, sauf moi."), "Derrière l’autel, on peut faire tout le tour. Les enfants y jouent à cache-cache, je fais semblant de ne pas voir."],
          cierges: [(D) => (D.cierges >= 12 ? "Regardez, il n’y a plus une place ! C’est bon signe, une ville où tous les cierges brûlent." : D.cierges > 1 ? `Et on finit ici. Il y en a ${D.cierges} qui brûlent, chacun pour quelqu’un.` : D.cierges === 1 ? "Et on finit ici. Il n’y en a qu’un ce soir, il doit s’ennuyer." : "Et on finit ici. Il n’y en a pas un seul d’allumé, ça me fait de la peine."), (D) => (D.n > 1 ? "Tenez, un chacun, je vous les offre. Vous les poserez quand vous voudrez, pour qui vous voudrez." : "Tenez, celui-là, je vous l’offre. Vous le poserez quand vous voudrez, pour qui vous voudrez.")],
        },
      },
    },
    bains: {
      entrer: "E : entrer à la piscine", bienvenue: "🏊 Les bains municipaux", dehors: "À bientôt aux bains !", pasDeCarte: "Pas besoin de plan : tout est sous vos yeux.",
      invites: { bainsBal: "E : entrer dans la danse", bainsBalSeul: "E : entrer sur la piste", bainsBalAmi: "E : inviter à danser", bainsBalOui: "E : accepter la danse", bainsBalFin: "E : quitter la danse", bainsDisque: "E : choisir un disque", bainsPalets: "E : jouer aux palets", bainsPaletsAmi: "E : jouer contre lui", bainsPousse: "E : tenir, puis lâcher pour pousser", bainsDefi: "E : relever le défi", bainsSortie: "E : sortir en ville", bainsSortieNu: "E : sortir… en maillot ?", bainsRhabille: "E : se rhabiller", bainsCasier: "E : reprendre son linge au casier", bainsRange: "E : ranger son linge au casier", bainsBoutique: "E : voir les maillots", bainsPlonge10: "E : monter à la plateforme de 10 mètres", bainsCaisse: "E : parler à l’hôtesse", bainsCabine: "E : se mettre en maillot", bainsChoix: "E : choisir un autre maillot", bainsCourse: "E : nager un 100 mètres", bainsDuel: "E : lancer la course à plusieurs", bainsPlonge1: "E : monter au plongeoir de 1 mètre", bainsPlonge3: "E : monter au plongeoir de 3 mètres", bainsPlonge5: "E : monter à la plateforme de 5 mètres", bainsTobo: "E : prendre le toboggan", bainsAssoir: "E : s’asseoir", bainsTransat: "E : s’allonger", bainsLever: "E : se lever", bainsPodium: "E : monter sur le podium", bainsPierre: "E : s'allonger sur la pierre chaude",
        bainsAscenseur: "E : appeler l’ascenseur", bainsSerre: "E : entrer dans la serre", bainsSerreSort: "E : retourner aux bassins", bainsMassage: "E : s’allonger pour un massage", bainsSouffle: "Garde E pour inspirer, lâche pour souffler", bainsFlotte: "E : flotter sous les étoiles", bainsTisane: "E : prendre une tisane", bainsLunette: "E : regarder dans la longue-vue", bainsCorne: "E : prendre la barre", bainsBar: "E : demander un verre", bainsTchin: "E : lever son verre", bainsPerroquet: "E : parler au perroquet", bainsChateau: "E : ajouter une tour au château", bainsGym: "E : rejoindre la gym de Jean-Mi", bainsGymFin: "E : quitter le cours", bainsVolley: "E : lancer un match de volley", bainsVolleyEntre: "E : entrer dans le match", bainsSert: "E : servir", bainsFrappe: "E : frapper, quand l’anneau se ferme" },
      bienvenueA: (n) => `🏊 ${n}`, fermeture: "🕙 22 h : la piscine ferme. On vous rend votre linge à la sortie.",
      podium: (r) => ["🥇 La plus haute marche !", "🥈 Deuxième temps de la ville.", "🥉 Troisième temps de la ville."][r - 1], podiumNon: "Le podium est aux trois meilleurs temps du 100 mètres. Montez sur un plot pour y entrer.", recordDe: (n) => `Record de ${n}`,
      douche: ["💦 En plein dessous !", "💦 Trempé jusqu'aux os.", "💦 Le seau ne prévient jamais."],
      tourPierre: "🪨 Allongez-vous sur une pierre chaude : elle rend de l'énergie après le tour.", reposNon: "🪨 C'est chaud, c'est bien. L'énergie revient après le tour : sauna, hammam, bain froid.", reposDeja: "🪨 C'est chaud, c'est bien. L'énergie reviendra demain.", reposFait: (e) => `🪨 La pierre chaude vous rend ${e} d'énergie.`,
      epreuve: { course: "100 MÈTRES", plongeon: "PLONGEON", tube: "TOBOGGAN" },
      vosMarques: "À vos marques", partez: "Partez !", force: "Force", vire: "Au mur : appuie pour virer !", notes: { juste: "Parfait !", bon: "Bien", rate: "À contretemps", virage: "Beau virage !" },
      aideCourse: "Appuie (E, espace ou le doigt) quand le cercle se referme sur la main.", record: (t) => `Ton record : ${t}`,
      hauteur: (m) => (m === "10" ? "La plateforme de 10 mètres" : m === "5" ? "La plateforme de 5 mètres" : m === "3" ? "Le plongeoir de 3 mètres" : "Le plongeoir de 1 mètre"),
      aidePlongeon: "Appuie pour sauter. Garde appuyé pour te grouper et tourner, lâche : le corps se remet droit. Gauche et droite : marcher. Flèche du bas : redescendre.",
      redescendre: "Redescendre", abandonner: "Abandonner", aidePlancheDoigt: "Touche l’écran pour t’élancer : la planche rebondit. Les flèches : marcher.", aidePlongeonDoigt: "Touche pour sauter. Garde le doigt pour te grouper et tourner, lâche : le corps se remet droit. Les flèches : marcher.",
      aidePlanche: "Appuie pour t’élancer : la planche rebondit. Gauche et droite : marcher. Flèche du bas : redescendre.", aideRebond: "Appuie quand le cercle touche la planche pour monter. Garde appuyé pour plonger.", rebond: (n) => ["", "Petit rebond", "Ça monte", "Très haut !", "Au plafond !"][n], rebonds: { juste: "Pile !", bond: "Bien !", rate: "À contretemps", mou: "" }, demi: (n) => (n < 1 ? "" : n === 1 ? "demi-tour" : n % 2 ? `${Math.floor(n / 2)} tour${n > 3 ? "s" : ""} et demi` : `${n / 2} tour${n > 2 ? "s" : ""}`),
      passer: "E : passer", passerDoigt: "Touche l’écran pour passer",
      aideTube: "Reste dans l’eau : penche-toi vers l’intérieur du virage (gauche, droite, ou touche un côté de l’écran).",
      entree: (n) => (n.plat ? "À plat ! Ça a dû piquer." : `${n.tete ? "La tête la première" : "Les pieds devant"}${n.demi > 1 ? `, ${n.demi} demi-tours` : ""}${n.ecart < 0.2 ? ", sans une éclaboussure" : ""}.`),
      premier: "Ton premier temps au tableau.", battu: (d) => `Record battu de ${d} s !`, manque: (d) => `À ${d} s de ton record.`, justesse: (j, n) => `${j} mouvement${j > 1 ? "s" : ""} parfait${j > 1 ? "s" : ""} sur ${n}`,
      autre: (n, e, v) => (e === "course" ? `🏊 ${n} : 100 mètres en ${v}` : e === "plongeon" ? `🤿 ${n} : ${v} sur 10 au plongeoir` : `🌀 ${n} : ${v} au toboggan`), recordChat: (n, e, v) => (e === "course" ? `${n} bat le record du 100 mètres : ${v} !` : e === "plongeon" ? `${n} signe le plus beau plongeon des bains : ${v} sur 10 !` : `${n} bat le record du toboggan : ${v} !`),
      cabineTitre: "Quel maillot aujourd’hui ?", cabineOk: "Au bain !", boutiqueTitre: "La boutique des bains", boutiqueOk: "Merci, au revoir", porte: "Choisi", mettre: "Le mettre", acheter: (p) => `Acheter : ${p} or`, tropCher: (p) => `Il faut ${p} or`, or: "or", aToi: "à toi", oui: "oui", non: "non", rayons: { f: "Femme", m: "Homme" }, plus: { lunettes: "Lunettes", bonnet: "Bonnet" }, versBoutique: "Celui-ci vient des objets trouvés. La boutique, en face des casiers, en vend de bien plus beaux.",
      maillots: { trouveH: "Objet trouvé", marine: "Marine", corail: "Corail", raye: "1900", canari: "Canari", sapin: "Lagon", hawai: "Vacances", course: "De course", leopard: "Léopard", carreaux: "Pique-nique", trouveF: "Objet trouvé", nageuse: "Nageuse", corailF: "Corail", pois: "À pois", rayeF: "Marinière", canariF: "Canari", vague: "Dos nu", jupette: "Jupette", tropique: "Tropique", or: "Sirène" },
      accueil: ["Bonjour ! La cabine d’abord, à droite : on ne passe qu’en maillot.", "Bienvenue aux bains ! Les maillots se vendent en face, les cabines sont au fond à droite.", "Bonjour, bonjour ! Une question, un chemin ? Je suis là pour ça."], accueilMaillot: "Ah, vous revoilà ! Votre linge n’a pas bougé : au casier, puis en cabine.",
      refus: "Ah non ! Pas en vêtements de ville. C’est une question d’hygiène : la cabine d’abord, s’il vous plaît.", refusToast: "🚫 Accès refusé pour des raisons d’hygiène : au-delà du cordon, le maillot est obligatoire. Les cabines sont à droite du hall.", tenue: "Veuillez retourner dans la piscine : tenue décente exigée en ville !",
      tenueBloque: "🩳 Pas dans cette tenue. Retourne d’abord te rhabiller à la piscine.", lingeRange: (n) => `🔑 Ton linge est au casier n° ${n}. Reprends-le avant de sortir.`, lingePris: "👕 Tu as ton linge. La cabine, et te revoilà en ville.", rhabille: "👕 Rhabillé, sec, recoiffé.", lingeBras: "👕 Ton linge est sur ton bras", lingeCasier: (n) => `🔑 Linge : casier n° ${n}`,
      vendeur: ["Le léopard part très bien. Je ne juge pas.", "Coutures doublées, élastique garanti. Essayez !", "Les lunettes, c’est pour voir. Le bonnet, c’est pour l’allure.", "Celui des objets trouvés ? Il y est depuis l’ouverture."], vendeurMerci: ["Excellent choix. Il vous va déjà.", "Portez-le bien, et rincez-le !", "Avec ça, vous flotterez mieux. Enfin, je crois."], vendeurNon: { cher: "Il manque un peu d’or. Je vous le mets de côté ?", deja: "Vous l’avez déjà, celui-là.", rien: "Celui-là, je ne l’ai pas." },
      hotesseTitre: "L’hôtesse vous écoute", ouAller: "Où est… ? (des gouttes d’or vous montrent le chemin)", comment: "Comment ça marche ?", merci: "Merci !",
      lieux: { cabines: "Les cabines", casiers: "Les casiers", boutique: "La boutique", bassin: "Le grand bassin", plongeoirs: "Les plongeoirs", tobo: "Le toboggan", lagon: "Le lagon", thermes: "Les thermes", ascenseur: "L’ascenseur", massages: "Les massages", etoiles: "La chambre des étoiles", toit: "La terrasse du toit", serre: "La serre et la plage", sortie: "La sortie" },
      chemins: { tout: "Suivez les gouttes d’or, c’est tout droit. Enfin, presque.", thermes: "Par la porte de gauche. Et parlez bas, il y en a qui fondent.", plongeoirs: "Tout au bout, à droite. Dix mètres, c’est haut : on redescend aussi par l’échelle.", tobo: "Derrière le lagon. Il sort par le mur, ne vous inquiétez pas.", sortie: "Rhabillez-vous avant, d’accord ? Le maire y tient.", massages: "Par l’ascenseur, premier étage, à gauche. Ils ont les mains chaudes.", etoiles: "Premier étage, à droite. On y flotte dans le noir. Beaucoup s’endorment.", toit: "L’ascenseur, tout en haut. Le verre est offert, la vue aussi.", serre: "La porte de verre, au fond de la grande salle. Prenez garde aux perroquets : ils répètent tout.", ascenseur: "Juste là, contre le mur. Il fait ding : c’est normal." },
      questions: { forme: "La forme, c’est quoi ?", perf: "Et la performance ?", trop: "Combien de temps au sauna ?", linge: "Et mes vêtements ?", course: "Comment faire une course ?", heures: "Vous fermez quand ?", haut: "Il y a quoi, là-haut ?", gym: "La gym dans l’eau, c’est quand ?", volley: "On joue comment, au volley ?" },
      reponses: { forme: "Sauna, hammam, bain froid : à chaque tour, vous gagnez de la forme. En forme, un geste sur quatre ne vous fatigue plus, même à la ferme. Elle retombe un peu chaque jour.", perf: "Des longueurs, des courses, de la gym : ça paie. Vous nagez plus vite, et vous courez plus vite partout. Ça s’entretient, comme le reste.", trop: "Une demi-minute, pas plus ! Dix secondes dans l’eau froide. Au-delà, c’est la forme qui fond.", linge: "Il vous attend dans votre casier. Vous le reprenez, vous passez en cabine, et vous voilà présentable.", course: "Montez sur un plot, au bout du grand bassin. À deux sur les plots, vous partez ensemble.", heures: (V) => (V.nuit ? "Jamais ! La nuit, les bassins s’allument. C’est là que c’est le plus beau." : "À vingt-deux heures. Le maître-nageur siffle toujours deux fois."), haut: "Au premier : les massages, une tisane devant les poissons, et la chambre des étoiles. Sur le toit : un bassin, un bar, et toute la vallée dans la longue-vue. Au fond de la grande salle, la serre et sa plage.", gym: "Toutes les quatre minutes, au bord du lagon. Vous ne pouvez pas rater Jean-Mi. Personne ne peut rater Jean-Mi.", volley: "Placez-vous dans l’anneau, frappez quand il se referme. Une flèche en frappant, et le ballon part de ce côté. Sept points, et c’est gagné." },
      corps: { forme: "forme", perf: "performance" }, corpsAide: { forme: "En forme, jusqu’à un geste sur quatre ne coûte aucune énergie, partout dans le jeu.", perf: "La performance fait nager et courir plus vite, partout dans le jeu." }, nLongueurs: (n) => `🏊 ${n} longueur${n > 1 ? "s" : ""}`, longueurs: (n, m) => `🏊 ${n} longueurs, ${m} mètres !`,
      bientot: "Bientôt trop…", sors: "Sors de là !", trop: { sauna: "🥵 Trop longtemps au chaud : ta forme fond.", hammam: "🥵 La tête te tourne : ta forme fond.", froid: "🥶 Trop longtemps au froid : ta forme s’en va.", jacuzzi: "🥴 Ramolli par les bulles : ta forme s’en va." },
      salles: { sauna: "Sauna", hammam: "Hammam", froid: "Bain froid" }, thermes: { sauna: "🔥 Assez chaud ! Le bain froid vous attend.", hammam: "💨 La vapeur a fait son œuvre.", froid: "❄️ Brrr… On se sent vivant.", tour: "✨ Le tour des thermes est complet. Vous voilà neuf." },
      guet: { court: ["On ne court pas !", "Doucement, ça glisse !", "On marche, au bord du bassin !"], plat: ["Ouille…", "Ça, c’était un plat."], bravo: ["Magnifique !", "Du grand art !", "Alors là, chapeau."], plongeon: ["Pas mal !", "Serrez les pieds !", "Rentrez la tête !"], ferme: ["On ferme ! Tout le monde dehors !", "Vingt-deux heures, on sort de l'eau !"] },
      caisse: ["Je vous écoute.", "Dites-moi tout.", "Une question ? J’en ai vu d’autres.", "Oui ? Prenez votre temps, l’eau ne refroidit pas."],
      /* 2026-12-24 (lot 2) — L'ÉTAGE, LE TOIT, LA SERRE (`bainsLieux.js`). */
      /* 2026-12-24 — LA VISITE GUIDÉE (`bainsVisite.js` : le parcours ; `bainsVisiteJeu.js` : le jeu). L'hôtesse vouvoie, l'écran tutoie. ⚠️ Le RANG d'une phrase déclenche un geste :
         hall 2e, les surchaussures ; plongeoirs 2e, Momo plonge ; lagon 2e, Jean-Mi répond ; étage 2e, la tisane ; photo 2e, le décompte, et 3e, l'éclair. `D` : ce qu'on sait de cette piscine-ci. */
      visite: {
        demande: "Faire visiter la maison", sous: "Tout le tour, des thermes à la terrasse : cinq minutes. Habillé ou en maillot, elle s’arrange.", seul: "En tête-à-tête", groupe: "À plusieurs", joindre: "Rejoindre la visite", occupee: "Une visite est en cours.", revoir: "Revoir ma photo",
        appelTitre: "La visite va partir", dans: (s) => `Départ dans ${s} s`, avec: (n) => (n ? `Avec ${n}` : "Les autres peuvent encore venir"), partir: "On y va !", quitter: "Quitter la visite", suite: "La suite", inviteTitre: (n) => `${n} part en visite`, inviter: "J’en suis !",
        titre: (i, n) => `Visite guidée · ${i} sur ${n}`, flane: "Prends ton temps : lâche les flèches, et tu la suis de nouveau.", garder: "Garder la photo", fermer: "Fermer", fichier: "piscine-valley-town.png",
        legende: (nom, j) => `${nom || "Piscine de Valley Town"}, jour ${j}`, rendues: "👟 Tu as rendu tes surchaussures.", bienvenue: "🚩 Suis le fanion : sans toucher à rien, tu marches derrière elle.", rejoint: (n) => `🚩 ${n} rejoint la visite.`, ville: (n) => `🚩 ${n} attend du monde à la piscine pour une visite guidée.`,
        noms: { hall: "Le hall", thermes: "Les thermes", bassin: "Le grand bassin", plongeoirs: "Les plongeoirs", tobo: "Le toboggan", lagon: "Le lagon", serre: "La cascade", plage: "La plage", etage: "Le premier étage", etoiles: "La chambre des étoiles", toit: "La terrasse", photo: "La photo souvenir" },
        dabord: "Avec plaisir. Je prends mon fanion.", appel: (s) => `Avec plaisir. On attend les autres ${s} secondes, et on y va.`, attend: (n) => `On attend ${n}…`, attendVous: "Je vous attends. Prenez votre temps.", aurevoir: "Comme vous voudrez. La maison est à vous.", jeanmi: "Une visite ! On lève les bras, la visite !", perroquet: "Il répète ! Il répète !",
        /* 2026-12-25 — RÉÉCRIT (« un peu trop formel, ça sonne comme des titres ») : elle parle à quelqu'un, en phrases entières, avec ses goûts et ses manies.
           `{ a, dit, rep, suite }` : un mot échangé avec un habitant (`a`), une visite sur deux environ ; toujours EN FIN d'étape, les gestes sont réglés sur le rang des phrases. */
        route: { plongeoirs: ["Au bord du bassin, on ne court pas. Moi non plus, et pourtant j’en meurs d’envie."], serre: ["Je vous emmène à la serre, tout au bout, derrière la porte vitrée. Vous allez voir, il y fait une chaleur !"], plage: ["Faites attention à ce que vous dites, le perroquet répète tout."], etage: ["On ressort par la même porte, et ensuite l’ascenseur nous monte à l’étage.", "J’ai compté : une visite, ça me fait cinq cents pas. Le soir, je dors très bien."] },
        croises: {
          marche: ["Encore en train de marcher, vous ! Vous en êtes à combien de tours ?", "J’ai arrêté de compter hier."], menage1: ["Merci, c’est impeccable, on n’ose plus marcher dessus !", "Alors passez sur le côté !"], menage2: ["On passe vite, on ne salit rien, promis.", "Vous dites ça à chaque visite."],
          lecture: ["Il est bien, ce livre ?", "Je relis la même page depuis une heure."], bain: ["Vous n’êtes toujours pas sorti du bain, vous ?", "Encore cinq minutes."], vendeur: ["Je te les ramène tout à l’heure, ne ferme pas !", "Je mets les plus beaux maillots devant !"], guet: ["Tout va bien, là-haut ?", "Tout le monde flotte !"], sieste: ["Doucement, il y a quelqu’un qui dort.", "Je ne dors pas, je réfléchis."],
        },
        etapes: {
          hall: [(D) => (D.nom ? `Bonjour, et bienvenue à « ${D.nom} » ! Je suis contente de vous faire visiter. Vous n’avez qu’à suivre mon petit fanion.` : "Bonjour, et bienvenue à la piscine ! Je suis contente de vous faire visiter. Vous n’avez qu’à suivre mon petit fanion."), (D) => (D.habille ? "Tenez, je vous prête des surchaussures pour le carrelage. Elles sont trop grandes pour tout le monde, ne vous inquiétez pas." : "Ah, vous êtes déjà en maillot ? Parfait, on va gagner du temps."), "Les cabines sont à droite, et en face c’est la boutique, on y repassera si vous voulez. Venez, on commence par le plus chaud."],
          thermes: ["Voilà les thermes. Moi, je fais le sauna, puis le hammam, et je finis sous l’eau glacée en criant un peu.", "Si vous faites le tour complet, vous serez en forme toute la journée, même pour travailler aux champs."],
          bassin: ["Et ça, c’est le grand bassin. Il fait cinquante mètres, et l’eau est à vingt-huit degrés, alors on n’a pas d’excuse pour rester au bord.", (D) => (D.recMoi ? `Vous savez que le record du cent mètres est à vous ? ${D.rec}. Je n’en reviens toujours pas.` : D.rec ? `Le record du cent mètres, c’est ${D.recN} qui l’a, en ${D.rec}. Si vous voulez tenter votre chance, je tiens le chronomètre.` : "Personne n’a encore son temps affiché au cent mètres. Il suffirait que vous alliez au bout."), (D) => (D.mouille ? "Vous entendez la pluie sur le toit ? J’adore nager quand il fait ce temps-là." : null), { a: "ligne7", dit: "La dame du couloir sept vient tous les matins. Elle est bonne, aujourd’hui ?", rep: "Un peu froide au début !", suite: "Elle me dit ça tous les jours." }],
          plongeoirs: ["Les plongeoirs montent jusqu’à dix mètres. Moi, je m’arrête à trois, et encore, en me tenant.", "Mais Momo va vous montrer comment on fait. Momo ? Quand tu veux !", "Deux tours et demi ! Les juges lui ont mis neuf, et il m’en parle encore."],
          tobo: [(D) => `Le grand tuyau, c’est notre toboggan. Il fait ${D.tube} mètres : il sort par le mur, il se promène dehors, et il revient par là.`, (D) => (D.tubeN ? `Pour l’instant, le plus rapide, c’est ${D.tubeN}. Le secret, c’est de se pencher dans les virages.` : "Un conseil : penchez-vous bien dans les virages, c’est là qu’on prend de la vitesse.")],
          lagon: ["Ici, l’eau est à trente et un degrés. On se dit qu’on y va cinq minutes, et on en ressort tout fripé une heure après.", "Et le monsieur sur l’estrade, c’est Jean-Mi, il donne la gym dans l’eau. Bonjour, Jean-Mi !", "Bon, on file, sinon il ne nous lâchera plus."],
          serre: ["Le pont passe derrière la cascade, dans une petite grotte. Attention, ça éclabousse un peu.", "Regardez les murs : quelqu’un y a peint une vache, un train et un tracteur, il y a très longtemps.", "Enfin, pour le tracteur, j’ai toujours eu un petit doute."],
          plage: ["Et voilà notre plage ! On a fait venir du vrai sable, et il y a de vraies vagues, vous allez voir.", "Le filet, c’est pour le volley. Si vous perdez, demandez une revanche, personne ne dit jamais non.", { a: "plage1", dit: "Vous êtes bien installée, madame ?", rep: "Je ne bouge plus d’ici.", suite: "Elle était déjà là hier." }],
          etage: ["Ici, on parle un peu moins fort, il y a des gens qui se font masser. J’aime bien y faire ma pause.", "Tenez, je vous ai pris une tisane. Faites attention, elle est encore chaude.", (D) => (D.n > 1 ? "Et regardez les poissons, ils nous suivent. On dirait qu’ils font la visite avec nous." : null), { a: "salon1", dit: "Et vous, elle vous plaît, cette tisane ?", rep: "J’en suis à ma quatrième.", suite: "Alors là, je ne réponds plus de rien." }],
          etoiles: ["Ça, c’est la chambre des étoiles. On s’allonge dans l’eau, on éteint tout, et le ciel apparaît au plafond.", "Il y a cinq constellations, et elles viennent toutes d’ici. Essayez de trouver la théière, c’est la plus difficile.", { a: "flotte1", dit: "Tout va bien, là-dedans ?", rep: "Chut…", suite: "Pardon, pardon." }],
          toit: [(D) => (D.neige ? "Et voilà la terrasse. Sous la neige, je la trouve magnifique. L’eau est chaude, c’est le trajet pour y aller qui paraît long." : D.nuit ? "Et voilà la terrasse. Le soir, on voit toutes les fenêtres allumées de la vallée, je ne m’en lasse pas." : "Et voilà la terrasse ! D’ici, on voit toute la vallée."), "Servez-vous de la longue-vue, elle est à tout le monde. Le maire, lui, a ses propres jumelles, juste en face.", "Et sur ce parquet, le soir, il y a bal. Si vous ne savez pas danser, demandez à Rosalinde ou à Firmin, ils adorent ça.", { a: "barman", dit: "Tu nous gardes une petite table pour tout à l’heure ?", rep: "Pour toi, toujours." }],
          photo: [(D) => (D.n > 1 ? "On finit toujours par une photo. Mettez-vous contre le bastingage, et serrez-vous un peu, que je vous aie tous." : "On finit toujours par une photo. Mettez-vous contre le bastingage, et regardez-moi."), "Trois… deux… un…", "Elle est très bien ! J’ai juste coupé un petit bout de ciel.", "Voilà, maintenant vous connaissez la maison. Moi, je retourne à mon comptoir. Venez me voir si vous avez besoin de quoi que ce soit."],
        },
      },
      ascTitre: "Quel étage ?", etages: { etage: ["1", "Massages, salon, chambre des étoiles"], rdc: ["0", "Les bassins, le lagon, les thermes"], toit: ["2", "La terrasse, le bassin, le bal"] }, ici: "vous y êtes",
      titres: { etage: ["Premier étage", "Le calme"], toit: ["La terrasse", "Toute la vallée"], serre: ["La serre", "Il fait toujours beau, ici"], rdc: ["La grande salle", "Vingt-huit degrés"] },
      souffle: { ins: "Inspire… garde E", exp: "Souffle… lâche E", fait: "Détendu jusqu’au bout des orteils." }, ciel: { vache: "La Vache", theiere: "La Théière", dauphin: "Le Dauphin", arrosoir: "L’Arrosoir", tracteur: "Le Tracteur" }, cielAide: "Regarde : le ciel de Valley Town se dessine.",
      lunette: { titre: (n, m) => `Carnet du guetteur : ${n} sur ${m}`, aide: "Flèches : regarder. E : reculer.", aideDoigt: "Fais glisser le doigt pour regarder autour.", vu: "Dans le carnet !", tout: "Le carnet est plein. Plus rien n’échappe à personne.", ami: (n) => `Tiens, c’est ${n} ! En ville, en bas, sans se douter de rien.`, noms: { cloches: "Les cloches de l’église, qui sonnent les heures", maire: "Le maire, à sa fenêtre, qui vous regarde aussi", train: "Le train sur le viaduc", ballon: "Une montgolfière", pecheur: "Un pêcheur qui ne prend rien", vache: "Une vache de la ferme", moulin: "Le vieux moulin" }, rien: "Cherche bien : la vallée a ses habitudes." },
      /* 2026-12-24 — LES DÉFIS (`bainsDefiJeu.js`) : chacun parle de ce qu'il fait déjà ici, des longueurs ou des plongeons. */
      planTobo: ["LE GRAND TOBOGGAN", "178 m, dehors et dedans"],
      defi: { titre: (n) => `${n} te lance un défi`, monte: "Monte sur un plot, n’importe lequel : 100 mètres.", regarde: "Regarde son plongeon, puis fais mieux.", bats: (v) => `À battre : ${v}. Choisis ta planche.`, non: "Pas maintenant", deQui: (n) => `Le plongeon de ${n}. À toi de faire mieux.`, gagne: (n, v) => `🏅 Tu passes devant ${n} : ${v}`, perdu: (n, v) => `${n} garde la main : ${v}`,
        course: ["Dis donc, je t’ai vu nager. On fait un cent mètres ?", "J’ai fini mes longueurs, et je m’ennuie. Tu montes ?", "Le plot d’à côté est libre. Tu viens te mesurer ?"], plongeon: ["Regarde bien. Après, c’est ton tour.", "Je t’ai vu plonger. Laisse-moi te montrer un truc."], partez: ["Et on ne triche pas au départ !", "Le dernier au mur paie son verre !", "Bonne chance. Tu en auras besoin."], atoi: ["À toi ! Et tends les pieds.", "Voilà. Fais mieux, si tu peux !", "L’eau est bonne. Je t’attends ici."],
        perdCourse: ["Bien nagé ! Je n’ai rien vu venir.", "Tu m’as eu au virage. Bravo.", "Je retourne m’entraîner, moi."], gagneCourse: ["Presque ! Appuie bien au virage.", "Garde le rythme, et tu m’auras.", "C’était serré. On remet ça un autre jour ?"], perdPlongeon: ["Alors là, chapeau !", "D’accord, d’accord. Tu m’apprendras ?", "Même les juges ont applaudi."], gagnePlongeon: ["Pas mal ! Lâche un peu plus tôt, la prochaine fois.", "Tu y étais presque. C’est l’entrée qui compte.", "Prends ton élan sur la planche, ça change tout."], refus: ["Pas de souci. Une autre fois !", "Comme tu veux. Bonne baignade !"], tant: ["Bon, j’y retourne. Une autre fois !", "Tant pis, je file à mes longueurs."] },
      bal: { danses: [["La valse", "Une flèche par mesure, et on tourne"], ["Le tango", "Lent, lent, vite, vite, lent"], ["Le cha-cha-cha", "Deux pas, puis trois fois la même"], ["La java", "Petits pas, grand tournis"], ["Le disco", "Chacun sa dalle, tous ensemble"]], profs: ["Rosalinde", "Firmin"], titreDisque: "Le gramophone", sousDisque: "Le disque change la musique, les pas et le décor. Il tourne trois fois, puis la soirée reprend.", tourne: "tourne en ce moment", aide: "Les flèches, quand l’anneau se referme.", avec: (n) => `avec ${n}`, seul: "sur les dalles", attend: (n) => `Tu tends la main à ${n}…`, pause: (n) => `Prochain disque dans ${n}`, suite: (n) => `${n} d’affilée`, quitter: "Quitter la piste", invite: (n) => `🌹 Tu invites ${n} à danser.`, refus: "Pas cette fois. Une autre danse, peut-être.", change: (d) => `🎶 ${d} !`, changeDe: (n, d) => `🎶 ${n} met un disque : ${d.toLowerCase()} !`,
        fini: (j, n) => `${j} pas justes sur ${n}`, mentions: ["Vous flottiez.", "Très joli couple.", "On y était presque.", "Les orteils s’en souviendront."], mentionsSeul: ["La boule en tourne encore.", "Très beau numéro.", "Il y a du rythme là-dedans.", "La dalle, c’est celle d’à côté."],
        appel: ["Une danse ? J’ai les pieds solides.", "Le parquet s’ennuie sans vous.", "Montez, montez ! On ne vous fera pas compter.", "Un, deux, trois… il manque quelqu’un.", "Le maillot de bain est une tenue de bal comme une autre."], appelDisco: ["Choisissez une dalle, elle vous attend.", "Firmin a répété son doigt au ciel tout l’après-midi.", "On monte, on brille, on descend."], oui: [["Avec joie. C’est moi qui tourne, c’est vous qui souriez.", "Enfin quelqu’un de frais ! Firmin marche au charbon depuis midi."], ["Après vous. Je connais chaque lame de ce parquet.", "Tenez-moi fort, ça tourne vite."]], bravo: ["Vous flottez !", "Voilà ! Le parquet n’existe plus.", "On nous regarde. Continuez."], aie: ["Aïe, mon pied !", "C’était mon pied. Le bon.", "Ouille. L’autre côté !"], perdu: ["On respire, et on repart.", "Suivez la flèche, je m’occupe du reste."], verdict: [["Je n’avais pas dansé comme ça depuis le grand bal de la mairie.", "Reprenez-moi quand vous voulez."], ["Très joli. Une autre ?", "Vous avez l’oreille, c’est le principal."], ["C’est venu à la fin. Encore une et c’est à vous.", "Il y avait de bons morceaux."], ["Mes orteils demandent une pause.", "Personne n’a vu. Enfin, si."]] },
      palets: { aide: "Haut, bas : te placer. Tiens E, puis lâche pour pousser.", aideDoigt: "Les flèches : te placer. Tiens « Pousser », puis lâche.", toi: "Toi", tour: "À toi", attends: (n) => `Au tour de ${n}`, reste: (n) => `${n} palet${n > 1 ? "s" : ""} à pousser`, record: (n) => `Record : ${n}`, vient: (n) => `🥌 ${n} entre dans la partie. Chacun son tour.`, parti: "Partie laissée en plan. Tu finis tout seul.", points: (n) => `${n} point${Math.abs(n) > 1 ? "s" : ""}`, neuf: "Nouveau record !", bien: "Au centre du triangle, c’est dix.", gagne: (n) => `Tu bats ${n}`, perdu: (n) => `${n} l’emporte`, egal: "Égalité. La revanche s’impose.", quitter: "Quitter", pousser: "Pousser" },
      gym: { titre: "La gym de Jean-Mi", attend: (s) => `Ça commence dans ${s}`, aide: "Les flèches, au moment où elles touchent le cercle.", score: (j, v) => `${j} sur ${v}`, fini: (j, n) => `${j} gestes justes sur ${n}`, serie: (n) => `${n} d’affilée`, bien: "Jean-Mi est fier. Bruyamment.", moyen: "Jean-Mi vous attend au prochain cours.", quitter: "Quitter", offre: (t) => `Appuie sur E pour le solo · ${t}`, aideSolo: "Deux fois plus vite. Deux ratés de suite, et c’est la tasse.", figures: { pret: "Prépare-toi…", appui: "L’appui !", vrille: "La vrille !", toupie: "La toupie !", pose: "FLEX !" }, flexMax: "💪 Flexing Pro Max ! Jean-Mi en a perdu ses lunettes." },
      volley: { sert: "À toi de servir", gagne: "Match gagné !", perdu: "Match perdu.", notes: { parfait: "Parfait !", bien: "Bien", tard: "Trop tôt ou trop tard" }, frappe: "Frapper", quitter: "Quitter le match" },
      lieu: {
        masseur: ["Installez-vous. Et respirez avec la fleur.", "On ne parle plus. On respire.", "Détendez les épaules. Non, plus que ça."], masseurFin: ["Voilà. Vous êtes neuf jusqu’aux orteils.", "Levez-vous doucement. Le monde peut attendre."],
        tisane: ["Attention, c’est chaud.", "Elle a infusé le temps d’une longueur.", "Asseyez-vous devant les poissons. Ils adorent ça."], infusion: (n) => ["🍵 Verveine du jardin", "🍵 Tilleul et miel", "🍵 Menthe de la serre", "🍵 Camomille", "🍵 Thym et citron"][n % 5],
        barman: ["Le Soleil Couchant. On le boit face à l’ouest.", "Un Lagon Bleu. Il est vert, je sais.", "La Sirène. Elle chante un peu.", "Le Hublot, la recette de la maison."], cocktail: (n) => ["🍹 Un Soleil Couchant, offert par la mairie", "🍹 Un Lagon Bleu, offert par la mairie", "🍹 Une Sirène, offerte par la mairie", "🍹 Un Hublot, offert par la mairie"][n], barmanSeul: ["Par temps clair, on voit la ferme.", "Qu’il neige ou qu’il vente, l’eau est à trente-quatre.", "Quand la corne sonne, les vaches répondent."], sante: ["Santé !", "À la vôtre !", "À la piscine !"], tchin: (n) => `🥂 Tchin, ${n} !`,
        corne: ["📯 Toute la vallée a sursauté.", "📯 Une vache a répondu.", "📯 Le maire a renversé son café.", "📯 Bon. On a compris que c’était un bateau."],
        chateau: ["🏰 Une tour.", "🏰 Deux tours, et un doute.", "🏰 Le pont-levis tient. Presque.", "🏰 Une fenêtre : quelqu’un pourrait y vivre.", "🏰 Un drapeau. C’est officiel.", "🏰 Il est parfait. N’y touchez plus."],
        perroquet: ["On ne court pas !", "Serrez les pieds !", "Encore six longueurs !", "Tenue décente ! Tenue décente !", "Qui a mis du sable dans la douche ?", "Coco veut une serviette."], repete: (q) => `${q} ! ${q} !`,
        /* 2026-12-24 (Guillaume : « encore plus taquin et vulgaire, sans dépasser les bornes car le jeu est aussi pour les enfants ») — il chambre tout le monde, lui compris ; des fesses, de la
           merguez et des bulles suspectes, jamais d'insulte, rien sur un corps en particulier, aucune allusion. */
        jeanmi: { appel: ["Allez les nouilles, on se rassemble !", "Tout le monde à la flotte, et on rentre le bidou !", "On pose la merguez et on vient suer !", "Qui a peur de mouiller son slip ? Personne ? Menteurs !"], entre: ["Ah, de la chair fraîche ! Montre-moi ce popotin !", "Encore une nouille ! On va te cuire al dente.", "Bienvenue ! Ici on sue, on glousse, on recommence."], cours: ["Et on remue les miches !", "Plus haut, les bras ! On dirait des spaghettis !", "Lâchez les fesses, elles ont rien fait !", "J’ai vu des bulles ! C’est qui, les bulles ?", "Même ma bouée danse mieux que vous !", "Transpirez, bande de moules !", "Ma grand-mère fait ça en tongs !", "Serrez les fesses et souriez ! Dans cet ordre !", "Ça sent la merguez et la victoire !", "On secoue le jambon !"], bravo: ["Oh la bête ! Oh la machine !", "Mais t’es une bombe à eau, toi !", "Ça, c’est du popotin de compétition !", "Champion du monde du camping !"], rate: ["L’autre gauche, patate !", "T’as deux palmes à la place des bras ?", "C’était quoi, ça ? Une crampe ?", "On aurait dit moi au mariage de ma sœur !", "Pas grave ! Le ridicule, ça muscle.", "Tu danses comme un parasol !"], offre: ["Attention… FLEXING PRO MAX ! Qui ose ?", "C’est l’heure du FLEXING PRO MAX ! Des volontaires, ou des poules mouillées ?"], solo: ["Écartez-vous, ça va gicler !", "Place à l’artiste ! Rangez les brassards !"], tasse: ["Et glou, et glou, et glou !", "T’as bu la moitié du lagon, laisse-m’en !", "La toupie est en panne ! On applaudit quand même !"], flex: ["FLEXING ! PRO ! MAX ! J’ai la larme à l’œil, et c’est pas le chlore !", "Même moi j’ai jamais fait ça. Enfin, si. En mieux."], salut: ["On s’applaudit bien fort, bande de moules !", "Vous étiez beaux. Moins que moi, mais beaux.", "Allez, tous à la douche, ça sent le fauve !"], repos: [(m) => `Prochain cours dans ${m} minute${m > 1 ? "s" : ""} ! Allez faire pipi avant. Pas dans l’eau !`, "La chaîne, c’est du vrai. Le bronzage, c’est du beurre.", "J’ai animé tous les campings de la côte. J’suis interdit dans trois.", "Un corps pareil, ça s’entretient. À la merguez."], bientot: ["C’est l’heure, on lève ses grosses miches !", "Échauffez les fesses, ça arrive !"] },
        equipiers: { brice: "Brice", solene: "Solène", momo: "Momo", ines: "Inès" }, volleyStop: "🏐 Le match s’arrête là.",
      },
    },
    /* 2026-12-24 — la piscine se commande chez le maire (`piscineProjet.js`) : plus aucune date fixe dans ces textes. `n` : le nom choisi, ou "". Le
       maire vouvoie (tout son bureau) ; le bandeau, l'affiche et l'écriteau tutoient. */
    piscine: {
      nom: "Piscine municipale", fermer: "Fermer", alt: "Affiche : la piscine municipale, son paquebot, sa verrière et son toboggan",
      affiche: (n, d, e) => ({ sur: "VALLEY TOWN PRÉSENTE", titre: (n || "Piscine municipale").toUpperCase(), date: d < 0 ? (e && !e.nuit ? "OUVERTE DE 7 H À 22 H" : "OUVERTE JOUR ET NUIT") : d ? `OUVERTURE DANS ${d} JOUR${d > 1 ? "S" : ""}` : "OUVERTURE AUJOURD'HUI", badge: d < 0 ? null : d ? `J-${d}` : "J" }),
      titre: "Valley Town construit sa piscine",
      texte: "Les habitants ont signé, le chantier est lancé. C'est au nord-est de la ville, au bout de la route du nord : passe voir, il avance chaque jour.",
      refaitTitre: "La piscine se refait une beauté", refaitTexte: "Fermée une journée, le temps que la peinture sèche.",
      quoi: [["🏊", "un bassin de 50 mètres, huit couloirs, et des plongeoirs jusqu'à dix mètres"], ["🌴", "un lagon sous les palmiers, et un grand toboggan qui sort par le mur"], ["♨️", "des thermes : sauna, hammam, bain froid"], ["🌅", "à l'étage, les massages et la chambre des étoiles ; sur le toit, un bassin, un bar et une longue-vue"], ["🏐", "une serre tropicale, sa plage, ses vagues et son terrain de volley"]],
      compte: "Temps restant avant l'ouverture", j: "jours", h: "heures", m: "min", chezToi: (t) => `Ouverture chez toi : ${t}`,
      etapes: ["La fouille", "L'ossature", "Les murs", "La façade et le verre", "Les finitions", "L'ouverture"],
      ouverteTitre: "La piscine est ouverte", ouverteTexte: "Le ruban est coupé. L'eau est à 28 degrés, 31 dans le lagon.", ouverteOu: "Au nord-est de Valley Town, au bout de la route du nord", entree: (p) => (p ? `Entrée : ${p} or pour les gens de la ville, offerte aux fermiers` : "Entrée gratuite"),
      terrainTitre: "Que faire du terrain du nord-est ?", terrainTexte: "Il est à tout le monde. Le maire y verrait une piscine, mais il ne creusera pas sans l'accord des habitants.",
      terrainQuoi: [["🏛️", "Monte au bureau du maire, à l'étage de la mairie"], ["🥂", "Parle-lui de la piscine : il a une bouteille au frais"], ["✍️", "Signe. Tous les fermiers en ligne doivent signer ; seul, ta signature suffit"]],
      dossierDe: (n) => `Un dossier de ${n} attend chez le maire.`, manque: (n) => `Il manque la signature de ${n}.`,
      lire: "E : lire l'affiche", lireTerrain: "E : lire l'écriteau", hublot: "E : regarder par le hublot", hublotFin: "E : reculer",
      journal: (e, d) => [["La fouille est ouverte. La pelleteuse creuse de 7 h 30 à 18 h 30.", "Les poteaux sortent de terre, la grue est debout.", "Les maçons montent les murs, la charpente du toit est posée.", "On pose le verre, la céramique et les lettres : il manque INE.", "On remplit les bassins. Merci de ne pas toucher la peinture."][e - 1] || (e ? "Elle est ouverte." : "Le terrain du nord-est attend une décision. Le maire reçoit les habitants."), d ? ` Ouverture dans ${d} jour${d > 1 ? "s" : ""}.` : ""].join(""),
      relire: "Voir l'affiche", carte: "Piscine", carteChantier: "Piscine (chantier)",
      potinsTerrain: ["Le maire attend l'avis de la ferme, pour le grand terrain.", "Une piscine au nord-est ? Moi, je signe.", "Il paraît que le maire a trois maquettes dans son bureau.", "Sans les fermiers, pas de piscine. C'est ce qu'il m'a dit."],
      potins: ["Cinquante mètres ! Je n'ai jamais nagé si loin.", "Il y aura un bar sur le toit. Le maire a insisté.", "Du sable, dans une serre, à la montagne. On aura tout vu.", "Un certain Jean-Mi donnera la gym dans l'eau. Il s'échauffe déjà.", "Deux jours de travaux ! Ma cuisine en a pris soixante.", "Ma mère m'a tricoté un maillot.", "Il paraît que le toboggan sort par le mur.", "La grue tourne juste au-dessus de chez moi.", "Je ne sais pas nager. Il est encore temps.", "On dirait un bateau. En plus rond."],
      potinsOuverts: ["L'eau est à trente et un dans le lagon.", "J'ai fait six longueurs. Enfin, deux.", "Le maire a glissé en coupant le ruban.", "J'ai encore les cheveux mouillés.", "Huit couloirs, et on me double quand même.", "J'ai dormi pendant le massage. J'ai ronflé, paraît-il.", "Le perroquet de la serre m'a répété ce que je disais du maire.", "La corne du toit a réveillé mes poules.", "Jean-Mi m'a crié « on lâche rien ». J'ai tout lâché.", "J'ai vu ma maison dans la longue-vue. Il faut que je repeigne.", "Au volley, je suis surtout bon au ramassage du ballon."],
      chat: { ouvert: (n) => `${n} a déposé un dossier pour la piscine chez le maire. Il faut la signature de tout le monde.`, change: (n) => `${n} a changé le dossier de la piscine. Il faut signer de nouveau.`, signe: (n, m) => `${n} a signé pour la piscine. Il manque ${m}.`, chantier: (n) => `Tout le monde a signé : le chantier de la piscine commence !`, travaux: () => "Tout le monde a signé : les travaux de la piscine commencent !", applique: () => "Tout le monde a signé : les changements à la piscine sont faits." },
      dehors: "🚧 Le chantier commence : on t'a raccompagné de l'autre côté de la palissade.", fermeRefait: (t) => `Fermée pour travaux : elle rouvre dans ${t}.`, fermeNuit: "Fermée pour la nuit. Elle ouvre à 7 h.", recette: (n) => `🏊 Entrées de la piscine : +${n} or`, duree: (j, h, m) => (j ? `${j} jour${j > 1 ? "s" : ""}${h ? ` et ${h} h` : ""}` : h ? `${h} h${m ? ` ${String(m).padStart(2, "0")}` : ""}` : `${Math.max(1, m)} min`),
      /* ── CHEZ LE MAIRE ── */
      maire: {
        tete: "La piscine", retour: "Retour", partir: "Je vous laisse", merci: "Merci, au revoir",
        or: (n) => `${n.toLocaleString("fr-FR")} or`, paye: "payé par la mairie", ouvre: (j) => `Ouvre ${j} jours après la dernière signature`, travaux: (j) => (j ? `${j} jour de travaux, porte fermée` : "Sans travaux"), signatures: "Signatures", attend: "en attente",
        /* Deux échanges, deux réponses au choix : aucune n'est fausse, il rit des deux. */
        echanges: [
          { dit: "« Ah, vous voilà ! Asseyez-vous. J'ai une idée pour le terrain du nord-est. Une piscine. Une grande. Avec des palmiers. »", moi: ["Des palmiers ? Ici ?", "J'ai déjà mon maillot."], reac: ["« On m'a dit la même chose pour le beffroi. On les arrosera ! »", "« Moi aussi ! À rayures. Ma secrétaire me supplie de n'en parler à personne. »"] },
          { dit: "« Un bassin de cinquante mètres, un toboggan qui sort par le mur, des thermes, une serre, une terrasse sur le toit. En deux jours. Et c'est la mairie qui paie. »", moi: ["Deux jours ? Vraiment ?", "Et qui saute le premier ?"], reac: ["« Mes équipes campent déjà sur le parking. Elles ont apporté la grue. »", "« Le maire, évidemment ! De dix mètres. Enfin… d'un mètre. On verra. »"] },
        ],
        goCoupe: "Alors, on fait quoi ?", coupe: ["« On fête ça ! Je gardais cette bouteille pour une bonne raison. La voilà. »", "« À la vôtre ! Et à celui qui glissera le premier. »", "« Tchin ! »"], trinquer: "Trinquer", sert: "Une coupe pour vous…", sante: "À la piscine !",
        vientDeSigner: (n) => `« ${n} vient de signer. Voilà sa feuille : il ne manque que vous.\u00a0»`, signeAutrement: (n) => `« Attendez : ${n} vient de signer une autre feuille. Signez celle-ci, et il faudra lui redemander.\u00a0»`,
        feuille: "« Et maintenant, la partie ennuyeuse. J'ai tout rempli. Changez ce que vous voulez, et votre nom en bas. »", feuilleRevoir: "« Le nom, les couleurs, les horaires : changez, et signez en bas. »",
        dossier: (n) => `« ${n} a signé pour la piscine, et il reste du champagne. Vous trinquez avec moi ? »`,
        attente: (n) => `« Votre signature est là. Il me manque celle de ${n}. Dites-leur de monter, la bouteille est au frais. »`,
        pret: "« Tous ceux qui sont là ont signé. Un mot de vous, et je lance les équipes. »",
        enCours: (t) => `« Le chantier avance. Il reste ${t}. Le nom, les horaires et l'entrée se changent encore ; les couleurs attendront. »`,
        ouverte: "« Elle tourne bien, votre piscine. J'y vais tous les matins, côté bain froid. Enfin, à côté. »",
        goSigner: "Je lis, et je signe.", goTrinquer: "Avec plaisir.", goLancer: "Lancez les travaux.", goRetirer: "Je retire ma signature.", goRevoir: "J'aimerais changer quelque chose.",
        rien: "« C'est exactement ce que vous avez déjà. Changez quelque chose, et on signe. »", chantier: "« Pas pendant les travaux. Revenez quand ils seront finis. »",
        couleurs: "Les couleurs", couleur: { paquebot: "Crème et canard", corail: "Rose et menthe", minuit: "Blanc et marine" },
        reacCouleur: { paquebot: "« La classique. On ne s'en lasse pas. »", corail: "« Ma secrétaire va vouloir y habiter. »", minuit: "« Élégant. Il faudra que je sorte ma cravate. »" },
        nomIci: "Son nom", reacNom: (n) => `« ${n}. Ça sonne ! Je l'écris en grand sur le plan. »`,
        horaires: "Horaires", entree: "Entrée", nuit: "Jour et nuit", jour: "De 7 h à 22 h", prix: (p) => (p ? `${p} or` : "Gratuite"), prixAide: (r) => (r ? `« Environ ${r} or par jour dans votre caisse commune. Vous, vous entrez toujours gratuitement. »` : "« Gratuite pour tout le monde. Il y aura du bruit. »"),
        signer: "Signer", fini: { chantier: "« Tout le monde a signé. On commence tout de suite : passez voir, c'est au bout de la route du nord. »", applique: "« C'est noté, et c'est fait. »", attente: (n) => `« Bien. Il me manque ${n}. Le premier coup de pelle est pour la dernière signature. »`, retire: "« Comme vous voudrez. Je garde le terrain en herbe. »" },
        attendez: "« Une seconde, je retrouve mon tampon… »", hall: { ask: "Et le terrain du nord-est ?", titre: "🏊 La piscine", etat: ["Rien n'est décidé. Le maire reçoit les habitants pour cela sans rendez-vous.", "Montez à son bureau, à l'étage. Tous les fermiers en ligne doivent signer."], chantier: (t) => `Les travaux sont en cours. Il reste ${t}.`, ouverte: "Elle est ouverte. Pour la changer, montez voir le maire : il vous reçoit sans rendez-vous." },
      },
    },
    panne: { titre: "L’image s’est perdue", seul: "Ta machine a dû faire de la place. Je remets la vallée en ordre, tu reviens tout de suite.", bouton: "Cela vient d’arriver deux fois : ta machine manque de place. Ferme quelques onglets, puis recharge. La vue en 3D sera plus légère ; le menu ⚙️ permet de la remonter.", agir: "Recharger" },
    liaison: {
      title: "La liaison entre vous", tip: (q) => `Liaison ${q} : voir le détail`, ms: (n) => `${n} ms`, host: "hôte", you: "toi", wait: "mesure en cours",
      q: { bonne: "bonne", correcte: "correcte", lente: "lente" },
      guest: "Tes gestes à la ferme se voient tout de suite chez toi. Les autres les voient après ce délai.",
      isHost: "Tu es l'hôte : les actions de chacun passent par toi.",
      best: (nom, a, b) => `Avec ${nom} comme hôte, l'attente moyenne passerait de ${b} à ${a} ms. L'hôte se change au salon (👑).`,
      bestMe: (a, b) => `Avec toi comme hôte, l'attente moyenne passerait de ${b} à ${a} ms. L'hôte se change au salon (👑).`,
    },
    // Barre d'outils
    seedsLabel: "Graines",
    foodLabel: "Casse-croûte",
    rodLabel: "Canne",
    seedTip: (name) => `${name} (clique pour choisir une autre graine)`,
    toolsTip: (name) => `${name} (touche 1 pour changer d'outil, clique pour choisir)`,
    foodTip: (e) => `Manger (casse-croûte, poisson ou production animale comestible)`,
    rodTip: "Canne à pêche : vise l'eau de la rivière pour pêcher",
    fenceTip: "Clôture : pose ou retire une section sur la case visée (touche R pour choisir son orientation avant de poser)",
    wallTip: "Mur : pose ou retire une section sur la case visée",
    pathTip: "Chemin : pose ou retire une dalle sur la case visée",
    bridgeTip: "Pont : construis une case de pont sur un site de chantier de la rivière (définitif, pas de retrait)",
    bridgeRenovateTip: "Rénover en pierre : améliore une case de pont bois déjà construite (aspect pierre, résiste à la dégradation nocturne)",
    lampTip: "Lampadaire : pose ou retire un lampadaire sur la case visée (chantier de 15 min réelles, puis fonctionnel : éclaire la nuit dans un rayon autour de lui)",
    scarecrowTip: "Épouvantail : pose ou retire un épouvantail sur la case visée (chantier de 10 secondes réelles). Ne bloque pas le passage.",
    // Zip 251 : outil main + décorations.
    handTip: "Main : pose une décoration du sac, déplace lampadaires/épouvantails/murs/moulins/chaudron/décos, ou reprends-les dans le sac (R, sauf moulin/chaudron : R annule juste la prise). Marche à la ferme et en ville.",
    // Demande Guillaume : trousse de soins armée depuis le sac (clic sur la
    // ligne "pansements") — le soin se déclenche automatiquement (E/Espace)
    // à l'approche d'un joueur ou résident blessé.
    healKitArmedTip: "Trousse de soins armée : approche-toi d'un joueur ou d'un résident blessé et appuie sur E (ou Espace) pour le soigner.",
    handMenuTitle: "🖐️ Décorations à poser",
    handMenuEmpty: "Aucune décoration en sac. On en reçoit en cadeau des visiteurs.",
    handMoveHint: "Clique un objet pour l'attraper, puis clique une case pour le poser (R = ranger dans le sac).",
    handHeldHint: "Clique une case pour déposer • R pour ranger dans le sac",
    moveConfirmBtn: "Valider",
    moveCancelBtn: "Annuler",
    handGrabbed: "Objet attrapé : clique une case pour le poser, ou R pour le ranger.",
    handNothing: "Rien à attraper ici. Arme une décoration ci-dessus pour la poser.",
    decorBadSpot: "Impossible de poser ici.",
    decorNone: "Tu n'as plus cette décoration en sac.",
    decorPicked: "Décoration rangée dans ton sac.",
    objReturned: "Objet rangé dans ton inventaire.",
    handToolName: "Main",
    grassTip: "Herbe : replante de l'herbe sur une case labourée (chantier de 5 secondes réelles, définitif, pas de retrait)",
    millTip: "Moulin : pose un moulin (chantier d'1 heure réelle, transforme le blé déposé en farine en continu, retrait possible seulement à vide)",
    sucrerieTip: "Sucrerie : pose une sucrerie (chantier d'1 heure réelle, transforme la canne à sucre déposée en sacs de sucre en continu tant que Jérôme Martial est installé, retrait possible seulement à vide)",
    herdTip: "Déplacer : clique un animal pour l'attraper, clique à nouveau pour le déposer où tu veux",
    fenceDirToast: (kind) => `Orientation de la clôture : ${kind === "h" ? "horizontale" : kind === "v" ? "verticale" : "automatique"}`,
    // Ressources (bois/pierre) et menu Construire/Vendre (chantier 2026-07)
    woodResTip: "Bois récolté : clique pour construire ou vendre",
    stoneResTip: "Pierre récoltée : clique pour construire ou vendre",
    gemsResTip: "Gemmes de la salle (partagées entre tous les joueurs) : clique pour vendre",
    flourResTip: "Sacs de farine de la salle (partagés entre tous les joueurs, produits par les moulins) : clique pour vendre",
    sugarResTip: "Sacs de sucre de la salle (partagés entre tous les joueurs, produits par les sucreries) : clique pour vendre",
    goldResTip: "Or de la ferme (trouvé en minant, partagé entre tous les joueurs) — utilisé par la bijouterie",
    craftMenuTitleWood: (n) => `🪵 Bois : ${n}`,
    craftMenuTitleStone: (n) => `🪨 Pierre : ${n}`,
    craftMenuTitleGems: () => `💎 Gemmes partagées`,
    craftMenuTitleFlour: () => `🌾 Farine partagée`,
    craftMenuTitleSugar: () => `🍬 Sucre partagé`,
    flourItemName: "Sac de farine",
    sugarItemName: "Sac de sucre",
    gemsSharedHint: "Partagées entre tous les joueurs de la ferme",
    soanFishSharedHint: "Pêchés par Soan, partagés entre tous les joueurs de la ferme",
    // Zip 260 : Harald, l'agent d'élevage.
    haraldRowTitle: (cost) => `🧺 Engager Harald : ${cost} or`,
    haraldRowSub: "Agent d'élevage — tourne autour de l'enclos et ramasse les productions des animaux (œufs, lait, laine, truffes) pour éviter toute perte.",
    haraldNotHiredSub: "Contrat de 24h",
    haraldHiredUntil: (h) => `Employé — encore ${h}h de contrat`,
    haraldWorkingBtn: "En rondes",
    haraldStatusRounds: "Fait ses rondes autour de l'enclos",
    haraldSharedHint: "Ramassés par Harald, partagés entre tous les joueurs de la ferme",
    employeesHaraldName: "Harald",
    sawmillShopSub: "Atelier du bûcheron",
    buildFenceLabel: "Clôture en bois",
    buildWallLabel: "Mur en pierre",
    buildPathLabel: "Chemin dallé",
    buildCostWood: (n) => `${n} bois la section`,
    buildCostStone: (n) => `${n} pierre la section`,
    buildCostPath: (n) => `${n} pierre la dalle`,
    buildBridgeWoodLabel: "Pont en bois",
    buildBridgeStoneLabel: "Pont en pierre",
    buildBridgeRenovateLabel: "Rénover en pierre",
    buildCostBridgeWood: (n) => `${n} bois la case`,
    buildCostBridgeStone: (n) => `${n} pierre la case`,
    equipBtn: "Équiper",
    // Menu de sélection des graines (clic sur la case graines)
    seedMenuTitle: "Choisir une graine",
    // Menu de sélection d'outil (clic sur la case outils : houe/hache/pioche)
    toolMenuTitle: "Choisir un outil",
    // Pêche / gemmes
    toastNeedWater: "Approche-toi de l'eau et vise la rivière pour pêcher !",
    fxGem: (name) => `Gemme : ${name} !`,
    fxBridge: "Pont !",
    fxLeverOpen: "Pont ouvert !",
    fxLeverClosed: "Pont fermé !",
    fxMillDeposit: (n) => `+${n} blé déposé`,
    fxSucrerieDeposit: (n) => `+${n} canne déposée`,
    fxFish: (name) => `+1 ${name.toLowerCase()}`,
    // Quêtes de découverte
    questTitle: "🎯 À faire : découvre la ferme",
    questBtn: "🎯 À faire",
    questReward: (n) => `+${n} or`,
    questDone: (label, n) => `Quête accomplie : ${label} (+${n} or) !`,
    questAllDone: "🎉 Bravo, tu as fait le tour des bases de la ferme !",
    questLabels: {
      till: "Laboure une case (houe)",
      plant: "Plante une graine",
      water: "Arrose une culture (arrosoir)",
      chop: "Coupe un arbre (hache)",
      mine: "Casse un rocher (pioche)",
      fish: "Pêche un poisson (canne)",
      sell: "Vends quelque chose au bac",
    },
    // Cheval / puits / téléport
    btnWell: "🪣 Puits",
    whistleTip: "Siffler pour rappeler les chevaux",
    mountPrompt: "[F] Monter à cheval",
    dismountPrompt: "[F] Descendre du cheval",
    wellToast: "🪣 Téléport au puits !",
    // Torche / loups (chantier 2026-07)
    torchTipOn: "Éteindre la torche",
    torchTipOff: "Sortir une torche (éloigne les loups)",
    wolfAteAnimal: () => "Un loup a emporté un animal de l'enclos, cette nuit !",
    // Loups agressifs / morsure (chantier 2026-07)
    wolfBiteTitle: "🐺 IL T'ATTAQUE !",
    wolfBiteHint: "Martèle Espace (ou clique) pour le repousser !",
    wolfBiteWin: "Tu as repoussé le loup !",
    wolfBiteFailChat: (who) => `🩸 ${who} a été mordu par un loup et ramené chez lui, blessé.`,
    wolfBiteWinChat: (who) => `🐺 ${who} a repoussé un loup agressif !`,
    // Mise à mort après 3 victoires (chantier 2026-07, demande Guillaume)
    wolfKilledChat: (who) => `🗡️ ${who} a terrassé un loup agressif après trois ripostes !`,
    // Créature maléfique / mini-jeu de morsure (chantier 2026-07)
    evilBiteTitle: "👹 ELLE T'ATTAQUE !",
    evilBiteHint: "Martèle Espace (ou clique) pour lui échapper !",
    evilBiteWin: "Tu as repoussé la créature !",
    evilKilledChat: (who) => `🗡️ ${who} a terrassé une créature maléfique après trois ripostes !`,
    rabbitCaughtChat: (who) => `🐇 ${who} a attrapé un lapin sauvage !`,
    injuredBanner: (mmss) => `🩸 Blessé — repos forcé (${mmss})`,
    toastInjured: "Tu es blessé, impossible d'agir pour le moment.",
    /* ⚠️⚠️ 2026-08-31 — LE REFUS QUI MANQUAIT. `toastInjured` s'affiche au moment
       où l'on est blessé ; celui-ci s'affiche à chaque fois qu'on ESSAIE d'agir
       pendant le repos forcé, parce que E ne répondait rien du tout — voir la
       garde `isInjured()` de `onKeyDown`. Il donne le décompte, sans quoi on ne
       sait pas s'il reste dix secondes ou dix minutes. */
    toastInjuredWait: (mmss) => `🩸 Tu es blessé — repos forcé encore ${mmss}. Ce que tu as rapporté t'attend.`,
    // Boutique : bâtiments et animaux
    buyLabel: "Acheter",
    shopHorseTitle: (cost) => `🐴 Cheval : ${cost} or`,
    shopHorseSub: "Se déplace bien plus vite une fois enfourché. Approche-toi et appuie sur F (peut porter deux cavaliers).",
    shopHorseCount: (n, max) => `Chevaux dans la ferme : ${n}/${max}`,
    shopHorseMax: "🐴 Nombre maximum de chevaux atteint.",
    horseCoatLabel: (coat) => coat === "black" ? "Acheter (noir)" : coat === "white" ? "Acheter (blanc)" : "Acheter (bai)",
    // 2026-09-12 : revente d'un cheval possédé, depuis la boutique.
    shopHorseOwnedHeader: "Chevaux possédés",
    horseCoatName: (coat) => coat === "black" ? "Cheval noir" : coat === "white" ? "Cheval blanc" : "Cheval bai",
    horseOwnedSub: (price) => `Payé ${price} or à l'achat.`,
    horseMountedTag: "Monté — indisponible à la vente",
    sellHorseBtn: (price) => `Vendre (${price} or)`,
    shopWellTitle: (cost) => `🪣 Puits : ${cost} or`,
    shopWellSub: "Ajoute un 2e point de téléport dans les champs (bouton 🪣).",
    shopWellOwned: "🪣 Puits déjà construit.",
    shopAnimalsHeader: "🐮 Marché aux animaux",
    // En-têtes de sections de la boutique réorganisée (demande Guillaume 2026-07)
    shopSeedsHeader: "🌱 Graines & cultures",
    shopBuildHeader: "🏗️ Constructions",
    shopConsumablesHeader: "🎒 Consommables & soins",
    shopStaffHeader: "🧑‍🌾 Employés",
    // Maison à niveaux (validation Guillaume 2026-07)
    houseRowTitle: (lvl) => `🏪 FARM MARKET STORE (niveau ${lvl})`, // zip 250 : renommage de la maison centrale (demande Guillaume)
    houseRowSub: "Améliore le FARM MARKET STORE de la ferme (nouveau visuel à chaque niveau). Bois/pierre prélevés sur TON inventaire, or sur la caisse commune.",
    houseRowCost: (pal) => `Passer au niveau ${pal.level} : ${pal.cost.money} or + ${pal.cost.wood} bois + ${pal.cost.stone} pierre. Travaux : ${Math.round(pal.durationMs / 3600000)} h`,
    houseRowMax: "Niveau maximum atteint !",
    houseUpgrading: (mn) => `🔨 Travaux en cours... fin dans ~${mn} min`,
    houseUpgradeBtn: "Lancer les travaux",
    houseWorksStarted: (name, lvl) => `${name} a lancé les travaux du FARM MARKET STORE (vers le niveau ${lvl}) !`,
    houseUpgraded: (lvl) => `🎉 Le FARM MARKET STORE est passé au niveau ${lvl} !`,
    animalRowTitle: (name, cost) => `${name} : ${cost} or`,
    animalRowSub: (prod, sell, hours) => `Produit toutes les ${hours} h : ${prod} (se vend ${sell} or)`,
    penFull: "L'enclos est plein !",
    chatAnimalBought: (name) => `${name} rejoint l'enclos !`,
    promptSellAnimal: (price) => `[E] Vendre l'animal (${price} or)`,
    chatAnimalSold: (name, price) => `💰 ${name} vendu(e) pour ${price} or.`,
    // Bac : productions d'élevage
    prodRowTitle: (name, n) => `${name} × ${n}`,
    fxProduct: (name) => `+1 ${name.toLowerCase()}`,
    fxCollect: "Ramassé !",
    // Minijeu de pêche
    fishBite: (name) => `Ça mord... un ${name.toLowerCase()} !`,
    fishTimingTitle: "🎣 Ferre le poisson !",
    fishTimingHint: "Clique ou Espace quand le curseur est dans la zone verte",
    fishHoldTitle: "🎣 Épuise le poisson !",
    fishHoldHint: "Maintiens (clic ou Espace) pour garder la barre sur le poisson",
    fishReactTitle: "🎣 Prépare-toi...",
    fishReactHint: "Clique DÈS que le cadre devient vert !",
    fishReactNow: "MAINTENANT !",
    fishWin: "Beau poisson !",
    fishFail: "Le poisson s'est échappé...",
    fishTooSoon: "Trop tôt ! Il a filé.",
    // 2026-09-04 — la lutte des gros poissons (C.FISH[i].haul, ex. le
    // Brochet) : même HUD que le halage de l'étoile (FishHaulHud), un seul
    // texte au lieu du trio timing/hold/react ci-dessus, puisqu'il n'y a
    // qu'une seule phase à expliquer (tenir), pas trois mini-jeux distincts.
    fishHaulHint: "Maintiens Espace pour ferrer le poisson. Relâche avant que la ligne ne casse.",
    /* 2026-09-03 (lot C) — la pêche AMBIANTE du lac maléfique (mutant/squelette,
       jamais stockable — voir C.EVIL_LAKE_FISH). ⚠️ 2026-09-03, correctif de
       Guillaume en jouant : « on ne doit pas savoir à l'avance que c'est un
       squelette de poisson qu'on va attraper » — contrairement à `seaBite`/
       `fishBite`, la morsure ne nomme PLUS l'espèce (le mystère est le geste),
       seule la prise le révèle une fois gagnée. */
    evilFishBite: "Ça mord... quelque chose remue sous l'eau trouble.",
    evilFishCaught: (name) => `Tu remontes ${name.toLowerCase()}. Rien à en tirer — mais l'eau grouille de vie étrange.`,
    // Invites de proximité
    promptShop: "[E] Boutique",
    promptBin: "[E] Réserves",
    promptBarn: "[E] Déposer à la grange",
    promptBarnBuild: "[E] Construire (mini-jeu)",
    promptSleep: "[E] Dormir",
    promptWake: "[E] Se réveiller",
    // Dormir dans la maison (chantier 2026-07)
    toastSleepFull: "Tu n'es pas fatigué, pas besoin de dormir.",
    toastSleepDone: "Bien dormi ! Énergie remplie.",
    toastSleepEarly: "Réveil anticipé.",
    // Trousse de soins (chantier 2026-07) : un autre joueur blessé peut être
    // soigné (touche E à proximité), réduit son repos forcé à 1 minute.
    healKitRowTitle: "🩹 Trousse de soins (gratuite)",
    healKitRowSub: (n) => `Réduit à 1 min le repos forcé d'un coéquipier blessé (approche-toi, touche E). En stock : ${n}`,
    healChat: (healer, hurt) => `🩹 ${healer} a soigné ${hurt}, son repos forcé est réduit à 1 minute !`,
    toastNotInjured: "Ce fermier n'est plus blessé.",
    toastNoHealKit: "Il te faut une trousse de soins (achetable gratuitement au magasin).",
    toastHealTooFar: "Rapproche-toi du fermier blessé pour le soigner.",
    // Grange collaborative persistante (zip 158)
    barnHudLine: (level, max, cap) => `Grange ${level}/${max} · ${cap} animaux max`,
    barnDeposited: (who, n, res) => `${who} apporte ${n} ${res} à la grange.`,
    barnReadyChat: (money) => `🛖 La grange a assez de matériaux, ${money} or ont été prélevés dans la caisse commune : approchez-vous et faites [E] pour construire !`,
    barnBuilt: (who, level) => `🎉 ${who} a fait passer la grange au niveau ${level} !`,
    barnMiniFail: "Raté ! Reviens à la grange pour retenter.",
    barnMiniTitle: (level) => `🔨 Construction de la grange (palier ${level})`,
    barnMiniSub: (hits, needed) => `Coups réussis : ${hits}/${needed}`,
    barnMiniHint: "Clique ou appuie sur Espace quand le curseur est dans la zone verte.",
    toastBarnMax: "La grange est déjà à son niveau maximum.",
    toastFarBarn: "Approche-toi de la grange pour déposer.",
    toastBarnReadyWait: "La grange est prête à être construite : appuie sur E pour lancer le mini-jeu.",
    toastBarnNotReady: "Il manque encore des matériaux avant de pouvoir construire.",
    toastBarnNeedMoney: "Le bois et la pierre sont réunis, mais il manque de l'or dans la caisse commune pour lancer les travaux.",
    // Zip 368 : les textes de la mission d'équipe (coopTitle, coopStarted,
    // coopDeposited, coopDone, toastCoopNone, toastFarCoop) sont supprimés
    // avec la mission d'équipe. Les TROIS chaînes ci-dessous restent : le
    // dépôt à la GRANGE collaborative les réutilise (voir resolveBarnDeposit
    // et la ligne de chat barnDeposited). Leur nom en "coop"/"Label" est
    // historique, ne pas s'y fier.
    woodLabel: "bois",
    stoneLabel: "pierre",
    toastCoopNothing: "Tu n'as pas la ressource attendue sur toi (bois ou pierre).",
    // Boutique
    shopTitle: "🛒 Boutique de Pierre",
    shopHint: "Les achats sont payés avec la caisse commune de l'équipe.",
    seedsUsageHint: "Sème une graine sur une case labourée (houe), puis arrose-la (arrosoir équipé : marche dessus, ou vise-la) jusqu'à maturité. L'arrosage reste valable 10h réelles, à renouveler sinon la pousse se met en pause.",
    seedRowSub: (cr) => `Pousse en ${Math.round(cr.growMs / 3600000)} h (arrosée) · se vend ${cr.sell} or · en stock : `,
    seedCostLabel: (cr) => `${cr.seedName} : ${cr.seedCost} or`,
    foodRowTitle: (cost) => `Casse-croûte : ${cost} or`,
    foodRowSub: (e, stock) => `Rend ${e} énergie · en stock : ${stock}`,
    toolsHeader: "⚒ Améliorations d'outils (moins d'énergie, plus efficaces)",
    toolUsage: {
      hoe: "Laboure une case d'herbe pour pouvoir y semer une graine.",
      can: "Arrose une culture plantée pour qu'elle continue de pousser. L'arrosage reste valable 10h réelles, puis il faut réarroser (marcher dessus avec l'arrosoir équipé suffit).",
      axe: "Coupe les arbres pour récolter du bois. Chaque niveau donne aussi ×1,5 plus de bois par arbre.",
      pick: "Casse les rochers pour récolter de la pierre (et parfois une gemme). Chaque niveau donne aussi ×1,5 plus de pierre par rocher.",
      scythe: "Taille les buissons sauvages (on les traverse alors sans ralentir), puis retire un buisson taillé pour libérer la case et récupérer quelques branchages.",
    },
    toolRowTitle: (name, lvl) => `${name} : niveau ${lvl}`,
    toolMaxSub: "Niveau maximum atteint !",
    toolUpSub: (lvl, cost) => `Passer au niveau ${lvl} : ${cost} or`,
    buy1: "×1", buy5: "×5", buyOne: "Acheter",
    upgrade: "Améliorer", maxLabel: "MAX",
    /* ZIP 403 — la case fusionnée « porter », et les deux lignes de sac qui
       remplacent les cases nourriture et canne. */
    carryMenuTitle: "Que veux-tu porter ?",
    carryNames: { herd: "Troupeau", hand: "Main" },
    carrySubs: { herd: "attraper et déposer un animal", hand: "poser, déplacer, ranger un objet" },
    bagGearTitle: "En-cas et matériel",
    bagFoodRow: (n) => `Snacks × ${n}`,
    bagFoodSub: (e) => `Clique pour en manger un : ${e} points d'énergie.`,
    bagRodRow: "Canne à pêche",
    bagRodSub: "Clique pour la déployer, puis vise l'eau. Elle se range dès que tu changes de case.",
    rodArmedTip: "Déployée : vise une case d'eau.",
    rodArmedToast: "🎣 Canne déployée. Vise l'eau ; change de case pour la ranger.",
    rodStowedToast: "🎣 Canne rangée : tu t'es éloigné de l'eau.",
    // 2026-09-04 — accès facilité, près de n'importe quel plan d'eau.
    promptRod: "E : déployer la canne",
    /* ⚠️ ZIP 401 — LES NOMS COURTS DES VARIANTES DE CONSTRUCTION.
       Ils n'existaient pas : la case 6 n'avait que des INFOBULLES (wallTip,
       pathTip…), c'est-à-dire des phrases. Or une case d'inventaire de 44 px
       ne peut pas porter une phrase — et c'est une des raisons pour lesquelles
       personne ne pouvait deviner que cette case tournait. Un cycle dont on ne
       peut pas nommer les crans est un cycle invisible. */
    buildNames: {
      fence: "Clôture", wall: "Mur", path: "Pavage", lamp: "Lampadaire",
      scarecrow: "Épouvantail", grass: "Herbe", mill: "Moulin",
      cauldron: "Chaudron", bridgeWood: "Pont de bois",
      bridgeStone: "Pont de pierre", bridgeRenovate: "Rénover en pierre",
    },
    /* L'astuce qui manquait depuis le zip 251. Elle est affichée SOUS la case
       et dans l'infobulle : le joueur n'a aucun moyen de deviner qu'une touche
       déjà appuyée fait autre chose la deuxième fois. */
    cycleHint: (key) => `${key} à nouveau : variante suivante`,
    cycleList: (names, cur) => `Cycle : ${names.map(n => (n === cur ? `[${n}]` : n)).join(" → ")}`,
    cycleAlone: "Une seule variante en réserve : rien à faire tourner.",
    fenceRowTitle: (cost) => `Clôture : ${cost} or la section`,
    fenceRowSub: (n) => `Pose ou retire une section où tu veux (touche 4) · en stock : ${n}`,
    lampRowTitle: (cost) => `💡 Lampadaire : ${cost} or`,
    lampRowSub: (n) => `Chantier de 15 min réelles avant d'être fonctionnel, puis éclaire un rayon autour de lui la nuit. Pose ou retire où tu veux (touche 4) · en stock : ${n}`,
    scarecrowRowTitle: (cost) => `🌾 Épouvantail : ${cost} or`,
    scarecrowRowSub: (n) => `Chantier de 10 secondes réelles. Ne bloque pas le passage. Pose ou retire où tu veux (touche 4) · en stock : ${n}`,
    grassRowTitle: (cost) => `🌱 Herbe : ${cost} or l'unité`,
    grassRowSub: (n) => `Replante l'herbe sur une case labourée (chantier de 5 secondes réelles, définitif, pas de retrait) · en stock : ${n}`,
    millRowTitle: (cost) => `🏚️ Moulin : ${cost} or`,
    millRowSub: (n) => `Transforme le blé déposé en sacs de farine, en continu (chantier d'1 heure réelle) · en stock : ${n}`,
    sucrerieRowTitle: (cost) => `🏚️ Sucrerie : ${cost} or`,
    // Chantier "sucrerie déplaçable" : construction INSTANTANÉE désormais
    // (comme la ruche/fromagerie/boulangerie/scierie), plus de chantier d'1h.
    sucrerieRowSub: () => `Transforme la canne à sucre déposée en sacs de sucre, tant que Jérôme Martial est installé — déplaçable comme les autres ateliers`,
    // Bac de vente
    /* Zip 431 — le bac n'achète plus rien. ⚠️ IL GARDE SON NOM D'USAGE mais le
       texte dit ce qu'il est devenu : l'inventaire complet de la ferme, à
       consulter avant de prendre le train. Le renommer « inventaire » aurait
       cassé le repère de deux joueurs qui disent « je passe au bac » depuis des
       mois — c'est le lieu qui compte, pas l'étiquette. */
    binTitle: "🧾 Réserves de la ferme",
    binHint: "Tout ce que la ferme possède. La vente se fait désormais au marché du champ de foire, à Valley Town — prenez le train.",
    cropRowTitle: (name, n) => `${name} × ${n}`,
    cropRowSub: (cr, n) => `${cr.sell} or pièce · total ${n * cr.sell} or`,
    woodRowTitle: (n) => `Bois × ${n}`,
    stoneRowTitle: (n) => `Pierre × ${n}`,
    sellAll: "Tout vendre",
    // Carte plein écran
    /* ⚠️ 2026-09-14 — LE TITRE SUIT LA ZONE, COMME LE DESSIN LA SUIT DÉJÀ
       (`drawFullMap`, FermeGame.js : `town` → `drawTownMap`, `court` →
       `drawCourtMap`). Une carte qui montre la ville en s'appelant « Carte de
       la vallée » est le même défaut que deux cartes sans repère commun (§4
       de CLAUDE.md) — juste sur le TITRE plutôt que sur les coordonnées. */
    mapTitle: (zone) => ({ town: "🗺️ Carte de la ville", court: "🗺️ Plan du bâtiment" }[zone] || "🗺️ Carte de la vallée"),
    mapClose: "Clique n'importe où ou appuie sur Échap ou M pour fermer",
    mapYou: "toi",
    // Boutons flottants
    btnSettings: "Paramètres",
    btnHome: "🏠 Maison",
    btnMap: "🗺️ Carte",
    btnEmployees: "👥 Employés",
    btnChat: "💬 Chat",
    btnChangeFarm: "🚜 Changer de ferme",
    btnLeave: "Quitter",
    homeToast: "🏠 Retour devant la maison !",
    homeBlockedToast: "🌑 Impossible de rentrer d'ici... il faut retrouver le passage.",
    darkPassageToast: "🌑 Une obscurité glaciale t'avale...",
    // 2026-11-08 (audit G8) — la recommandation de Guillaume : la pommade pour rester au lac pendant la septième sœur.
    evilLakeSalveHave: "🧴 Des créatures rôdent près du lac. Ta pommade te cache d'elles : mets-la avant de pêcher.",
    evilLakeSalveHint: "🧴 Des créatures rôdent près du lac. Une pommade du chaudron te cacherait d'elles.",
    darkPassageReturnToast: "☀️ Tu retrouves la lumière du jour.",
    evilMonsterCaughtToast: "👹 Une créature t'a happé... tu te réveilles chez toi, blessé.",
    // Zip 372 : défi de fuite (porte est du monde sombre). Les textes de la
    // course elle-même ne sont PAS ici : le défi est une page autonome servie
    // depuis public/templerun/, avec sa propre table FR/EN (js/strings.js).
    // Ces clés-ci ne couvrent que ce que la FERME affiche autour du défi.
    runEnteredChat: (name) => `🏃 ${name} franchit la porte et tente la fuite !`,
    // Zip 385 — Le Gourmandin (Pays des Bonbons).
    /* ⚠️ ZIP 411 — LE GOURMANDIN N'EST PLUS AU BOUT DU PONT. Le message le
       disait, il aurait menti. On ne laisse pas traîner un texte qui décrit
       l'ancienne carte : c'est ce qu'un joueur lit, et c'est ce qu'un modèle
       qui reprend le projet croira. */
    candyEnteredChat: (name) => `🍭 ${name} nourrit le gentil monstre Candy au milieu du lac.`,
    lugeEnteredChat: (name) => `🛷 ${name} traverse le pont arc-en-ciel et s'élance dans la Grande Descente.`,
    // L'invite du monstre du lac. Le mot « gentil » est de Guillaume, et il
    // compte : c'est lui qui dit qu'on n'est pas dans le monde sombre.
    candyMonsterAsk: "Donne à manger au gentil monstre Candy ?",
    candyMonsterSub: "Il garde l'entrée de son jeu au fond du lac de sirop.",
    yes: "Oui",
    no: "Non",
    lugeFinishToast: (gold) => `🛷 Descente terminée ! +${gold} pièces.`,
    lugeCandyToast: (gold) => `🍬 Bonbons rapportés : +${gold} pièces.`,
    lugeAgainToast: "La piste reste ouverte, mais la prime d'arrivée attendra ta prochaine venue.",
    lugeFinishChat: (name, gold) => `🛷 ${name} dévale la Grande Descente jusqu'en bas ! +${gold} pièces.`,
    // Zip 386 : pont construit, destination pas encore écrite.
    bridgeNoDest: "Le pont s'arrête là. Quelque chose viendra s'y installer.",
    /* Zip 393 — LE LABYRINTHE (au bout du pont de haies). Comme pour le défi
       et le Gourmandin, les textes DU JEU ne sont pas ici : il est servi
       depuis public/labyrinth/ avec sa propre table FR/EN (js/strings.js).
       Ces clés-ci ne couvrent que ce que la FERME affiche autour. */
    labEnteredChat: (name) => `🕯️ ${name} traverse le pont de haies et descend dans le labyrinthe.`,
    labLostChat: (name, shards) => shards > 0
      ? `🕯️ ${name} n'est pas ressorti du labyrinthe, mais rapporte ${shards} éclat(s).`
      : `🕯️ ${name} n'est pas ressorti du labyrinthe, les mains vides.`,
    labWonChat: (name, gold) => `🏛️ ${name} est ressorti du labyrinthe ! Le lac lui laisse ${gold} or.`,
    labLostToast: "🕯️ Le noir t'a eu... tu te réveilles à la ferme, blessé.",
    labShardsToast: (n) => `💎 +${n} éclat(s) rapporté(s) du labyrinthe !`,
    /* ⚠️ ZIP 418 — LA VALLÉE DE VERRE. Comme pour le défi de fuite et le
       labyrinthe, ces clés vivent ici alors que le jeu a sa propre table
       (public/crystal/js/strings.js) : ce sont les textes que la FERME affiche
       autour du mini-jeu, jamais ceux du mini-jeu lui-même. */
    cryEnteredChat: (name) => `❄️ ${name} traverse le pont de cristal et descend dans la vallée.`,
    cryLeftChat: (name) => `❄️ ${name} remonte de la vallée de verre.`,
    cryChapterToast: (n) => `📖 Chapitre ${n} terminé — la vallée se souvient de vous.`,
    cryShardsToast: (n) => `💎 +${n} éclat(s) de givre rapporté(s) de la vallée !`,
    labWonToast: "😮‍💨 Dehors. L'air du monde sombre n'a jamais paru aussi respirable.",
    labPrizeToast: (gold) => `🏛️ Prime de sortie : +${gold} or ! (une fois par venue du labyrinthe)`,
    bagLabTitle: "Labyrinthe",
    bagLabBestSub: (n) => n > 0 ? `Meilleur score : ${n}` : "Jamais entré.",
    candyGoldChat: (name, gold) => `🪙 ${name} a rassasié le Gourmandin jusqu'au niveau 10 : il recrache ${gold} pièces d'or !`,
    candyCatChat: (name) => `🐱 ${name} a terminé les quinze niveaux du Gourmandin et repart avec un chat berlingot.`,
    runLostChat: (name, candies) => candies > 0
      ? `🍬 ${name} s'est fait rattraper, mais rapporte ${candies} bonbon(s).`
      : `🍬 ${name} s'est fait rattraper, les mains vides.`,
    runLostToast: "🐺 La meute t'a eu... tu te réveilles à la ferme, blessé.",
    runCandiesToast: (n) => `🍬 +${n} bonbon(s) rapporté(s) du monde sombre !`,
    // Zip 375 : ressortir du menu du défi sans courir ne met pas la meute
    // en fuite pour autant. Le message doit dire les deux choses à la fois —
    // tu as reculé, ils sont toujours là.
    runAmbushToast: "🐺 Tu recules sur la berge... la meute, elle, n'a pas bougé.",
    // Zip 377 : sortie par la bifurcation offroad. Texte donné mot pour mot
    // par Guillaume — ne pas le réécrire.
    runEscapedToast: "😮‍💨 Ouf ! On n'est pas passé loin de la catastrophe. Vite, sortez de là et retrouvez vos résidents.",
    runEscapedChat: (name, candies) => candies > 0
      ? `🛤️ ${name} a quitté la piste par l'offroad et rentre avec ${candies} bonbon(s), sans une égratignure.`
      : `🛤️ ${name} a quitté la piste par l'offroad, sans une égratignure.`,
    bagRunTitle: "Défi de fuite",
    bagCandiesRow: (n) => `${n} bonbon(s)`,
    bagRunBestSub: (n) => n > 0 ? `Meilleur score : ${n}` : "Aucun score pour l'instant.",
    drownToast: "🌊 Glouglou... tu as coulé ! Ramené à la maison, blessé (1 min).",
    /* 2026-08-31 — la barque. ⚠️ LE REFUS DIT POURQUOI ET CE QU'IL FAUT FAIRE :
       « F » qui ne fait rien devant une touche qu'on vient d'apprendre est un
       bug aux yeux du joueur, pas une règle. */
    boatNoShore: "⛵ Trop loin de la berge pour débarquer — approche-toi du bord.",
    boatNotReady: "⛵ Le navire n'est pas encore en état de prendre l'eau.",
    /* Zip 449 — la brûlure du cratère. ⚠️ ELLE DIT LA CAUSE, PAS LA SANCTION : un
       joueur qui lit « blessé 10 minutes » sans comprendre POURQUOI croit à un
       bogue. Le texte du jeu est en français des deux côtés ici (les répliques de
       la quête, elles, sont encore en anglais dans STAR_EN — voir sa note). */
    burnToast: "🔥 Le fond est encore en fusion ! Brûlé, ramené à la maison (10 min).",
    mapDarkPassage: "Passage sombre",
    /* Zip 426 — les repères de la carte de Valley Town. ⚠️ CE SONT DES NOMS DE
       LIEUX, pas des libellés d'invite : « Tribunal », pas « E : entrer ». Une
       carte annonce où l'on est, elle ne propose rien. */
    mapTownStation: "Gare",
    mapTownPlaza: "Grand-Place",
    mapTownCourt: "Tribunal",
    mapTownHall: "Hôtel de ville",
    mapTownChurch: "Église",
    mapTownPark: "Parc",
    mapTownOrchard: "Verger",
    mapTownMarket: "Champ de foire",
    mapTownCemetery: "Cimetière",
    mapTownLake: "Lac",
    mapTownBelvedere: "Belvédère",
    healPartialChat: (soigneur, blesse, mn) => `${soigneur} a appliqué un pansement à ${blesse} : encore ${mn} min de repos (un autre pansement peut aider !)`,
    // Pommade de protection (chantier 2026-07) : achetable au magasin,
    // repousse les créatures maléfiques et immunise le joueur contre elles
    // pendant 10 minutes, pour explorer/farm côté maléfique sans crainte.
    salveRowTitle: "🧴 Pommade de protection",
    salveRowSub: (n) => `Utilisée : repousse les créatures maléfiques et t'immunise contre elles pendant 10 min. Se fabrique au chaudron (⚗️). En stock : ${n}`,
    salveUseLabel: "Utiliser",
    salveUsedToast: "🧴 Pommade appliquée : immunisé contre les créatures maléfiques pendant 10 minutes.",
    toastNoSalve: "Il te faut une pommade de protection (à fabriquer au chaudron).",
    immunityBanner: (t) => `🧴 Invisible et immunisé aux créatures maléfiques — ${t}`,
    // Chaudron de la pommade de protection (chantier 2026-07) : recette
    // coopérative (1 améthyste + 2 truites + 1 brochet), voir CAULDRON_SITE/
    // SALVE_RECIPE (fermeConstants.js) et resolveSalveDeposit/resolveSalveBrew
    // (fermeEngine.js).
    promptCauldron: "[E] Chaudron (concocter)",
    promptCauldronIgnite: "[E] Allumer le chaudron 🔥",
    promptCauldronBrewing: (s) => `⏳ Concoction en cours... ${s}s`,
    promptCauldronCollect: "[E] Récupérer la pommade",
    promptSalveDeposit: "[E] Déposer poisson au chaudron",
    promptSalveBrew: "[E] Lancer la concoction",
    salveDeposited: (who, n, res) => `${who} dépose ${n} ${res} au chaudron.`,
    salveIgnited: (who) => `🔥 ${who} allume le feu sous le chaudron ! Concoction en cours (1 min)...`,
    salveBrewed: (who) => `⚗️ ${who} récupère une pommade de protection au chaudron !`,
    // 480 bis — l'Essence d'étoile, même trio de phrases que la pommade.
    oreDeposited: (who, n) => `${who} dépose ${n} éclat${n > 1 ? "s" : ""} de comète au chaudron.`,
    lureIgnited: (who) => `🔥 ${who} allume le feu sous le chaudron ! Essence d'étoile en cours (1 min 30)...`,
    lureBrewed: (who) => `⚗️ ${who} récupère une Essence d'étoile au chaudron !`,
    toastFarCauldron: "Approche-toi du chaudron pour déposer ou concocter.",
    toastNoFishToDeposit: "Tu ne portes ni truite ni brochet à déposer.",
    toastNoOreToDeposit: "Tu ne portes pas d'éclats de comète à déposer.",
    toastCauldronMissing: "Il manque des ingrédients (1 améthyste, 2 truites, 1 brochet), ou le chaudron n'est pas encore posé.",
    toastCauldronBrewing: "⏳ La concoction est déjà en cours, reviens dans un instant.",
    toastCauldronNothingToCollect: "Rien à récupérer au chaudron pour l'instant.",
    toastCauldronNeedTorch: "Allume d'abord ta torche pour lancer le feu sous le chaudron !",
    toastCauldronHasEnough: "Le chaudron a déjà tout le poisson nécessaire pour cette recette.",
    cauldronNeedAmethyst: "Il manque une améthyste dans la réserve commune de gemmes pour lancer la recette.",
    troutLabel: "truite(s)",
    pikeLabel: "brochet(s)",
    // Menu du chaudron (chantier 2026-07, refonte demande Guillaume : "une
    // fois la recette sélectionnée, le chaudron doit proposer de déposer les
    // ingrédients ? Oui-Non [...] si tous les ingrédients sont là alors on
    // peut cliquer sur prêt ! et puis le chaudron indiquera allumez le
    // chaudron") : liste de produits (une seule entrée pour l'instant),
    // confirmation avant chaque dépôt, bouton "Prêt !" une fois la recette
    // complète, puis allumage effectif dans le monde (clic/E sur le
    // chaudron, torche en main) — voir cauldronPlaceIngredients/
    // igniteCauldron/tryOpenNearby, FermeGame.js.
    cauldronMenuTitle: "⚗️ Que voulez-vous concocter ?",
    cauldronMenuHint: "Réunis les ingrédients du parchemin, puis va allumer ta torche et clique sur le chaudron pour lancer le feu.",
    cauldronProductSalveName: "🧴 Pommade magique",
    // 480 bis — nouvelle concoction, ingrédients rares (éclats de comète du
    // monde maléfique + améthyste) : voir STAR_LURE_RECIPE, fermeConstants.js.
    cauldronProductLureName: "✨ Essence d'étoile",
    // Parchemin de recette (demande Guillaume 2026-07) : nom en haut, liste
    // des ingrédients (avec avancement), effet en bas dans une formulation
    // voilée, sans chiffres de gameplay.
    scrollIngAmethyst: (have, need) => `${need} améthyste de la réserve commune (${have}/${need})`,
    scrollIngTrout: (dep, need) => `${need} truites versées au chaudron (${dep}/${need})`,
    scrollIngPike: (dep, need) => `${need} brochet versé au chaudron (${dep}/${need})`,
    scrollIngOre: (dep, need) => `${need} éclat${need > 1 ? "s" : ""} de comète du monde maléfique (${dep}/${need})`,
    cauldronScrollEffect: "« Qui s'en oint la peau chemine un temps parmi les ombres, et les créatures de la nuit se détournent de son passage. »",
    cauldronLureScrollEffect: "« Ce que la fiole retient, nulle étoile ne le fuit plus : elle vient d'elle-même, à pas comptés. »",
    cauldronAddBtn: "🫗 Ajouter les ingrédients",
    cauldronReadyBtn: "✅ Prêt !",
    cauldronReadyHint: "Recette complète — va allumer ta torche puis clique sur le chaudron pour lancer la concoction !",
    cauldronIgniteHint: "Torche en main, clique sur le chaudron pour allumer le feu et lancer la concoction (1 min).",
    // Chaudron ramené du monde maléfique (chantier 2026-07, demande
    // Guillaume) : artéfact ramassable UNE SEULE fois côté maléfique, puis
    // posable où on veut côté ferme avec l'outil Construction (voir
    // O_CAULDRON/EVIL_CAULDRON_SPAWN, fermeConstants.js).
    promptEvilCauldronPickup: "[E] Ramasser le chaudron",
    // Zip 385. Les deux suivantes corrigent un défaut TROUVÉ EN CHEMIN : ni la
    // breloque ni le coffre du labyrinthe n'avaient d'invite propre, et
    // tombaient tous deux sur promptBin — s'approcher d'un trésor proposait
    // donc « vendre au bac » depuis le zip 235.
    promptMazePrize: "[E] Ouvrir le coffre",
    promptPassagePickup: "[E] Ramasser la breloque",
    evilCauldronPickedToast: "⚗️ Tu as récupéré le chaudron ! Ramène-le côté ferme et pose-le où tu veux (outil Construction).",
    toastCauldronAlreadyTaken: "Ce chaudron a déjà été récupéré.",
    // Éclats de comète (hors-zip, demande Guillaume) : même trio que le
    // chaudron-artéfact juste au-dessus.
    promptEvilShardsPickup: "[E] Ramasser les éclats de comète",
    evilShardsPickedToast: "✨ Tu as ramassé un tas d'éclats de comète ! Prépare-les avec une améthyste au chaudron pour l'Essence d'étoile.",
    // 2026-09-04 (lot E) — même trio, pour la septième sœur posée sur la rive.
    promptEvilStarPickup: "[E] La ramasser",
    toastShardsAlreadyTaken: "Ce tas d'éclats de comète a déjà été ramassé.",
    toastNoCauldronStock: "Tu ne portes pas de chaudron à poser.",
    toastCauldronNotEmpty: "Vide le chaudron (poisson déposé) avant de le déplacer.",
    cauldronRowTitle: "⚗️ Chaudron",
    cauldronRowSub: "Ramené du monde maléfique. Pose-le où tu veux avec l'outil Construction : il sert alors à fabriquer la pommade de protection ou l'Essence d'étoile.",
    // Aide
    // 2026-12-22 — la fiche des touches (le « ? » en bas à droite, `SkateHelp.js`) ; elle remplace `help1` et `help2`.
    // ⚠️ Le jeu lit la PLACE des touches (`e.code`) : « Q » et « M » sont les lettres d'un clavier QWERTY, la note dit les autres.
    farmHelpTip: "Aide : les touches",
    farmHelpTitle: "🎮 Les touches",
    farmHelpRows: [
      [["Flèches", "ZQSD"], "Se déplacer, dans huit directions."],
      [["Espace", "Clic"], "Utiliser l'outil choisi."],
      [["1 à 5"], "Choisir une case de la barre. 1 encore : changer d'outil."],
      [["E"], "Interagir avec ce qui est tout près."],
      [["Q"], "Parler à un visiteur."],
      [["F"], "Monter à cheval, en descendre."],
      [["T"], "Écrire aux autres joueurs."],
      [["M"], "Ouvrir la carte."],
      [["L"], "Où suis-je ? Une flèche montre le personnage."],
      [["Molette"], "Rapprocher ou éloigner la vue."],
    ],
    farmHelpNote: "Sur un clavier français, Q est la touche A, et M est la virgule.",
    // Toasts
    toastTired: "Trop de fatigue ! Mange un casse-croûte ou attends demain.",
    toastFarShop: "Approche-toi de la boutique !",
    toastFarBin: "Approche-toi du bac de vente !",
    toastNoGold: "Pas assez d'or !",
    toastToolMax: "Outil au niveau maximum !",
    toastNoFence: "Plus de section de clôture, achètes-en à la boutique !",
    toastNoWood: "Pas assez de bois !",
    toastNoStone: "Pas assez de pierre !",
    toastNoWallStock: "Plus de mur en stock, fabrique-en avec de la pierre !",
    toastNoPathStock: "Plus de dalle en stock, fabrique-en avec de la pierre !",
    toastNoLampStock: "Plus de lampadaire en stock, achètes-en à la boutique !",
    toastNoScarecrowStock: "Plus d'épouvantail en stock, achètes-en à la boutique !",
    toastNoGrassStock: "Plus d'herbe en stock, achètes-en à la boutique !",
    toastNoMillStock: "Plus de moulin en stock, achètes-en un à la boutique !",
    toastMillNotEmpty: "Vide d'abord le moulin (il reste du blé à transformer) avant de le retirer.",
    toastNoWheatToDeposit: "Tu n'as pas de blé récolté à déposer.",
    toastMillFull: "Le moulin est plein de blé, attends qu'il en transforme avant d'en redéposer.",
    /* ZIP 402 — les cinq phrases qui manquaient au moulin. Voir resolveAct :
       poser et retirer étaient le même geste muet, quinze sols refusaient sans
       rien dire, et déposer du blé sans moulin construit sortait en silence. */
    toastMillPlaced: "Moulin posé. Compte une heure de chantier avant qu'il tourne.",
    toastMillTaken: "Moulin repris dans ton sac.",
    toastMillGround: "Un moulin se pose sur de l'herbe ou sur une case labourée, pas ici.",
    toastMillOccupied: "Il y a déjà quelque chose sur cette case.",
    toastMillOnCrop: "Une culture pousse ici : récolte-la d'abord.",
    toastNoMillBuilt: "Aucun moulin terminé sur la ferme. Pose-en un et laisse le chantier finir.",
    toastMillBuilding: "Ce moulin est encore en chantier. Le compte à rebours au-dessus dit combien de temps il reste.",
    // Petit changement (demande Guillaume) : petite notification quand un
    // moulin s'arrête faute de blé à moudre.
    millStoppedToast: "🌾 Le moulin ne tourne plus — il n'a plus de blé à moudre.",
    // Sucrerie (chantier canne à sucre) : miroir exact des 4 toasts moulin ci-dessus.
    toastNoSucrerieStock: "Plus de sucrerie en stock, achètes-en une à la boutique !",
    toastSucrerieNotEmpty: "Vide d'abord la sucrerie (il reste de la canne à transformer) avant de la retirer.",
    // Petit changement (demande Guillaume) : idem moulin, côté sucrerie.
    sucrerieStoppedToast: "🎋 La sucrerie ne tourne plus — il n'y a plus de canne à presser.",
    toastNoCaneToDeposit: "Tu n'as pas de canne à sucre récoltée à déposer.",
    toastSucrerieFull: "La sucrerie est pleine de canne, attends qu'elle en transforme avant d'en redéposer.",
    toastActionFailed: "Action impossible, réessaie.",
    toastNewDay: (day) => `☀ Jour ${day} ! Énergie restaurée.`,
    // Chat système
    chatWelcome: "Bienvenue sur la ferme ! Appuie sur T pour discuter avec ton équipe.",
    chatToolUp: (name, lvl) => `${name} au niveau ${lvl} !`,
    chatSell: (gain, total) => `Vente : +${gain} or ! Caisse commune : ${total} or`,
    chatNewDay: (day) => `Jour ${day}, bonne journée à la ferme !`,
    /* 2026-09-26 — la prévision du jour, collée à « Jour N » (meteo.js). */
    chatForecast: (k, part) => {
      const when = { morning: "ce matin", afternoon: "cet après-midi", evening: "ce soir", night: "cette nuit" }[part] || "aujourd'hui";
      return ({
        overcast: `Ciel gris ${when}.`, shower: `Quelques averses ${when}.`, rain: `La pluie arrive ${when}, et elle va durer.`,
        storm: `Un orage monte ${when}, prends un imperméable !`, dryStorm: `Orage de chaleur ${when} : des éclairs, pas une goutte.`,
        hail: `Gare à la grêle ${when} !`, snowLight: `Quelques flocons ${when}.`, snow: `Il neigera ${when}.`, snowHeavy: `Tempête de neige ${when} !`,
        // 2026-10-05 — la fin de saison (meteo.js § 0 bis).
        giboulee: `Des giboulées dès ${when} : soleil et averses en alternance.`, windy: `Coup de vent ${when}, tiens bien ton chapeau !`,
      })[k] || "";
    },
    /* 2026-09-29 — la ville n'a pas toujours le temps de la ferme (meteo.js § 3 bis) :
       sa prévision s'ajoute quand elle diffère. `txt` : une phrase de `chatForecast`,
       ou "" s'il fera beau en ville. */
    chatForecastTown: (txt) => txt ? `En ville : ${txt.charAt(0).toLowerCase()}${txt.slice(1)}` : "En ville : pas un nuage.",
    wxEmoji: (k) => ({ overcast: "☁️", shower: "🌦️", rain: "🌧️", storm: "⛈️", dryStorm: "🌩️", hail: "🧊", snowLight: "🌨️", snow: "🌨️", snowHeavy: "❄️", giboulee: "🌦️", windy: "🌬️" })[k] || "☀️",
    /* 2026-10-05 — LA TEMPÉRATURE (meteo.js § 9) : en direct dans le bandeau, et la fourchette
       du jour dans le message du matin. Le vrai signe moins (U+2212) et une espace insécable. */
    tempC: (t) => `${t < 0 ? "\u2212" : ""}${Math.abs(t)}\u00a0°C`,
    chatTemps: (lo, hi) => `Entre ${lo} et ${hi} aujourd'hui.`,
    chatJoin: (name) => `${name} rejoint la ferme.`,
    chatLeave: (name) => `${name} a quitté la ferme.`,
    // Effets flottants
    fxWood: (n) => `+${n} bois`,
    fxStone: (n) => `+${n} pierre`,
    fxMagicOre: (n) => `+${n} éclat${n > 1 ? "s" : ""} de comète`,
    fxHarvest: (name, n) => `+${n || 1} ${name.toLowerCase()}`,
    fxGold: (n) => `+${n} or`,
    fxEat: "Miam !",
    chatSend: "Message… (Entrée pour envoyer)",
    hireLabel: "Engager",
    gregRowTitle: (cost) => `🧑‍🌾 Engager Greg : ${cost} or`,
    gregRowSub: "Employé de champs — arrose tout automatiquement toutes les 10h, et exécute tes ordres de labour/plantation.",
    gregNotHiredSub: "Contrat de 2 jours",
    gregHiredUntil: (h) => `Employé — encore ${h}h de contrat`,
    gregOrderBtn: "Donner un ordre",
    gregOrderTitle: "Ordonner à Greg de labourer, planter puis arroser",
    gregOrderCountLabel: "Nombre de graines",
    gregOrderCost: (n) => `Coût : ${n} or`,
    gregOrderHint: "Greg labourera intelligemment autour de l'endroit où tu te trouveras quand tu lanceras l'ordre : il complète en priorité les cases déjà semées de la même espèce, puis sème sur de nouvelles cases (jusqu'à 5 graines chacune), jusqu'à épuiser les graines demandées.",
    gregOrderArmBtn: "Choisir cet ordre",
    gregOrderFab: "📍 Lancer Greg ici",
    gregOrderCancel: "Annuler l'ordre",
    /* ======================================================================
       ZIP 404 — GREG PLANTE LES VERGERS, ET LES ABAT SUR SÉLECTION.
       ====================================================================== */
    gregOrderSaplingTitle: "Plants de verger",
    gregOrderSaplingHint: (max) => `Greg pose un plant par case libre, serrés autour de l'endroit où tu lanceras l'ordre. Il n'y a pas de labour ni d'arrosage : un verger n'en a pas besoin. La ferme n'accepte que ${max} vergers en tout — il s'arrête net au plafond et te le dit.`,
    gregOrderSaplingCountLabel: "Nombre de plants",
    gregOrderSaplingRoom: (n) => `Places restantes sur la ferme : ${n}`,
    /* ⚠️ ABATTRE EST IRRÉVERSIBLE : des heures de pousse et jusqu'à 1 400 or.
       D'où la sélection au clic voulue par Guillaume plutôt qu'un ordre à
       l'aveugle — on désigne, on compte, on relit, PUIS on valide. */
    gregOrderChopBtn: "🪓 Marquer des vergers à abattre",
    gregChopArmHint: "Clique les vergers à abattre. Reclique pour retirer une marque.",
    gregChopCount: (n) => `${n} verger${n > 1 ? "s" : ""} marqué${n > 1 ? "s" : ""}`,
    gregChopFab: "🪓 Envoyer Greg abattre",
    gregChopNone: "Ce n'est pas un de tes vergers.",
    toastGregChopDone: (n) => `🪓 Greg s'y met : ${n} verger${n > 1 ? "s" : ""} à abattre.`,
    toastGregNoOrchardRoom: "La ferme a déjà tout son verger — Greg n'a plus où planter !",
    toastGregNotHired: "Greg n'est pas (ou plus) engagé !",
    toastGregBusy: "Greg finit déjà une commande, attends qu'il ait terminé !",
    toastGregNoRoom: "Greg ne trouve plus de place libre pour ça !",
    toastGregNoFertilizer: "Plus d'engrais en stock !",
    gregCoffeeBtn: "☕ Café (SuperGreg)",
    toastGregCoffeeCooldown: "Greg doit encore récupérer avant un nouveau café !",
    toastNoCoffee: "Plus de café d'Éthiopie en stock !",
    soanRowTitle: (cost) => `🎣 Engager Soan : ${cost} or`,
    soanRowSub: "Employé pêcheur — pêche à la rivière sur ton ordre, peut y rester toute la journée.",
    soanNotHiredSub: "Contrat de 24h",
    soanHiredUntil: (h) => `Employé — encore ${h}h de contrat`,
    soanOrderBtn: "Envoyer pêcher",
    soanRecallBtn: "Rappeler",
    soanStatusRoam: "Se balade, en attente d'ordre",
    soanStatusToRiver: "En route vers la rivière",
    soanStatusFishing: "Pêche à la rivière",
    soanStatusBreak: "En pause, il se balade",
    toastSoanNotHired: "Soan n'est pas (ou plus) engagé !",
    toastSoanNoRiver: "Soan ne trouve pas de rivière accessible !",
    soanCoffeeBtn: "☕ Café (SuperSoan)",
    toastSoanCoffeeCooldown: "Soan doit encore récupérer avant un nouveau café !",
    // Chantier 2026-07 (demande Guillaume) : René (apiculteur) fonctionne
    // désormais comme Soan — blocs de travail actif puis pause, envoyé par un
    // bouton (miroir soanOrder/soanRecall).
    beekeeperOrderBtn: "Envoyer récolter",
    beekeeperRecallBtn: "Rappeler",
    beekeeperStatusWorking: "Récolte le miel à la ruche",
    beekeeperStatusBreak: "En pause, il se balade",
    beekeeperStatusIdle: "En attente d'ordre",
    toastBeekeeperNoHive: "La ruche n'est pas encore construite !",
    toastBeekeeperBusy: "René est déjà à la récolte !",
    beekeeperBreakChat: (name) => `${name} fait une pause.`,
    // Zip suivant (demande Guillaume) : "SuperRené" — un café le fait travailler
    // en continu (aucune pause) et récolter le miel bien plus vite pendant 5h.
    reneCoffeeBtn: "☕ Café (SuperRené)",
    toastReneCoffeeCooldown: "René doit encore récupérer avant un nouveau café !",
    // Chantier "Super Tristan" (2026-07, effet café comique) : 20 cafés d'un
    // coup, façon "SuperGreg" (pas de jauge à cafés multiples comme René).
    tristanCoffeeBtn: "☕ Café ×20 (SuperTristan)",
    toastTristanCoffeeCooldown: "Tristan doit encore récupérer avant un nouveau café !",
    toastTristanNotHere: "Tristan n'a pas encore emménagé !",
    // Menu "Employés actifs" (chantier 2026-07, demande Guillaume) : liste
    // les employés sous contrat, avec accès direct à leurs ordres.
    employeesTitle: "👥 Employés actifs",
    employeesHint: "Les employés sous contrat en ce moment, avec un accès direct pour leur donner un ordre.",
    employeesGregName: "Greg",
    employeesSoanName: "Soan",
    fertilizerShopLabel: "Engrais",
    fertilizerShopBuy: (cost) => `Acheter (${cost} or)`,
    fertilizerShopStock: (n) => `Stock : ${n}`,
    fertilizerOrderBtn: "Épandre de l'engrais",
    fertilizerOrderTitle: "Ordonner à Greg d'épandre de l'engrais",
    fertilizerOrderCost: "Coût : 1 engrais (zone 5x5)",
    fertilizerOrderHint: "Greg accélère la pousse de toutes les cultures déjà plantées dans un carré de 5x5 cases autour de l'endroit où tu te trouveras quand tu lanceras l'ordre.",
    fertilizerOrderArmBtn: "Choisir cet ordre",
    fertilizerOrderAvailable: (n) => `Engrais disponible : ${n}`,
    // --- Zip 235 ---
    berryLabel: "Baies",
    /* ⚠️ ZIP 404 — DEUX CHOSES S'APPELAIENT « FRUIT », ET C'EST PROBABLEMENT
       LA VRAIE CAUSE DE LA QUESTION DE GUILLAUME (« je ne sais pas pourquoi
       les fruits apparaissent dans le bag »). Ici, la pomme ramassée sur un
       arbre de la forêt : 18 or, vendue au bac. Plus bas, `binFruitsTitle` :
       les citrons, fraises, framboises et myrtilles des vergers, 70 à 110 or.
       Deux stocks, deux prix, un seul mot à l'écran — et maintenant que les
       deux se vendent au MÊME endroit, le même mot deviendrait illisible. */
    fruitLabel: "Pommes des bois",
    perPiece: (p) => `${p} or / pièce`,
    toastBerriesPicked: (n) => `🫐 +${n} baie(s)`,
    toastFruitPicked: (n) => `🍎 +${n} pomme(s) des bois`,
    toastFruitCooldown: "L'arbre a déjà été cueilli aujourd'hui.",
    passageWorldToast: (name) => `🌀 Cette semaine, le passage mène à : ${name}.`,
    // --- Zip 392 : menu développeur (Cmd/Ctrl+Shift+X, hôte uniquement) ---
    /* ======================================================================
       ZIP 398 — VERGERS, FRUITS, BARQUETTES, PRODUITS, NOM DES FAMILIERS.
       ====================================================================== */
    orchardTip: (nom) => `${nom} — clique sur une case d'herbe ou de terre pour le planter. Il restera.`,
    orchardShopTitle: "Plants de verger",
    /* ⚠️ ZIP 404 — LE NUMÉRO DE TOUCHE N'EST PLUS ÉCRIT DANS LE TEXTE, IL EST
       PASSÉ EN PARAMÈTRE. Le 401 avait corrigé « touche 8 » en « touche 6 », le
       403 a dû recorriger « touche 6 » en « touche 4 », et le contrôle
       généralisé du 403 interdit désormais tout numéro qui ne soit pas celui de
       la construction — ce qui rendait cette phrase-ci impossible à écrire
       juste. La vraie leçon des trois : UN TEXTE QUI CONTIENT UN NUMÉRO DE
       TOUCHE EST UN TEXTE QUI PÉRIME. Celui-ci reçoit le sien de `SLOT_ORDER`,
       donc il ne peut plus mentir, et il n'y a plus rien à recorriger au
       prochain réordonnancement de la barre. */
    orchardShopHint: (touche) => `On les plante une fois. Ils demeurent, et donnent des fruits à chaque saison — sans jamais replanter. Choisis-les dans la case Graines (touche ${touche}), puis clique une case d'herbe ou de terre.`,
    orchardRowSub: (mature, cycle, min, max, fruit, saisons) =>
      `Mûr en ${mature} h · ${min}–${max} ${fruit.toLowerCase()}s toutes les ${cycle} h · ${saisons}`,
    orchardOwned: (n) => `En réserve : ${n}`,
    seasonName: (k) => ({ spring: "printemps", summer: "été", autumn: "automne", winter: "hiver" }[k] || k),
    toastOrchardBusy: "Cette case est déjà occupée.",
    toastOrchardGround: "Il faut de la terre ou de l'herbe pour planter un verger.",
    toastOrchardMax: "La ferme a déjà tout son verger.",
    toastOrchardNoSapling: "Tu n'as pas ce plant dans ta réserve.",
    toastOrchardYoung: "Ce plant est encore trop jeune.",
    toastOrchardNotReady: "Rien à cueillir pour le moment — il refait ses fruits.",
    toastOrchardOffSeason: "Ce n'est pas la saison de ce fruit.",
    toastFruitsPicked: (n, fruit) => `🧺 ${n} ${fruit.toLowerCase()}${n > 1 ? "s" : ""} ! L'arbre reste.`,
    /* ZIP 404 — les fruits de verger descendent AU BAC, avec les cultures, les
       poissons et les baies. Guillaume : « je ne sais pas pourquoi les fruits
       apparaissent dans le bag... » — il a raison, c'était une incohérence et
       pas un choix. Le sac garde ce qu'on FABRIQUE (confitures, yaourts,
       tarte), parce qu'un atelier n'est pas un stock. */
    binFruitsTitle: "Fruits de verger",
    binNoFruits: "Aucun fruit de verger. Plante un verger : il donnera sans qu'on replante.",
    seedMenuOrchardTitle: "Plants de verger",
    fruitRowSub: (unit, taille, prix) => `${unit} or l'unité · barquette de ${taille} : ${prix} or (+25 %)`,
    sellOneBtn: (or) => `Vendre ${or}`,
    sellPunnetBtn: (or) => `Barquette ${or}`,
    punnetShort: "Il n'y a pas de quoi remplir une barquette.",
    toastPunnetShort: "Il n'y a pas de quoi remplir une barquette.",
    fruitSoldChat: (qui, fruit, or) => `${qui} a vendu ${fruit.toLowerCase()} (+${or} or).`,
    punnetSoldChat: (qui, fruit, or) => `${qui} a vendu une barquette de ${fruit.toLowerCase()}s (+${or} or).`,
    bagProductsTitle: "Produits aux fruits",
    productRowSub: (nf, fruit, autres, or) =>
      `${nf} ${fruit.toLowerCase()}${nf > 1 ? "s" : ""}${autres ? " + " + autres : ""} → ${or} or`,
    ingSugar: (n) => `${n} sucre`,
    ingFlour: (n) => `${n} farine`,
    ingMilk: (n) => `${n} lait`,
    ingEgg: (n) => `${n} œuf`,
    productMakeBtn: "Préparer",
    productLack: (quoi) => ({ fruit: "Pas assez de fruits", sugar: "Pas de sucre", flour: "Pas de farine", milk: "Pas de lait", egg: "Pas d'œufs" }[quoi] || "Il manque un ingrédient"),
    toastProductNoFruit: "Pas assez de fruits pour cette recette.",
    toastProductNoSugar: "La ferme n'a pas assez de sucre.",
    toastProductNoFlour: "La ferme n'a pas assez de farine.",
    toastProductNoMilk: "Il te faut du lait.",
    toastProductNoEgg: "Il te faut des œufs.",
    toastProductMade: (nom) => `🍯 ${nom} !`,
    productSoldChat: (qui, nom, or) => `${qui} a vendu ${nom.toLowerCase()} (+${or} or).`,
    bagNameBtn: "Nommer",
    bagRenameBtn: "Renommer",
    petNameTitle: "Nommer ce compagnon",
    petNameHint: (max) => `Jusqu'à ${max} caractères. Laisse vide pour revenir à son nom d'espèce.`,
    petNameConfirm: "Donner ce nom",
    petNameClear: "Effacer le nom",
    petNamedToast: (nom) => `🐾 Il s'appelle ${nom}.`,
    /* 2026-12-30 — LE MENU DÉVELOPPEUR TRIÉ (DevMenu.js, `devRubriques` dans FermeGame.js). Des titres de deux mots ; les explications tiennent derrière « ? ». */
    devNeuf: {
      menu: { chercher: "Chercher : neige, garfield, orgue…", fermer: "Fermer", aide: "Explication", derniers: "Derniers", vide: (q) => `Rien pour « ${q} ».`, rien: "Rien n'est forcé.", forces: (l) => `Forcé : ${l}`, rendre: "↩️ Tout remettre", nouveautes: "📰 Nouveautés", retour: "← Retour aux outils",
        qui: { tous: "👥 tous", moi: "👤 moi" }, quiAide: { tous: "Change le jeu pour tous les joueurs de la ferme", moi: "Ne change que ton écran" } },
      onglets: [["aller", "📍 Aller à"], ["temps", "🌦️ Temps"], ["scenes", "🎬 Scènes"], ["ferme", "🌾 Ferme"], ["quete", "⭐ Quête"], ["ajouts", "🎛️ Ajouts"], ["ecran", "🖥️ Écran"]],
      t: { ville: "Ferme et ville", monuments: "Devant", nature: "Autour", dedans: "Intérieurs", piscine: "Piscine", tribunal: "Tribunal (fermé)", terres: "Terre du passage", chats: "Les trois chats", meteo: "Météo du jour", saison: "Saison", avancee: "Avancement", neige: "Neige et glace", sol: "Au sol", arbres: "Arbres", glace: "Glace",
        morceau: "Morceau", depuis: "Depuis", park: "Skatepark", monture: "Monture d'essai", chantier: "Chantier de la place", heure: "Heure", vitesse: "Vitesse", chantierPiscine: "Chantier de la piscine", couleur: "Couleur", avance: "Gagner du temps", habitants: "Habitants", placer: "Se placer", maire: "Maire", revoir: "Revoir", fete: "Fête", zero: "Remise à zéro", blocs: "D'un bloc", persos: "Dessin des personnages", qualite: "Qualité et fluidité", vue3d: "Vue en 3D" },
      mots: { aller: "téléporter téléportation lieu", neige: "hiver lac étang patin", concert: "orgue musique église", or: "argent monnaie", avance: "constructions cultures maison meubles", quete: "étoile bateau navire", qualite: "images par seconde lent fps performance" },
      aide: { meteo: "Vaut pour la journée en cours, à la ferme et en ville, puis la rotation reprend. Elle arrive progressivement : un orage met une à deux minutes à monter.", saison: "Tient jusqu'à « Saison réelle » : arbres, neige, faune, miel et vergers la suivent. L'avancement règle la chute des feuilles, les gelées et les bourgeons.", neige: "Impose la neige et la glace sur ton écran. « Météo » rend la main au temps qu'il fait.", concert: "Lance une soirée tout de suite, sans changer l'heure ni le jour. Tu restes où tu es. Rien n'est sauvegardé.", park: "« Park chez moi » pose le park en toute saison ; une monture d'essai se prend avec F dans le park, sans louer." },
      dedans: "À toute heure, même si le lieu est fermé.", chatsVille: "D'abord à Valley Town : ils y vivent.", maintenant: (x) => `Maintenant : ${x}`, avancee: (v) => (v == null ? "📅 Réel" : `${Math.round(v * 100)} %`), finir: "⏩ Terminer constructions et cultures", meubles: "🪑 Un exemplaire de chaque meuble", rotation: "🔄 Rotation prévue",
      eteints: (n) => (n ? `${n} ajout(s) éteint(s).` : "Tout est allumé."), rallumer: "💡 Tout rallumer", fam: { cathedrale: "⛪ Cathédrale", piscine: "🏊 Piscine", mairie: "🏛️ Hôtel de ville", garfield: "👗 Garfield", salon: "💇 Froufrou", nature: "🍃 Temps et nature", gens: "🧍 Personnages", reste: "🧩 Le reste" },
    },
    devQuete: { ...STAR_DEV_EN,
      section: "⭐ La frise de l'étoile", hint: "Clique un événement pour y aller : tout ce qui précède est fait, lui reste à jouer, et ce qu'il lui faut est posé. La pluie et le météore se jouent au clic. Cliquer un événement déjà passé reprend la quête de zéro jusqu'à lui. Rien ici ne donne d'or ni d'objets.",
      notStarted: "Pas commencée", chapterAt: (k, n, t) => `Chapitre ${k} · ${n}/${t} pièces`, phaseYard: (n, t) => `Le chantier naval, avant la pluie · ${n}/${t} pièces`, phaseWarn: "La panique · la pluie est annoncée", toolsLabel: "Outils (la quête n'avance pas)", stand: "📍 À la prochaine petite étoile", standMayor: "🎩 Au bureau du maire", standKerguelen: "🥷 Près de Kerguélen, au quai", saw: "🪚 La scie de Tristan",
      act: (a) => ({ yard: "I · Le chantier naval", rain: "II · L'annonce et la pluie", farm: "III · Les étoiles de la ferme", town: "IV · Valley Town", wreck: "V · L'épave", evil: "VI · La septième sœur", end: "VII · La fin" }[a] || a),
      step: (k) => ({ yard: "L'avis de la mairie : rouvrir le port", mayor: "🎩 L'audience du maire, le chantier", plans: "📐 Les plans de l'ingénieur", hull: "🔨 La coque et le gouvernail sur la cale", warn: "📣 L'avis de l'observatoire (la panique)", fall: "☄ La pluie sur la ferme, se joue", digs: "⛏ Les autres cratères de la ferme creusés", blue: "💙 La bleue (les bonbons de lumière)", rose: "🌹 La rose (le plat chaud)", white: "🤍 La blanche (la fiole)", townFall: "☄ Le météore de Valley Town, se joue", queen: "👑 La reine (le cratère)", shy: "🕶️ La cachée", green: "🌿 La verte", vandal: "🥷 Kerguélen et l'épave (le marteau)", budget: "🎩 L'audience du maire, le budget", evilSeen: "🌊 La septième, aperçue dans le lac maléfique", evilHaul: "🎣 La septième, halée sur la rive", evilRevive: "✨ La septième, ranimée", rebuild: "⛵ Le navire reconstruit", agree: "🎩 La convocation du maire (la fête)", fete: "🎉 La fête (le signal)", inaug: "⚓ Fête finie, le navire à l'ancre", done: "🏅 Quête terminée, la médaille" }[k] || k),
      stepTip: () => "",
      op: (o) => ({ reset: "↺ Tout effacer", appt: "🎩 Rendez-vous tout de suite", unslam: "🚪 Lui faire oublier la porte claquée", feteNow: "🎉 Dans 25 s", feteVote: "🗳 Au vote du nom", feteName1: "🤪 Forcer un nom ridicule", feteKeepSink: "⛈ Garder le nom : il coule", feteKeepPass: "🌤 Garder le nom : il tient", feteDepart: "⛵ Au départ", feteReset: "↺ Rejouer du début" }[o] || STAR_DEV_EN.op(o)),
      scene: (x) => ({ warn: "🎬 L'annonce", fall: "🎬 Les huit impacts à la ferme", townFall: "🎬 Le météore de Valley Town" }[x] || x),
    },
    devMenuTitle: "🛠️ Menu développeur",
    /* ZIP 398 — le menu s'ouvre pour tous : un forçage de terre change le
       monde de TOUT LE MONDE, et le bandeau permanent du 392 ne dit pas QUI
       l'a changé. Sans ces deux lignes de chat, un joueur voit la terre
       basculer sans explication et croit à un bug de rotation. */
    devWorldChat: (qui, terre) => `${qui} a forcé le passage vers ${terre}.`,
    devRotationChat: (qui) => `${qui} a rétabli la rotation normale du passage.`,
    devWorldSection: "Terre du passage",
    devWorldNatural: (name, day) => `Sans forçage, le passage mènerait aujourd'hui (jour ${day}) à : ${name}.`,
    // --- Zip 392 : panneau de notifications repliable ---
    notifPanelLabel: (n) => n > 1 ? `${n} notifications. Survole pour les voir, clique pour les garder ouvertes.` : "1 notification. Survole pour la voir, clique pour la garder ouverte.",
    // 2026-12-27 — couper ce qui défile (bouton 💬 et roue ⚙️)
    avisCouper: "Couper les messages défilants. Les réponses à tes gestes restent.",
    avisRendre: "Rendre les messages défilants",
    /* 2026-12-30 — la fenêtre des paramètres (ParamMenu.js) : un nom, une phrase. */
    reglages: {
      titre: "Paramètres", fermer: "Fermer", defaut: "↺ Remettre les réglages d'origine", onglets: [["son", "🔊 Son"], ["image", "🖥️ Image"], ["jeu", "🌾 Jeu"], ["touches", "🎮 Commandes"]],
      son: { t: "Sons du jeu", d: "Pas, cloches, eau, orgue, orages." }, volume: { t: "Volume des sons", d: "La musique d'ambiance n'est pas concernée." }, musique: { t: "Musique d'ambiance", d: "En fond, doucement, pendant la partie." }, morceau: { t: "En ce moment", foret: "Une pause en forêt", suivant: "⏭ Suivant" },
      q3d: { t: "Qualité de la 3D", d: "Légère si l'image saccade ou si l'appareil chauffe.", c: { auto: "Automatique", legere: "Légère", haute: "Haute" } }, ips: { t: "Fluidité de la 3D", d: "30 images par seconde ménagent la batterie.", toutes: "Maximale", trente: "30 images/s" },
      eclairs: { t: "Éclairs pendant l'orage", d: "Doux : le tonnerre reste, l'écran ne clignote presque plus.", c: { francs: "Francs", doux: "Doux" } }, compteur: { t: "Compteur d'images", d: "Les images par seconde, en haut, partout, 3D comprise.", lu: (n, pire, palier) => `${n} images/s · la plus lente ${pire} ms${palier ? ` · allégé ${palier}` : ""}` }, plein: { t: "Plein écran", d: "Échap pour en sortir." },
      zoom: { t: "Distance de vue", d: "À la ferme et en ville. Aussi à la molette.", normal: "Normale" }, noms: { t: "Noms au-dessus des têtes", d: "Joueurs : sans ceux des habitants.", c: { tous: "Tous", joueurs: "Joueurs", aucun: "Aucun" } }, avis: { t: "Messages défilants", d: "Les annonces de la ferme. Les réponses à tes gestes restent toujours." },
      main: { t: "Côté de la manette", d: "À droite, les boutons d'action passent à gauche.", c: { gauche: "Gauche", droite: "Droite" } }, boutons: { t: "Taille des commandes", d: "", c: { normaux: "Normale", grands: "Grande" } },
      touches: [["Se déplacer", [[["Z", "Q", "S", "D"], "Marcher (ou les flèches)"], [["Maj"], "Courir"], [["Espace"], "Agir, sauter"], [["F"], "Monter à cheval, en descendre"]]], ["Agir", [[["E"], "Entrer, parler, ouvrir"], [["1", "…", "5"], "Choisir un outil"], [["R"], "Tourner ou changer ce qu'on tient"], [["V"], "Voir par ses yeux, dans les lieux en 3D"]]], ["Regarder", [[["M"], "Carte"], [["L"], "Où suis-je ?"], [["+", "−"], "Zoomer, dézoomer"], [["0"], "Zoom normal"]]], ["Parler", [[["T"], "Écrire un message"], [["Échap"], "Fermer une fenêtre"]]]],
    },
    vue3dTrente: (v) => "🎞️ Images de la 3D : " + (v ? "30 par seconde" : "toutes"),
    vue3dReglage: (v) => "👁️ Vue en 3D : " + ({ auto: "automatique", legere: "légère", haute: "haute" })[v],
    devHealSection: "Blessure",
    devHealNone: "Tu n'es pas blessé.",
    devHealRemaining: (mn) => mn > 1 ? `Repos forcé : encore ${mn} minutes.` : "Repos forcé : moins d'une minute.",
    devHealBtn: "Me soigner",
    devHealToast: "🛠️ Blessure soignée.",
    devTeleportName: (k) => ({
      dansCloches: "🔔 La chambre des cloches", dansCrypte: "🕯️ La crypte", dansSalon: "💇 Chez Froufrou", dansGarfield: "👗 Maison Garfield, avec Leo", dansGarfieldCarla: "👗 Maison Garfield, avec Carla", dansEtage: "🏊 L'étage", dansToit: "🏊 Le toit", dansSerre: "🌴 La serre",
      farm: "🏠 La ferme",
      passage: "🌑 Devant le passage",
      town: "🚉 Valley Town — la gare",
      townPlaza: "⛲ Valley Town — la place",           // zip 425
      townPool: "🏊 Valley Town — la piscine",
      townBains: "🏊 Valley Town — dans la piscine",
      townMairie: "🏛️ Valley Town — dans l'hôtel de ville",
      townNef: "⛪ Valley Town — dans la cathédrale",
      townPark: "🛹 Valley Town — le skatepark (entrée est)",            // 2026-10-12
      townPlaceEast: "🏗️ Valley Town — l'allée de l'est (le chantier)",
      townCourt: "⚖️ Valley Town — le tribunal",
      townHall: "🏛️ Valley Town — l'hôtel de ville (perron)",
      townBoulo: "🎯 Valley Town — le boulodrome",
      townChurch: "⛪ Valley Town — l'église (parvis)",   // 2026-09-20 : le sprite bitmap n'avait aucun arrêt direct
      townBelvedere: "🔭 Valley Town — le belvédère",
      townBoutique: "👗 Valley Town — la Haute-Ville",   // zip 427
      townSalon: "💈 Valley Town — le salon de coiffure",   // 2026-10-21
      townMarket: "🎪 Valley Town — le champ de foire",   // zip 426
      townLake: "🏞️ Valley Town — le fleuve et le ponton",
      townPasse: "⛵ Valley Town — la passe (sortie vers la mer)",
      townPond: "🦆 Valley Town — l'étang du parc",
      townHouses: "🏘️ Valley Town — les maisons de la vieille ville",
      townRuin: "🏚️ Valley Town — la maison hantée",
      townCrater: "☄️ Valley Town — le cratère",   // 446 : on ne refait pas un décor qu'on met une minute à atteindre
      court: "⚖️ Tribunal — le hall",
      courtUpper: "🗂️ Tribunal — l'étage",
      courtBasement: "🔒 Tribunal — le sous-sol",
      hall: "🏛️ Mairie — le hall",                     // zip 442 (le bâtiment est ouvert depuis le 438)
      hallUpper: "📜 Mairie — l'étage",
      church: "⛪ Église — la nef",                      // zip 442 (ouverte au 441)
      churchLoft: "🎹 Église — la tribune d'orgue",
      /* ⚠️ ZIP 444 — LE BEFFROI. Sans cette ligne, le bouton s'affichait
         « churchTower » : le `|| k` de repli ne PLANTE pas, il montre la clé. Un
         libellé manquant est donc invisible à la relecture et parfaitement
         visible à l'écran — vu en jouant, comme il se doit. */
      churchTower: "🔔 Église — le beffroi",
      world: "🌀 La terre en cours",
      bridge: "🌉 Le pied du pont",
      rescue: "🎣 Le point de sauvetage (halage)", // 2026-09-04 : évite la traversée depuis EVIL_SPAWN, voir §10 de CLAUDE.md
    }[k] || k),
    devWorldForcedToast: (name) => `🛠️ Le passage mène maintenant à : ${name}.`,
    devWorldRotationToast: "🛠️ Rotation rétablie : le passage suit de nouveau le jour de jeu.",
    devTeleportToast: (name) => `🛠️ Téléportation : ${name}.`,
    devBanner: (name) => `Terre forcée : ${name}`,
    /* 2026-11-07 — audit M9 : quand c'est la QUÊTE qui garde le passage ouvert, le rappel ne porte plus la pastille du menu dev. */
    questWorldBanner: (name) => `🌀 Le passage reste ouvert sur : ${name}`,
    questWorldTitle: "Les étoiles ont besoin de ce monde : le passage y reste ouvert tant que la quête en a besoin.",
    devBannerTitle: "Le menu développeur force le monde (passage, saison). N'importe quel joueur peut rétablir la rotation normale avec Cmd/Ctrl+Shift+X.",
    devBannerSeason: (s) => `Saison forcée : ${s}`,   // 2026-10-12 (soir) : la saison forcée a son rappel, comme la terre
    passageLootToast: (gold) => `✨ +${gold} or !`,
    passagePetToast: (name) => `🐾 Vous avez apprivoisé un(e) ${name} !`,
    mazePrizeToast: (gold) => `🏆 Prix du labyrinthe : +${gold} or !`,
    candySpeedToast: "🍬 Bonbon vitesse : +50 % pendant 1 min !",
    sleepInHouseToast: "🛏️ Bonne nuit à Valley Town.",
    townHouseStyleChangeBtn: (n, total) => `Façade : ${n} / ${total} (R pour changer)`,
    townHouseStyleOnly: "Une seule façade de cette taille pour l'instant — d'autres arrivent.",
    meetAtHallBtn: "Rejoindre à la mairie",
    seasonRotate: (name) => `🌦️ Nouvelle saison : ${name}.`,
    // --- Zip 236 : sac personnel ---
    bagBtn: "Sac",
    bagTitle: "Mon sac",
    bagPetsTitle: (n, max) => `Compagnons (${n} / ${max})`,
    bagNoPets: "Aucun compagnon pour l'instant. Attrape-en un dans le passage sombre !",
    bagDecorTitle: "Décorations",
    bagNoDecor: "Aucune décoration. Les visiteurs en offrent après un deal.",
    bagDecorHint: "Équipe l'outil main (8) pour les poser à la ferme ou en ville.",
    bagReleaseBtn: "Relâcher",
    bagReleasedToast: (name) => `👋 ${name} retourne à la vie sauvage.`,
    bagPetsFull: (max) => `Sac plein (${max} compagnons). Relâches-en un pour en attraper un autre.`,
    // Zip 368 : sac (C.MAX_PETS) et balade (C.MAX_PETS_WALKING) sont deux
    // plafonds distincts — un compagnon rangé reste à toi, il ne te suit plus.
    bagPetsWalkingLine: (n, max) => `En balade : ${n} / ${max}. Les autres t'attendent dans le sac.`,
    bagPetWalking: "En balade",
    bagPetStowed: "Dans le sac",
    bagWalkBtn: "Sortir",
    bagStowBtn: "Ranger",
    bagWalkFull: (max) => `Déjà ${max} compagnons en balade. Ranges-en un pour en sortir un autre.`,
    bagHealTitle: "Soins",
    bagSalveRow: (n) => `Baume d'immunité × ${n}`,
    bagSalveSub: "À utiliser avant d'entrer dans le passage sombre.",
    bagHealKitRow: (n) => `Pansements × ${n}`,
    bagHealKitSub: "Pour soigner un autre joueur blessé.",
    bagEnergyTitle: "Énergie",
    bagEnergyRow: (e, max) => `${e} / ${max}`,
    bagSleepHint: "Dors chez toi (ferme ou Valley Town, touche E) pour recharger sans acheter de snacks.",
    petCaughtToast: (name) => `🐾 ${name} rejoint ton sac !`,
    // --- Zip 237 : troc + pets communs ---
    giftUseful: (n, item) => `${n} ${item}`,
    swapTitle: (name) => `${name} propose un troc`,
    swapWantLabel: "Il/elle veut :",
    swapGiveLabel: "En échange :",
    swapAcceptBtn: "Troquer",
    swapNotEnough: "Tu n'as pas assez de marchandise pour ce troc.",
    swapDone: (name, give) => `Troc conclu avec ${name} : tu reçois ${give} !`,
    notifSwap: "propose un troc",
    swapPocket: (have, n) => `${have} / ${n} en poche`,
    /* ---- Zip 388 : fleurs en pots, vente de décos, familiers vivants ---- */
    // Vente d'une décoration (Guillaume : « sell with confirmation »).
    decorUnitPrice: (or) => `Revente : ${or} or pièce`,
    decorSellOne: "Vendre 1",
    decorSellAll: (n) => `Vendre les ${n}`,
    decorSellTitle: "Vendre une décoration",
    decorSellSub: (nom, n, total) => `Vendre ${n} × ${nom} pour ${total} or ?`,
    decorSellWarn: "Les décorations sont des cadeaux : elles ne se rachètent pas.",
    decorSellConfirm: "Vendre",
    decorSoldToast: (n, nom, or) => `💰 ${n} × ${nom} vendu${n > 1 ? "s" : ""} pour ${or} or.`,
    bagDecorSellHint: (n) => `${n} décoration${n > 1 ? "s" : ""} en sac. Vends celles qui s'accumulent — l'or va à la cagnotte commune.`,
    cancelBtn: "Annuler",
    // Familier proposé par un visiteur.
    petOfferTitle: "Un visiteur t'offre un compagnon",
    petOfferSub: (nom) => `On te propose ${nom}. À toi de voir.`,
    petOfferHint: (rel) => `Seuls les visiteurs devenus des amis (${rel} points d'amitié) confient un animal.`,
    petOfferAccept: "Accepter",
    // Relâcher un familier.
    petReleaseTitle: "Relâcher ce compagnon ?",
    petReleaseSub: (nom) => `${nom} repartira vivre dans la nature.`,
    petReleaseWarn: "C'est définitif : il ne reviendra pas.",
    petReleaseConfirm: "Relâcher",
    // Boutons de balade.
    bagWalkAllBtn: "Tous en balade",
    bagStowAllBtn: "Tous au sac",
    bagWalkFullBtn: (max) => `Déjà ${max} dehors`,
    // Zip 427 — les invites des nouveaux lieux de Valley Town.
    mapTownBoutique: "Maison Garfield",
    mapTownSalon: "Salon",
    devResidentsBtn: (n) => `${n} résidents`,
    devResidentsChat: (who, n) => `🛠️ ${who} a installé des résidents : la ferme en compte ${n}.`,
    devMoneySection: "Argent",
    devMoneyBtn: (n) => `+${n} or`,
    devMoneyChat: (who, n) => `🛠️ ${who} s'est attribué ${n} or.`,
    devParkForce: "🛹 Park chez moi",
    devParkMount: (k) => ({ skate: "🛹 Skate", roller: "🛼 Rollers", scooter: "🛴 Trottinette", bmx: "🚲 BMX" }[k] || "🚶 Sans monture"),
    devChantierType: (t) => (t === "demontage" ? "🔨 Démontage (début de l'été)" : "🏗️ Montage (début du printemps)"),
    devChantierStop: "⏹ Arrêter le chantier",
    devChantierClock: (m) => `${14 + Math.floor(m / 60)} h ${String(Math.floor(m % 60)).padStart(2, "0")}`,
    devChantierSpeed: (v) => (v ? `×${v}` : "⏸ Figé"),
    // 2026-10-12 (soir) : quatre états — « live » en cours, « done » fini mais gardé (le résultat reste à la place), « park » park chez soi, « season » rien d'essayé.
    devChantierNow: (kind, clock, type, v) => kind === "live" ? `En cours : ${clock}, ${type === "demontage" ? "démontage" : "montage"}, ${v ? "×" + v : "figé"}.`
      : kind === "done" ? `Chantier d'essai terminé : la place garde son résultat (${type === "demontage" ? "la place vide" : "le park"}). « Arrêter le chantier » la rend à sa saison.`
      : kind === "park" ? "Park chez moi : la place montre le park, quelle que soit la saison."
      : "Aucun essai : la place suit sa saison.",
    devPlaceNatural: (kind, clock, type) => `Sans essai ni saison forcée (heure réelle), la place porte maintenant : ${({ winter: "la patinoire", park: "le skatepark", market: "la place vide" })[kind] || `le chantier de ${type === "demontage" ? "démontage" : "montage"}, ${clock}`}.`,
    devParkSettleToast: "🛠️ La place a changé sous tes pieds : te voilà dans l'allée de l'est.",
    // 2026-10-12 (soir) — la rotation normale, en tête du menu : ce qui est forcé, et le bouton qui rend tout.
    devResetChat: (who) => `${who} a tout remis en rotation normale (terre, saison, météo).`,   // sans « 🛠️ » : `broadcastChat` pose déjà l'icône
    devResetToast: "🛠️ Tout est revenu à la rotation normale.",
    devOffSnow: "❄️ Neige imposée",
    devConcertSection: "🎻 Concert à la cathédrale", devConcertDe: { annonce: "dès l’annonce (3 min avant)", portes: "à l’ouverture des portes", musique: "10 s avant la musique", bravo: "à la dernière note" }, devConcertStop: "Arrêter l’essai", devOffConcert: "🎻 Concert à l’essai",
    devOffPerf: "⚙️ Qualité figée",
    devPerfHint: "Le jeu s'allège seul sur une machine qui rame : palier 1, plus d'ombres portées du soleil ; palier 2, plus de reflets dans l'eau. Ici on force un palier pour voir ce que verrait une machine lente ; « Mesure » rend la main à la mesure. Le compteur (images par seconde, ms, palier) s'affiche en haut à gauche.",
    devPerfBtn: (t) => (t == null ? "🔄 Mesure (auto)" : ["⚙️ Palier 0 : plein", "⚙️ Palier 1 : sans ombres du soleil", "⚙️ Palier 2 : sans ombres ni reflets"][t]),
    devPerfShow: "📈 Compteur i/s",
    devWeatherBtn: (k) => ({ clear: "☀️ Beau", overcast: "☁️ Couvert", windy: "🌬️ Coup de vent", shower: "🌦️ Averse", giboulee: "🌦️ Giboulées", rain: "🌧️ Pluie", storm: "⛈️ Orage", dryStorm: "🌩️ Orage sec", hail: "🧊 Grêle", snowLight: "🌨️ Neige fine", snow: "🌨️ Neige", snowHeavy: "❄️ Tempête de neige" }[k] || "🔄 Rotation"),
    devSeasonBtn: (k) => ({ spring: "🌸 Printemps", summer: "☀️ Été", autumn: "🍂 Automne", winter: "❄️ Hiver" }[k] || "🔄 Saison réelle"),
    devWeatherChat: (who, k) => k ? `🛠️ ${who} a commandé la météo du jour : ${({ clear: "beau temps", overcast: "ciel couvert", windy: "coup de vent", shower: "averse", giboulee: "giboulées", rain: "pluie", storm: "orage", dryStorm: "orage sec", hail: "grêle", snowLight: "neige fine", snow: "neige", snowHeavy: "tempête de neige" })[k]}.` : `🛠️ ${who} a rendu la météo à sa rotation.`,
    devSeasonChat: (who, k) => k ? `🛠️ ${who} a forcé la saison : ${({ spring: "printemps", summer: "été", autumn: "automne", winter: "hiver" })[k]}.` : `🛠️ ${who} a rétabli la vraie saison.`,
    // 2026-10-05 — l'avancée de la saison, forcée pour tout le monde (meteo.js § 0 bis).
    devSeasonP: (v) => (v == null ? "📅 Avancée réelle" : `📅 Saison à ${Math.round(v * 100)} %`),
    devSeasonPChat: (who, v) => v == null ? `🛠️ ${who} a rétabli la vraie avancée de la saison.` : `🛠️ ${who} a placé la saison à ${Math.round(v * 100)} %.`,
    // 2026-10-31 — le dessin des personnages, PARTAGÉ (l'ancien « ✨ Personnages fins » de ⚙️, qui ne valait que pour un appareil).
    devPersoBtn: (v) => (v === "simple" ? "✏️ Simple" : v === "detaille" ? "✨ Détaillé" : "🧱 Ancien"),
    devPersoChat: (who, v) => `${who} a passé les personnages au dessin ${v === "simple" ? "simple" : v === "detaille" ? "détaillé" : "ancien"}.`,   // sans « 🛠️ » : `broadcastChat` pose déjà l'icône
    // 2026-10-31 — LE BOULODROME, LOT 3 : jouer (`BouloHud.js`, `bouloJeu.js`).
    bouloPiste: (k) => (k === "b" ? "la piste du platane" : "la piste de la mairie"),
    bouloFmt: (m) => (m === "trois" ? "à trois, chacun pour soi" : m === "solo" ? "entraînement" : m === "dbl" ? "doublette" : "tête-à-tête"),
    bouloPts: (n) => `${n} points`,
    bouloPromptOpen: "E : ouvrir une partie de boules",
    bouloPromptJoin: (name) => `E : rejoindre la partie ${deNom(name)}`,
    bouloOpenTitle: (piste) => `Une partie sur ${piste}`,
    bouloOpenHint: (n) => `Les autres joueurs en ville la verront et la rejoindront par E au bord de la piste (${n} joueurs).`,
    bouloSoloHint: "Seul sur la piste : le cochonnet, tes trois boules, et la mène suivante repart d'où il est. Pas de points, ta meilleure distance.",
    bouloOpenBtn: "Ouvrir la partie", bouloSoloBtn: "S'entraîner", bouloCancel: "Annuler", bouloLeave: "Quitter", bouloGo: "Lancer la partie",
    bouloLobby: (name, fmt, cible) => `La partie ${deNom(name)} — ${fmt}, en ${cible}`,
    bouloSlotFree: "en attente…", bouloWaitOthers: "On attend les autres joueurs.", bouloReady: "Tout le monde est là.",
    bouloWaitOwner: (name) => `${name} lancera la partie.`,
    bouloInvite: (name, fmt, piste) => `${name} ouvre une partie de boules (${fmt}) sur ${piste} : E au bord de la piste pour jouer.`,
    bouloSolo: "Entraînement", bouloMene: (n) => `Mène ${n}`, bouloBest: (cm) => `meilleure boule : ${cm} cm`,
    bouloCoin: (name) => `🪙 Pile ou face : ${name} commence.`,
    bouloYourTurn: "À toi de jouer.", bouloYourBut: "À toi : lance le cochonnet.", bouloYourPlacer: "Trois essais manqués : pose le cochonnet à la main.",
    bouloTurnOf: (name, phase) => (phase === "but" ? `${name} lance le cochonnet.` : phase === "placer" ? `${name} pose le cochonnet.` : `Au tour de ${name}.`),
    bouloGeste: (g) => ({ roulette: "Roulette", demi: "Demi-portée", plombee: "Plombée", tir: "Tir" }[g] || g),
    bouloStepGeste: "Choisis ton geste (1 à 4).", bouloStepDonnee: "Vise : promène le pointeur sur la piste et clique (ou flèches, puis Entrée).",
    bouloStepPlacer: "Clique où poser le cochonnet.", bouloStepJauge: "Le point de chute va et vient sur son rail : clique (ou Espace) quand il passe dans l'anneau doré.",
    bouloVerdict: { pile: "Pile !", bien: "Bien", court: "Court", long: "Long", tropCourt: "Trop court", tropLong: "Trop long" }, bouloBack: "Retour (Échap)",
    bouloWins: (name, a, b) => `${name} ${name.includes(" & ") ? "gagnent" : "gagne"}, ${a} à ${b}.`, bouloFanny: "Fanny !",   // lot 4 : une équipe de doublette gagne au pluriel
    bouloRevanche: "Revanche", bouloClose: "Fermer la partie", bouloAbandon: "Abandonner", bouloAbandonSure: "Abandonner (sans vainqueur)", bouloStopSolo: "Arrêter",
    bouloPause: (names, min) => `En pause : ${names} a quitté la ville (encore ${min} min).`,
    bouloClosable: (names) => `${names} n'est pas revenu : la partie peut être close, sans vainqueur.`,
    bouloNoPiste: "Il n'y a pas de piste ici.", bouloAlready: "Tu joues déjà une partie de boules.", bouloBusy: "Cette piste est prise.",
    bouloNotOpen: "Cette partie n'attend plus de joueur.", bouloFull: "La partie est complète.", bouloNotIn: "Tu n'es pas dans cette partie.",
    bouloNotOwner: "Seul celui qui a ouvert la partie peut la lancer.", bouloWaiting: "Il manque encore des joueurs.", bouloPaused: "La partie est en pause.",
    bouloRefused: "Ce lancer n'est pas passé : la partie a changé entre-temps. Rejoue.", bouloSnow: "Le boulodrome est fermé sous la neige.",
    // 2026-11-01 — LE BOULODROME, LOT 4 : les habitants boulistes (`boulistes.js`, `bouloBot.js`). Leurs répliques : sa note,
    // « comiques, et même en anglais, avec des expressions du sud de la France » ({v} : tes victoires contre lui, {d} : tes défaites).
    bouloPromptDefi: (name) => `E : défier ${name}`,
    bouloValider: "Valider (Entrée)",
    bouloDec: ",",   // lot 5 : le séparateur décimal des cotes de la mesure (« 12,4 cm »)
    bouloEgalite: "égalité",
    bouloStepDonneeTouch: "Vise : touche la piste où la boule doit tomber, puis touche encore au même endroit (ou Valider).",
    bouloDefiTitle: (name) => `Une partie contre ${name} ?`,
    bouloDefiBilan: (name, v, d) => (v + d === 0 ? `Tu n'as encore jamais joué contre ${name}.` : `Contre ${name} : ${v} victoire${v > 1 ? "s" : ""}, ${d} défaite${d > 1 ? "s" : ""}.`),
    bouloDefiPrime: (n) => `Prime à la victoire : ${n} or (la première de la journée contre chacun).`,
    bouloDefiPrimeDone: "Prime déjà touchée aujourd'hui contre ce joueur-là : la gloire seulement.",
    bouloDefiTat: "Tête-à-tête",
    bouloDefiDbl: (a, b, c) => `Doublette : toi et ${a} contre ${b} et ${c}`,
    bouloDefiDblHint: "Un autre joueur peut prendre la place de ton partenaire avant le départ (E au bord de la piste).",
    bouloDefiBtn: "Jouer",
    bouloDefiCede: (name) => `${name} et les autres finissent leur mène et arrivent.`,
    bouloHabBusy: (name) => `${name} finit d'abord sa partie.`,
    bouloHabGone: "Le club des boulistes est rentré.",
    bouloPrimeWon: (who, name, n) => `🏆 ${who} bat ${name} : +${n} or.`,
    bouloSpect: (piste) => `Tu regardes la partie sur ${piste} — lève-toi pour revenir.`,
    bouloBarks: {
      Fernand: {
        arrive: ["Bon. On joue ou on regarde pousser les arbres ?", "Le terrain est sec. Parfait.", "Allez, les boules ne vont pas se lancer toutes seules."],
        defi: ["Toi ? Contre moi ? Bon. Ne pleure pas après.", "Une partie ? D'accord. Mais je ne fais pas de cadeau.", "Té, un amateur. Installe-toi."],
        bilan0: ["Jamais joué contre toi. Voyons ce que tu as dans le bras.", "Un nouveau. Je prends des notes."],
        bilanJ: ["{v} à {d} pour toi. Ça ne durera pas.", "Tu mènes {v} à {d}. Profites-en, petit."],
        bilanH: ["{d} à {v} pour moi. On continue la leçon ?", "Je mène {d} à {v}. Tu reviens pour la suite ?"],
        carreau: ["Carreau. Comme au cadastre : au millimètre.", "Té, vé ! Carreau sec.", "Et voilà le travail."],
        subit: ["Peuchère… Ma plus belle boule.", "Hum. Coup de chance.", "Ça m'escagasse, ça."],
        colle: ["Douze centimètres. Je l'ai à l'œil.", "Elle est au bouchon. Suivant.", "Mesure si tu veux. C'est à moi."],
        rate: ["Boudu… C'est le soleil.", "Le terrain est bosselé, là. Je l'avais dit à la mairie.", "On ne commente pas."],
        mene: ["Et de trois. On compte, on ne discute pas.", "Ça, c'est de la pétanque."],
        gagne: ["Bonne partie. Reviens quand tu veux perdre encore.", "Pas mal, petit. Pas assez, mais pas mal."],
        perd: ["Bon. Bien joué. C'est ma tournée.", "Fan de chichourle… Tu m'as eu. Tiens, ta prime."],
        fanny: ["Fanny ! Va embrasser la Fanny, et sans rechigner.", "Pas un point… Bonne mère, la honte du quartier."],
        beau: ["Pas mal. Pour un amateur.", "Hm. Joli."],
        depart: ["Bon, il fait nuit. À demain, et révisez.", "Je rentre. La soupe ne m'attendra pas."],
        cede: ["On finit la mène et on arrive. Patience, jeunesse.", "Deux minutes, on termine ici."],
        mesure: ["Pas besoin de mètre, elle est à moi. … Bon, mesure, va.", "On mesure. Au millimètre, comme au cadastre."],
      },
      Mireille: {
        arrive: ["Bonjour bonjour ! Qui marque les points ? Moi, évidemment.", "J'ai apporté mon mètre. On ne sait jamais, avec Fernand."],
        defi: ["Avec plaisir ! Mais je compte, hein.", "Une partie ? Allez, et pas de triche : je vous vois."],
        bilan0: ["Notre première partie ! Je le note.", "Je ne te connais pas encore. Ça va changer."],
        bilanJ: ["{v} à {d} pour toi. C'est noté dans mon carnet.", "Tu mènes {v} à {d}. Plus pour longtemps."],
        bilanH: ["{d} à {v} pour moi. Je te rappelle le score ?", "Je mène {d} à {v}. Tu as révisé ?"],
        carreau: ["Carreau ! Vous avez vu ? Tout le monde a vu ?", "Et hop, à la place ! Comme on range une trousse."],
        subit: ["Oh, tu me la chasses ! Malpoli !", "Ma boule ! Je la mesurais encore…"],
        colle: ["Ah ! Celle-là, on ne la mesure même pas.", "Collée. Un point pour nous, pas de discussion."],
        rate: ["Bon. Celle-là, on dira que c'était pour voir.", "Ça arrive aux meilleurs. Rarement, mais ça arrive."],
        mene: ["Trois points ! Je les écris en rouge.", "Je compte : trois. Pas deux. Trois."],
        gagne: ["Bien joué quand même ! Reviens quand tu veux.", "Et c'est gagné ! Je souligne deux fois."],
        perd: ["Bravo ! Je ne conteste pas. Pour une fois.", "Battue à la régulière. Ou presque. Bravo !"],
        fanny: ["Fanny ! Oh, la pauvre… Il faut l'embrasser, c'est la tradition !"],
        beau: ["Oh, très jolie, celle-là !", "Belle boule, je l'admets."],
        depart: ["Allez, à demain ! Et j'ai tout noté.", "Bonne nuit ! Fernand, tu ramènes les boules ?"],
        cede: ["On finit cette mène et on vient, promis !", "Une minute ! Je compte les points et j'arrive."],
        mesure: ["Ah non, celle-là, on la mesure !", "Personne ne touche à rien : je sors mon mètre."],
      },
      Toinou: {
        arrive: ["Oh, il fait bon, hein ? Ça me rappelle le lac en 87…", "Salut la compagnie ! Je suis venu, mais je ne promets rien."],
        defi: ["Avec moi ? Oh, c'est gentil, ça ! Je fais de mon mieux.", "Une partie ? Volontiers ! Mais je vise comme je pêche, hein."],
        bilan0: ["On n'a jamais joué ensemble ! C'est une belle journée.", "Première fois ? Moi aussi, presque."],
        bilanJ: ["Tu mènes {v} à {d}. Pas étonnant, tu as la main !", "{v} à {d} pour toi… Je finirai par gagner, va."],
        bilanH: ["{d} à {v} pour moi ?! Ça alors, je ne savais pas.", "Je mène {d} à {v} ? Il faut le dire à Fernand !"],
        carreau: ["Carreau ?! Moi ? Boudu, il faut le raconter !", "Fan de chichourle, j'ai fait un carreau ! Personne ne va me croire."],
        subit: ["Elle est partie loin, celle-là. Comme mon brochet.", "Peuchère, elle n'a pas fait de vieux os."],
        colle: ["Oh, elle embrasse le bouchon ! Regarde ça !", "Collée ! Comme une ablette au fond de l'épuisette."],
        rate: ["Fan de chichourle, quelle cagade !", "Ah, celle-là, elle a voulu aller se baigner.", "Oups. C'est le vent. Il n'y a pas de vent ? C'est quand même le vent."],
        mene: ["Trois points ! Je crois que c'est la première fois de ma vie.", "On en a trois ! Ça s'arrose… à l'eau du puits."],
        gagne: ["J'ai gagné ?! Boudu ! Je le raconterai jusqu'à Noël.", "Gagné ! La chance du pêcheur, sûrement."],
        perd: ["Bravo, bravo ! C'était beau à voir.", "Tu m'as battu, mais j'ai passé un bon moment. Tiens, ta prime."],
        fanny: ["Fanny ! Pour une fois que ce n'est pas moi !"],
        beau: ["Oh, la belle boule ! Comme mon brochet de 87 !", "Bravo ! Ça, c'est joli !", "Té, regarde-moi ça, elle est au bouchon !"],
        depart: ["Bon, je rentre. Demain, je vous raconte le silure.", "Bonne nuit à tous ! Et méfiez-vous des galéjades."],
        cede: ["On arrive ! Le temps de finir et je suis là.", "Deux secondes, je ramasse et je viens !"],
        mesure: ["On mesure ? Moi je dis qu'elle y est !", "Ça se joue à un cheveu… ou à une écaille."],
      },
    },
    // AUDIT 2026-10 (FIX-004) — l'interrupteur du prototype de dallage civique haute résolution (solHD.js).
    rinkNoSkates: "⛸️ La bande vous arrête : chaussez des patins (chalet de la patinoire). Insistez pour entrer quand même… à vos risques.",
    rinkPrivate: "🏁 Patinoire privatisée : une course est en cours. On regarde depuis la bande !",
    rinkToast: (k, price) => ({
      rinkClosed: "⛸️ La patinoire n'ouvre qu'en hiver.", rinkBusy: "🏁 Une course occupe déjà la glace.", rinkNeedSkates: "⛸️ Chaussez d'abord des patins.",
      rinkFar: "⛸️ Approchez-vous de la patinoire.", rinkNoGold: `🏁 Il faut ${price} or dans la caisse pour privatiser la glace.`,
      rinkBooked: "🏁 Patinoire privatisée ! Les autres ont 30 secondes pour rejoindre la grille.", rinkTtBooked: "⏱️ Contre-la-montre : en piste, le départ approche !",
      rinkNotOpen: "🏁 Les inscriptions sont closes.", rinkFull: "🏁 La grille est complète (quatre patineurs).", rinkCancelled: `🏁 Course annulée, les ${price} or reviennent à la caisse.`,
      rinkSmoothFar: "🧊 Approchez-vous du comptoir du chalet pour demander la surfaceuse.", rinkSmoothBusy: "🏁 Une course occupe la glace : la surfaceuse attendra.",
      rinkSmoothRunning: "🧊 La surfaceuse est déjà sur la glace.", rinkSmoothClean: "🧊 La glace est déjà lisse : rien à refaire.",
      rinkBookWait: "🧊 La surfaceuse est encore sur la piste : réessayez dans un instant.",
    })[k] || "🏁",
    /* 2026-10-06 — L'USURE DE LA GLACE ET LA SURFACEUSE (`surfaceuse.js`). */
    iceLevelName: (lv) => ["Glace lisse", "Glace marquée", "Glace rayée", "Glace usée"][lv] || "",
    lakeFrozenToast: "🧊 Le lac du sud vient de geler : la rive est prise, sortez les patins !",
    iceShopTitle: "Entretien de la glace",
    iceShopHint: "La glace s'use avec les patineurs. Quand elle est abîmée, la surfaceuse la refait — c'est gratuit, à tout moment (sauf pendant une course).",
    iceShopAsk: "Demander la surfaceuse",
    iceShopRunning: (s) => `La surfaceuse est sur la glace… ${s} s`,
    iceShopBusy: "Une course occupe la glace.",
    iceSmoothStart: (s) => `🧊 La surfaceuse entre sur la glace — la patinoire sera lisse dans ${s} s.`,
    iceSmoothFast: "🏁 La glace vient d'être refaite pour la course.",
    iceWornToast: "🧊 La glace est usée : on peut demander la surfaceuse au comptoir du chalet.",
    raceLobbyTitle: (owner) => `Course de vitesse — organisée par ${owner}`,
    raceSlotBot: "un résident",
    raceLobbyStart: (s, laps) => `${laps} tours, sens inverse des aiguilles d'une montre · départ dans ${s} s`,
    raceJoin: "⛸️ Rejoindre la grille", raceGo: "🏁 Départ !", raceCancel: "Annuler la course", raceLeave: "Quitter",
    raceJoinWhy: (sk, near, full) => full ? "La grille est complète." : !sk ? "Il faut des patins (chalet de la patinoire)." : !near ? "Approchez-vous de la patinoire." : "",
    raceResults: "Résultats de la course", raceTtResults: "Contre-la-montre", raceNewRecord: "Nouveau record de la patinoire !",
    raceBot: "résident", raceDnf: "abandon", raceRecords: "Records", raceClose: "Fermer",
    raceOngoing: "Course en cours", raceLap: "Tour", racePlace: "Place", raceRecordShort: "record",
    raceOrd: (n) => (n === 1 ? "er" : "e"), raceLapN: (n) => `Tour ${n}`, raceGoWord: "PARTEZ !",
    raceLastLap: "DERNIER TOUR !", raceFinish: "ARRIVÉE !", raceDraft: "aspiration",
    raceShopTitle: "Privatiser la patinoire", raceShopBusy: "Une course occupe la glace — revenez tout à l'heure.",
    raceShopNeedSkates: "Louez d'abord des patins : on ne court pas en bottes.",
    raceShopHint: (laps, price) => `${laps} tours autour de l'îlot de plots. Course à quatre (des résidents complètent la grille) ou contre-la-montre contre le fantôme du record. ${price} or de la caisse.`,
    raceBookRace: "Organiser une course", raceBookTt: "Contre-la-montre",
    raceRecRace: "Records — course", raceRecTt: "Records — contre-la-montre", raceNoRecord: "aucun encore",
    // 2026-11-21 (nuit) — les ajouts de la nuit, un interrupteur chacun (`AJOUTS`, FermeGame.js)
    /* 2026-11-22 — LES SERVICES (services.js, docs/PROJETS.md §15) : trois boulistes, trois missions, chaque fin ouvre le contact suivant.
       Les noms viennent de boulistes.js (`BL.membre(id).nom`) : jamais recopiés ici. */
    services: {
      title: { affiche: "L'affiche du tournoi", borne: "La borne de 1987", soupe: "La soupe du vendredi", lampions: "Les lampions", jalons: "Les jalons", bouteille: "La bouteille à la mer" },
      place: { news: "le tableau de la place", station: "la gare de la ferme" },
      promptTalk: (n) => `E : parler à ${n}`,
      promptPost: "E : coller l'affiche du tournoi",
      promptDig: "E : dégager la borne (un coup de pelle)",
      promptVisit: { lampions: "E : allumer le lampion", jalons: "E : planter le jalon", bouteille: "E : repêcher la bouteille" },
      tooEarly: "Les lampions s'allument à la tombée du jour (18 h).",
      offer: {
        affiche: ["Le club fait un tournoi samedi !", "Une affiche au tableau de la place, une à la gare de ta ferme. Droites, hein."],
        borne: ["En 1987, j'ai planté une borne au bord de ta rivière, à trois pas de l'eau.", "Dégage-la et lis-moi son numéro. À deux, ça va deux fois plus vite."],
        soupe: ["Mes genoux ne descendent plus jusqu'au lac.", "Deux poissons de ta rivière, pour la soupe du vendredi ?"],
        lampions: ["Ce soir, on joue tard.", "Allume les trois lampions du boulodrome, à la tombée du jour ?"],
        jalons: ["La mairie refait le cadastre de ta ferme.", "Plante mes trois jalons dans ton pré, sur les cercles."],
        bouteille: ["Une bouteille flotte dans ta rivière depuis des jours.", "Repêche-la ? On ne sait jamais, avec les bouteilles."],
      },
      waiting: { affiche: "Une sur la place, une à ta gare.", borne: "Trois pas de l'eau. Pas quatre.", soupe: "Encore un poisson, et j'ai ma soupe.",
        lampions: "Trois lampions, à la tombée du jour.", jalons: "Trois jalons, sur les cercles du pré.", bouteille: "Elle flotte au bord de ta rivière." },
      thanks: {
        affiche: "Droites ? Je suppose. Merci !",
        borne: "Le 14 ! Je l'avais dit au maire.",
        soupe: "Ils sentent la rivière d'en haut. Josette disait que c'étaient les meilleurs.",
        lampions: "Regarde-moi ça… On jouerait toute la nuit.",
        jalons: "Alignés au centimètre. Je n'aurais pas fait mieux.",
        bouteille: "« Rentre vite, la soupe refroidit. » … C'est l'écriture de Josette.",
      },
      contact: {
        affiche: "Fernand cherche quelqu'un de patient : va le voir.",
        borne: "Toinou n'ose pas demander. Va le voir.",
        soupe: "Mireille te cherchait, je crois.",
        lampions: "Fernand a encore besoin de toi.",
        jalons: "Toinou a vu quelque chose dans ta rivière.",
        bouteille: "Garde les fleurs, petit : elle les aimait.",
      },
      accept: "J'y vais", later: "Plus tard", bye: "À bientôt", done: "C'est fait", drop: "Renoncer", defi: "Plutôt une partie ?",
      give: (n) => `Donner ${n} poisson${n > 1 ? "s" : ""}`,
      noFish: "Tu n'as pas de poisson sur toi — ta rivière en a.",
      notYet: "Pas encore.",
      reward: (gift, n) => `🎁 ${gift} (à poser chez toi) · ${n} or`,
      hud: "Service",
      obj: {
        post: (left, have, need) => `Coller les affiches : ${left} (${have}/${need})`,
        return: (g) => `Retourner voir ${g} au boulodrome (de 14 h à 22 h)`,
        dig: (have, need) => `Dégager la borne au bord de la rivière de la ferme, à trois pas de l'eau (${have}/${need})`,
        deliver: (have, need) => `Apporter deux poissons à Toinou, au boulodrome (${have}/${need})`,
        visit: {
          lampions: (have, need, early) => `Allumer les lampions du boulodrome${early ? ", à la tombée du jour" : ""} (${have}/${need})`,
          jalons: (have, need) => `Planter les jalons dans le pré de la ferme, sur les cercles (${have}/${need})`,
          bouteille: () => "Repêcher la bouteille dans la rivière de la ferme",
        },
      },
      chat: {
        accept: (who, g, t) => `${who} rend service à ${g} : « ${t} ».`,
        post: (who, place) => `${who} a collé une affiche sur ${place}.`,
        dug: (who) => `${who} a dégagé la borne de Fernand : « N° 14 — 1987 ».`,
        gave: (who, n) => `${who} donne ${n} poisson${n > 1 ? "s" : ""} à Toinou.`,
        visit: { lampions: (who) => `${who} allume un lampion au boulodrome.`, jalons: (who) => `${who} plante un jalon dans le pré.`, bouteille: (who) => `${who} repêche une bouteille dans la rivière !` },
        done: (g, n) => `Service rendu à ${g} : ${n} or à la caisse commune.`,
        gift: (g, who, item) => `${g} offre ${item} à ${who}.`,
        contact: (g, n) => `${g} vous envoie vers ${n}.`,
        drop: (who, t) => `${who} renonce à « ${t} » (pour l'instant).`,
      },
    },
    devPiscineAuto: "Selon le dossier signé", devPiscineZero: "0. La prairie", devPiscineAff: "Montrer l'affiche",
    devAjoutsHint: "Chaque ajout de cette nuit s'éteint d'un clic : éteint, il ne dessine rien et le jeu est celui d'avant. Retenu par machine ; rien ne part sur le réseau.",
    devAjoutNames: { garfieldVie: "🐈 Maison Garfield : les clients, les chamailleries de Carla et Leo, Bobine le chat", garfieldPratique: "🛍️ Maison Garfield : les clients commandent, essaient et achètent", garfieldFaux: "🙃 Maison Garfield : Leo se trompe parfois d'article", mairieJardin: "🐟 L'hôtel de ville : les carpes, le jet d'eau et le bruit de l'eau dans le jardin", maireCorps: "🧑‍⚖️ Les cinq maires sculptés, dans leur bureau (éteint : les anciens ; prend effet à la prochaine visite)", maireDecor: "🪑 Le bureau du maire refait à neuf (éteint : l'ancienne pièce ; prend effet à la prochaine visite)", salonVie: "💇 Le salon vit : les habitués sous les casques, Pompon le caniche", salonYeux: "🪞 Le salon par tes yeux, avec de vraies glaces (V)", mairieVie: "🏛️ La mairie vit : la ronde de l’huissier, les visiteurs sur les bancs", mairieSoleil: "🏛️ Le soleil (et la lune) par l’oculus de la mairie", mairieYeux: "🏛️ La mairie vue en 3D, sous la coupole (V)", concert: "🎻 Un soir sur trois, un concert à la cathédrale", nefOmbres: "🔦 La nuit dans la crypte : les ombres et les bruits", nefCrypte: "🕯️ La crypte sous la cathédrale (grille à gauche de l’horloge)", nefVie: "⛪ Un peu de vie : sœur Marthe fait sa ronde, des génuflexions, d’autres sœurs (rares)", concertPorteurs: "🎻 Concert : la troupe monte et range la scène elle-même", nefAgir: "⛪ Agir depuis la vue en 3D (E)", nefCloture: "⛪ Regarder de près la clôture du chœur (E)", nefStatues: "⛪ Les fiches des statues (E)", nefCloches: "⛪ La nouvelle chambre des cloches", nefMonde: "⛪ La vue 3D calculée d’où l’on est (V)", nefEffets: "⛪ Vue 3D : rayons, poussière, grain de la pierre, reflets", nefTour: "⛪ La visite de sœur Marthe", nefYeux: "⛪ La caméra lève les yeux quand on s’arrête", nefOrganiste: "⛪ Maître Aurélien répète à l’orgue", predict: "⚡ Gestes immédiats de l'invité (labourer, planter, couper… sans attendre l'hôte)", clouds: "☁️ Ombres des nuages", stepOff: "🛹 Descendre sur un plateau du park (pas de côté)", stemUp: "🛴 Potence de la trottinette redressée sur les parois", wetFacades: "🌧️ Façades mouillées sous la pluie", cranes: "🕊️ Grues cendrées en migration", cranesCall: "🔊 Le cri des grues (pas encore écouté)", homeFade: "🏠 Fondu au changement d'étage, chez soi", salonWash: "💈 Vitrines du salon blanchies pendant les travaux", mirrorWalk: "🪞 On marche sur place dans le miroir de la cabine", doorFlip: "🚪 Porte de la cuisine ouverte à droite (en rentrant chez soi)", persoSoigne: "✏️ Personnages soignés : frange de côté, bras détachés du buste", wardrobeFlat: "👗 Vêtements de la Maison Garfield en deux tons (trait simple)", breath: "😮‍💨 La buée du souffle quand il fait froid", dew: "💧 La rosée du matin et les chemins qu'on y laisse", umbrella: "☂️ Les parapluies sous la pluie", puddleRefl: "🪞 On se reflète dans les flaques", mist: "🌫️ La brume du matin sur la ferme", regards: "👀 On se regarde : face à face, vers qui parle, les habitants lèvent les yeux", services: "📜 Les services : les missions des boulistes (Mireille, Fernand, Toinou)", trainRide: "🚂 Le voyage en train entre la ferme et la ville (éteint : le fondu au noir d'avant)", poolFish: "Piscine : les poissons de l'étage", poolStars: "Piscine : les constellations", poolSpyglass: "Piscine : la longue-vue du toit", poolHorn: "Piscine : la barre et la corne", poolToast: "Piscine : trinquer au bar", poolParrots: "Piscine : les perroquets", poolWaves: "Piscine : les vagues", poolGym: "Piscine : la gym de Jean-Mi", poolVolley: "Piscine : le volley", poolCrane: "Piscine : le recul devant la grue", poolTour: "Piscine : la visite guidée", poolBal: "🌹 Piscine : le bal de la terrasse, ses soirées et son gramophone", poolPalets: "🥌 Piscine : le jeu de palets de la terrasse", poolDuel: "🏁 Piscine : les habitués qui vous défient (nage, plongeon)", poolFlex: "💪 Piscine : le solo « Flexing Pro Max » à la gym de Jean-Mi", poolZoom: "Piscine : recul de caméra selon le lieu", poolFriendsSeen: "Piscine : les amis en ville, vus de la longue-vue" },   // une entrée par clé de `AJOUTS` (tools/verify-nuages.mjs le tient)
    devSnowDepth: (v) => (v == null ? "🔄 Météo" : v === 0 ? "∅ Pas de neige" : `❄️ ${String(v).replace(".", ",")} cm`),
    devSnowTrees: (v) => (v == null ? "🌲 Arbres : météo" : ["🌳 Nus", "🌲 Légers", "🎄 Alourdis"][v]),
    devSnowClear: "🧹 Effacer les traces",
    devIce: (v) => (v == null ? "🧊 Étang : météo" : v === 0 ? "💧 Étang libre" : v < 1 ? "🧊 La glace prend" : v < 2 ? "🧊 Presque pris" : "🧊 Étang gelé"),
    devLake: (v) => (v == null ? "⛸️ Lac : météo" : v < 5.3 ? "🌊 Lac libre" : v < 5.8 ? "⛸️ La rive prise" : v < 6.3 ? "⛸️ Lac à moitié pris" : "⛸️ Lac gelé"),
    devFaunaCat: (i) => ["🐈 Le chat roux (marché)", "🐈‍⬛ Le chat noir (église)", "🐈 La tricolore (port)"][i],
    devFaunaNeedTown: "🛠️ Les chats vivent à Valley Town : prends d'abord le train.",
    devBuildHint: "Termine instantanément tout ce qui est en cours (lampadaires, épouvantails, moulin, chaudron, repousse d'herbe, cultures, production animale). Sert à tester une fonctionnalité sans attendre.",
    devBuildChat: (who, n) => n > 0 ? `🛠️ ${who} a terminé ${n} construction${n > 1 ? "s" : ""}/culture${n > 1 ? "s" : ""} en cours.` : `🛠️ ${who} a cherché des constructions en cours : il n'y en avait aucune.`,
    salonPlate: "OUVERTURE PROCHAINE",
    promptTownBoutique: "E : entrer à la Maison Garfield",
    promptTownBoutiqueShut: "E : local commercial (vide)",
    promptTownBoutiqueWorks: "E : Maison Garfield (en travaux)",
    promptTownBoutiqueOff: "E : Maison Garfield (fermée pour la nuit)",
    promptTownSalon: "E : entrer chez Froufrou",
    promptTownSalonShut: "E : salon de coiffure (vide)",
    promptTownSalonWorks: "E : salon de coiffure (en travaux)",
    promptTownSalonOff: "E : Chez Froufrou (fermé)",
    promptTownNews: "E : lire le tableau des nouvelles",
    promptTownBench: "E : s'asseoir",
    promptTownWish: "E : faire un vœu",
    promptTownKiosk: "E : écouter le kiosque",
    promptTownPier: "E : faire des ricochets",
    promptTownView: "E : regarder la vallée",

    /* ═══ ZIP 427 — LA VIE SOCIALE DE VALLEY TOWN ═══
       ⚠️ LES RÉPLIQUES SONT DES TABLEAUX, ET L'INDICE EST DÉRIVÉ D'UNE GRAINE
       PARTAGÉE (le rid + l'heure de début de l'activité, tous deux déjà connus
       des deux clients). Aucune phrase ne voyage sur le réseau — même astuce que
       les rembarrages de Carla à Leo depuis le 376, et pour la même raison : le
       quota. Corollaire : une réplique ne doit JAMAIS dépendre d'un état local
       (l'or du joueur, sa saison), sinon les deux écrans divergent. */
    townActLines: {
      sit: ["On est bien, ici.", "Cinq minutes. Juste cinq minutes.", "Les pieds, à mon âge...", "Il passe du monde, aujourd'hui.", "Je ne bougerai pas d'ici avant midi.", "On voit tout le monde passer, de ce banc."],
      fountain: ["L'eau est fraîche.", "On dit qu'elle exauce les vœux. On dit tant de choses.", "Elle coule depuis plus longtemps que nous tous.", "Petite, on y jetait des sous.", "Ne buvez pas dedans, on vous aura prévenu."],
      kiosk: ["Ils devraient jouer plus souvent.", "Ça me rappelle quelque chose.", "Un jour, je monterai là-dessus.", "Il y avait un orchestre, avant.", "Ça manque de musique, cette ville."],
      stall: ["Trop cher. Comme toujours.", "Vous n'auriez pas plus mûr ?", "Je prends les deux. Non, les trois.", "C'est la saison, pourtant.", "Revenez demain, ce sera meilleur."],
      well: ["Elle est bonne, celle-là.", "Il faudrait la curer, un de ces jours.", "On ne s'en sert plus vraiment.", "Attention, la margelle glisse."],
      grave: ["Salut à toi.", "On pense à vous, vous savez.", "Ça fait un an, déjà.", "Je passe tous les dimanches."],
      pier: ["Ça mord, par là ?", "Le lac est plat comme une assiette.", "J'aime venir ici quand il n'y a personne.", "Vous avez pris une canne au moins ?", "Le ponton grince plus qu'avant."],
      view: ["De là-haut, on voit la ferme.", "Toute la vallée. Rien que pour nous.", "Ça valait la montée.", "Par temps clair, on voit le clocher.", "Ne vous approchez pas trop du bord."],
      window: ["Je n'oserais jamais porter ça.", "Un jour. Un jour.", "Vous avez vu le PRIX ?", "Elle a dû coûter une fortune.", "Regardez, la même en bleu."],
      board: ["Tiens donc.", "Encore une réunion...", "Ah, ça, c'est nouveau.", "Ils changent l'affiche chaque semaine.", "Il y a une annonce pour vous, tiens."],
      statue: ["Il avait plus de cheveux que ça.", "On ne sait même plus qui c'était.", "On devrait la nettoyer.", "Les pigeons ne le respectent pas beaucoup."],
      pray: ["Un peu de calme.", "Merci pour la récolte.", "Chacun sa manière.", "Ça fait du bien, deux minutes."],
      // Zip 428 : les six quartiers rendus vivants (voir E.townSpots).
      shore: ["L'autre rive a l'air plus verte.", "Il y a des jours où je resterais là.", "Ça sent la vase et c'est très bien.", "On dirait que le niveau a baissé.", "Il y avait un bateau, avant."],
      pond: ["Les canards ont doublé cette année.", "L'eau est basse.", "Il paraît qu'il y a des carpes.", "Ne les nourrissez pas trop.", "Un héron vient parfois, le matin."],
      orchard: ["Elles seront mûres dans dix jours.", "Personne ne taille jamais celui-ci.", "Une par personne, c'est la règle.", "Ne prenez pas les vertes.", "Le propriétaire ferme un œil."],
      craft: ["Ça tape fort, là-dedans.", "Il travaille bien, ce garçon.", "J'aurais dû apprendre un métier comme ça.", "Ça fait un boucan, cet atelier.", "Il n'a jamais un jour de repos."],
      fair: ["C'est plus grand que dans mon souvenir.", "On monte les tréteaux jeudi.", "Il faudra revenir un jour de foire.", "Il faudra des bras pour tout monter.", "L'an dernier, il avait plu toute la journée."],
      flowers: ["Qui s'en occupe, au fait ?", "Elles tiennent bien, cette année.", "Ça sent bon jusqu'ici.", "Il paraît que c'est nouveau, cette année.", "Ne les cueillez pas, on vous regarde."],
      stroll: ["Bon.", "Par où, déjà ?", "Il fait bon.", "Encore trois rues.", "Je ne cherche rien de particulier.", "Un peu d'air, ça fait du bien."],
      talk: [],
    },
    // Zip 431 : lignes du dialogue interactif (touche Q, § résident en ville) —
    // séparées de townActLines (bulles ambiantes, hachées et synchronisées) car
    // celles-ci sont tirées au hasard LOCALEMENT, sans contrainte réseau : la
    // fiche n'est vue que par le joueur qui appuie sur Q, rien ne circule.
    townChatGreet: ["Tiens, bonjour !", "Ah, vous voilà.", "Belle journée pour se promener, non ?", "Ça faisait longtemps.", "Vous êtes de la ferme, c'est ça ?", "Qu'est-ce qui vous amène par ici ?", "Content de vous voir.", "On se connaît, je crois."],
    townChatGeneric: ["Rien de neuf par ici.", "La ville n'a pas beaucoup changé.", "Toujours la même routine.", "Vous devriez repasser un jour de marché.", "On fait aller, comme on peut.", "Il ne se passe jamais grand-chose ici, et c'est très bien comme ça."],
    /* Les rencontres. Trois tons, et c'est TOUTE l'architecture sociale : on
       n'a pas besoin d'un moteur de dialogue pour qu'une ville ait l'air
       habitée, on a besoin que deux personnes qui s'aiment ne se parlent pas
       comme deux personnes qui se détestent. */
    townMeetAlly: [
      "Ah, te voilà ! Tu descends aussi ?",
      "Je te cherchais, justement.",
      "On prend un verre avant le train ?",
      "Tiens, garde ça pour toi. Je t'en referai.",
    ],
    townMeetFoe: [
      "Tiens. Toi.",
      "Je passais. Je ne reste pas.",
      "On ne va pas remettre ça ici.",
      "C'est une grande ville. Prends l'autre trottoir.",
    ],
    townMeetNeutral: [
      "Beau temps pour descendre.",
      "Vous aussi, la ferme vous laisse souffler ?",
      "On se voit tous les jours et on ne se parle jamais.",
      "Vous avez vu la nouvelle boutique, là-haut ?",
    ],
    // Les invités : la famille des résidents, en visite.
    townGuestRel: {
      spouse: "conjoint(e)", son: "fils", daughter: "fille", brother: "frère", sister: "sœur",
      grandmother: "grand-mère", grandson: "petit-fils", cousin: "cousin", assistant: "assistant",
    },
    townGuestOf: (rel, who) => `${rel} de ${who}`,
    townGuestLines: [
      "C'est donc ça, Valley Town.",
      "On m'en avait parlé. C'est plus grand que je croyais.",
      "Attends-moi !",
      "Je peux monter les marches ? Dis, je peux ?",
      "Une journée sans traire une vache. Le luxe.",
    ],
    townTripChat: (n) => `🚂 ${n} descend passer un moment à Valley Town.`,
    townTripBackChat: (n) => `🚂 ${n} est rentré(e) de Valley Town.`,
    townTripGuestChat: (n, g) => `🚂 ${n} descend à Valley Town, accompagné(e) de ${g}.`,
    /* Le tableau des nouvelles : c'est lui qui rend l'architecture sociale
       LISIBLE. Sans lui, les affinités restent un fichier de constantes que
       personne ne voit jamais — ce qu'elles étaient jusqu'ici. */
    newsBoardTitle: "Tableau des nouvelles",
    /* 2026-10-04 — la gazette et les petites annonces (gazette.js). */
    gazette: {
      masthead: "La Gazette de Valley Town",
      dateLine: (day, season) => `Jour ${day} · ${season}`,
      head: {
        launch: ["Le Bateau des Étoiles a pris la mer", "Toute la ville était au port pour voir partir La Belle Étoile."],
        finale: ["Le port se prépare à une fête", "Le maire promet une inauguration dont on parlera longtemps."],
        wreck: ["Saccage au chantier naval", "On ignore encore qui s'en est pris à la coque. La mairie se réunit."],
        meteor: ["Un météore tombe près de la ville", "Les curieux se pressent autour du cratère encore chaud."],
        fallen: ["Pluie de pierres sur la vallée", "Des fermiers rapportent des trous fumants dans leurs champs."],
        warned: ["L'observatoire lance un avis", "Une pluie de pierres est attendue cette nuit ou la suivante. Rentrez les bêtes."],
        yardTaken: (who) => ["Le port ensablé va rouvrir", `La ferme de ${who || "nos voisins"} relève le vieux chantier naval.`],
        yardOffer: ["La mairie veut rouvrir le port", "Elle cherche une ferme pour relever le vieux chantier naval. Avis ci-dessous."],
        election: (k, name) => ["Jour d'élection", `${name} l'emporte et prend la mairie pour un nouveau mandat.`],
        newcomer: (n) => ["Une nouvelle tête à la ferme", `${n} vient de s'installer. Passez dire bonjour.`],
        piscineTerrain: ["Et si on faisait une piscine ?", "Le maire garde le terrain du nord-est pour les habitants. Il attend leur accord, à la mairie."],
        piscineAnnonce: ["Une piscine pour Valley Town", "Les habitants ont signé : la mairie ouvre le chantier au nord-est."],
        piscineOuverte: ["La piscine ouvre ses portes", "Le maire a coupé le ruban, puis glissé. L'eau est bonne."],
        filler0: ["Le champ de foire bat son plein", "Les marchands disent n'avoir jamais vu autant de citrouilles."],
        filler1: ["Les pigeons de la place en grève", "Ils réclament plus de miettes. La boulangerie n'a pas répondu."],
        filler2: ["Concours de la plus belle haie", "Le jury passera sans prévenir. Taillez droit."],
        filler3: ["La fontaine a été nettoyée", "On y a repêché quarante-deux pièces et un chapeau."],
        filler4: ["Le train arrive à l'heure", "Gustave tient à ce qu'on le sache."],
        filler5: ["Calme plat sur Valley Town", "Le meilleur jour pour une promenade au bord du lac."],
      },
      brief: {
        wxTomorrow: (k, part) => {
          const when = { morning: "le matin", afternoon: "l'après-midi", evening: "le soir", night: "la nuit" }[part] || "dans la journée";
          return "Demain : " + ({ overcast: "ciel gris", shower: "quelques averses", rain: "de la pluie", storm: "un orage", dryStorm: "un orage sec",
            hail: "de la grêle", snowLight: "quelques flocons", snow: "de la neige", snowHeavy: "une tempête de neige",
            giboulee: "des giboulées, entre deux éclaircies", windy: "un coup de vent" }[k] || "du temps changeant") + " " + when + ".";
        },
        piscine: (e, d) => !e ? "Terrain du nord-est : le maire attend l'avis des habitants." : `Piscine : ${["la fouille", "l'ossature", "les murs", "la façade", "les finitions"][e - 1]} en cours, ouverture dans ${d} jour${d > 1 ? "s" : ""}.`,
        wxFine: "Demain : grand beau, pas un nuage.",
        mayor: (name, next) => `À la mairie : ${name}. Prochaine élection le jour ${next}.`,
        voyage: "Eduardo est en mer. Ses cales reviendront pleines.",
        inTown: (n) => `${n} habitant${n > 1 ? "s" : ""} de la ferme flâne${n > 1 ? "nt" : ""} en ville aujourd'hui.`,
        candles: (n) => `${n} cierge${n > 1 ? "s" : ""} brûle${n > 1 ? "nt" : ""} à l'église.`,
        medal: (n) => n > 1 ? `La ferme porte la médaille du Bateau des Étoiles (achevé ${n} fois).` : "La ferme porte la médaille du Bateau des Étoiles.",
        ads: (n) => `${n} petite${n > 1 ? "s" : ""} annonce${n > 1 ? "s" : ""} aujourd'hui, ci-dessous.`,
      },
      adsTitle: "Petites annonces",
      adsNone: "Aucune annonce aujourd'hui. Repassez demain.",
      adGood: (key, n) => ({
        crop0: `${n} navet${n > 1 ? "s" : ""}`, crop1: `${n} pomme${n > 1 ? "s" : ""} de terre`, crop2: `${n} tomate${n > 1 ? "s" : ""}`,
        crop3: `${n} citrouille${n > 1 ? "s" : ""}`, egg: `${n} œuf${n > 1 ? "s" : ""}`, fish: `${n} poisson${n > 1 ? "s" : ""}`,
        wood: `${n} bûches`, stone: `${n} pierres`,
      }[key] || `${n} ×`),
      adWhy: (key, i) => {
        const P = {
          crop0: ["pour une soupe d'hiver", "pour ses lapins", "pour le marché de demain"],
          crop1: ["pour un gratin du dimanche", "pour la fête du quartier", "pour faire des frites"],
          crop2: ["pour une sauce", "pour ses conserves", "pour une salade de saison"],
          crop3: ["pour une tarte", "pour décorer sa porte", "pour le concours du plus gros"],
          egg: ["pour un gâteau", "pour des crêpes", "pour une omelette géante"],
          fish: ["pour le dîner de vendredi", "pour fumer au jardin", "pour son chat, qui insiste"],
          wood: ["pour réparer sa clôture", "pour l'hiver", "pour un banc neuf"],
          stone: ["pour un muret", "pour paver son allée", "pour caler sa brouette"],
        }[key] || ["pour une affaire à lui"];
        return P[i % P.length];
      },
      adLine: (name, good, why) => `${name} cherche ${good} ${why}.`,
      adReward: (g) => `Récompense : ${g} or`,
      adExpires: "Jusqu'à ce soir",
      adHave: (h, n) => `Dans ton sac : ${h}/${n}`,
      adDeliver: "Livrer",
      adTakenBy: (who) => `Honorée par ${who}`,
      adShort: "Il t'en manque.",
      adDoneChat: (who, name, good, g) => `${who} a livré ${good} à ${name} (+${g} or pour la ferme).`,
      adTakenToast: (who) => `Trop tard : ${who} l'a déjà honorée.`,
      adShortToast: "Il manque quelque chose dans ton sac.",
      sealed: "Avis officiel",
      society: "Carnet mondain",
    },
    newsBoardSub: "Place de Valley Town",
    newsBoardInTown: "En ville en ce moment",
    newsBoardNobody: "Personne en ville. La place est à vous.",
    newsBoardWith: (g) => `avec ${g}`,
    newsBoardTies: "On en dit quoi",
    newsBoardAlly: (a, b) => `${a} et ${b} sont inséparables.`,
    newsBoardFoe: (a, b) => `${a} et ${b} ne se saluent plus.`,
    newsBoardNoTies: "Rien à signaler. Pour l'instant.",
    newsBoardNotices: "Affiché ce mois-ci",
    newsBoardSalon: (st) => st === "neutre" ? "Salon de coiffure : ouverture prochaine, Haute-Ville. On attend le coiffeur."
      : st === "travaux" ? "Chez Froufrou : les travaux vont bon train (tout est rose)."
      : "Chez Froufrou : ouvert de 9 h à 19 h, relâche un jour sur sept. Haute coiffure, 5 000 or la séance.",
    newsBoardBoutique: "Maison Garfield : sur rendez-vous, Haute-Ville.",
    newsBoardBoutiqueSoon: "Maison Garfield : local loué. La propriétaire n'a pas encore emménagé.",
    newsBoardCourt: "Tribunal : services en cours d'installation.",
    newsBoardClose: "Fermer",
    // La boutique.
    boutiqueTitle: "Maison Garfield",
    boutiqueSub: "Haute-Ville — sur rendez-vous",
    boutiqueLockedToast: "🔒 Le local est vide. On dit qu'une certaine Carla Garfield l'aurait loué, mais elle vit encore ailleurs : faites-en une résidente de la vallée, et elle s'y installera.",
    boutiqueWorksToast: (d) => "🔨 Carla prépare sa boutique : les vitres sont passées au blanc. Ouverture " + (d <= 1 ? "demain" : "dans " + d + " jours") + ".",
    newsBoardBoutiqueWorks: (d) => "Maison Garfield : travaux en cours, ouverture " + (d <= 1 ? "demain" : "dans " + d + " jours") + ", Haute-Ville.",
    boutiqueSlotHat: "Chapeaux",
    boutiqueSlotScarf: "Écharpes",
    boutiqueSlotOutfit: "Tenues",
    boutiqueSlotTint: "Couleurs",
    boutiqueSlotSkin: "Teint",
    skinTitle: "Ma teinte de peau",
    skinSubFirst: "Choisis ta teinte. Ce premier choix est gratuit.",
    skinSub: (n, max) => n > 0 ? `Il te reste ${n} changement${n > 1 ? "s" : ""} sur ${max}, pas un de plus.` : "Plus aucun changement possible : ta teinte est définitive.",
    skinSubInvite: "Une nouveauté : tu peux maintenant choisir ta teinte de peau. Ce premier choix est gratuit, puis 2 changements seulement.",
    skinKeep: "Garder la mienne",
    skinLater: "Plus tard",
    skinNoMore: "Plus de changement de teinte possible.",
    skinWorn: "Actuelle",
    boutiqueBuy: "Acheter",
    boutiqueWear: "Porter",
    boutiqueWorn: "Porté",
    boutiqueRemove: "Retirer",
    boutiqueOwned: "Acquis",
    boutiqueNoGold: "Pas assez d'or. Carla n'a pas eu l'air surprise.",
    boutiqueBought: (n) => `✨ ${n} — c'est à vous.`,
    boutiqueNothing: "Rien",
    boutiqueGold: (g) => `${g} or`,
    boutiqueClose: "Sortir",
    // 2026-10-21 — la cabine d'essayage
    fitTurn: "Tourner devant le miroir",
    fitYours: "C'est ta tenue.",
    fitToBuy: (names) => `À acheter pour porter cet essai : ${names} —`,
    fitWearAll: "Porter l'ensemble",
    fitReset: "Ma tenue",
    fitSkinTrying: "Teint à l'essai : il se choisit dans l'onglet Teint.",
    fitSkinChoose: "Prendre ce teint",
    fitSkinYours: "Ton teint",
    // 2026-10-21 — le salon de coiffure (lot 2 : le miroir et la séance)
    salonTitle: "Chez Froufrou",
    salonSub: "Haute coiffure — Haute-Ville",
    salonTabF: "Femmes", salonTabM: "Hommes", salonTabX: "Folies", salonTabDye: "Couleur", salonTabBeard: "Barbe",
    salonOrigin: "Ta coupe d'origine",
    salonNatural: "Naturelle",
    salonNoBeard: "Rasé de près",
    salonSummary: (cut, dye, beard) => `Coupe : ${cut} · Couleur : ${dye} · Barbe : ${beard}`,
    salonPrice: (n) => `La séance : ${n} or, tout compris.`,
    salonSit: "Prendre place au fauteuil",
    salonSame: "C'est déjà ta tête.",
    salonReset: "Ma tête",
    salonDone: "💇 Froufrou recule d'un pas, les mains jointes : « Sublime. Absolument sublime. »",
    salonNoGold: "Il manque de l'or pour la séance. Froufrou soupire, puis vous pardonne.",
    froufrouLines: [
      "Entrez, Votre Majesté ! Ce fauteuil vous attendait depuis des siècles.",
      "Chérie, ces pointes m'ont appelé au secours. J'arrive !",
      "Ma princesse, ici on ne coupe pas des cheveux : on écrit des légendes.",
      "Pas un geste ! La lumière est divine sur ce profil.",
      "Du rose ? Du bleu ? Mon cœur, la vie est trop courte pour un châtain timide.",
      "Je pleure. C'est la beauté. Ça va passer. Non, ça ne passe pas.",
      "Des tresses jusqu'au sol, et toute la vallée vous suivra des yeux.",
      "Asseyez-vous, mon trésor. Le génie ne fait pas attendre, il fait patienter.",
    ],
    carlaShopLines: [
      "Enfin quelqu'un qui a compris où était la bonne adresse.",
      "Touchez, touchez. Vous n'abîmerez rien que vous ne puissiez payer.",
      "Ce n'est pas cher : c'est JUSTE.",
      "Non, je ne fais pas de remise. Leo, on ne fait pas de remise.",
      "Vous portez ça mieux que la moitié de mes clientes de la capitale.",
    ],
    leoUpsellLines: [
      "Madame a raison. Madame a toujours raison.",
      "Excellent choix ! Enfin, c'est Madame qui l'a choisi.",
      "Je l'emballe ? Je l'emballe. Je vais l'emballer.",
      "Madame porte le même. En plus beau, évidemment.",
      "C'est une pièce unique. Nous en avons quatorze.",
    ],
    leoRole: "Leo, à la caisse",
    // Le salon.
    salonLockedToast: (n) => `💈 Le salon attend son coiffeur. On parle d'un certain Froufrou, qui ne prend le train que pour une vallée d'au moins ${n} artisans.`,
    salonWorksToast: (d) => "🔨 Froufrou repeint tout en rose. Ouverture " + (d <= 1 ? "demain" : "dans " + d + " jours") + ".",
    salonDayOffToast: "💈 Relâche aujourd'hui : Froufrou se promène en ville. Réouverture demain.",
    salonHoursToast: (night) => night ? "💈 Fermé : Froufrou dort au-dessus du salon. Ouverture à 9 h." : "💈 Fermé : le salon ouvre de 9 h à 19 h. Froufrou flâne en ville.",
    froufrouMovedInChat: "💈 Froufrou pose ses valises au-dessus du salon : « Mes chéris, la Haute-Ville ne sera plus jamais la même. »",
    froufrouVisitLines: [
      "Quelle lumière, cette vallée ! Il ne lui manque qu'un vrai coiffeur.",
      "Mon trésor, vos cheveux m'appellent. Je les entends d'ici.",
      "On m'a parlé d'un salon vide en Haute-Ville. Un salon vide ! Quel gâchis.",
      "Votre Majesté, une ferme qui tourne mérite des têtes qui brillent.",
      "Je ne m'installe que là où il y a du talent. Et ici, ça commence à sentir le talent.",
    ],
    froufrouGossip: [
      "Froufrou m'a appelé « Votre Altesse ». J'ai dit merci. Je ne savais pas quoi dire d'autre.",
      "Tu as vu la veste de Froufrou ? Je l'ai vue depuis le belvédère.",
      "Il paraît que Froufrou chante en coupant. Juste.",
      "Froufrou dit que mes pointes sont « une tragédie ». Je les aimais bien, moi, mes pointes.",
      "Carla et Froufrou ont parlé tissus pendant une heure. Je n'ai rien compris. C'était magnifique.",
      "Depuis que Froufrou est là, la Haute-Ville sent la laque et la rose.",
    ],
    // Les points d'intérêt.
    wishTitle: "Faire un vœu",
    wishToast: (c) => `🪙 Vous jetez ${c} or dans la fontaine.`,
    wishNoGold: (c) => `Il faut ${c} or pour un vœu. La fontaine ne fait pas crédit.`,
    wishCooldown: "La fontaine vous a déjà entendu aujourd'hui. Elle a horreur qu'on insiste.",
    wishBack: (g) => `✨ Une pièce remonte à la surface. Puis une autre. ${g} or.`,
    wishNothing: "✨ Rien ne se passe. C'était probablement le bon vœu, alors.",
    // 2026-09-26 — le chat qu'on nourrit, l'épuisette et le carnet.
    catName: (c) => ({ roux: "le chat roux", noir: "le chat noir", tricolore: "la chatte tricolore" })[c] || "le chat",
    catMilkToast: (nm, n, max) => n >= max ? `🥛 ${nm[0].toUpperCase() + nm.slice(1)} lape son lait, et se frotte à vous.` : `🥛 ${nm[0].toUpperCase() + nm.slice(1)} lape le lait jusqu'à la dernière goutte. (${n}/${max})`,
    catAdoptedToast: (nm) => `💛 ${nm[0].toUpperCase() + nm.slice(1)} vous a adopté. Il viendra vous voir en ville.`,
    catGiftToast: (nm, fish) => `🐟 ${nm[0].toUpperCase() + nm.slice(1)} dépose un ${fish.toLowerCase()} à vos pieds. Merci… ?`,
    catMilkToday: (nm) => `${nm[0].toUpperCase() + nm.slice(1)} a déjà eu son lait aujourd'hui.`,
    catMilkNone: "Il vous faudrait du lait (de vache ou de chèvre).",
    promptCatMilk: "[E] Donner du lait au chat",
    promptNetBfly: "[E] Coup d'épuisette (papillon)",
    promptNetCarp: "[E] Coup d'épuisette (carpe)",
    netBoughtToast: (g) => `🥅 Une épuisette ! (−${g} or). Approchez-vous d'un papillon ou d'une carpe, puis E.`,
    /* 2026-10-04 — le chalet des patins, la glace (`patin.js`). */
    promptTownSkates: "E : le chalet des patins",
    promptTownSkatesBack: "E : rendre les patins",   // 2026-11-12 — en retard, au comptoir
    chantierEvacToast: "🚧 Le chantier commence, la place ferme : on vous raccompagne au bord, par le portillon.",   // 2026-11-12
    skateShopTitle: "Le chalet des patins",
    skateShopHint: "Location de patins, ouverte tout l'hiver, au pied du ponton. L'étang du parc gèle aux premières nuits claires ; le lac, lui, ne prend que par grand froid — guettez-le.",
    skateShopClosed: "Volets clos. Le chalet n'ouvre qu'avec l'hiver, quand la glace prend sur l'étang.",
    skatesTitle: "Patins à glace (location)",
    skatesDesc: (min) => `Une paire de bottines sur lames d'acier, louée ${min} minutes — que vous patiniez ou non, le temps court dès la location. Sur la glace, on file, on vire large, on freine en travers. Sans eux, la glace ne pardonne pas.`,
    skatesOwnedDesc: "Vos patins sont loués : posez le pied sur la glace, ils se chaussent d'eux-mêmes. Course pour pousser plus fort, contresens pour freiner. Espace saute, V vrille (V, V, V : de plus en plus vite ; les deux ensemble : l'axel), B tenue : à reculons, C tenue : freinage brut. À la fin du temps, rapportez-les à un chalet (E au comptoir) : une minute de retard, puis pénalité.",
    /* 2026-10-05 (nuit, fin quater) — LE MATÉRIEL : la paire, la combinaison, la couleur (`patin.js`). */
    skateKitTitle: "Votre matériel",
    skateKitType: (t) => ({ classic: "Patins de patinage", race: "Patins de course" }[t] || t),
    skateKitTypeDesc: (t) => ({
      classic: "Le patin d'une promenade sur la glace : lame courte, vive, qui freine court.",
      race: "Longues lames : un peu plus vite, une lancée qui dure, et des virages en carres qui ne coûtent presque rien en vitesse. Un arrêt en travers demande un peu plus de glace.",
    }[t] || ""),
    skateKitSuit: "Combinaison de vitesse",
    skateKitSuitDesc: "Moulante, aérodynamique : un peu plus vite, un peu moins de traînée. Elle prend la couleur choisie. Réservée à la patinoire : sur un étang ou un lac gelé, on ne sort que les patins.",
    skateKitSuitNone: "Sans combinaison",
    skateKitColor: "Couleur",
    skateKitColorName: (i) => ["Blanc", "Rouge", "Bleu", "Vert", "Jaune", "Noir", "Rose", "Violet"][i] || "",
    skateKitTotal: (g) => `Total : ${g} or`,
    skateKitPreview: "Aperçu",
    skateTrickToast: (kind, n, turns) => (kind === "axel" ? "✨ Axel !" : kind === "spin" ? "🌀 " + (turns >= 2 ? ["", "", "Double vrille", "Triple vrille", "Quadruple vrille"][Math.min(4, turns)] + (turns > 4 ? ` (${turns} tours)` : "") : "Vrille") + " !" : "⛸️ Saut !") + (n >= 2 ? ` Enchaînement ×${n}` : ""),
    duoName: (f) => ({ ronde: "la ronde", parade: "le cygne à deux", saut: "le saut synchro" }[f] || f),   // 2026-10-06 (soir) : les figures à deux (duo.js)
    duoAsking: (n, f) => `🤝 Tu tends la main à ${n} — ${f}. H de nouveau : changer de figure.`,
    duoAsked: (n, f) => `🤝 ${n} te propose ${f} — appuie sur H pour lui prendre la main !`,
    duoNone: "🤝 Personne à portée : approche-toi d'un patineur chaussé (2 cases), puis H.",
    duoSlow: "🤝 Ralentis : on se prend la main à l'arrêt ou en douceur.",
    duoSpace: "🤝 Pas assez de place sur la glace pour cette figure : écarte-toi de la bande.",
    duoToast: (key) => ({ duoGone: "🤝 L'offre n'est plus valable.", duoBusy: "🤝 Ce patineur est déjà en figure." }[key] || ""),
    skateTrickNeedSpeed: "L'axel demande de l'élan : lancez-vous d'abord.",
    /* 2026-10-11 — LE SKATEPARK : les commandes d'une monture. (Le NOM des figures n'est pas ici : il se dit en anglais dans tous
       les skateparks du monde — un nom propre, pas une traduction : `TRICK_LABEL`, monture.js.) */
    parkRideHint: "🛹 Flèches : rouler · Maj : pousser fort, pomper · Espace (tenir, lâcher) : sauter · V / G : figures · F : descendre — le « ? » en bas à droite dit tout",
    parkSpinLabel: (deg) => `${deg}`,
    parkFakie: "fakie",
    parkBail: "Aïe !",
    parkPiro: (n) => `Pirouette, ${n} tour${n > 1 ? "s" : ""}`,
    parkMeters: (m) => `${m} m`,
    parkGateNo: "🛹 On ne sort pas du park en roulant : F pour descendre de sa monture.",
    parkDismountNo: "🛹 Pas ici : on descend de sa monture sur un sol où l'on tient debout, à l'écart des barrières.",
    parkShopTitle: "La cabane du park",
    parkShopHint: (min) => `Loue une monture pour ${min} minutes, puis F dans le park pour monter (et pour descendre).`,
    parkShopClosed: "La cabane est fermée : le park n'est monté qu'au printemps.",
    parkKindName: (k) => ({ skate: "Skate", roller: "Rollers", scooter: "Trottinette", bmx: "BMX" }[k]),
    parkKindDesc: (k) => ({
      skate: "Le plus joueur : flips (V), shove-it (G), retombe en arrière sans souci, glisse en 50-50 ou en boardslide.",
      roller: "Les virages les plus serrés, les rotations les plus rapides, des grabs (V, G) ; retombe aussi en arrière.",
      scooter: "La plus facile : freine net, braque court. Barspin (V), tailwhip (G). Au sommet d'une courbe, il faut faire demi-tour en l'air.",
      bmx: "Le plus rapide, le plus haut : on pédale. Barspin (V), tailwhip (G). Au sommet d'une courbe, il faut faire demi-tour en l'air.",
    }[k]),
    parkColor: "Couleur",
    parkRent: (g, min) => `Louer (${g} or, ${min} min)`,
    parkRentedLeft: (mm, ss) => `Louée — encore ${mm} min ${String(ss).padStart(2, "0")} s`,
    parkRentedDesc: (name) => `Ta monture (${name}) t'attend : F dans le park pour monter. Envie d'autre chose ? Choisis-la et échange : le temps qui reste continue, tu ne paies que l'écart.`,
    // 2026-10-14 — l'échange pendant le bail (`E.resolveRentRide`)
    parkKindCurrent: "la tienne",
    parkSwapCost: (g) => (g > 0 ? `+${g} or` : "incluse"),
    parkSwap: (g, name) => `Échanger — ${name}${g > 0 ? ` (+${g} or)` : ""}`,
    parkSwapToast: (name, g) => `🛹 Échange fait : ${name}${g > 0 ? ` (−${g} or)` : ""}. Le temps de location continue.`,
    parkRentToast: (g, min) => `🛹 Monture louée pour ${min} minutes (−${g} or). Dans le park, F pour monter !`,
    parkHaveToast: "🛹 Ta location court encore : F dans le park pour monter.",
    parkClosedToast: "🛹 La cabane est fermée : le park n'est monté qu'au printemps.",
    parkFarToast: "🛹 Approche-toi du comptoir.",
    parkNoGoldToast: (g) => `🛹 La location coûte ${g} or — la caisse commune n'y suffit pas.`,
    parkEndToast: "🛹 Ta location est finie : la monture retourne à la cabane.",
    // 2026-10-13 (soir) — les commandes DITES : l'invite pour monter, la ligne d'aide du clavier en monture, les boutons tactiles
    promptParkMount: (k) => `F : monter sur ${({ skate: "le skate", roller: "les rollers", scooter: "la trottinette", bmx: "le BMX" })[k] || "la monture"}`,
    /* 2026-10-14 — LE « ? » DU PARK (`SkateHelp.js`) : la fiche des commandes de la monture montée ou louée. `t` : les noms de ses
       figures (`v`, `g`, les combinées `vg`, `gv`, ses glisses `grinds`) ou null (rien de loué) ; `touch` : au doigt, la colonne
       de gauche nomme les BOUTONS. Une touche préfixée de « › » se lit « puis » (`helpThen`). */
    helpThen: "puis",
    parkHelpTip: "Aide : les commandes du skatepark",
    parkHelpTitle: (name) => (name ? `🛹 ${name} : les commandes` : "🛹 Le skatepark : les commandes"),
    parkHelpRows: (t, touch) => {
      const K = touch
        ? { dir: ["Pavé"], push: ["Pomper"], jump: ["Sauter"], v: [(t && t.v) || "Figure"], g: [(t && t.g) || "Figure"], stop: ["Freiner"], off: ["Descendre"], ax: "Pavé ↔", ay: "Pavé ↕", any: "Pavé" }
        : { dir: ["Flèches", "ZQSD"], push: ["Maj"], jump: ["Espace"], v: ["V"], g: ["G"], stop: ["C"], off: ["F"], ax: "←→", ay: "↑↓", any: "Flèche" };
      const r = [
        [K.dir, "Rouler : devant pousser, derrière freiner, côtés tourner."],
        [K.push, "Pousser fort ; au creux d'une courbe, pomper pour monter plus haut."],
        [K.jump, "Tenir : charger — plus on tient, plus on saute haut (une seconde pour le plus haut). Lâcher : sauter."],
      ];
      if (t && t.v) {
        r.push([K.v, touch ? "En l'air." : `En l'air : ${t.v}.`], [K.g, touch ? "En l'air." : `En l'air : ${t.g}.`]);   // au doigt, le bouton porte déjà son nom
        /* 2026-10-15 — les variantes : la flèche enfoncée EN L'AIR, juste avant la touche (celle qu'on tenait pour pousser ne compte pas) */
        const S = t.spin || {};
        if (t.roller) r.push([[K.any, "+" + K.v[0]], "En l'air : un spin, du côté de la flèche — chaque V de plus, un demi-tour de plus (360, 540, 720…)."]);
        else {
          const nm = (slot) => (S[slot] ? (slot === "gy" && t.gy ? `un 360 ${t.gy.toLowerCase()}` : "un 360 (lancé au quarter, il redescend : un 540)") : t[slot]);
          for (const [slot, key, ax] of [["vx", "v", "ax"], ["vy", "v", "ay"], ["gx", "g", "ax"], ["gy", "g", "ay"]]) {
            const n = nm(slot);
            if (n) r.push([[K[ax], "+" + K[key][0]], `En l'air : ${n}.`]);
          }
        }
        if (t.more && t.more.length) r.push([[], `Le même appui pendant la figure la prolonge, s'il reste de l'air : ${t.more.map(([a, b]) => `${a} → ${b}`).join(", ")}.`]);
        if (t.vg) r.push([[K.v[0], "›" + K.g[0]], `${t.vg}.`]);
        if (t.gv) r.push([[K.g[0], "›" + K.v[0]], `${t.gv}.`]);
        if (t.roller) {
          r.push([K.v, "Au sol, lent : la pirouette — chaque V de plus l'emballe."]);
          r.push([K.g, "(tenue) En haut d'une courbe, au coping : le handplant, une main sur le tube. Lâcher : redescendre."]);
        }
      } else r.push([[K.v[0], K.g[0]], "En l'air : les figures de la monture louée."]);
      r.push([K.dir.slice(0, 1), "En l'air : se tourner vers elle (à l'opposé : un 180). Sans rien, on s'aligne seul."]);
      const gl = t && t.grinds && t.grinds.length ? t.grinds.map((x) => `${x.name} ${x.cross ? "en travers" : "dans l'axe"}`).join(", ") : "";
      r.push([[], `Glisses${gl ? ` (${gl})` : ""} : retomber sur un rail, une arête, un coping — ça accroche seul.`]);
      r.push([K.stop, "(tenue) Freiner net."]);
      r.push([K.off, touch ? "Descendre (posé). Monter : le bouton d'action." : "Monter, descendre (posé)."]);
      return r;
    },
    parkHelpNote: (rented) => `Une figure pas finie à la réception, c'est la chute. Le U de la mini-rampe : on y entre par la pente au sud.${rented ? " Une autre monture ? La cabane l'échange." : " Les montures se louent à la cabane, à l'est de la porte."}`,
    parkRideHintTouch: "🛹 Le pavé : rouler et tourner · Sauter : tenir pour charger, lâcher · les figures : en l'air · Pomper : au creux des courbes",
    parkBtnJump: "Sauter",
    parkBtnJumpSub: "tenir, lâcher",
    parkBtnTrickSub: "en l'air",
    parkBtnPump: "Pomper",
    parkBtnPumpSub: "les courbes",
    parkBtnBrake: "Freiner",
    parkBtnOff: "Descendre",
    skateTrickHint: "⛸️ Espace : saut · V (V, V, V : plus vite) : vrille · les deux : axel · B : à reculons · C : frein brut · H : figure à deux · ? : l'aide",
    /* 2026-10-06 — L'AIDE DU PATINAGE (le « ? » discret, `SkateHelp.js`) : chaque ligne est [touches, texte] ; deux touches se lisent « l'une OU l'autre » (/), sauf une touche préfixée de « + » : « avec la précédente ». */
    skateHelpTip: "Aide : les commandes du patinage",
    skateHelpTitle: "⛸️ Patiner : les commandes",
    skateHelpRows: [
      [["Flèches", "ZQSD"], "Pousser, tourner en courbe. À contresens : frein doux."],
      [["Maj"], "Pousser plus fort (dépense de l'énergie)."],
      [["Espace"], "Sauter — grande gerbe à l'atterrissage."],
      [["V"], "Vrille. V, V, V… : elle s'emballe (quatre niveaux)."],
      [["Espace", "+V"], "Axel : un saut vrillé (il faut de l'élan)."],
      [["B"], "(tenue) À reculons."],
      [["C"], "(tenue) Freinage brut : arrêt net, grande gerbe."],
      [["H"], "À deux : près d'un patineur chaussé (2 cases), H lui tend la main. H encore : changer de figure (ronde, cygne à deux, saut synchro). Lui appuie sur H pour accepter."],
    ],
    skateHelpNote: "En roue libre et vite, le cygne se fait tout seul. Pas de figures pendant une course. La surfaceuse se demande au comptoir du chalet.",
    skatesRentedLeft: (m, s) => `Loués — reste ${m}:${String(s).padStart(2, "0")}`,
    skatesRent: (g, min) => `Louer ${min} min (${g} or)`,
    skatesBoughtToast: (g, min) => `⛸️ Patins loués pour ${min} minutes (−${g} or). Direction l'étang — ou le lac, s'il a gelé.`,
    skatesHaveToast: "⛸️ Vos patins sont déjà loués — le temps court encore.",
    skatesClosedToast: "⛸️ Le chalet est fermé jusqu'à l'hiver.",
    skatesFarToast: "⛸️ Approchez-vous du comptoir.",
    skatesNoGoldToast: (g) => `⛸️ La location coûte ${g} or — la caisse commune n'y suffit pas.`,
    skatesWarnToast: "⛸️ Plus qu'une minute de location : rapportez les patins au chalet.",
    skatesWarn2Toast: (s) => `⛸️ ${s} secondes ! Rapportez les patins au chalet (E au comptoir).`,
    skatesEndedToast: "⛸️ Location terminée : les patins sont rendus au chalet.",
    /* 2026-11-12 — ON RAPPORTE LES PATINS AU STAND (verdict de Guillaume : « une alerte en rouge : veuillez rapporter les patins au
       stand » ; une minute, puis la pénalité — le prix payé, encore — puis l'interdiction de relouer 1, 3 ou 5 min). */
    skatesDueToast: "⛸️ Location terminée : veuillez rapporter les patins au chalet (E au comptoir). Une minute, puis pénalité.",
    skatesDueAlert: (s) => `⛸️ Veuillez rapporter les patins au chalet — pénalité dans ${s} s`,
    skatesDueFinedAlert: "⛸️ Pénalité payée — veuillez rapporter les patins : quittez la glace, ils seront rendus",
    skatesLateLabel: (m, s) => `En retard de ${m}:${String(s).padStart(2, "0")}`,
    skatesReturnBtn: "Rendre les patins",
    skatesReturnEarlyHint: "Rendus avant l'heure, rien n'est remboursé.",
    skatesBanLabel: (t) => `Pas de nouvelle location avant ${t} (retard).`,
    skatesBannedToast: (s) => `⛸️ Pas de nouvelle location avant ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} — les patins ont été rendus en retard.`,
    skatesBackToast: "⛸️ Patins rendus. Merci !",
    skatesBackLateToast: (min) => `⛸️ Patins rendus en retard : pas de nouvelle location avant ${min} min.`,
    skatesBackNoneToast: "⛸️ Vous n'avez pas de patins à rendre.",
    skatesFinedToast: (g) => `⛸️ Retard : pénalité de ${g} or (caisse commune). Rapportez les patins au chalet.`,
    iceNoSkatesWarn: "🧊 La glace est vive : sans patins, on n'y tient pas debout. Le chalet du lac en loue l'hiver.",
    /* 2026-10-06 : la durée tirée (30 s à 2 min) est dite, et l'on reste au bord de la glace (plus de retour à la ferme). */
    brazierWarnToast: "🔥 Ça chauffe… recule du brasero !",
    brazierBurnToast: (s) => `🔥 Aïe ! Brûlé contre le brasero. ${s} s de repos, le temps de souffler sur la brûlure.`,
    iceFallToast: (s) => `🤕 Patatras ! Sans patins, la glace ne pardonne pas. ${s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}` : `${s} s`} de repos, le temps de reprendre ses esprits au bord de la glace.`,
    fishFrozen: "🧊 L'eau est prise : la ligne rebondirait sur la glace.",
    /* 2026-10-05 — le bonhomme de neige (`bonhomme.js`). */
    promptSnowStart: "E : façonner une boule de neige",
    promptSnowDrop: "E : poser (elle grossit en roulant) · R : soulever, taille figée · K : écraser",
    promptSnowStack: "E : la poser sur le bonhomme · R : la soulever",
    promptSnowTooBig: "Trop grosse pour tenir dessus — E : la poser à côté · R : la soulever",
    promptSnowDropCarry: "E : poser · R : rouler, elle regrossit · K : écraser",
    promptSnowStackCarry: "E : la poser sur le bonhomme · R : la rouler",
    promptSnowTooBigCarry: "Trop grosse pour tenir dessus — E : la poser à côté · R : la rouler",
    promptSnowTakeTop: "E : soulever (taille figée) · R : rouler · K : coup de pied",
    promptSnowDeco: "E : décorer le bonhomme · K : coup de pied",
    snowCarryToast: "☃️ Boule soulevée : elle garde sa taille. R pour la rouler de nouveau.",
    snowRollToast: "☃️ Vous la roulez : elle grossit à nouveau. R pour la soulever.",
    snowTooBigToast: "☃️ Trop grosse pour tenir sur l'autre : elle reste à côté.",
    snowThawing: "☃️ Il fond… trop tard pour le décorer.",
    snowRefuse: (r) => ({ busy: "☃️ Vous poussez déjà une boule.", gone: "☃️ Quelqu'un l'a prise avant vous.", done: "☃️ Ce bonhomme est fini : décorez-le plutôt.", full: "☃️ Il y a déjà beaucoup de bonshommes par ici — la boule s'est défaite.", none: "☃️ La boule s'est défaite.", thaw: "☃️ Il fond… trop tard pour le décorer.", notDone: "☃️ Il lui manque encore une boule." }[r] || "☃️ La boule s'est défaite."),
    snowDecoTitle: "Le bonhomme de neige",
    snowDecoHint: "Choisissez ses accessoires. Tout le monde peut les changer — et il fondra avec la neige.",
    snowDecoSlot: (k) => ({ hat: "Chapeau", scarf: "Écharpe", nose: "Nez", arms: "Bras", extra: "Touche finale" }[k] || k),
    snowDecoOpt: (k, v) => ({ none: "Rien", tophat: "Haut-de-forme", beanie: "Bonnet", bucket: "Seau", beret: "Béret", red: "Rouge", green: "Verte rayée", blue: "Bleue", carrot: "Carotte", twigs: "Branches", broom: "Balai", pipe: "Pipe", buttons: "Boutons" }[v] || v),
    snowDecoOk: "C'est lui !",
    netHaveToast: "Vous avez déjà une épuisette.",
    netNoGoldToast: (g) => `Il faut ${g} or dans la caisse pour l'épuisette.`,
    netMissToast: (carp) => carp ? "💦 Raté — la carpe file au fond." : "💨 Raté — il vous échappe.",
    netCarpToast: (n) => `🐟 Une carpe dans l'épuisette ! Relâchée aussitôt — la mairie en interdit la pêche. (${n} au carnet)`,
    netBflyToast: (nm, first, k, tot) => `🦋 ${nm} ! Relâché${first ? ` — nouvelle espèce au carnet (${k}/${tot})` : ` (${k}/${tot} espèces)`}.`,
    bflyName: (sp) => ({ pieride: "Une piéride", citron: "Un citron", azure: "Un azuré", vulcain: "Un vulcain", paon: "Un paon-du-jour", machaon: "Un machaon" })[sp] || "Un papillon",
    bflyShort: (sp) => ({ pieride: "Piéride", citron: "Citron", azure: "Azuré", vulcain: "Vulcain", paon: "Paon-du-jour", machaon: "Machaon" })[sp] || sp,
    marketNetTitle: "Le stand d'à côté",
    marketNetDesc: "Une épuisette à manche de frêne : papillons, carpes (à relâcher).",
    marketNetBuy: (g) => `Acheter — ${g} or`,
    marketNetOwned: "Vous en avez une.",
    netLogTitle: "📓 Carnet",
    netLogCarp: (n) => `Carpes attrapées et relâchées : ${n}`,
    netLogBfly: (k, tot) => `Papillons : ${k}/${tot} espèces`,
    spyglassLines: [
      "🔭 D'ici, la ferme n'est qu'un carré vert avec de la fumée au-dessus. C'est joli.",
      "🔭 On voit le train arriver bien avant de l'entendre.",
      "🔭 Toute la vallée tient dans une seule respiration.",
      "🔭 Quelqu'un a laissé un champ non arrosé. On le voit d'ici.",
    ],
    kioskEmpty: "🎵 Le kiosque est vide. L'acoustique, elle, est excellente.",
    kioskLines: [
      "🎵 Un air démarre. Personne ne sait d'où il vient.",
      "🎵 Quelqu'un tape dans les mains. Puis tout le monde.",
      "🎵 Trois notes, et la place entière ralentit.",
    ],
    pierLines: [
      "🌊 Un ricochet. Deux. Trois. Le lac ne dit rien.",
      "🌊 L'eau est si plate qu'on voit le ciel dedans.",
      "🌊 Un poisson saute. Vous êtes le seul témoin.",
    ],
    benchToast: "🪑 Vous vous asseyez. Le monde continue sans vous, un moment.",
    townSitHint: "E : s'asseoir",
    // Zip 428 : le banc s'utilise vraiment. Le message DIT comment se relever —
    // une action dont on ne connaît pas la sortie est une action qu'on n'ose pas.
    benchSitToast: "🪑 Vous vous asseyez. Une touche de direction pour repartir.",
    benchFullToast: "🪑 Le banc est complet. Il y en a d'autres.",
    // Zip 429 : la boussole. ⚠️ Une distance sans unité ne se lit pas ; « m »
    // (une case = un pas) suffit et n'a rien à réconcilier.
    gpsDistance: (m) => m + " m",
    gpsSet: (m) => "🧭 Destination fixée — " + m + " m. Reclic au même endroit pour annuler.",
    gpsCleared: "🧭 Destination effacée.",
    gpsArrived: "🧭 Vous y êtes.",
    gpsHint: "Clic sur le plan : fixer une destination",
    /* Zip 430 — le marché du champ de foire. ⚠️ Les textes DISENT que le cours
       change chaque jour : un prix variable qu'on ne sait pas variable est un
       prix qui a l'air arbitraire. */
    marketTitle: "Marché du champ de foire",
    marketHint: "Les cours changent chaque jour. C'est le SEUL endroit où l'on écoule sa production — et on n'y paie jamais moins qu'au vieux bac de la ferme.",
    /* Zip 431 — les textes du panier. ⚠️ Ils DISENT le total, pas le prix
       unitaire : la question du joueur devant un marché n'est jamais « combien
       vaut un blé », c'est « combien je repars avec ». */
    marketFamAll: "Tout",
    marketMax: "Max",
    marketNoneInFamily: "Rien de cette famille dans vos réserves.",
    marketCartTotal: (n, or_) => n + (n > 1 ? " articles" : " article") + " · " + or_ + " or",
    marketCartBonus: (b) => "dont +" + b + " or grâce aux cours du jour",
    marketClear: "Vider",
    marketAllMax: "Tout au max",
    marketSellBtn: (or_) => "Vendre · " + or_ + " or",
    marketBuildWarn: "⚠️ Sert aussi à construire (clôtures, murs, chemins).",
    marketJewelryHint: "Prix fixé par son créateur — les cours ne s'y appliquent pas.",
    marketNothing: "Rien à vendre dans ce panier.",
    marketArchSign: "MARCHÉ",
    punnetRowLabel: (nom, n) => "Barquette de " + nom.toLowerCase() + " (×" + n + ")",
    sharedStockHint: "Réserve commune à la ferme.",
    /* ⚠️ Le jeton qui remplace les boutons « Tout vendre » de la ferme. Il dit
       OÙ, pas seulement NON : un refus qui n'indique pas la sortie passe pour
       une panne. */
    marketOnlyTag: "→ Marché de Valley Town",
    marketDayHint: "🎉 JOUR DE MARCHÉ. Les cours sont hauts aujourd'hui, toute la vallée est descendue.",
    marketEmpty: "Vos poches sont vides. Remontez avec quelque chose à vendre.",
    marketFamily: (f) => ({ crop: "Cultures", fish: "Pêche", product: "Ferme", forage: "Cueillette", material: "Matériaux" }[f] || f),
    marketUnitLine: (p, base) => p + " or pièce (bac : " + base + ")",
    marketBonus: (b) => "· +" + b + " par pièce",
    promptTownMarket: "E : vendre au marché",
    touchRun: "Courir (bascule)", touchMap: "Carte", touchAct: "Agir / sauter",
    touchZoomIn: "Zoom avant", touchZoomOut: "Zoom arrière", // 2026-09-22 ter
    btnZoomReset: "🔍 Zoom normal", // 2026-09-23 — bouton permanent, retour au cran du milieu
    /* Zip 430 — Carla est plus libre que les autres. ⚠️ Les deux messages
       DISENT la règle : un refus muet et une porte close sans raison passent
       tous les deux pour des bogues. */
    kickRefused: "💅 Carla Garfield n'est employée par personne ici. Elle partira si elle veut.",
    boutiqueClosedToast: (d, n) => d === 0
      ? "💅 La Maison Garfield ouvre aujourd'hui — Carla n'est pas encore arrivée."
      : "💅 Fermé. Carla ne tient boutique " + (n > 1 ? "que " + n + " jours" : "qu'un jour") + " par semaine : rendez-vous dans " + d + " jour" + (d > 1 ? "s" : "") + ".",
    carlaOffDuty: "💅 Carla n'est pas de service aujourd'hui.",
    chatMarketSell: (gain, bonus, money) => "Vendu au marché : " + gain + " or (+" + bonus + " vs le bac). Caisse : " + money + ".",
    /* Zip 431 — ⚠️ CE MESSAGE EST DEVENU LA RÉPONSE À TOUTE VENTE TENTÉE
       DEPUIS LA FERME, pas seulement au marché mal placé. Il doit donc DIRE OÙ
       ALLER : un « impossible ici » sans destination passe pour une panne. */
    toastFarMarket: "🎪 On ne vend qu'au marché du champ de foire, à Valley Town. Prenez le train !",
    toastMarketNothing: "🎪 Votre panier est vide.",
    promptTownStand: "↑ ↓ ← → : se lever  ·  Espace : jeter du pain",
    birdCrumbsToast: "Vous émiettez un quignon. Les pigeons arrivent…",
  },
  en: {
    star: STAR_EN,
    // 2026-10-04 — the farm's medals (see medailles.js and the FR block).
    medals: {
      hudTip: "The farm's medals",
      title: "🏅 The farm's medals",
      sub: "Every great quest you finish leaves a medal on the farm. It stays, even when you play the quest again.",
      name: { star: "The Star Boat" },
      nameEarly: { star: "The shipyard" },
      hidden: "A story yet to come…",
      stateNone: "Not started yet.",
      stateRunning: "In progress.",
      stateReplay: "Being replayed — the medal is already won.",
      wonOn: (day, date) => `Won on day ${day} · ${date}`,
      wonBy: (names) => `By ${names}`,
      times: (n) => `Completed ${n} times`,
      replay: "↻ Play the quest again",
      replayConfirm: "The quest starts over for the whole farm: the ship, the stars, the audiences. The medal stays. Play again?",
      wonToast: "🏅 The farm earns a medal: the Star Boat!",
      againToast: (n) => `🏅 The Star Boat, completed for the ${n}th time!`,
      wonChat: "The farm won the Star Boat medal.",
      againChat: (n) => `The Star Boat was completed for the ${n}th time.`,
      replayToast: (who) => `${who} starts the Star Boat over. The medal stays.`,
      close: "Close",
    },
    // 2026-10-04 — bumps (see the FR block).
    resBump: {
      grumpy: ["Watch where you're going!", "Hey! Want my spot too?", "Am I in your way?", "The street's wide enough, you know.", "My feet! My feet!", "Do we know each other?"],
      patient: ["Easy now…", "Whoa there, steady.", "Twice now. That's a pattern.", "Are you looking for trouble?", "I saw you coming, you know."],
      kind: ["Oh, sorry!", "Excuse me, I was miles away.", "Oops, my apologies!", "Sorry, sorry, just passing.", "Oh! I was looking elsewhere."],
    },
    maire: MAIRE_EN,
    /* ⚠️ CÔTÉ ANGLAIS, `maireFor` REND TOUJOURS LA TABLE ANGLAISE : la
       déclinaison féminine n'existe pas encore en anglais, et l'anglais n'en a
       pas le même besoin (« they » n'existe pas dans ces textes, mais « he »
       est le seul pronom écrit). ⚠️ C'est une DETTE, pas une propriété de la
       langue : le jour où `MAIRE_EN` est relu, il lui faut sa surcharge comme
       le français a la sienne. Écrit ici pour que la dette se voie à l'endroit
       où on la contracte. */
    maireFor: (fem) => (fem ? MAIRE_EN : MAIRE_EN),
    maireFem: () => null,          // pas encore de déclinaison anglaise (voir ci-dessus)
    // --- 2026-07 station update (sea creatures, ducks, station, visitors, seasons) ---
    seaCaught: (n) => `Rare catch: ${n}!`,
    seaBite: (n) => `Something unusual bites... ${n}?!`,
    stationName: "Village station",
    promptStation: "E: station ad board",
    adsTitle: "🚉 Ad board",
    adsIntro: "Post what the farm sells to attract visitors by train. Each new ad costs a posting fee (common chest). No prices are listed: visitors surprise us with their offers.",
    adsFee: (c) => `Fee: ${c} gold per new ad`,
    adsSave: "Post the ads",
    adsSaved: (c) => c > 0 ? `Ads posted (${c} gold in fees).` : "Ads updated.",
    adCatCrops: "🌾 Crops & vegetables",
    adCatAnimal: "🥚 Farm products",
    adCatFish: "🐟 Fish & fishing",
    adCatResources: "🪵 Wood & stone",
    adsBlacklistTitle: "🚫 Blacklist",
    adsBlacklistEmpty: "Nobody is banned yet.",
    adsBlacklistHint: "A banned visitor will never ride the train here again.",
    visitorArrived: (n) => `🚂 ${n} is arriving by train!`,
    visitorsArrived: (ns) => `🚂 Visitors are arriving by train: ${ns}!`,
    visitorLeftChat: (n) => `${n} heads back to the station.`,
    promptVisitor: (n) => `Q: talk to ${n}`,
    visitorPanelTitle: (n) => `🧳 ${n}`,
    visitorWantsBuy: (n, q, c, p) => `${n} wants to buy ${q} × ${c} and offers ${p} gold each.`,
    visitorRichBonus: (b) => `Plus a ${b} gold bonus if the deal is done!`,
    visitorWantsChat: (n) => `${n} just came to see the farm and chat.`,
    visitorDemand: (n, g0) => `${n} demands ${g0} gold from the chest, or our crops and gold will pay the price!`,
    visitorUrgent: "URGENT",
    visitorAccept: "Close the deal",
    visitorChatBtn: "Chat",
    visitorPayBtn: (g0) => `Pay ${g0} gold`,
    visitorRefuseBtn: "Refuse",
    visitorBlacklistBtn: "Blacklist this visitor",
    visitorNotEnough: "You don't carry enough of that crop.",
    visitorDealDone: (n, g0) => `Deal closed with ${n}: +${g0} gold to the chest!`,
    visitorChatDone: (n) => `${n} enjoyed the chat. (friendship +1)`,
    visitorPaid: (n, g0) => `${n} pockets ${g0} gold and leaves. What a character...`,
    visitorRelation: (r) => `Friendship: ${r}`,
    visitorStock: (h, n) => `You carry ${h} / ${n} asked.`,
    visitorEasyNote: "Easy order: already in stock, modest price.",
    visitorPrepNote: "An order to prepare: takes longer, pays better.",
    visitorRewardGift: (g) => `On top of the gold, ${g} if the deal is done!`,
    visitorGiftGranted: (n, g) => `🎁 ${n} leaves a gift: ${g}!`,
    visitorGiftQueued: (n, g) => `🎁 ${n} promises a gift: ${g}. It will be delivered as soon as possible!`,
    visitorGiftPromised: (n, g) => `🎁 ${n} promises to send you a gift: ${g}. It will arrive in a few minutes!`, // zip 250
    visitorGiftDelivered: (n, g) => `🎁 The gift promised by ${n} just landed in your bag: ${g}!`, // zip 250
    giftSeed: (s) => `unique seeds (${s})`,
    giftDecor: (d) => `a unique decoration (${d})`,
    giftPet: (pt) => `a pet (${pt})`,
    meetBtn: "Meet me at townhall",
    // ⚠️ ZIP 392: NO LONGER READ ANYWHERE. See the French block for why.
    notifMore: (n) => `+${n} more visitor(s) waiting`,
    visitorChatSaid: (n, l0) => `${n}: ${l0}`,
    visitorChatLines: [
      [
        "Lovely day for a stroll, isn't it?",
        "The train was packed today — your farm is getting famous!",
        "It smells like fresh soil around here. I like it.",
        "Just passing through, but this place is charming.",
      ],
      [
        "Good to see you again! I think about this farm often.",
        "I told the whole train car about your harvests. They were jealous.",
        "You always make my visits worth the ride.",
        "The townhall square is my favourite spot in the valley.",
      ],
      [
        "Between friends, no need to haggle for long!",
        "I always keep room in my bags for you... and sometimes a present.",
        "This farm feels like a second home to me now.",
        "If you ever come by Valley Town, my door is open.",
      ],
    ],
    // Zip 376 : Carla Garfield. Règle de traduction en vigueur depuis le zip
    // 371 — on traduit dans l'ESPRIT. "Comme des sacs à patates" devient
    // "like a sack of potatoes", qui existe tel quel en anglais et garde la
    // même brutalité ; la réplique à Leo sur le carnet garde le contretemps,
    // pas les mots.
    carlaChatLines: [
      [
        "Don't take this the wrong way, but everyone here dresses like a sack of potatoes.",
        "I saw your farm from the train. Mostly I saw what you're wearing.",
        "Good soil, fine animals, and not one garment that holds together. What a waste.",
        "Carla Garfield. Remember the name, you'll need it one day.",
      ],
      [
        "You, at least, listen to me. Which is more than that haircut does.",
        "I'm starting to understand this place. It needs very little, truth be told.",
        "Leo, take a note: the farm has potential. No, not in THAT notebook, the other one!",
        "One day I'll show you what can be done with a silhouette like yours.",
      ],
      [
        "I don't say this to everyone: you could actually carry something good.",
        "I have collections nobody in this valley has ever laid eyes on.",
        "Keep your gemstones. You'll know what to do with them soon enough.",
        "You and I will speak of this again. Leo, we're leaving — the trunks won't carry themselves.",
      ],
    ],
    carlaScoldLines: [
      "Leo. The boxes. STRAIGHT.",
      "Not in the mud, Leo.",
      "You're breathing too loudly, Leo.",
      "Faster, Leo, we haven't got all day.",
    ],
    carlaAssistant: "Accompanied by Leo, her assistant.",
    leoName: "Leo",
    visitorThanks: (n) => `${n} thanks you and strolls around the square a while longer.`,
    visitorHomeChat: (n) => `${n} heads back to the station, happy with the visit.`,
    visitorArrivalGift: (n, g) => `🎁 ${n} came bearing a gift: ${g}!`,
    visitorTotal: (t) => `${t} gold in total`,
    visitorPerUnit: (p) => `${p} gold / unit`,
    visitorPocket: "In your pocket",
    visitorCloseBtn: "Not now",
    visitorChatTitle: "Chat",
    promptTrainRide: "E: ride the train to Valley Town",
    promptTrainBack: "E: ride the train back to the farm",
    trainToTownToast: "🚆 Welcome to Valley Town!",
    train: { passer: "E: skip the ride", ferme: "THE FARM", ville: "VALLEY TOWN" },
    trainToFarmToast: "🚆 Back at the farm.",
    promptTownHouse: (n) => `${n}'s house`,
    promptTownHouseSale: "House for sale",
    promptTownSleep: "E: sleep at home",
    promptTownSleepFull: "Your home (not tired)",
    // 2026-10-16 — house interiors (docs/PROJETS.md §6, lot 1)
    promptTownHome: "E: go inside",
    promptHomeExit: "E: step out into the street",
    // 2026-10-18 (lot 2b) — the catalogue and the boxes
    promptHomeCatalog: "E: browse the catalogue",
    promptHomeUnbox: "E: unpack the box",
    homeCatalogTitle: "Home Catalogue",
    homeCatalogEdition: (season) => `${season[0].toUpperCase() + season.slice(1)} edition — delivered tomorrow morning, at your door`,
    homeCatalogPage: (p) => ({ sejour: "Living room", chambre: "Bedroom", entree: "Hallway", murs: "On the walls", fenetres: "Windows", colette: "🧵 At Colette's" })[p],
    homeCatalogOrder: "Order",
    homeCatalogDelivery: "The shared purse pays. The box arrives tomorrow morning.",
    homeCatalogFull: "The hallway is full of boxes: unpack the ones already here first.",
    homeCatalogCartons: (onTheWay, delivered) => `📦 On the way: ${onTheWay} · Delivered: ${delivered}`,
    homeOrdered: (name) => `📦 ${name}: ordered. Delivery tomorrow morning, at the door.`,
    homeUnboxed: (name) => `📦 ${name}: unpacked — it's waiting in your storage (B).`,
    // 2026-10-21 (lot 2c) — lights, fire, wall pieces, selling
    promptHomeSwitchOn: "E: turn the lights on",
    promptHomeSwitchOff: "E: turn the lights off",
    promptHomeLampOn: "E: switch the lamp on",
    promptHomeLampOff: "E: switch the lamp off",
    promptHomeFireOn: "E: light the fire",
    promptHomeFireOff: "E: put the fire out",
    promptHomeFireRevive: "E: add a log",
    homeSellBtn: (price) => `Sell ${price}`,
    homeThrowBtn: "Throw away",
    homeSellConfirm: (price) => `Sell for ${price}?`,
    homeThrowConfirm: "Throw it away for good?",
    homeSellNo: "It came with the house: it can't be sold.",
    homeSold: (name, price) => `💰 ${name} sold for ${price} gold — half its price goes back to the shared purse.`,
    homeThrown: (name) => `🗑️ ${name}: thrown away.`,
    // 2026-10-22 (lot 2d) — Colette: curtains, dyeing
    promptHomeDrapeClose: "E: draw the curtains",
    promptHomeDrapeOpen: "E: open the curtains",
    homeTeinteName: (id) => ({ sauge: "sage", canard: "teal", rouille: "rust", lin: "linen", prune: "plum", moutarde: "mustard", nuit: "midnight blue", poudre: "dusty pink", bouteille: "bottle green", perle: "pearl grey", bordeaux: "burgundy", ciel: "sky blue",
      cognac: "cognac", chocolat: "chocolate", vert: "racing green", marine: "navy", noir: "black" })[id],
    homeTeinteDe: (name, t) => `${name} — dyed ${t}`,
    homeColetteHello: "“Curtains that hang right are half a room. Bring me what you want changed, you'll have it back tomorrow morning.”",
    homeColetteMesure: "Made-to-measure curtains",
    homeColetteMesureHint: (price) => `In the colour of your choice — ${price} gold, delivered tomorrow morning.`,
    homeColetteDye: "Dyeing",
    homeColetteDyeHint: "The piece goes to Colette's and comes back dyed tomorrow morning, in a box at your door.",
    homeColetteDyeEmpty: "Nothing to dye in storage: put a sofa, an armchair, a bed or curtains there first (B).",
    homeColetteDyeBtn: (price) => `Dye — ${price} gold`,
    homeColetteSans: "🧵 A seamstress at the farm would make curtains to measure and dye your fabrics.",
    homeDyed: (name, t) => `🧵 ${name} goes to Colette's: back in ${t} tomorrow morning, in a box.`,
    homeDecoHelpRideau: "Click near a window: hang the curtains · Del: put them away · Esc: let go",
    homeDecoOrphelin: "taken down (the façade changed)",
    // 2026-10-22 (lot 4) — the doorbell, spare keys, sitting down
    promptHomeRing: (n) => `E: ring at ${n}'s`,
    promptHomeKeyDoor: (n) => `E: let yourself into ${n}'s (your spare key)`,
    promptHomeSit: "E: sit down",
    promptHomeStand: "E or a step: stand up",
    promptHomeKeysHook: "E: the key rack",
    homeRang: (n) => `🔔 You rang at ${n}'s…`,
    homeBellNone: (n) => `🔔 Nobody's answering at ${n}'s.`,
    homeNobody: (n) => `🚪 Nobody home: ${n} isn't around.`,
    homeBellWait: "🔔 You just rang: give it a moment.",
    homeNoInterior: (n) => `🚪 ${n}'s house has no interior yet.`,
    homeBellAsk: (n) => `${n} is ringing your doorbell.`,
    homeBellOpen: "Open",
    homeBellRefuse: "Decline",
    homeBellLate: "Too late: the bell has gone quiet.",
    homeBellYes: (n) => `🚪 ${n} lets you in. Come in!`,
    homeBellNo: (n) => `🚪 ${n} can't let you in right now.`,
    homeKeyOpen: (n) => `🔑 You let yourself into ${n}'s with your spare key.`,
    homeNoKey: "🔑 That spare key isn't yours any more.",
    homeKeyIn: (n) => `🔑 ${n} lets themselves in with their spare key.`,
    homeGuestHere: (n) => `${n} is at your place`,
    homeShowOutBtn: "Show out",
    homeShownOut: (n) => `🚪 ${n} walks you to the door.`,
    homeKeysTitle: "The key rack",
    homeKeysHint: (left, all) => `A spare key opens your door without ringing, even when you're out. On the rack: ${left} of ${all}.`,
    homeKeysNobody: "Nobody else has joined the farm yet.",
    homeKeysGive: "Give a spare key",
    homeKeysTake: "Take the key back",
    homeKeyGiven: (n) => `🔑 You give ${n} a spare key.`,
    homeKeyTaken: (n) => `🔑 You take back ${n}'s spare key.`,
    homeKeyGot: (n) => `🔑 ${n} gives you a spare key: their door opens for you.`,
    homeKeyLost: (n) => `🔑 ${n} takes back their spare key.`,
    promptHomeBed: "E: go to bed",
    promptHomeBedFull: "Your bed (not tired)",
    homeEnterToast: "🏠 Home. The house is empty — for now.",
    homeExitToast: "🚪 Out in the street.",
    homeNoMap: "🗺️ The map is for outside.",
    // 2026-10-16 (lot 2a) — decorating
    homeDecoBtn: "Decorate (B)",
    homePlanBtn: "House plan (P)",             // 2026-10-17 (evening): the whole-floor view, on demand
    homePlanOn: "📐 Whole floor",
    homePlanOff: "🏠 Room view",
    homeDecoTitle: "Decorate",
    homeDecoTabMeubles: "Furniture",
    homeDecoTabMurs: "Walls & floors",
    homeDecoDone: "Done",
    homeDecoRotate: "Rotate",
    homeDecoStore: "Store",
    homeDecoEmpty: "Your storage is empty. Click a piece in the room to move it.",
    homeDecoPickRoom: "Click a room to choose its wallpaper, panelling and floor.",
    homeDecoHelp: "Click: pick up / put down · R or right-click: rotate · Delete: send to storage · Esc: drop, then exit",
    homeDecoHelpMurs: "Each change is paid from the shared purse and shows at once.",
    homeDecoNotMine: "You can only decorate your own home.",
    homeRefus: (r) => ({ sprite: "This piece can't go here.", niveau: "That floor doesn't exist.", grille: "Invalid position.", dehors: "Outside the room.", escalier: "Not on the stairs.", mur: "It touches a wall.", meuble: "Another piece is already there.", porte: "In front of a door: people need to get through.", passage: "It would block the way: a room would be cut off.", inconnu: "That piece is gone.", catalogue: "Not in the catalogue.", piece: "Not in this room.", deja: "Already the case.", or: "Not enough gold in the purse.", equipement: "A fixture of the house is already there.", cartons: "The hallway is full of boxes: unpack the ones already here first.", enRoute: "That box is still on its way.",
      // 2026-10-21 (lot 2c) — wall pieces, selling
      ouverture: "Not over a door or a window.", applique: "A wall light is already there.", interrupteur: "The light switch is there.", mural: "Another frame is already there.", hauteur: "The wall is too low here.", depart: "It came with the house: it can't be sold.",
      // 2026-10-22 (lot 2d) — curtains, dyeing
      fenetre: "No window here.", rideau: "That window already has curtains.", teinte: "Colette doesn't have that colour.", colette: "Colette doesn't live at the farm.",
      // 2026-10-22 (lot 4) — visits
      invite: "You need to be inside the house.", cle: "You can't give your own keys to yourself.", doubles: "No spare key left on the rack: take one back first." })[r],
    homeDecorKind: (q) => ({ papier: "Wallpaper", lambris: "Panelling", sol: "Floor" })[q],
    homeDecorName: (q, v) => (q === "papier" ? { platre: "Plaster", rayures: "Stripes", fleurs: "Sprigs", toile_bleue: "Blue toile", vert_anglais: "British green", damas: "Damask", pois: "Polka dots" }[v]
      : q === "lambris" ? { "": "None", creme: "Cream", sauge: "Sage", bleu: "Blue", bois: "Wood", faience: "Tiles" }[v]
      : { "parquet:chene": "Oak", "parquet:miel": "Honey", "parquet:noyer": "Walnut", "parquet:blanchi": "Whitewashed", "parquet:brut": "Raw boards", "ciment:classique": "Cement tiles", "ciment:bleu": "Blue cement", "tomettes:rouge": "Terracotta", "carreaux:blanc": "Cabochon tiles" }[v]),
    homeMeubleName: (s) => ({ canape: "Sage sofa", canape_canard: "Teal sofa", fauteuil: "Club armchair", fauteuil_vert: "Green armchair", table_basse: "Coffee table", tapis: "Kilim", tapis_bleu: "Blue kilim", bibliotheque: "Bookcase", lampadaire: "Floor lamp", lampadaire_moutarde: "Mustard floor lamp", poele: "Wood stove", plante_morte: "Dead plant", plante_verte: "Fiddle-leaf fig", gueridon: "Side table", portemanteau: "Coat stand", lit: "Bed", tableau: "Painting", escalier: "Staircase",
      radiateur_8: "Cast-iron radiator", radiateur_11: "Cast-iron radiator", radiateur_14: "Cast-iron radiator", cheminee: "Marble fireplace",
      plan_travail_118: "Worktop", plan_travail_165: "Worktop", evier: "Sink", cuisiniere: "Range cooker", baignoire: "Bathtub",
      lavabo: "Washbasin", wc: "Toilet", poteau: "Roof post",
      // 2026-10-21 (lot 2c) — wall pieces
      tableau_paysage: "Poplar landscape", tableau_nature: "Still life with fruit", tableau_portrait: "Portrait of an ancestor", miroir_mural: "Gilded mirror", horloge: "Kitchen clock",
      // 2026-10-22 (lot 2d) — curtains
      rideaux: "Linen curtains", rideaux_sauge: "Sage curtains", rideaux_rouille: "Rust curtains" })[s],
    devHomeDeliverBtn: "Deliver the boxes now",
    devColetteBtn: "🧵 Colette moves in",   // 2026-10-22 (lot 2d)
    devColetteChat: (n, r) => (r === "ok" ? `${n} moves Colette into the farm (dev menu): her page opens in the catalogue.` : r === "deja" ? `Colette already lives at the farm.` : `The farm is full: Colette can't move in.`),
    devHomeDeliverChat: (n, k) => `${n}: ${k} box(es) delivered at the door (dev menu).`,
    devHomeGiftChat: (n, k) => `${n} gets ${k} pieces of furniture in storage (dev menu).`,
    homeLevelName: (k) => ({ rdc: "Ground floor", etage: "First floor", combles: "Attic" })[k],
    homeRoomName: (k) => ({ cage: "Staircase", entree: "Hallway", sejour: "Living room", cuisine: "Kitchen", palier: "Landing", bains: "Bathroom", dressing: "Dressing room", chambre: "Bedroom", combles: "Under the roof" })[k],
    toastYourHouse: "This is your Valley Town house. Interiors are coming soon!",
    toastTheirHouse: (n) => `This is ${n}'s house.`,
    toastHouseSale: "This house is waiting for a new farmer.",
    townSaleSign: "For sale",
    promptTownChurch: "⛪ Valley Town church",     // zip 425 : voir la note côté français
    promptTownHall: "🏛️ Town hall",
    tribunalFerme: {
      invite: "E: read the courthouse notice (closed)", titre: "Valley Town Courthouse", sous: "CLOSED FOR RENOVATION", signe: "The clerk of the court",
      texte: ["Since it opened, this courthouse has not had a single case to judge. The valley gets along too well, and our benches have stayed empty.", "We are taking the opportunity to redo every room. When we reopen, justice will have a place worthy of it, and something to do at last.", "Until then, quarrels are settled on the boules court."],
      journal: "Courthouse: closed for renovation, for want of cases to judge. Reopening soon.", mairie: "Right next door, across the esplanade. It is closed for renovation.",
    },
    promptTownCourt: "⚖️ Valley Town courthouse",
    promptTownJump: "Space: jump off the ledge",
    promptTaxiBoard: "E: get in the taxi",
    taxiBtn: "Taxi", taxiBtnCall: "Call a taxi", taxiBtnCancel: "Cancel the ride",
    taxiCalled: "🚕 Taxi called — on its way.",
    taxiNoRoad: "You must stand by a paved street to hail a taxi.",
    taxiNotHere: "Taxis only run in Valley Town.",
    taxiUnreachable: "No street the taxi can reach from here.",
    taxiAsk: "Where to?",
    taxiTitle: "Where to?",
    taxiHint: "The taxi drops you at the nearest kerb.",
    taxiCancel: "Cancel",
    taxiArrived: "🚕 Here we are. Have a good one!",
    taxiDropped: "🚕 You step out of the taxi.",
    taxiStop: (k) => ({
      home: "My house", pool: "The swimming pool", boules: "The boules court", salon: "The hair salon", ruin: "The haunted house",
      plazaRink: "The ice rink on the main square", plazaSkate: "The skatepark on the main square",
      station: "The station", plaza: "The main square", market: "The market",
      hall: "The town hall", church: "The cathedral", court: "The courthouse",
      boutique: "Maison Garfield", park: "The park and bandstand",
      lake: "The lake and pier", belvedere: "The belvedere",
      artisans: "The artisan quarter", cemetery: "The cemetery",
    })[k] || k,
    taxiWalk: (n) => n <= 1 ? "right there" : ("≈ " + n + " steps away"),
    // Zip 426 — courthouse interior. Voir la longue note côté français : chaque
    // pièce annonce son service ET son ouverture à venir.
    promptCourtEnter: "E: enter the courthouse",
    promptCourtExit: "E: step back outside",
    promptCourtBoard: "E: read the notice board",
    promptCourtDoor: (n) => `${n} — E: read the plate`,
    promptCourtStairsUp: "Up to the first floor",
    promptCourtStairsDown: "Down to the basement",
    courtFloorName: (k) => ({ ground: "Ground floor", upper: "First floor", basement: "Basement", hall: "Town hall", hallUp: "Town hall — first floor", church: "Church", churchLoft: "Organ loft", churchTower: "Belfry" }[k] || k),   // 444
    // ZIP 441 — the church. See the French block for why none of these promises a service.
    churchEnterToast: "⛪ Valley Town church. Silence, cool stone, and the organ up there.",
    churchExitToast: "⛪ You step back out onto the forecourt.",
    churchSitToast: "🪑 You sit down. Any direction key to get going again.",
    churchCandleToast: "🕯️ You light a candle.",
    churchCandleFull: "🕯️ The rack is full — they will have burned down by tomorrow.",
    churchOrganToast: "🎹 You rest your hands on the keyboards.",
    churchOrganMute: "🎹 You play, but the bellows are silent (the piece is not installed yet).",
    promptChurchStand: "Stand up",
    promptChurchOrgan: "Sit at the organ",
    promptChurchCandle: "Light a candle",
    promptChurchPew: "Sit down",
    promptTownHallEnter: "E: enter the town hall",
    promptPriceBoard: "Read the price board",
    hallEnterToast: "🏛️ Valley Town hall.",
    hallExitToast: "🏛️ You step out of the town hall.",
    priceBoardTitle: "📈 Price board",
    priceBoardIntro: "The town crier posts the rates announced for the coming days. They are the same for everyone and will not move — enough to decide what to load onto the train.",
    priceBoardFamily: "Goods",
    priceBoardToday: "Today",
    priceBoardInDays: (k) => k === 1 ? "Tomorrow" : `In ${k} days`,
    priceBoardFooter: "🎪 marks market days, when rates are raised.",
    courtRoomName: (k) => ({
      cadastre: "🗺️ Land registry",
      civil: "💍 Wedding hall",
      prices: "📈 Price hall",
      welcome: "💁 Front desk",
      council: "🏛️ Council chamber",
      mayor: "🎩 Mayor's office",
      cityarch: "🗄️ City archives",
      surveyor: "📐 Surveyor's office",
      courtroom: "⚖️ Courtroom",
      witness: "🪑 Witness room",
      clerk: "📜 Clerk's office",
      robing: "🧥 Robing room",
      reception: "💁 Reception",
      judge: "👩‍⚖️ Judge's chambers",
      jury: "🤝 Jury room",
      library: "📚 Law library",
      landreg: "🗺️ Land registry",
      permits: "📐 Permits office",
      notary: "✒️ Notary's office",
      registry: "💍 Civil registry",
      archives: "🗄️ Archives",
      evidence: "🔖 Evidence room",
      cells: "🔒 Holding cells",
      lostfound: "🧺 Lost & found",
      boiler: "🔥 Boiler room",
    }[k] || k),
    courtRoomDesc: (k) => ({
      cadastre: "The map of Valley Town, plot by plot. This is where the land behind every « for sale » sign will change hands.",
      civil: "Unions, farm names, companion declarations. The room is ready and the chairs are lined up; the ceremony is missing.",
      prices: "The crier's hall. The coming days' rates are chalked on the board — the only counter in town that already works.",
      welcome: "The front desk: you ask your way, and leave with a form.",
      council: "The town council deliberates around the oval table. Nobody sits there yet.",
      mayor: "The mayor's office. The chair faces the window, as if he had just stepped out.",
      cityarch: "The city archives: registers, old land books, communal accounts.",
      surveyor: "The surveyor draws the boundaries and reviews building permits.",
      courtroom: "Disputes between farmers will be settled here: broken promises, damage, fines. The public sits behind the bar.",
      witness: "Where you wait before being called to the stand.",
      clerk: "The clerk will file complaints and issue copies of deeds.",
      robing: "Robes for the judge and the lawyers. Staff only — though the door isn't locked.",
      reception: "The front desk will point visitors to the right office.",
      judge: "The chambers of the Valley Town judge. They haven't taken office yet.",
      jury: "Jurors will withdraw here to deliberate, behind closed doors.",
      library: "The law of the valley, in thirty volumes nobody has read.",
      landreg: "The land registry will sell and record Valley Town plots — every \"for sale\" sign is waiting on this desk.",
      permits: "Building permits: barns, bridges, wells, house upgrades.",
      notary: "Contracts between players: guaranteed trades, escrow, plot sales.",
      registry: "Civil records: farm name, unions, registering your pets.",
      archives: "Your farm's whole history, day by day, will be readable here.",
      evidence: "Seized items sleep here under seal.",
      cells: "Three cells for whoever the court convicts.",
      lostfound: "Whatever you drop along the way will end up here — reclaimable for a small fee.",
      boiler: "The building's boiler. Nothing to do, everything to hear.",
    }[k] || ""),
    courtSoon: "⏳ Service opening soon",
    courtBoardTitle: "⚖️ Valley Town courthouse",
    courtBoardIntro: "The building is open to visitors: all three floors can be walked freely. The services open soon — here is what will sit behind each door.",
    courtBoardFooter: "No desk is open yet. Fitting-out continues from one update to the next.",
    courtEnterToast: "⚖️ Valley Town courthouse — free to visit, services coming soon.",
    courtExitToast: "⚖️ You step back outside.",
    courtRoomToast: (n) => `${n} — opening soon.`,
    courtRoomToastLive: (n) => `${n} — open.`,
    /* ═══ ZIP 439 — front desk, elections, registers ═════════════════════ */
    hallClerkName: "Léonie Sarrazin",
    hallClerkRole: "front desk",
    promptHallClerk: "E: talk to the front desk",
    promptMayorDoor: "E: speak to the mayor",
    hallClerkHello: "Good morning! What can I do for you?",
    hallClerkAgain: "Anything else?",
    hallClerkClose: "Thank you, goodbye",
    hallTopicAsk: (k) => ({
      mayor: "I would like to meet the mayor.",
      election: "How are the elections going?",
      registry: "May I see the registers?",
      prices: "I am here about the market rates.",
      where: "Where do I find a given service?",
      wedding: "I would like to get married.",
      land: "I would like to buy a plot.",
      ballot: "I am here to vote.",
      fonds: "What is the market hall fund?",
      engineer: "Do you know anyone who draws boats?",
      fishPermit: "I would like a fishing permit.",
    }[k] || k),
    hallTopicTitle: (k) => ({
      mayor: "🎩 Meeting the mayor",
      election: "🗳️ Town elections",
      registry: "📇 Town registers",
      wedding: "💍 Weddings",
      land: "🗺️ Land registry",
      ballot: "🗳️ The ballot",
      fonds: "📜 The market hall fund",
      engineer: "📐 The naval architect",
      fishPermit: "🎣 The fishing permit",
    }[k] || k),
    hallMayorNow: (e, n) => `The sitting mayor is ${e} ${n}.`,
    hallMayorAudience: (d, k, fem) => k === 0
      ? `Today is the audience day: ${fem ? "she" : "he"} is prepared, and has time.`
      : k === 1 ? `Next audience day: tomorrow (day ${d}). On other days, you catch the mayor between two files.`
      : `Next audience day: in ${k} days (day ${d}). On other days, you catch the mayor between two files.`,
    hallMayorHint: "Take the main staircase: the mayor's office is at the far end, on the left. Knock before you enter.",
    hallElecNext: (d, k) => k === 0
      ? "The ballot is held TODAY. The count is shown below."
      : `Next ballot in ${k} day(s), on day ${d}.`,
    hallElecTerm: (t) => `Term no. ${t}`,
    hallElecVotes: "votes",
    hallElecMine: (n) => `including ${n} from your residents`,
    hallElecNoResidents: "None of your residents has taken part yet — they vote as soon as they settle on the farm.",
    hallElecFooter: "The five candidates stand again at every term. The town has several hundred voters: your residents count, they do not decide.",
    hallRegistryTitle: "📇 Register of inhabitants",
    hallRegistryIntro: "The civil registry keeps the list of those living on the farm. It is used for summons, banns and electoral rolls.",
    hallRegistryEmpty: "The register is empty: nobody has settled on your farm yet.",
    hallRegistryCount: (n) => `${n} inhabitant(s) on the roll.`,
    hallRegistryVote: (e, n) => `voted ${e} ${n}`,
    hallFondsIntro: "It's what guarantees nobody ever sells in town for less than at their own farm. Nobody here knows what feeds it — the services were never able to establish where the revenue comes from, and the town is about to close it for want of a known holder.",
    hallFondsWhere: "The notice is up on the news board, on the square. Go and read it; you'll know as much as I do.",
    hallSoonWedding: "The banns are ready and the room is set — the registrar is missing. Come back next update: the wedding room is the second door on the left.",
    hallSoonLand: "The plan is posted at the land registry, first door on the left. The sale itself goes through the courthouse notary: you choose here, you sign there.",
    /* ═══ 2026-09-04 — TOWN FISHING PERMIT ═══════════════════════════════ */
    hallFishPermitIntro: (p, v) => `"Fishing in town waters without authorization is forbidden." A permit costs ${p} gold and stays valid for ${v}.`,
    hallFishPermitHave: (v) => `You have a valid permit for ${v} more.`,
    hallFishPermitNone: "You currently have no valid permit.",
    hallFishPermitBanned: (v) => `"You are barred from returning to town for now, for ${v} more. Come see me after."`,
    hallFishPermitDistrust: (v) => `"After what happened, the administration is staying careful for ${v} more. You may still ask."`,
    hallFishPermitAsk: "Ask for the permit",
    townFishBannedToast: "🚫 You are barred from returning to town for now.",
    townFishNoPermit: "🚨 Caught fishing without a permit! The catch is confiscated.",
    townFishPermitGranted: "🎣 Permit issued by Léonie.",
    townFishPermitBanned: "\"You are currently banned, there's nothing I can do.\"",
    townFishPermitDistrust: "\"After what happened, I'd still rather wait.\" — Léonie refuses.",
    townFishPermitNoGold: "You don't have enough gold for the permit.",
    chatTownFishCaught: (n, g) => `🚨 ${n} was caught fishing without a permit — fined ${g} gold and barred from the train.`,
    candName: (k) => ({
      vasseur: "Odile Vasseur", lantier: "Marceau Lantier", bonnefoy: "Séverine Bonnefoy",
      delaunay: "Ninon Delaunay", toussaint: "Basile Toussaint",
    }[k] || k),
    candPlatform: (k) => ({
      vasseur: "water and fields",
      lantier: "bridges and paths",
      bonnefoy: "order and accounts",
      delaunay: "the lake and the park",
      toussaint: "schools and archives",
    }[k] || ""),
    hallBoardTitle: "🏛️ Valley Town hall",
    hallBoardIntro: "The town services, floor by floor. The front desk answers on the ground floor, to your right as you come in.",
    hallBoardFooter: "The rates room and the front desk are open. The other counters are being fitted out from one update to the next.",
    courtOpenNow: "✅ Desk open",
    cropTipReady: "ready!",
    cropTipWater: "needs water",
    adsGiftsTitle: "🎁 Promised gifts",
    adsGiftsEmpty: "No gift pending.",
    adsGiftRow: (g, n) => `${g} (promised by ${n})`,
    hostileDamageChat: (n, g0, cr) => `⚠️ ${n} struck: ${g0} gold stolen, ${cr} crop(s) ruined! Gather up to repair!`,
    repairTitle: "🛠️ Repair the damage",
    repairIntro: (n) => `${n} wrecked the farm! Click when the cursor is in the green zone. Every player who succeeds brings full repair closer.`,
    repairHits: (h, t) => `Hits: ${h} / ${t}`,
    repairWin: "Well done! Your share of the repair is complete.",
    repairFail: "Missed... try again while the window is still open.",
    repairProgress: (w0, n0) => `Repair: ${w0} / ${n0} player(s). Almost there!`,
    repairDoneChat: (g0, cr) => `✅ Damage repaired together: ${g0} gold recovered, ${cr} crop(s) replanted!`,
    repairExpired: "The repair window has closed... the damage is permanent.",
    stayTitle: (n) => `🏠 ${n} wants to move in!`,
    stayProposal: (n, j) => `${n} proposes to live on the farm and contribute: "${j}". The vote must be unanimous. On a split vote, a dice roll decides.`,
    voteYes: "✅ For",
    voteNo: "❌ Against",
    voteWaiting: "Vote recorded, waiting for the other players...",
    voteStayChat: (n) => `🎉 Unanimous vote: ${n} is moving in!`,
    residentStarted: (n, job) => `${n} moves into one of the houses for sale and gets to work: ${job}.`,
    // Zip 252: artisans / workshops / products.
    residentMovedIn: (n, job) => `🏡 ${n} moved onto the farm and will ${job}.`,
    residentNoRoom: "No free house left to take in a resident.",
    artisanNoResident: "You first need the matching artisan living with you.",
    // Zip 302: hot air balloon (tourist attraction).
    balloonTitle: "🎈 Hot Air Balloon",
    balloonPilotLabel: "Pilot",
    balloonNoPilot: "No pilot assigned — the business is on hold.",
    balloonPilotAssigned: (n) => `🎈 ${n} takes the controls of the balloon.`,
    balloonPilotRemoved: "🎈 Nobody is piloting the balloon for now.",
    balloonAssignBtn: "Assign as pilot",
    balloonUnassignBtn: "Remove from duty",
    balloonPhaseIdle: (t) => `Next flight: ${t}`,
    balloonPhaseBoarding: (n, cap) => `Boarding now — ${n}/${cap} seats taken`,
    balloonPhaseFlying: "Flying over the farm right now...",
    balloonBoarding: (pilot) => `🎈 ${pilot} readies the balloon — boarding is open!`,
    balloonDeparted: (n, cap) => n > 0 ? `🎈 Takeoff! ${n}/${cap} passengers aboard.` : "🎈 The balloon takes off, empty this time.",
    balloonLanded: (n) => n > 0 ? `🎈 Smooth landing, ${n} happy passenger${n > 1 ? "s" : ""}!` : "🎈 The balloon has landed.",
    balloonTicketSold: (name, n, cap) => `🎫 ${name} climbs aboard (${n}/${cap}).`,
    balloonBuyBtn: (price) => `Book a ride — €${price}`,
    balloonBuyForMeBtn: (price) => `Climb aboard (€${price})`,
    balloonBuyForResidentBtn: (name, price) => `Send ${name} (€${price})`,
    balloonSoldToday: (n) => `${n} ticket${n > 1 ? "s" : ""} sold today`,
    toastBalloonNotBoarding: "Boarding isn't open right now.",
    toastBalloonFull: "The basket is full (4 seats)!",
    artisanBuilt: (b) => `🔨 ${b} built! The artisan can start producing.`,
    buildingName: (bid) => ({ beehive: "Beehive", fromagerie: "Cheese dairy", bakery: "Bakery", sawmill: "Sawmill", sucrerie: "Sugar mill" }[bid] || bid),
    craftName: (item) => ({ honey: "Honey jar", cheeseWheel: "Cheese wheel", cheesePortion: "Cheese portion", eclairChoco: "Chocolate eclair", eclairVanilla: "Vanilla eclair", flanVanilla: "Madagascar vanilla flan", gateauBasque: "Basque cake", butter: "Butter block", bread: "Bread", croissant: "Croissant", chocolatine: "Pain au chocolat", painSuisse: "Pain suisse", yogurtNature: "Plain yogurt", yogurtVanilla: "Vanilla yogurt" }[item] || item),
    craftSold: (name, n, gain) => `Sold: ${n} × ${name} (+${gain} gold)! Common pot topped up.`,
    cheeseCut: (w, p) => `🧀 Cut ${w} wheel(s) into ${p} portions.`,
    promptResident: (n) => `Q — talk to ${n}`,
    recruitAsk: "Ask to move in",
    residentGreet: (n, job) => `Hi! I'm ${n}. My trade is: ${job}.`,
    // Zip 262: skilled visitors introduce their trade explicitly.
    skillLabel: (sk) => ({ beekeeper: "beekeeper", cheesemaker: "cheesemaker", baker: "pastry chef", breadmaker: "baker", lumberjack: "lumberjack", voyager: "traveling merchant", sugarworker: "sugar maker", stylist: "stylist", hairdresser: "hairdresser" }[sk] || sk),
    skillPitch: (sk, n) => ({
      beekeeper: `Hi! I'm ${n}, I'm a beekeeper and I'd like to help you keep bees and jar honey.`,
      cheesemaker: `Hi! I'm ${n}, I'm a cheesemaker and I'd like to help you turn your milk into fine cheese.`,
      baker: `Hi! I'm ${n}, I'm the pastry chef and I'd like to help you bake pastries and cakes.`,
      breadmaker: `${n}. Baker. I make the bread and the viennoiseries. If you've got butter, good; otherwise it's plain bread.`,
      lumberjack: `Hi! I'm ${n}, I'm a lumberjack and I'd like to help you fell trees and break rocks.`,
      voyager: `Hi! I'm ${n}, I'm a traveling merchant and I'd like to sail the world to bring you rare goods.`,
      // Jérôme Martial's bio: introduces himself by his nickname, explains he
      // left Martinique to find work elsewhere and support his family back
      // home, and is proud to bring his sugar-making know-how to the farm.
      sugarworker: `Bel bonjou! You can call me Ti Jérôme. I'm from Martinique — I had to leave to find work elsewhere and support my family back home. Today I'm proud to be part of the farm and bring my sugar-making know-how.`,
    }[sk] || `Hi! I'm ${n}.`),
    // Zip 299: short activity-related line shown in a bubble above an artisan
    // when the player walks up to them.
    skillTalk: {
      beekeeper: ["The bees are in a good mood today!", "A few more jars and the honey's ready.", "Shh… don't spook my bees.", "The honey flows well this season."],
      cheesemaker: ["This wheel needs to age a little more.", "Bring me milk and I'll work wonders!", "Smell this wheel — pure delight.", "The cellar's at just the right temperature."],
      baker: ["Welcome, so lovely to see you! 🌞", "Oven's hot, the cakes are coming!", "Have a bun while it's warm — on the house!", "Smells like fresh pastry, doesn't it? Help yourself!"],
      // Zip 301: Rosalie — bitter, speaks rarely and curtly.
      breadmaker: ["What now.", "The bread's ready when it's ready. Not before.", "You planning to just stand there?", "No butter, no viennoiseries. That's how it is.", "Hmph.", "You want to fight, is that it? You want to fight?", "...", "Want me to put you in the oven?", "Back off."],
      lumberjack: ["I fell, I saw, I crack rocks!", "One more tree and I'll take a break.", "The wood goes straight to our common stock.", "My axe has never been sharper."],
      voyager: ["I set sail again soon for distant lands.", "I brought back rare goods from afar.", "Place an order and I'll find it for you!", "I already miss the open sea."],
      // Jérôme Martial's Creole lines — kept identical to the French version,
      // as requested ("Sawfe" and "pani tchak" are Creole, not translated).
      sugarworker: ["Bel bonjou !", "Sawfe", "pani tchak"],
    },
    // Zip 327: René's "withdrawn"/grumpy phases, independent of his work/
    // break cycle — see RENE_GRUMPY_CYCLE_MS.
    skillTalkGrumpy: {
      beekeeper: ["...", "... Not in the mood right now. Don't talk to me.", "Want me to sting you?"],
    },
    // Zip next: Chloé/Rosalie scenes. Zip 371: this block is NOT a fallback —
    // it is a full set, same scene count and same line count as fr. The former
    // "EN fallback / FR is the primary set" note was wrong and misleading.
    // Translation rule (Guillaume, zip 371): translate the EFFECT, not the words.
    // Where a literal rendering kills the joke, write a different joke that lands
    // in English. `turn: true` MUST mirror fr line for line — it drives an
    // animation (Rosalie turning away), and its absence was invisible in review.
    chloeRosalieScenes: [
      [{ who: "chloe", text: "Rosalie! We do NOT talk to people like that!" }, { who: "rosalie", text: "I was just telling the truth." }, { who: "chloe", text: "We don't do truth here, Rosalie. We do POLITE!" }, { who: "rosalie", text: "...Fine, fine, I get it." }, { who: "chloe", text: "Sorry, she had a rough night..." }],
      [{ who: "chloe", text: "I heard ALL of that from the bakery, you know!" }, { who: "rosalie", text: "I'm allowed an opinion, aren't I?" }, { who: "chloe", text: "Not like that, Rosalie, NEVER like that!" }, { who: "rosalie", text: "Okay, okay, got it..." }, { who: "chloe", text: "A bit of manners! Just a little bit!" }, { who: "rosalie", text: "That's the sourdough growling. Not me.", turn: true }, { who: "chloe", text: "Sorry about her. She's got a heart of gold. Under there. Somewhere." }, { who: "rosalie", text: "Hmph." }],
      [{ who: "chloe", text: "One more time, ONE, and you're the one apologizing at the market!" }, { who: "rosalie", text: "You'd never do that." }, { who: "chloe", text: "Try me." }, { who: "rosalie", text: "...Fine, fine, never mind." }, { who: "chloe", text: "Sorry about her. Bread makes her... expressive." }],
      [{ who: "chloe", text: "Rosalie." }, { who: "rosalie", text: "What." }, { who: "chloe", text: "You know exactly what." }, { who: "rosalie", text: "No idea." }, { who: "chloe", text: "Rosalie." }, { who: "rosalie", text: "...Fine, MAYBE I overreacted a bit." }, { who: "chloe", text: "Sorry, that wasn't very nice of her..." }],
      [{ who: "chloe", text: "We respect people here, Rosalie, end of st—" }, { who: "chloe", text: "OH MY BREAD!", ms: 1800 }, { who: "rosalie", text: "...Saved by the bell.", turn: true }, { who: "chloe", text: "Sorry anyway!" }],
      [{ who: "chloe", text: "That was really, really not nice!" }, { who: "chloe", text: "Rosalie?" }, { who: "rosalie", text: "I didn't say anything." }, { who: "chloe", text: "Exactly. Will you ever apologize?" }, { who: "rosalie", text: "We'll see.", turn: true }, { who: "chloe", text: "...and sorry for my tone, but someone had to." }],
      [{ who: "chloe", text: "HEY!", ms: 1600 }, { who: "chloe", text: "Is that ALL you have to say for yourself?!" }, { who: "rosalie", text: "...Sorry." }, { who: "chloe", text: "There. Wasn't so hard." }],
      [{ who: "chloe", text: "We do not grumble at customers. WE. DO. NOT. GRUMBLE.", ms: 4200 }, { who: "rosalie", text: "...Done with the list?" }, { who: "chloe", text: "There's a fourth point if you insist." }, { who: "rosalie", text: "No, no, I got the general idea." }, { who: "chloe", text: "Sorry about her. All crust." }, { who: "rosalie", text: "Thanks... I think." }],
      [{ who: "chloe", text: "Rosalie, seriously! We don't talk to people like that!" }, { who: "rosalie", text: "It was nothing. A remark. A fact." }, { who: "chloe", text: "It wasn't nothing." }, { who: "chloe", text: "...Sorry anyway, maybe that was a bit much." }, { who: "rosalie", text: "...Eh. It's fine." }],
      [{ who: "chloe", text: "EXCUSE ME?! Calm DOWN, Rosalie!" }, { who: "rosalie", text: "FINE, I get it, no need to make a meal of it!" }, { who: "chloe", text: "Sorry, I got carried away... come here. Hug it out?" }, { who: "rosalie", text: "NO." }, { who: "chloe", text: "Fine, suit yourself." }],
      [{ who: "chloe", text: "Rosalie, ENOUGH, you can't take it out on everyone!" }, { who: "rosalie", text: "I'm not taking anything out on anyone!" }, { who: "chloe", text: "It's not because René left you that the whole village must pay!" }, { who: "rosalie", text: "We... we don't talk about René here." }, { who: "chloe", text: "I know. But you can't stay mad at the whole world." }, { who: "rosalie", text: "I'm NOT mad. I'm... busy." }, { who: "chloe", text: "Of course." }, { who: "rosalie", text: "...Get back to your oven, Chloé.", turn: true }, { who: "chloe", text: "She's doing better, actually, believe it or not." }],
    ],
    // Tristan/Jérôme rivalry scenes. Zip 371: full set, not a fallback (see the
    // note on chloeRosalieScenes above). Nickname kept consistent across V7/V9:
    // "little lollipop" renders "petit sucre d'orge" — same cheap sugary object,
    // plus the English sense of "sucker", which the French does not carry.
    // "ridiculous little man" (V7) and "pathetic little man" (V8/V10) are kept
    // distinct, as in fr: reusing one for the other flattens all three scenes.
    tristanJeromeScenes: [
      [{ who: "tristan", text: "Hanging around my woodpile again, Jérôme?" }, { who: "jerome", text: "Your woodpile? The whole village shares it, weekend lumberjack." }, { who: "tristan", text: "Say that again." }, { who: "jerome", text: "#%!&, you heard me fine." }, { who: "tristan", text: "You asked for this." }],
      [{ who: "jerome", text: "Well, if it isn't the lumberjack. I can smell the sawdust from here. Come to sniff around MY sugar mill?" }, { who: "tristan", text: "Just passing by. Unlike you, I actually WORK." }, { who: "jerome", text: "Work? You crack rocks, Tristan, that's not a trade." }, { who: "tristan", text: "Say that to my face." }, { who: "jerome", text: "Gladly, you #%!& lumberjack." }, { who: "tristan", text: "Fine. Fine then." }],
      [{ who: "tristan", text: "Jérôme." }, { who: "jerome", text: "What." }, { who: "tristan", text: "What exactly are you telling people about me at the market?" }, { who: "jerome", text: "The truth. That you've got the build of a lumberjack and the wit of a log." }, { who: "tristan", text: "Very funny. No, really. Very funny." }, { who: "jerome", text: "I think so too, yes." }, { who: "tristan", text: "#%!&, you'll see what a log feels like." }, { who: "jerome", text: "Be my guest." }],
      [{ who: "tristan", text: "You got a problem with me, Jérôme?" }, { who: "jerome", text: "You, entirely, are my problem." }, { who: "tristan", text: "#%!&." }, { who: "jerome", text: "Likewise." }],
      [{ who: "tristan", text: "You really have no manners at all, Jérôme." }, { who: "jerome", text: "Rude, me? At least I know how to talk to people." }, { who: "tristan", text: "You spend your time insulting the whole village!" }, { who: "jerome", text: "And you spend yours doing nothing useful." }, { who: "tristan", text: "#%!&, say that again." }, { who: "jerome", text: "Gladly." }],
      [{ who: "jerome", text: "Honestly, Tristan, what use are you around here?" }, { who: "tristan", text: "I work harder than you, you two-bit sugar maker." }, { who: "jerome", text: "Mostly you work at following me around. You're just jealous that Ingrid likes me." }, { who: "tristan", text: "That's nonsense, it has nothing to do with it!" }, { who: "jerome", text: "It has everything to do with it. You're a jealous nobody, that's what you are." }, { who: "tristan", text: "#%!&, you'll regret saying that." }, { who: "jerome", text: "We'll see." }],
      [{ who: "tristan", text: "Well, well. If it isn't little lollipop, out of his shop for once." }, { who: "jerome", text: "Little lollipop makes twice your revenue, Tristan." }, { who: "tristan", text: "Your revenue, your revenue... that's the only word you know." }, { who: "jerome", text: "Because all you've got is logs, exactly." }, { who: "tristan", text: "Say that again, you ridiculous little man." }, { who: "jerome", text: "Little man? Look at the size of you next to the size of your head." }, { who: "tristan", text: "#%!&, you're really starting to fire me up." }, { who: "jerome", text: "Good, makes a change from sawdust." }, { who: "tristan", text: "You asked for this." }],
      [{ who: "jerome", text: "So, log-boy, sleep well last night?" }, { who: "tristan", text: "Always so charming, Jérôme." }, { who: "jerome", text: "Always so charming. And you, always so... furniture." }, { who: "tristan", text: "Furniture? Furniture that could fold you in half, you mean." }, { who: "jerome", text: "Go on then, muscles, we'll see who folds who." }, { who: "tristan", text: "Pathetic little man. You're very brave when there's a crowd around." }, { who: "jerome", text: "And you're very clever when there's nobody around to check, apparently." }, { who: "tristan", text: "#%!&. That's enough now." }, { who: "jerome", text: "Finally, a short sentence, well done." }],
      [{ who: "tristan", text: "Jérôme, I heard what you told Ingrid yesterday." }, { who: "jerome", text: "Oh yeah? Well, it's not like it was false." }, { who: "tristan", text: "You said I could only count up to three logs." }, { who: "jerome", text: "And have you proven otherwise since?" }, { who: "tristan", text: "Keep it up, little lollipop, keep it up." }, { who: "jerome", text: "Little lollipop, little lollipop... that's all you've got in stock. The sugar mill is mine, not yours." }, { who: "tristan", text: "Ridiculous. You're ridiculous, that's what you are." }, { who: "jerome", text: "Ridiculous but loved by everyone. You're just a lumberjack. And alone." }, { who: "tristan", text: "#%!&, there it is, you got me." }, { who: "jerome", text: "Finally, a win, for today." }],
      [{ who: "tristan", text: "You got a problem, Jérôme?" }, { who: "jerome", text: "You. Entirely. That's been my problem from the start." }, { who: "tristan", text: "Say that again, you pathetic little man." }, { who: "jerome", text: "Pathetic? Look at you, you're already shaking with rage." }, { who: "tristan", text: "#%!&." }, { who: "jerome", text: "Still so chatty, I see." }],
    ],
    toastTJStorm: (name, target) => `⚠️ ${name} is marching straight at ${target} — trouble's brewing, come see!`,
    toastTJBrawlStart: (n1, n2) => `💥 A brawl breaks out between ${n1} and ${n2}!`,
    tjCrowdLines: [
      "Uh oh, this is getting ugly!",
      "They're really going to fight...",
      "Someone should break this up!",
      "This isn't pretty to watch.",
      "Those two again...",
      "I hope it stops there.",
      "This is going to end badly.",
      "Calm down, you two!",
      "Ohhhh!",
      "Ohhhh, that one landed.",
      "Oof, I would NOT have liked to be told that!",
      "Ooooh, right in the ego.",
      "Ouch ouch ouch, dead center.",
      "That's gonna leave a mark.",
      "He did not hold back on that one.",
      "Well that escalated fast.",
    ],
    tjAfterLines: [
      "Well, that's that...",
      "Saw that coming.",
      "Ugh. Those two, always the same.",
      "Alright, back to work.",
      "Hope they calm down eventually.",
      "Those two really know how to wound each other.",
      "Honestly, I wouldn't have taken being talked to like that.",
      "Good grief, the mouths on those two.",
    ],
    toastTJBrawl: (loser) => `🤕 ${loser} got roughed up and will be stuck in place for a while.`,
    healResidentChat: (healer, hurt) => `🩹 ${healer} bandaged ${hurt}, reducing their downtime.`,
    healResidentPartialChat: (healer, hurt, mn) => `🩹 ${healer} applied a bandage to ${hurt}: ${mn} min of downtime left (another bandage can help!)`,
    residentNeedBuilding: (b) => `Build me a ${b} (buyable with gold at the shop) and I'll produce for the farm!`,
    residentBuildingReady: (b) => `My ${b} is running. Keep our stocks filled and I'll do the rest!`,
    residentLumberjackLine: "I fell trees, break rocks and saw planks all day — it all goes into our common stock.",
    residentCloseBtn: "See you later",
    // "Resident relationships" feature: small section listing who they get on
    // with or avoid. Meant to evolve over time (see RESIDENT_AFFINITIES).
    residentAffinitiesTitle: "Relationships",
    residentAffinityAlly: (n) => `Friends with ${n}`,
    residentAffinityEnemy: (n) => `At odds with ${n}`,
    // Jérôme's Creole interjection, occasionally used before replying to a
    // stinging remark from Tristan (not systematic) — kept identical to FR.
    jeromeInterjection: "Kisa i ka di mwen ?",
    // Zip 253: enriched resident card + Staff tab.
    residentRoleTitle: "Output",
    residentNotWorkingYet: "No workshop yet — still settling in.",
    residentProdHoney: (n) => `Hive humming — ${n} honey jar(s) in store.`,
    residentProdCheese: (w, p, b, yn, yv) => `Dairy running — ${w} wheel(s), ${p} portion(s), ${b | 0} butter in store, ${yn | 0} plain yogurt(s), ${yv | 0} vanilla yogurt(s).`,
    // Zip 301: Rosalie's bread + viennoiserie line.
    residentProdBread: (bread, cr, ch, ps) => `Bakehouse — ${bread} bread, ${cr} croissant(s), ${ch} pain(s) au chocolat, ${ps} pain(s) suisse(s).`,
    // Zip 301: cheese/butter ratio control (Ingrid's card).
    cheeseRatioTitle: "Cheese / butter split",
    cheeseRatioLine: (cheese, butter) => `Cheese ${cheese}% · Butter ${butter}%`,
    cheeseRatioButterShort: "Butter",
    bakeryCustomerBought: (name, n, gain) => `A morning customer bought ${n} × ${name} (+${gain} gold)!`,
    bakeryPriceTitle: "Selling prices",
    bakeryPriceLine: (name, price, def) => `${name}: ${price} gold/each${price !== def ? ` (default ${def})` : ""}`,
    residentProdPastry: (ec, ev, fl, gb) => `Oven's on — ${ec} chocolate eclair(s), ${ev} vanilla eclair(s), ${fl} Madagascar vanilla flan(s), ${gb} Basque cake(s) ready.`,
    residentProdWood: (w, s, p) => `Common stock: ${w} wood, ${s} stone, ${p} plank(s) brought in.`,
    residentSeeBtn: "View",
    // Zip 258: baker out-of-ingredients alert.
    bakeryAlertShort: "⚠️ Out of ingredients",
    craftMissingIngredientName: (k) => ({
      flour: "flour", milk: "milk", egg: "eggs", cocoa: "cocoa",
      vanilla: "vanilla", tonka: "tonka bean", butter: "butter",
    }[k] || "some ingredients"),
    bakeryAlertLine: (list) => `⚠️ Oven stopped — I'm out of ${list}!`,
    bakeryAlertTitle: "The baker needs ingredients",
    bakeryAlertMsg: (list) => `I can't carry on: I'm out of ${list}. Top up our stocks and I'll get right back to it!`,
    bakeryAlertToast: (list) => `🍰 The baker is out of ${list} — production stopped.`,
    bakeryNotifSee: "View",
    // Zip 280: jewelry workshop (no role, open to every player).
    shopJewelryTitle: (cost) => `Jewelry workshop (${cost} gold)`,
    shopJewelrySub: "Open to everyone — design and sell unique jewelry.",
    shopJewelryOwned: "Built",
    shopJewelryComingSoon: "Coming soon — not yet available for purchase.",
    comingSoonLabel: "Coming soon",
    jewelryDesignRowTitle: "Design a piece",
    jewelryDesignRowSub: "Pick the type, material, cut, and price.",
    jewelryDesignBtn: "Open",
    jewelryBuiltChat: "💍 The jewelry workshop is open — start designing!",
    jewelryMadeChat: (name, typeName) => `💍 ${name} designed: ${typeName}.`,
    jewelrySoldChat: (gain) => `💰 Jewelry sold: +${gain} gold.`,
    jewelryTypeName: (id) => ({ earrings: "Earrings", bracelet: "Bracelet", necklace: "Necklace", chain: "Gold chain" }[id] || id),
    jewelrySellTitle: "Jewelry in store (shared pool)",
    jewelryPieceTitle: (typeName, gemName) => `${typeName} (${gemName})`,
    jewelryMakerHint: (name) => `Designed by ${name}`,
    jewelrySellBtn: "Sell",
    jewelryDesignTitle: "Design a piece",
    jewelryPreviewLine: (typeName, shapeName, gemName) => `${typeName} — ${shapeName} cut, ${gemName}`,
    jewelryTypeLabel: "Jewelry type",
    jewelryMaterialLabel: "Material (gem)",
    jewelryShapeLabel: "Cut",
    jewelryPriceLabel: "Sale price",
    jewelryStockLine: (goldHave, goldNeed, gemHave, gemNeed) => `Gold available: ${goldHave}/${goldNeed} — Chosen gem available: ${gemHave}/${gemNeed}`,
    jewelryNoGoldHint: "Not enough gold in the shared stock.",
    jewelryNoGemHint: "Not enough of that gem in the shared stock.",
    jewelryMakeBtn: "Craft",
    toastJewelryNoGold: "Not enough gold in the shared stock.",
    toastJewelryNoGem: "Not enough of that gem in the shared stock.",
    toastCropWrongType: "This tile already has a different crop — harvest it before planting something else.",
    toastCropMaxed: "Tile already full (5 seeds max).",
    // Zip 258: Eduardo Da Fonseca, the great-voyager trader.
    voyagerStatusHome: "Back in the village — ready to set sail again.",
    voyagerStatusAway: (d) => `Away on a voyage — back in ~${d}.`,
    voyagerOrderBtn: "Order a voyage",
    voyagerSellBtn: "Resell the goods",
    voyagerOrderTitle: "🌍 Order a voyage from Eduardo",
    voyagerOrderHint: "Pick the world goods to bring back. The farther the region, the pricier the goods and the longer the trip. Paid up front.",
    voyagerTripDays: (d) => `${d} day(s) of travel`,
    voyagerUnitCost: (c) => `${c} gold/unit`,
    voyagerTotal: (c) => `Total: ${c} gold`,
    voyagerSendBtn: "Send Eduardo",
    voyagerCancelBtn: "Cancel",
    voyagerEmptyOrder: "Add at least one product.",
    voyagerDeparted: (d) => `🐎 Eduardo sets off (back in ${d}). Fair winds!`,
    voyagerBusyToast: "Eduardo is already away on a voyage.",
    voyagerReturned: (goods) => `🧳 Eduardo is back with: ${goods}!`,
    voyagerReturnNotifTitle: "Eduardo is back!",
    voyagerSurpriseTag: " (+ surprise)",
    voyagerSellTitle: "🌍 World goods to resell",
    voyagerSellRow: (name, n) => `${name} × ${n}`,
    // Zip 370: `tonka` was missing here even though the tonka bean is in
    // WORLD_GOODS — Eduardo's return notification showed the raw internal key
    // ("tonka ×3"). This table must cover WORLD_GOODS in full: any product added
    // there must be added here too, in BOTH blocks (the `|| key` fallback fails
    // silently).
    worldGoodName: (key) => ({ vanilla: "Vanilla pod", coffee: "Coffee", cinnamon: "Cinnamon", cocoa: "Cocoa", pineapple: "Pineapple", coconut: "Coconut", tonka: "Tonka bean" }[key] || key),
    voyagerProdLine: (n) => n > 0 ? `Voyager's counter — ${n} world good(s) in store.` : "Great-voyager trader — ready to depart.",
    // Zip 259: evict a resident + returning ex-resident.
    residentsSectionTitle: "Residents",
    kickBtn: "Vote to evict",
    kickTally: (n, m) => `Eviction: ${n}/${m} votes`,
    kickedChat: (name) => `👋 ${name} has been evicted and vacates their house.`,
    kickVotedToast: "Your eviction vote is recorded.",
    exileReturnChat: (name) => `${name} is back in the village and wants a word…`,
    pleaTitle: (name) => `${name} is back`,
    pleaAccept: "Take them back",
    pleaRefuse: "Refuse",
    notifPlea: "wants a word",
    exileReacceptedChat: (name) => `🏡 ${name} moves back in — good to see them again!`,
    exileRefusedChat: (name) => `${name} leaves for good.`,
    exilePlea: (mood, vi) => (({
      touching: [
        "…I don't understand. I was so happy with you. Could I come back? I'll do better, I promise.",
        "I missed you every single day. This farm was my family. Please, give me a second chance.",
        "I haven't slept since I left. Tell me what I did wrong and I'll fix it — just take me back.",
        "I walked for hours to come back. My heart stayed here, with you. Let me come home…",
      ],
      bitter: [
        "So you toss people out like worn-out tools? You'll regret this, believe me.",
        "I'm back, but not to beg. You were unfair, and you know it perfectly well.",
        "I gave everything to this farm, and this is how you thank me. Pathetic.",
        "Don't think I'll forget. You always reap what you sow.",
      ],
      healthy: [
        "Hello. I respect your decision. I just came to say a proper goodbye — and thank you for everything.",
        "No hard feelings, truly. I loved living here. If a spot ever opens up, think of me.",
        "That's life! I'm doing great. I only wanted to thank you before turning the page.",
      ],
    }[mood] || [])[vi] || ""),
    exileYes: (mood) => ({ touching: "Oh, thank you, thank you! I won't let you down this time, I promise!", bitter: "…Fine. I accept. But don't you do that to me again.", healthy: "Gladly! Thank you for your trust — I'll take my place back with a smile." }[mood] || ""),
    exileNo: (mood) => ({ touching: "I… I understand. Take care of the farm. Farewell.", bitter: "Right. You'll get what's coming to you.", healthy: "No worries, I expected as much. Take care, truly!" }[mood] || ""),
    artisanShopTitle: "🛠️ Artisan workshops",
    artisanBuyBtn: "Build",
    artisanOwnedBtn: "✅ Built",
    artisanLockedRow: "🔒 Recruit the artisan to unlock",
    craftSellTitle: "🧺 Artisan goods",
    craftRow: (name, n) => `${name} × ${n}`,
    craftPortionBtn: (n) => `Cut a wheel → ${n} portions`,
    petFullTitle: "Companion bag full",
    petFullSub: (petName, max) => `A visitor wants to give you ${petName}, but you already have ${max} companions. Release one to take it in, or decline the gift.`,
    petFullRelease: "Release & accept",
    petFullDecline: "Decline the gift",
    voteDiceChat: (n, r, st) => `🎲 Split vote, the die shows ${r}: ${n} ${st ? "stays!" : "leaves..."}`,
    voteLeaveChat: (n) => `${n} leaves, the vote did not pass.`,
    residentTag: (j) => `Resident: ${j}`,
    notifAsk: (n) => `${n} is waiting at the townhall`,
    notifWantsBuy: (q, c) => `Wants to buy ${q} × ${c}`,
    notifWantsChat: "Just wants to chat",
    notifDemand: (g0) => `Demands ${g0} gold!`,
    notifStay: "Asks to move in!",
    townhall: "Townhall",
    seaSectionHint: "Rare sea creature, sells high.",
    seasonSpring: "Spring",
    seasonSummer: "Summer",
    seasonAutumn: "Autumn",
    seasonWinter: "Winter",
    codeTitle: "🌾 Valley Farm",
    codePrompt: "Enter a farm code to continue an existing game, or a new code to start a new farm. The same code always reloads the same farm.",
    codePlaceholder: "Farm code (e.g. garden)",
    codeLoad: "Open the farm",
    codeLoading: "Loading the farm…",
    codeEmpty: "Choose a farm code.",
    codeDbError: "Farm saves unavailable. Did you run supabase/upgrade-005.sql?",
    csTitle: "🌾 Valley Farm",
    csSub: "Co-op farm: grow, chop, mine and sell with your team.",
    btnChangeChar: "🧑‍🌾 Change character",
    namePlaceholder: "Your farmer name",
    fermier: "Farmer (M)",
    fermiere: "Farmer (F)",
    joinBtn: "Join the farm!",
    connecting: "Connecting to the farm…",
    waitWorld: "Waiting for the host to open the farm…",
    goldCommon: "gold (shared pot)",
    day: "Day",
    playersOnline: (n) => `${n} player(s) online`,
    // 2026-12-22 — the town pool (piscine.js, PiscineAnnonce.js): poster, building site, gossip.
    // 2026-12-22 — the town baths, inside (`bainsJeu.js`, `BainsHud.js`)
    /* 2026-12-25 — THE ORGAN (`ConsoleOrgue.js`). Stop names are not translated: they are the ones engraved on the porcelain. */
    orgue: {
      titre: "The organ console", quitter: "Stand up", sansSon: "Sound is off, or this browser is too old: the organ stays silent.",
      midiNon: "This browser cannot read a MIDI keyboard. Chrome, Edge or Firefox can.", midiVide: "No MIDI keyboard found. Plug one in and it will show up here.",
      fixer: "Pick a piston from 1 to 10: it will remember the stops now drawn.", fixee: (n) => `Piston ${n} now holds this registration.`, vent: "Wind",
      fam: { principal: "Principal: the organ's own voice, clear and singing.", flute: "Open flute: round and gentle, with no edge.", bourdon: "Bourdon: a stopped pipe, so half as long; dark and tender.", gambe: "Gamba: a narrow pipe that imitates a bow and speaks slowly.", anche: "Reed: a beating brass tongue. The blaze of the grand jeu.", cromorne: "Cromorne: a reed with a cylindrical body, hollow and nasal. Couperin's soloist.", hautbois: "Oboe: a slender reed, made to sing alone.", voix: "Vox humana: a reed with a very short body. Draw it with the tremulant.", mixture: "Mixture: several small pipes per key, crowning the plenum. Never on its own.", mutation: "Mutation: it sounds a fifth or a third and colours an eight-foot stop.", cornet: "Cornet: five ranks of flutes that melt into one voice, from middle C up.", celeste: "Voix céleste: tuned slightly sharp, it undulates against the gamba." },
      accouple: (a, b) => `Playing the ${b} also pulls down the keys of the ${a}.`, tirasse: (a) => `The feet also pull down the keys of the ${a}.`,
      acc: { x_trem_pos: "The wind of the Positif starts to tremble.", x_trem_rec: "The wind of the Récit starts to tremble.", x_etoile: "A star spins at the top of the case and rings little bells.", x_rossignol: "Two small pipes upside down in water: a bird sings.", x_vent: "The blower. Switch it off while holding a chord: the organ dies with a sigh." },
      public: (n) => n > 1 ? `${n} people are listening` : "Someone is listening", pomper: "Pump", rouleau: "The roll", reprendre: "Resume", pause: "Pause", arreter: "Stop", juste: (a, b) => `${a} right, ${b} wrong`, bilan: (a, b, c) => `${a} right notes, ${b} wrong${c ? `, ${c} missed` : ""}.`, ok: "Close", attend: "The organ is waiting for you",
      cahier: "Scores", piece: (p) => p.en || p.titre, sources: "Bach’s trio sonatas and the fugues BWV 577 and 578 come from", extrait: { theme: "the theme, on the pedals", incipit: "the opening bars", debut: "the beginning" }, oter: (t) => `Remove ${t}`, apporter: "Add a score", formats: "MusicXML (.musicxml, .mxl) or MIDI. MusicXML keeps the voices and the exact spelling of the notes. You can also drop the file on the console.",
      ajoutee: (t, n) => `“${t}” is in the book (${n} notes).`, pleine: "The score is open, but this browser has no room left to keep it.", illisible: (n) => `Cannot read ${n}. It must be a MusicXML or MIDI file.`,
      jeJoue: "I play", partie: { md: "right hand", mg: "left hand", ped: "pedals" }, mode: { attend: "the organ waits for my notes", ensemble: "in time, it plays the rest" }, vitesse: (n) => `Speed: ${n}%`, jouer: "Play", ecouter: "Listen",
      registre: "Registrations", reg: { fonds: "soft eight-foot stops, for preluding", trio: "three clear, equal voices", plein: "principals up to the mixtures", organo: "the plenum with pedal reeds", chant: "a melody and its answer, on two keyboards", fugue: "clear manuals, a soft pedal reed", clair: "principals, no mixture", tierce: "a left-hand solo on the Positif", cromorne: "a hollow, nasal solo", cornet: "a broad right-hand solo", voix: "with the tremulant", celeste: "undulating strings", grand: "reeds and cornet", tutti: "the whole organ" }, annuler: "Push everything in", annulerTxt: "all stops retired",
      pistons: "Under the keyboards, ten pistons recall ten registrations. To keep one of your own: S, then a number. Zero pushes everything in.", boite: (n) => `Récit swell box: ${n}% open`,
      rouleaux: "Rolls", rouleauTxt: "The organ records your gestures, stops included, and plays them back. Start a roll, stand up and go and hear yourself from the nave.", rec: "Record", finRec: "Stop recording", recOn: "Recording…", rouleauN: (n) => `Roll ${n}`,
      reglages: "Settings", temperament: "Temperament", temp: { werck: "from Bach's day", kirn: "by a pupil of Bach", vallotti: "gentle everywhere", meso: "pure thirds, sour distant keys", egal: "the piano's" }, diapason: "Pitch", dia: { 440: "440 Hz, modern", 415: "415 Hz, baroque", 465: "466 Hz, choir pitch" }, souplesse: (n) => `Flexible wind: ${n}%`,
      clavier: "Computer keyboard", rangee: { haut: "Upper rows", bas: "Lower rows" }, lettres: "letters on the keys", tenir: "Hold", tenirTxt: "Notes stay down without your fingers. Play a note again to lift it, Enter to lift them all.", touches: "Enter: hold the notes. Up and down: octave. Tab: manual. With Shift: the lower rows. Left and right: where you look.",
      midi: "MIDI keyboard", midiAuto: "by channel", brancher: "Connect a MIDI keyboard", midiTxt: "Channel 1: Grand-Orgue. 2: Positif. 3: Récit. 4: Pedal. Velocity is ignored, as on a real organ. The sustain pedal turns the page.",
      regard: { jeu: "Keyboards", pupitre: "Music desk", gauche: "Left stops", droite: "Right stops", pieds: "Pedals", tout: "Whole view" },
    },
    /* 2026-12-29 — AT FROUFROU'S, INSIDE (`salonJeu.js`). */
    garfieldNeuf: {
      charge: "Maison Garfield", attente: ["Leo is oiling the crank…", "Carla is straightening a hem, then Leo…", "The velvet is being brushed the right way…", "Bobbin is looking for the best cushion…"], pasDeCarte: "It's a single room, and all of it is worth a look: you can't get lost.",
      ferme: (d) => `💅 Closed for the night. Leo opens every day from 9 to 7. ${d === 0 ? "Carla is in today" : d === 1 ? "Carla will be in tomorrow" : `Carla will be in, in ${d} days`}.`, rendu: (n) => n > 1 ? "👗 Leo caught you at the door: what you were trying on stayed in the shop." : "👗 Leo caught you at the door: what you were trying stayed in the shop.",
      essayer: (nom, prix) => (prix ? `E: try on · ${nom} · ${prix} gold` : `E: try on · ${nom} · already yours`),
      invites: { gaSortir: "E: go out to the street", gaRideau: "E: step behind the curtain", gaMettre: "E: put it on", gaEstrade: "E: step up to the mirrors", gaDescendre: "E: step down", gaGarder: "E: keep it", gaLivre: "E: open the big book", gaLeo: "E: talk to Leo", gaCarla: "E: talk to Carla", gaCordon: "E: peek upstairs", gaBobine: "E: stroke Bobbin", gaClient: "E: strike up a conversation", gaAsseoir: "E: sit and watch", gaLever: "E: stand up" },
      hud: { rien: "Mirrors don't lie. They're just polite.", garder: (p) => `Keep it · ${p} gold`, porter: "It's yours: wear it", rendre: "Give it back", tourner: "Turn around", descendre: "Step down", fermer: "Close the book", manque: (p, n) => `${p} gold · ${n} short`, porte: "Before you go", impaye: (l) => l.length > 1 ? `Not yours yet: ${l.join(", ")}.` : `Not yours yet: ${l[0]}.`, payer: (p) => `Keep and leave · ${p} gold`, rendreTout: "Give back and leave", rester: "Stay", paie: "Leo is ringing it up…" },
      accueilCarla: ["Come in. Wipe your feet. Look at everything.", "Good timing: I was in a fine mood a minute ago.", "One doesn't buy a garment here. One earns it."],
      echoLeo: ["And your boots! Well… if you like.", "Welcome! Madame is delighted. You can tell from the eyebrow.", "I'm Leo. I turn the crank."],
      accueilLeo: [(n) => `Hello ${n || ""}! Madame isn't here. All is well. All is VERY well.`, () => "Come in, come in! I'm the one with the keys today.", (n) => `${n || "Hello"}! Touch anything, I won't tell. Don't tell either.`],
      commande: ["Right away! I'll bring it down from the workshop.", "The crank! I love the crank.", "Stay there, it comes from above."], mains: ["One second, I only have two arms!", "My hands are full of velvet!"],
      fauxLeo: [(n) => `There we are! ${n}! Er…`, (n) => `Your order: ${n}. No?`, (n) => `Oh. ${n}. It's pretty too, mind you.`], fauxCarla: ["Leo. That is not what was asked for.", "Leo! One says a dress, you hear the sea.", "That one, in the window. And the other one, now."], fauxSeul: ["Forget what you saw. I'll start again.", "Madame will never know. Off to the window!"],
      auRideau: ["It's hanging by the curtain, whenever you like.", "The fitting room is yours. The hook pinches a little."], auMiroir: ["I'll be waiting by the mirror.", "Come to the mirrors, I'll hand it to you."], range: ["I'm taking it back upstairs, it was getting cold."],
      porteLeo: ["Leaving with that? Then it's off to the till. Well, I am the till.", "Wait! That one still belongs to the house."], apresVous: ["After you, I haven't finished hesitating.", "Go ahead, go ahead. I have all afternoon."],
      demande: [(n) => `Leo? “${n}”, please. Just to see.`, (n) => `“${n}”. I saw it in a dream, only bigger.`], prend: ["I'll take it. Don't tell me the price.", "It's me all over, better cut.", "I'll keep it on."], renonce: ["Very beautiful. On somebody else.", "I'll be back. I always say that, and I always am."],
      cherCarla: ["A few coins short. Elegance will wait, it's used to it."], cherLeo: ["A little short… I can put it aside. In my head."], venduSeul: ["My first sale on my own! The fourth. But on my own.", "Shall I wrap it? You're wearing it. I won't wrap it."], venduCarla: ["Excellent choice. Mine, that is.", "Wear it on a rainy day, on a feast day, and on a day for no reason."],
      verdictCarla: { gown: "Stand straight. There. Now the dress is the lucky one.", cape: "A cape is worn like a secret: open at the front.", suit: "One would lend you money. That's all a suit is for.", poncho: "That one is from here. It took me a year to admit it, and an hour to love it.", tutu: "Ridiculous on everyone. Except, evidently, on you.", beret: "A finger lower. There. You look like you have an opinion.", capeline: "Shade and mystery. Mostly shade.", tophat: "You just gained eight inches and a dynasty.", beanie: "It's a beanie. I made it very well. Let's say no more.", crown: "The valley has no queen. I'm only saying.", silk: "Silk doesn't keep you warm, it keeps you company.", feather: "One should hear you arrive without hearing you.", fur: "A little too much. So, exactly enough.", knit: "The only itchy thing I allow in here.", tint: ["The right colour isn't noticed. It gets you noticed.", "Yes. That one answers you."] },
      verdictLeo: { gown: "Oh! Oh. I'll fetch a chair. For me.", cape: "Give us a twirl! Another! In your place I'd never stop.", suit: "I feel like calling you the director. Of everything.", poncho: "My grandmother has the same. She wins every argument in it.", tutu: "I tried it on one night, after closing. It suits you better.", beret: "That's it, now you can paint!", capeline: "I can't see your eyes. Very chic, and dangerous on stairs.", tophat: "Mind the chandelier. We have no chandelier. Mind it anyway.", beanie: "I sewed the pompom. Do look at the pompom.", crown: "Your Majesty! May I say Your Majesty? I'm going to say it.", silk: "Slippery, isn't it? I've lost it three times already.", feather: "I'm sneezing, but it's emotion.", fur: "As if Bobbin gave you a very long hug.", knit: "You go into that one in November and come out in March.", tint: ["That's YOUR colour. I say it often. This time it's true.", "The dye bath overflowed, but it was worth it."] },
      carla: ["A straight seam is a promise kept.", "I have dressed the capital. The valley has style without knowing why.", "Never ask if it suits you. Ask who makes you believe it.", "Leo has taste. He hid it, but I found it."], leo: ["Twenty-two items, one wheel. I know them all by sound.", "Madame says I'm wrong one time in three. I think it's a compliment.", "Turn it gently, says Madame. But that's less fun."], leoSeul: ["Today I'm the boss. Which means I sweep, too.", "I sorted the scarves by softness. Close your eyes and try.", "Do you think she'll notice I touched the window?"],
      cordonCarla: "Upstairs is not ready. Nothing I prepare is ever quite ready.", cordonLeo: "Madame is preparing something up there. I saw a carpet. Very, very long. I said nothing.", bobine: "His name is Bobbin. He ate the first one.",
      clients: { g_eugenie: ["I'm not buying. I'm looking very hard.", "That poncho has been winking at me since Monday.", "At my wedding my sleeves were down to here. We lost spoons in them."], g_basile: ["I want a hat that says hello for me.", "They say black is slimming. I'm waiting.", "If the crank stops, do as I do: applaud."], g_violette: ["Tea rose or plum? Plum. No. Wait.", "I come for Bobbin. The dresses are an excuse.", "The window changes every day. So do I, now."], g_octave: ["I need a scarf. For the attitude, not the cold.", "My sister has the same tiara. So she says."], g_prudence: ["Let me catch my breath, then I'm trying the top hat.", "Carla told me “perhaps”. I blushed for three days."] },
      duo: [["Leo, the crank is not a toy.", "No, Madame. A little, Madame."], ["Who put ink next to moss?", "Chance, Madame. I helped it."], ["That dress form has put on weight.", "That's me, Madame. I'm behind it."], ["Your hem, Leo.", "It's on purpose, Madame. Well, it is now."], ["I dreamt of a red carpet.", "And I of a break, Madame."]],
    },
    salonNeuf: {
      charge: "Froufrou's", attente: ["Froufrou is choosing his scissors…", "Lison is working up a lather…", "The bottles are being sorted by mood…", "Pompon is settling on his cushion…"], pasDeCarte: "It's a single room, my treasure: you can't get lost.",
      invites: { slSortir: "E: go out to the street", slFauteuil: "E: take a seat in the chair", slCatalogue: "E: open the book of cuts", slEncore: "E: change your look again", slLever: "E: get up", slVite: "E: go faster", slSeul: "E: actually, I'll choose myself", slAmi: "E: choose your friend's look", slFroufrou: "E: talk to Froufrou", slLison: "E: talk to Lison", slPompon: "E: pet Pompon", slGazette: "E: read a magazine", slAsseoir: "E: sit down", slHabitue: "E: say hello" },
      yeux: { voir: "See the salon through your own eyes, and yourself in the mirror (V)", court: "V", revenir: "Back", souris: "← → or drag the picture to look around · ↓ to get up · V to go back", doigt: "Drag the picture to look around", seance: "Drag the picture to look around · V to go back", debout: "↑ ↓ walk · ← → turn · drag to look", doigtDebout: "Pad to walk, picture to look around" },
      commencer: "Trust Froufrou with my head", blanche: "✨ Let Froufrou decide", laisser: (l) => `🎁 Let ${l.length === 1 ? l[0] : "a friend"} choose`, pour: (n) => `${n}'s new look`, offrir: "That's the one!",
      surpriseFroufrou: "✨ A Froufrou original. He regrets nothing.", surpriseAmi: (n) => `🎁 It was ${n} who chose everything.`,
      accueil: [(n) => `${n || "My treasure"}! Come in, come in, the light is asking for you!`, () => "Your Majesty! A chair awaits you. It has always awaited you.", (n) => `Lison, a towel! It's ${n || "someone important"}!`],
      tard: "We're closing, sweetheart. Stay a while: Pompon loves evening company.", arret: "Stopping there? Very well. An unfinished head keeps its mystery. You owe nothing.", complot: "A hair conspiracy! I adore it. I'm covering the mirror, nobody move.",
      etapes: { cape: ["The cape! Every great moment starts with a cape.", "Don't move. I'm reading your cowlicks.", "Breathe. I'll handle the future."], bain: ["Foam! More! There is never enough foam.", "Close your eyes. Think of a meringue.", "The water is the temperature of good news."], coupe: ["And now… the gesture.", "Not this one. Nor that one. That one, oh yes.", "I don't cut, I set free."], barbe: ["Chin up, like on a coin!", "One whisker astray and a whole life goes astray."], couleur: ["Two more drops. Three. Let's be mad.", "This colour did not exist this morning.", "Don't look yet. I said NOT YET."], casque: ["Five minutes under the dryer. In hairdresser minutes.", "We let the colour think."], voile: ["Three… two… one…"], tour: ["Et voilà!"], fin: ["I'm crying. It's the beauty. It will pass. No, it isn't passing.", "Nobody touch anything. It's perfect.", "Lison, write down the date. This day will matter."] },
      lisonEtapes: { cape: ["Hold still, I won't tie it too tight."], bain: ["Not too hot?", "I scrub behind the ears, everyone forgets."], coupe: ["My first cut all by myself! Well, my fourth.", "I breathe when you breathe."], barbe: ["Gently… gently…"], couleur: ["I followed the recipe. Almost."], casque: ["It purrs, that's normal."], voile: ["Mind your eyes!"], tour: ["Ta-da!"], fin: ["Froufrou, come and see! I did it!"] },
      bavarde: ["Verdi, my treasure! One only cuts straight to Verdi.", "Twelve bottles, twelve tempers. Mint green is the touchiest.", "I have done a bishop, a lion tamer and a rooster. The rooster was the fussiest.", "Have you seen my mirrors? They tell the truth, but kindly.", "Pompon and I have the same hairdresser. Me.", "My darlings, a rebellious lock always has a good reason."],
      lison: ["Froufrou says I have golden hands. For now it's mostly shampoo.", "The secret is the warm towel. He would say genius.", "When he sings off key, the cut is a hard one.", "I sleep above the station. The first train wakes me up, it's handy."], lisonBalai: ["Mind your feet, I'm sweeping!", "We find every colour in here. Yesterday, blue.", "I keep a little to stuff Pompon's cushion. Shh."],
      habitues: { s_colombe: ["I come every day. At my age, one maintains the foundations.", "Pardon? Under this dryer I only hear compliments.", "Platinum is white hair that made it."], s_augustin: ["I came for a beard trim in March. I'm still here.", "It's warm, the seat is good. Why go home?"], s_rosalie: ["I was unsure about pink. Froufrou is never unsure.", "I've been waiting since noon. I don't want my turn to come at all."], s_hector: ["A simple little cut. That's what I said last time, too.", "My wife sent me. She said: “and don't come back the same”."] },
      ragots: [["They say the ice machine swallowed another glove.", "A glove? I was told a hat."], ["The mayor changes hairstyle before every election.", "And promises right after."], ["Barnabé winds the clock even when it works.", "That's love, madam."], ["I saw a light in the crypt last night.", "At night I sleep. I recommend it."], ["Sister Marthe knows everything about everyone.", "Yes, but she only tells half. It's the good half that's missing."], ["At the pool, you slide faster with short hair.", "Now there's an argument Froufrou hasn't found yet."]],
      gazettes: ["📰 “A falling lock pleases, a rising lock surprises.” Next page: the meringue recipe.", "📰 Quiz: which bottle are you? Mostly A: you are Candy pink.", "📰 “I let my friend choose my haircut.” A three-page account, with photos.", "📰 Tip of the month: sleep. Froufrou wrote “or come and see me” in the margin."], pomponTeint: "Woof! (Pompon is wearing your colour.)",
    },
    /* 2026-12-27 — the town hall, inside (`mairieJeu.js`, `MairieHud.js`). */
    mairie: {
      charge: "The town hall of Valley Town", attente: ["Barnabé is winding the clock…", "Léonie is tidying her forms…", "Clémence is sharpening her pencils…", "The wedding room floor is being waxed…"],
      bienvenue: "🏛️ The town hall. Léonie is at the desk, at the back of the hall.", pasDeCarte: "In here, ask Barnabé the way: he will take you there.", tableau: "TODAY'S PRICES", vous: "You",
      leonie: { jour: [(n) => `Hello ${n}! What can I do for you?`, (n) => `Ah, ${n}! The desk is open.`, (n) => `Hello ${n}. Come in, the hall is for everyone.`], soir: [(n) => `Good evening ${n}. I am still here.`, (n) => `Good evening ${n}! The hall is lovely at night.`] },
      firmin: { titre: "Barnabé, the usher", sous: "He knows every door in the building.", demande: "Where would you like to go?", suivre: (l) => `Follow Barnabé ${l}`, seul: "I'll go alone",
        part: ["This way, please.", "Follow me, it's close by.", "After me."], attend: ["I'll wait for you.", "Take your time.", "Over here!"],
        la: { accueil: "Here is the desk. Léonie has the plans, the register and the elections.", cours: "The price board. A green arrow means it goes up tomorrow.", maquette: "Our town in miniature. Each flag is someone walking around it.", conseil: "The council chamber. Thirty desks, and never thirty opinions.", plans: "The town plans. Clémence keeps them up to date.", maire: "The mayor's office. Knock before you go in.", mariages: "The wedding room. I have already cried twice this month.", archives: "The archives. Basile knows where everything is. Only Basile.", jardin: "The garden. People come here to catch their breath. Ninon serves coffee, under the gallery." } },
      lieux: { accueil: "To Léonie's desk", cours: "To the price board", maquette: "To the miniature town", conseil: "To the council chamber", plans: "To the plan room", maire: "To the mayor", mariages: "To the wedding room", archives: "To the archives", jardin: "To the garden" },
      vers: { accueil: "to the desk", cours: "to the price board", maquette: "to the miniature town", conseil: "to the council chamber", plans: "to the plan room", maire: "to the mayor's door", mariages: "to the wedding room", archives: "to the archives", jardin: "to the garden" },
      odile: { titre: "Clémence, the surveyor", sous: "She measures the town and draws its plans.", questions: { ville: "How many houses are there?", piscine: "What about the swimming pool?", maquette: "Did you build the model?" },
        ville: (q) => `I count ${q.maisons} on my plans. I measured every one.`, piscine: (q) => (q.piscine ? "It has its name and its file. The site is in the north-east." : "The site is ready, in the north-east. It needs a file signed by the mayor."), maquette: "Yes, house by house. At night I light the windows." },
      visiteurs: { m_ada: ["I'm waiting for my turn. It's nice in here.", "The sun goes round the hall. I watch it pass."], m_paul: ["I check the prices before I go to the market.", "When the arrow goes up, I keep my vegetables one more day."], m_rose: ["I have an appointment with the mayor. I'm early.", "Barnabé winds the clock every hour."], m_leon: ["The mayor sees people behind that door.", "I'm watching the fish. They don't need an appointment."],
        m_elie: ["Shh. She's about to move her rook.", "Three games yesterday. I won the fourth, she wouldn't count it."], m_josette: ["He thinks I haven't seen his bishop.", "I come for the chess. And for Ninon's coffee."], m_luce: ["I work upstairs. I take my break here, every day.", "Ten minutes. Well, fifteen."], m_marius: ["When it rains, you can hear it on the glass. It's lovely.", "I came for a form. That was Tuesday."], m_iris: ["I read better here than at home.", "One more chapter, then I'm off."], m_gaspard: ["They say the oldest carp has known three mayors.", "I'm listening to the water."] },
      ninon: ["A coffee? Pick a table, I'll bring it over.", "Sit wherever you like, your cup is on its way.", "The hot chocolate has hazelnut in it today. Go and sit down.", "No coins in here: it's on the town."],
      basile: { travail: ["Filed by year, then by street, then by mood.", "The oldest paper in town is a bill. It still hasn't been paid.", "Everything the town ever wrote is here. Even the spelling mistakes."], pause: ["Do I smell of dust? That's normal, it's paper.", "A coffee, a look at the carp, and back I go.", "They know me. Especially when I have bread."] },
      carpes: ["A few crumbs, and they all come.", "The big white one always goes first.", "They already ate this morning. They won't tell you."],
      ville: { mairie: ["The town hall", "You are here, under the dome."], tribunal: ["The courthouse", "Right next door, across the esplanade."], cathedrale: ["The cathedral", "You can play the organ there, and climb to the bells."], marche: ["The market", "Your crops sell there at the prices on the board."], place: ["The square", "It changes with every season."], piscine: ["The swimming pool site", "In the north-east, at the end of the street."], boules: ["The boules pitch", "The club plays there almost every day."], gare: ["The station", "The train from the farm stops there."] },
      yeux: "Look through your own eyes (V)", pasIci: "You can't look through your own eyes from here: take a few steps into the room.", merci: "Thanks, that's all", avant: "Previous place", apres: "Next place", reculer: "Step back",
      invites: { mvPorte: "E: push the door", mvSortir: "E: go out to the square", mvLeonie: "E: talk to Léonie", mvCours: "E: read the prices", mvMaire: "E: knock at the mayor's door", mvHuissier: "E: ask Barnabé the way", mvMaquette: "E: lean over the town", mvGeometre: "E: talk to Clémence", mvVisiteur: "E: say hello", mvAsseoir: "E: sit down", mvLever: "E: stand up", mvQuitter: "E: step back", mvVis: "E: take the little staircase", mvCafe: "E: ask Ninon for a coffee", mvArchiviste: "E: talk to Basile", mvCarpes: "E: throw crumbs to the carp" },
    },
    nef: {
      bienvenue: "⛪ The cathedral of Valley Town", charge: "The cathedral of Valley Town", vueVient: "Looking up: the view is on its way…", dehors: "⛪ Back on the forecourt.", pasDeCarte: "No map in here: look up instead.",
      /* 2026-12-25 — THE BELL CHAMBER (`clocherJeu.js`) */
      crypte: {
        bienvenue: "🕯️ The crypt. It is much older than the church. Mind the steps, no two are the same height.", bienvenueNuit: "🔦 Your torch is all there is. V to see through your own eyes; E, at any moment, to run back up.",
        ferme: "🔒 Closed at night. The lock looks tired… worth a closer look (V), when nobody is watching.", marthe: ["It is closed at night. Come back tomorrow, I will leave the light on.", "The crypt is asleep. You should be too.", "I can see you, you know."], pale: "You look quite pale. Have you been running?", prise: "It is closed at night. Come now, leave that poor gate alone.",
        nuitTombe: "🔦 Lights out, up there. Luckily you have your torch.", jourVient: "🕯️ The lamps are coming back on. It is day, up there.",
        fiches: {
          mosaique: ["The mosaic", "The floor of a Roman house. People built on top of it, then on top of that; it never moved."], chauffage: ["The heating", "These stacks of brick held the floor up. Hot air from a fire ran underneath: you could walk barefoot, even in winter."],
          oiseaux: ["Two birds at a cup", "They drink from the same cup, between two vines. The slab once closed off the choir of a church that is gone; someone found it too lovely to throw away, and set it in the wall."], poisson: ["A fish and an anchor", "Scratched with a point into plaster that was still wet. Two signs the first Christians liked to draw. Whoever made these did not have much time."],
          chrisme: ["The Chi-Rho", "Two Greek letters, one over the other: the beginning of the word Christ. Alpha and omega hang on either side, the beginning and the end."], tombeau: ["The tomb left ajar", "It was already like this when the crypt was reopened. There is nothing but dust inside. We looked twice."],
          rinceaux: ["The tombs with the vines", "Leaves, grapes and a Chi-Rho, cut from a single stone. The rope is there for visitors’ elbows."], source: ["The spring", "It was running before all the rest. It is the reason people settled here, one after another. It flows to the lake."],
          breche: ["The rockfall", "There is a draught coming from behind it. So there is a behind. It would take hands, props, and a great deal of patience."], fondations: ["A foot of the cathedral", "When they built the church above, its pillars had to stand somewhere. Nobody asked the columns."],
        },
      },
      clocher: {
        bienvenue: "🔔 The bell chamber. There are three of them, each with its own rope.", volee: "🔔 All three at once, in full swing! The pigeons will remember this.", voleeNef: "🔔 Up there, someone is ringing all the bells.",
        cloches: [["Aurore", "The big one. She likes to be asked: it takes three or four good pulls before she answers."], ["Josèphe", "The middle one. Rung for weddings, and to call Théodore to lunch."], ["Luce", "The little one. Always first, never tired."]],
        aide: "E or Space as the grip comes down · an arrow key to let go", doigt: "Pull as the grip comes down", tirer: "Pull", lacher: "Let go", juste: "That’s it!", presque: "Almost", contre: "Too soon, she holds back", elan: (n) => `Swing: ${n}%`,
        sonneurs: ["The ringers’ board", "You carve your name the first time you ring a wedding. There is still room at the bottom."],
        noms: ["1874 · Firmin Aubrac, who never missed a Sunday", "1902 · The two Vidal sisters, together on Aurore", "1919 · The whole village, for a full hour", "1951 · Marcel Roux, deaf as a post, always in time", "1988 · Théodore, just to see", "2009 · Sister Marthe. Only once. It was very good."],
        rouages: ["The tower clock", "It loses a minute a month, and Théodore gives it back on Mondays. It drives the clock of the two skies, all the way down there; and its hammer strikes Aurore on the hour."],
        balcon: ["Valley Town from above", "The town hall, the square, the park and the lake. Squint towards the west and you can see the farm’s fields."],
      },
      invites: { crRemonter: "E: go back up to the church", crFuir: "E: run back up", nefCrypte: "E: go down to the crypt", nefGrille: "E: force the gate", cr_mosaique: "E: look at the mosaic", cr_chauffage: "E: look into the pit", cr_oiseaux: "E: look at the slab", cr_poisson: "E: look at the drawing", cr_chrisme: "E: look at the Chi-Rho", cr_tombeau: "E: look at the tomb", cr_rinceaux: "E: look at the tombs", cr_source: "E: look at the spring", cr_breche: "E: look at the rockfall", cr_fondations: "E: look at this huge pillar", clDescendre: "E: go back down to the nave", clSonner: "E: take the rope", clBalcon: "E: look out over Valley Town", clBalconNord: "E: look at the roofs and the forest", clPlanche: "E: read the ringers’ board", clHorloge: "E: watch the clock turn", nefSortir: "E: go out to the forecourt", nefSoeur: "E: talk to Sister Marthe", nefAsseoir: "E: sit down and look up", nefPrier: "E: kneel", nefLever: "E: stand up", nefOrgue: "E: climb to the organ", nefClocher: "E: climb the bell tower", nefCierge: "E: light a candle", nefPortrait: "E: look closer", nefVitrail: "E: look at the window", nefCloture: "E: look at the choir screen", nefStatue: "E: look at the statue", nefHorloge: "E: look at the clock", nefRose: "E: gaze at the rose", nefLaby: "E: walk the labyrinth", nefFonts: "E: dip your fingers in", nefLutrin: "E: read the great book" },
      accueil: { jour: ["Hello! Come in, it’s nice in here.", "Hello. Take your time, nobody’s in a hurry here.", "Ah, visitors! Sit wherever you like."], nuit: ["Good evening. We’re still open, do come in.", "Good evening. I light everything at night, it’s my favourite time.", "Good evening! You’ll have the whole church to yourself."] },
      orguePris: (n) => `🎹 ${n} is already at the keys. Take a seat in the nave: that’s where it sounds best.`, place: "🎹 Master Aurélien gives you the bench: “It’s warm.”", centre: "✨ You’ve reached the centre. They say you should think of someone here.",
      fonts: ["The water is cool, and smells a little of stone.", "The ripples reach the edge and come back.", "Someone left a coin at the bottom. You leave it too."],
      soeurTitre: "Sister Marthe", merci: "Thank you, Sister", comment: "Ask her", fermer: "Close", sousTitre: "She knows every stone in the place.",
      /* 2026-12-26 — THE CONCERT (`concertJeu.js`, `ConcertHud.js`). */
      concert: {
        descendre: "🎻 The concert is about to begin: the organ is closing, you go back down to the nave.", orgueFerme: "🎻 The organ is silent tonight. The visiting players have the floor.",
        titre: (t, a) => `♪ ${t}`, sous: "The visiting players, in the middle of the church", bravo: "Bravo!", plans: { titre: "Where to watch the concert from", place: "My chair", debout: "From here", rang: "Front row", voix: "The singers", cordes: "Viol and flutes", archets: "Strings and flutes" },
        annonce: { bientot: "Concert at the cathedral", portes: "The doors are open", commence: "The concert is starting!", joue: "Concert in progress", fini: "The concert is over", reste: (t) => `The concert starts in ${t}`, encore: (t) => `${t} left: you can slip in quietly.`,
          ferme: "It’s in Valley Town: take the train at the station.", train: "Get off at Valley Town, then head for the cathedral.", ville: "The cathedral is waiting for you, the great door is open.", ici: { bientot: "Pick your chair: the front row is free.", portes: "Pick your chair: the front row is free.", commence: "Sit down: you can see everything from your chair.", fini: "" }, essai: "Test started from the developer menu", arreter: "Stop", ranger: "Put the notice away" },
        marthe: {
          monte: "Ah, here are the players! They put the stage up themselves, board by board. The concert starts in three minutes.",
          portes: "Come in, come in! There’s room at the front. And no more whispering.", entre: "Shh… They’ve started. Take a chair, very quietly.", chut: "Shh… Listen to the viol. We’ll talk later.", bravo: "I counted the candles three times so I wouldn’t cry.",
          tropTard: "He won’t have time to finish it: the concert is about to begin.",
          ecart: "Leave the musicians a little room. You can walk all the way round the platform.",
          apres: (t, d) => `Wasn’t that lovely? The players are back ${d <= 1 ? "tomorrow" : `in ${d} days`}, with “${t}”.`,
          quand: (d, h, t) => `Mass is Father Anselme, on Sundays. And the concert is ${d === 0 ? `today at ${h}:00` : d === 1 ? `tomorrow at ${h}:00` : `in ${d} days, at ${h}:00`}: “${t}”. I can’t sleep any more.`,
        },
      },
      questions: { orgue: "Can anyone play the organ?", portraits: "Who are the ladies in the portraits?", laby: "What is the labyrinth for?", cierge: "How do I light a candle?", messe: "Are there masses, or concerts?" },
      reponses: {
        orgue: "Of course! The little door is in the middle of the far wall, under the organ. If Master Aurélien is practising he’ll give you his seat, he’s very kind.",
        portraits: (D) => (D.soeurs >= 7 ? "They are seven sisters. I rather think you know them better than I do." : D.soeurs ? "Sisters, or so they say. Every time you find one, a veil falls in the night. Nothing to do with me!" : "Nobody knows, they’ve always been veiled. Master Aurélien says they’re waiting for someone."),
        laby: "Nothing at all! That’s why I love it. You can’t get lost, there’s only one path. You follow it, and by the end you feel better.",
        cierge: "Take one from the table, light it from its neighbour, and think of someone. That’s all. There’s no wrong way to do it.",
        messe: "Mass is Father Anselme, on Sunday mornings. He keeps it short, he has beehives. And soon, concerts! A small old-style orchestra, candles everywhere. I can’t sleep any more.",
      },
      gens: {
        eulalie: ["The third from the left is for my Lucien.", "I straighten them. People stick them in any old how.", "Go on, take one. A little light never hurt anybody."], theodore: ["I sweep up the blue in the morning and the red in the afternoon.", "Seventy-seven metres long. You feel it, with a broom.", "The seeds are the pigeons. Don’t ask me how they get in."],
        priere: ["…", "I take this chair every day. It’s just the right distance."], dort: ["Hmm? I was meditating.", "You sleep very well under an organ."], soeurs: ["I’ll just smooth the cloth, then I’m off.", "Has Sister Marthe shown you round? She loves it.", "Good evening… or good morning. One loses track in here."], touriste: ["Have you found it, the little dog?", "That’s seven times round. They say it’s tiny.", "It isn’t on the train. I had a good look at the train."],
      },
      musique: (t) => `🎵 ${t}`, joueePar: (n) => `${n} is at the organ`, augustin: "Master Aurélien is practising", pieces: { titre: "Master Aurélien", sous: "“What would you like to hear?”", ici: "playing now", rien: "Nothing, thank you", autre: "Ask for another piece", parMarthe: "Do you think Master Aurélien would play something for us?", tourne: "Master Aurélien is finding the page…", pour: (n) => `Master Aurélien is playing for ${n}`, pourToi: "Master Aurélien is playing what you asked for" }, tuJoues: "The organ plays for you", taire: "Stop the organ", descendre: "Go down",
      regard: { souris: "Drag the picture, or use the arrows, to look around · E to stand up", doigt: "Drag the picture to look around", lever: "Stand up", yeux: "See the cathedral through your own eyes, from where you stand (V)", yeuxCourt: "V", revenir: "Back", sourisDebout: "↑ ↓ walk · ← → turn · drag to look", doigtDebout: "Pad to walk, picture to look around" }, laby: (n) => `The labyrinth · ${n}%`, labyAide: "Just walk: the path turns by itself.", quitterLaby: "Leave the labyrinth",
      voirHaut: "Look at the window above", voirBas: "Back to the portrait", offert: "🕯️ You’re holding a candle: put it on the stand whenever you like.",
      soeurs: [
        ["The blue sister", "All she wanted was the blue that doesn’t grow here. The painter gave her fireflies in a jar and stopped there. He thought that was enough."], ["The pink sister", "She came for the soup, pretending she was just passing. She’s the only one of the seven who smiles: the bowl was still hot when he painted her."],
        ["The white sister", "She was afraid of hands. So he painted hers wide open, with a light inside, brighter than her own."], ["The queen", "It took two to carry her. The painter left the other one turned away, in the shadow: we’ll never know who it was, unless it was you."],
        ["The shy one", "She thought a hat would be enough to hide her. The painter found that so funny he added glasses."], ["The green sister", "She had taken the colour of the leaves. The rabbit found her straight away. He stayed in the picture."], ["The seventh", "She was asleep at the bottom of the water, eyes closed. The painter didn’t dare open them. Look at her hands: it’s still beating."],
      ],
      voile: ["Under the veil", "A purple cloth, an embroidered star. You can tell someone is there. The veil will fall once you have found her."],
      vitraux: [
        ["The bells and the dove", "The bell rings, the dove flies off. Sister Marthe says it’s always the same one, and that she comes back every Easter."], ["Sowing and harvest", "One man sows, another reaps. They wear the same hat: surely the same man, six months later."], ["The cow and the hens", "The glazier had asked for a lion. They sent him a cow. He managed very well."],
        ["The market and the train", "The whole market is there, down to the three colours of fruit. They say a little dog is hiding in it. Look carefully: it’s watching something."], ["The organ and the sower", "Nine pipes, and a man sowing underneath. Music is a bit like that, the glazier used to say."], ["The bells and the organ", "This one should be looked at while the organ is playing."],
        ["The skater and the snowman", "Winter in two circles. The white glass came from another church that no longer wanted it."], ["The sawmill and the ship", "The wood leaves the sawmill and ends up a ship. There’s a circle missing in between: nobody ever made it."], ["The seven sisters and the ship", "Seven stars, and a ship rising towards them. The window is older than the town. Nobody can explain it."],
      ],
      rose: ["The great rose", "Twelve petals, like the months. All the blue in the valley went into it. Stay a while: it changes with the sun."],
      statues: [
        ["Isaiah", "“Unto us a child is born”: the line is his, and it is read on Christmas night. The “Holy, holy, holy” of every Mass comes from his book too."],
        ["Jeremiah", "He wept over his ruined city. His Lamentations are sung on the three days before Easter, while the candles are put out one by one."],
        ["Ezekiel", "He saw a spring rise from the Temple and become a river. From Easter to Pentecost, people sing of that water while the priest sprinkles it over everyone."],
        ["Daniel", "The one from the lions’ den. His book keeps the song of three boys thrown into the fire, giving thanks for the rain, the snow and the beasts. It is a song for Sunday mornings."],
        ["Saint John the Baptist", "He baptises, so he stands by the font. He pointed to the Lamb of God, and the Mass repeats his words just before communion. His feast is 24 June, when the days are longest."],
        ["Saint Barbara", "The tower she carries is the one her father locked her in. Her feast is 4 December, and people call on her when a storm draws near: she guards against lightning."],
        ["Saint Peter", "He holds the keys. In the great prayer of the Mass, his name comes first among the apostles. His feast is 29 June, shared with Paul, who stands right across from him."],
        ["Saint Paul", "The sword tells how he died, the book what he left behind: letters. One of them is read almost every Sunday, before the Gospel."],
        ["The Virgin as queen", "A crown, a sceptre, and the look of someone thinking of something else. In the evening, after the last prayer, the Salve Regina is sung to her."],
        ["Christ teaching", "One hand blesses, the other holds the Book. At Mass, people sit to hear the readings, except one: for the Gospel, everybody stands."],
        ["The Annunciation", "The angel brings the news, Mary listens. Its feast is 25 March, nine months before Christmas. And the Angelus tells it three times a day: three times three strokes, then the full peal."],
        ["Saint Nicholas", "A bishop, with his crook and mitre. His feast is 6 December, in the middle of Advent. The village children have never needed reminding of the date."],
        ["Saint Catherine", "The wheel was meant to kill her: it was the wheel that broke. Her feast is 25 November, and gardeners say that on Saint Catherine’s day any cutting will take root."],
        ["The Virgin and Child", "She bends her head towards her son, and that is all she does. Her great feast is 15 August, in the middle of harvest. The flowers at her feet always come from a village garden."],
      ],
      sceneSuivante: "Next scene", cloture: [
        ["The Nativity", "Mary is resting, her cheek in her hand. The donkey and the ox breathe on the child. Underneath: “Today a Saviour is born to you”. It is the angel speaking, on Christmas night."],
        ["The Adoration of the Magi", "The oldest of the kings has knelt down. Look for his crown: he put it on the ground. Underneath: “We have seen his star in the East”. It is sung at Epiphany."],
        ["The Baptism", "The sculptor didn’t know how to carve see-through water, so he made a mountain of it. Underneath: “This is my beloved Son”. This page is read just after Epiphany."],
        ["The Entry into Jerusalem", "A boy is cutting branches, a man is spreading his cloak. The donkey never asked for any of this. Underneath: “Hosanna to the son of David”. It is Palm Sunday."],
        ["The Last Supper", "The evening of Maundy Thursday. Eleven friends have their halo; the twelfth is alone in front of the table, a purse in his hand. Underneath: “This is my body”. It is said again at every Mass."],
      ],
      horloge: ["The clock of two skies", "The big golden hand goes round once a day, not twice. The blue one takes the whole year. Above it is tonight’s moon. Below is the valley’s calendar: the twelve months and their work, and a hand that shows where we are. On every hour, someone comes out to strike."],
      livre: ["The great book, open at today’s page", ""],
      pages: ["Whoever plants a walnut tree isn’t thinking of himself.", "When it snows, you hear your neighbours better.", "There is always one chair too many. Keep it for someone.", "The river never asked the way.", "We don’t thank the sweepers enough.", "The neighbour’s bread always tastes of the neighbour.", "A lamp in the window, and the road is half as long.", "Nothing is urgent, except cherries.", "What is done by two weighs less, and makes a better story.", "The train comes back. That is what rails are for.", "A shared silence is not an empty one.", "It takes two hands to carry a bucket, and three to have a good laugh.", "The night works too: look at the wheat.", "You know a friend by the way they come back."],
      visite: {
        concert: "Not now: it’s concert time.", demande: "Go round with her", sous: "Four short minutes, from the water to the candles. You follow without doing a thing, and wander off if you like.", seul: "Just the two of us", groupe: "With others", joindre: "Join the visit", occupee: "She’s already showing people round.",
        appelTitre: "The visit is about to start", dans: (s) => `Leaving in ${s} s`, avec: (n) => (n ? `With ${n}` : "Others can still come along"), partir: "Let’s go!", quitter: "Leave the visit", suite: "Next", inviteTitre: (n) => `${n} is going on the visit`, inviter: "Count me in!", titre: (i, n) => `With Sister Marthe · ${i} of ${n}`, flane: "Take your time: let go of the arrows and you’ll follow her again.",
        bienvenue: "⛪ You walk behind Sister Marthe without touching a thing.", rejoint: (n) => `⛪ ${n} joins the visit.`, ville: (n) => `⛪ ${n} is waiting for company at the cathedral for Sister Marthe’s visit.`,
        noms: { rose: "The great rose", nef: "The nave", orgue: "The organ", laby: "The labyrinth", fonts: "The water", vitraux: "The windows", portraits: "The portraits", horloge: "The clock", choeur: "The choir", cierges: "The candles" },
        dabord: "With pleasure! Come on, we’ll start with the water, just over there.", appel: (s) => `With pleasure! We’ll give the others ${s} seconds, and off we go.`, attend: (n) => `Let’s wait for ${n}, there’s no rush.`, attendVous: "I’m here. No hurry.", aurevoir: "Go on, have a wander. I’m by the door if you need me.",
        route: { nef: ["Come into the middle, that’s the place to be."], laby: ["Back into the aisle. I love the sound of footsteps in here."], vitraux: ["Go round it, don’t step on it. Well, actually, do step on it if you like."], rose: ["A few more steps. Don’t look up just yet."], horloge: ["Let’s go up to the wall. Aren’t you cold? I always wear a cardigan underneath."], choeur: ["This way, mind the step. I miss it every other time."], cierges: ["And now the most important part, you’ll see."] },
        croises: { eulalie: ["Eulalie, how many did you have to relight this morning?", "All the ones your draught blew out!"], theodore: ["There’s a feather left, just there, Théodore.", "I saw it. That’s for tomorrow."], touriste: ["Still no little dog?", "Don’t tell me! Don’t tell me."], dort: ["Shh, let’s go past quietly.", "I’m meditating, Sister."] },
        etapes: {
          rose: [(D) => (D.nuit ? "Look up. At night the rose is asleep, you only see its outline. You’ll have to come back in the morning, promise me." : D.gris ? "Look up. Even on a grey day it finds some blue somewhere. I don’t know how it does it." : "Look up. There, she’s the reason I walked you across the whole church."), "The first day I walked in, I stood on this spot for an hour. I missed lunch."],
          nef: ["It goes up, doesn’t it? Thirty metres. When you’re little, you think it never stops.", (D) => (D.nuit ? "In the evening, with the lamps, the pillars seem to walk off into the dark." : "Look at the colours on the floor. They go right round the church in a day. At noon they’re in the middle of the aisle."), "One day, sit on a chair, any chair, and do nothing at all. You’ll see.", "And soon there’ll be concerts here! A small old-style orchestra, just there, behind me, with viols and flutes. I’ve already counted the chairs: we’re short.", { a: "eulalie", dit: "Have you picked your seat, Eulalie?", rep: "Front row. Since Tuesday." }],
          orgue: [(D) => (D.joue ? `And up there is the organ. Can you hear? That’s ${D.joue} playing.` : "And up there, hanging on the wall like a nest, is the organ. Nobody knows how they got it up."), "There are more than a thousand pipes. The biggest is as tall as a house, and the smallest is like my little finger.", (D) => (D.joue ? "Let’s stay a minute, shall we." : "The door is behind, in the side aisle. You can go up and play it, you know. Even badly! Especially badly, to begin with."), { a: "eulalie", dit: "You miss it when it stops, don’t you, Eulalie?", rep: "I’ve asked him for the canon three times." }],
          laby: ["Now, look at your feet. It’s a labyrinth, but you can’t get lost: there’s only one path.", "It goes everywhere before it reaches the middle. You think you’re there, and off it goes the other way. It always makes me laugh.", { a: "theodore", dit: "Théodore walks it with his broom every morning.", rep: "It’s the shortest way to forget nothing." }],
          fonts: ["This is how you come into the life of the church: we baptise the children here. The water’s cold, I warn you, they all hold it against me.", "Dip a finger in. There. Nobody knows why, but everyone does it. And that little door goes up to the bells: there are three of them, and anyone may ring them. I did, once. It was very good."],
          vitraux: ["The windows tell the story of the valley. There’s a man sowing, and below him the wheat is ripe.", "And in the market one, right next to it, there’s a little dog. A tiny one. I’m not telling you where.", { a: "touriste", dit: "This gentleman has been looking for it since Monday.", rep: "Since Sunday." }],
          portraits: [(D) => (D.soeurs >= 7 ? "The seven ladies are all here now. Can you imagine? I had never seen them together." : D.soeurs > 1 ? `There are seven portraits. ${D.soeurs} have lost their veil, always at night, and always without a sound.` : D.soeurs === 1 ? "There are seven portraits. Just one lost its veil, the other night. I found the cloth folded on a chair." : "There are seven portraits, and seven veils. We don’t lift them. It isn’t forbidden, but nobody does."), (D) => (D.soeurs ? "I say hello to them as I go by. All of them, even the ones you can’t see." : "They say they’re waiting for someone. I say hello as I go by, it costs nothing.")],
          horloge: [(D) => `This one’s my favourite. It’s about ${D.heure} o’clock. It has twenty-four hours on a single dial, you get used to it.`, "Below is the valley’s calendar: every month has its work. Find the hand and you’ll know what needs doing outside.", "At the top is the real moon, tonight’s. And if you wait for the hour, someone comes out of the little niche."],
          choeur: ["This is the choir. People speak more softly here without meaning to, have you noticed?", (D) => (D.n > 1 ? "If you’d like to kneel for a while, together or one at a time, there’s room." : "If you’d like to kneel for a while, there’s room. You can also just stand."), "This is where Father Anselme says mass, on Sundays. A good man. He keeps bees, so he smells of honey, and his sermons are short because they’re waiting for him.", (D) => (D.joue ? "On those days Master Aurélien plays people in, and out again. He plays faster on the way out: it’s lunchtime." : "On those days Master Aurélien plays. When Father Anselme forgets what comes next, the organ plays it for him. Nobody notices, except me."), "You can walk all the way round behind the altar. The children play hide-and-seek there, I pretend not to see."],
          cierges: [(D) => (D.cierges >= 12 ? "Look, there isn’t a single space left! It’s a good sign, a town where every candle is burning." : D.cierges > 1 ? `And we finish here. There are ${D.cierges} burning, each one for somebody.` : D.cierges === 1 ? "And we finish here. There’s only one tonight, it must be lonely." : "And we finish here. Not a single one is lit, it makes me sad."), (D) => (D.n > 1 ? "Here, one each, my treat. Put them down whenever you like, for whoever you like." : "Here, this one’s my treat. Put it down whenever you like, for whoever you like.")],
        },
      },
    },
    bains: {
      entrer: "E: enter the baths", bienvenue: "🏊 The town baths", dehors: "See you soon at the baths!", pasDeCarte: "No map needed: it is all in front of you.",
      invites: { bainsBal: "E: join the dance", bainsBalSeul: "E: step on the floor", bainsBalAmi: "E: ask for a dance", bainsBalOui: "E: accept the dance", bainsBalFin: "E: leave the dance", bainsDisque: "E: pick a record", bainsPalets: "E: play shuffleboard", bainsPaletsAmi: "E: play against them", bainsPousse: "E: hold, then release to push", bainsDefi: "E: take the challenge", bainsSortie: "E: go back to town", bainsSortieNu: "E: go out… in a swimsuit?", bainsRhabille: "E: get dressed", bainsCasier: "E: take your clothes from the locker", bainsRange: "E: put your clothes in the locker", bainsBoutique: "E: look at the swimsuits", bainsPlonge10: "E: climb to the 10-metre platform", bainsCaisse: "E: talk to the desk", bainsCabine: "E: change into a swimsuit", bainsChoix: "E: pick another swimsuit", bainsCourse: "E: swim a 100 metres", bainsDuel: "E: start the race together", bainsPlonge1: "E: climb the 1-metre board", bainsPlonge3: "E: climb the 3-metre board", bainsPlonge5: "E: climb the 5-metre platform", bainsTobo: "E: take the slide", bainsAssoir: "E: sit down", bainsTransat: "E: lie down", bainsLever: "E: get up", bainsPodium: "E: step onto the podium", bainsPierre: "E: lie down on the hot stone",
        bainsAscenseur: "E: call the lift", bainsSerre: "E: enter the greenhouse", bainsSerreSort: "E: back to the pools", bainsMassage: "E: lie down for a massage", bainsSouffle: "Hold E to breathe in, let go to breathe out", bainsFlotte: "E: float under the stars", bainsTisane: "E: take a herbal tea", bainsLunette: "E: look through the spyglass", bainsCorne: "E: take the helm", bainsBar: "E: ask for a drink", bainsTchin: "E: raise your glass", bainsPerroquet: "E: talk to the parrot", bainsChateau: "E: add a tower to the castle", bainsGym: "E: join Jean-Mi’s water gym", bainsGymFin: "E: leave the class", bainsVolley: "E: start a volleyball match", bainsVolleyEntre: "E: join the match", bainsSert: "E: serve", bainsFrappe: "E: hit, when the ring closes" },
      bienvenueA: (n) => `🏊 ${n}`, fermeture: "🕙 10 pm: the pool is closing. You get your clothes back at the door.",
      podium: (r) => ["🥇 The top step!", "🥈 Second best time in town.", "🥉 Third best time in town."][r - 1], podiumNon: "The podium is for the three best 100 metre times. Step onto a starting block to earn it.", recordDe: (n) => `${n}'s record`,
      douche: ["💦 Right underneath!", "💦 Soaked to the bone.", "💦 The bucket never warns you."],
      tourPierre: "🪨 Go lie on a hot stone: it gives energy back after the full round.", reposNon: "🪨 Warm, and nice. Energy comes back after the full round: sauna, steam room, cold bath.", reposDeja: "🪨 Warm, and nice. Energy will come back tomorrow.", reposFait: (e) => `🪨 The hot stone gives you back ${e} energy.`,
      epreuve: { course: "100 METRES", plongeon: "DIVING", tube: "SLIDE" },
      vosMarques: "On your marks", partez: "Go!", force: "Power", vire: "The wall: press to turn!", notes: { juste: "Perfect!", bon: "Good", rate: "Off beat", virage: "Great turn!" },
      aideCourse: "Press (E, space or a finger) when the ring closes on the hand.", record: (t) => `Your best: ${t}`,
      hauteur: (m) => (m === "10" ? "The 10-metre platform" : m === "5" ? "The 5-metre platform" : m === "3" ? "The 3-metre board" : "The 1-metre board"),
      aidePlongeon: "Press to jump. Keep holding to tuck and spin, let go and your body straightens. Left and right: walk. Down arrow: climb down.",
      redescendre: "Climb down", abandonner: "Give up", aidePlancheDoigt: "Touch the screen to run up: the board bounces. The arrows: walk.", aidePlongeonDoigt: "Touch to jump. Keep your finger down to tuck and spin, lift it and your body straightens. The arrows: walk.",
      aidePlanche: "Press to run up: the board bounces. Left and right: walk. Down arrow: climb down.", aideRebond: "Press when the ring meets the board to go higher. Keep holding to dive.", rebond: (n) => ["", "Small bounce", "Going up", "Way up!", "Through the roof!"][n], rebonds: { juste: "Spot on!", bond: "Good!", rate: "Off beat", mou: "" }, demi: (n) => (n < 1 ? "" : n === 1 ? "half turn" : n % 2 ? `${Math.floor(n / 2)} and a half` : `${n / 2} turn${n > 2 ? "s" : ""}`),
      passer: "E: skip", passerDoigt: "Touch the screen to skip",
      aideTube: "Stay in the water: lean into the bend (left, right, or touch a side of the screen).",
      entree: (n) => (n.plat ? "Belly flop! That must have stung." : `${n.tete ? "Head first" : "Feet first"}${n.demi > 1 ? `, ${n.demi} half turns` : ""}${n.ecart < 0.2 ? ", without a splash" : ""}.`),
      premier: "Your first time on the board.", battu: (d) => `Record beaten by ${d} s!`, manque: (d) => `${d} s off your best.`, justesse: (j, n) => `${j} perfect stroke${j > 1 ? "s" : ""} out of ${n}`,
      autre: (n, e, v) => (e === "course" ? `🏊 ${n}: 100 metres in ${v}` : e === "plongeon" ? `🤿 ${n}: ${v} out of 10 off the board` : `🌀 ${n}: ${v} down the slide`), recordChat: (n, e, v) => (e === "course" ? `${n} breaks the 100-metre record: ${v}!` : e === "plongeon" ? `${n} makes the finest dive at the baths: ${v} out of 10!` : `${n} breaks the slide record: ${v}!`),
      cabineTitre: "Which swimsuit today?", cabineOk: "Let’s swim!", boutiqueTitre: "The baths shop", boutiqueOk: "Thanks, goodbye", porte: "Chosen", mettre: "Wear it", acheter: (p) => `Buy: ${p} gold`, tropCher: (p) => `You need ${p} gold`, or: "gold", aToi: "yours", oui: "yes", non: "no", rayons: { f: "Women", m: "Men" }, plus: { lunettes: "Goggles", bonnet: "Swim cap" }, versBoutique: "This one is from lost property. The shop, opposite the lockers, sells far nicer ones.",
      maillots: { trouveH: "Lost property", marine: "Navy", corail: "Coral", raye: "1900s", canari: "Canary", sapin: "Lagoon", hawai: "Holiday", course: "Racer", leopard: "Leopard", carreaux: "Picnic", trouveF: "Lost property", nageuse: "Swimmer", corailF: "Coral", pois: "Polka dots", rayeF: "Sailor", canariF: "Canary", vague: "Open back", jupette: "Skirted", tropique: "Tropical", or: "Mermaid" },
      accueil: ["Hello! Cabin first, on the right: swimsuits only beyond this point.", "Welcome to the baths! Swimsuits are sold opposite, cabins are at the back on the right.", "Hello, hello! A question, a direction? That’s what I’m here for."], accueilMaillot: "Ah, there you are! Your clothes haven’t moved: the locker, then the cabin.",
      refus: "Oh no! Not in street clothes. It’s a matter of hygiene: the cabin first, please.", refusToast: "🚫 Access refused for hygiene reasons: swimsuits are required beyond the rope. The cabins are on the right of the hall.", tenue: "Please go back into the pool: decent clothing is required in town!",
      tenueBloque: "🩳 Not dressed like that. Go back to the pool and get dressed first.", lingeRange: (n) => `🔑 Your clothes are in locker no. ${n}. Take them back before you leave.`, lingePris: "👕 You have your clothes. The cabin, and you are fit for town.", rhabille: "👕 Dressed, dry, hair combed.", lingeBras: "👕 Your clothes are on your arm", lingeCasier: (n) => `🔑 Clothes: locker no. ${n}`,
      vendeur: ["The leopard one sells very well. I don’t judge.", "Double seams, guaranteed elastic. Try it!", "Goggles are for seeing. The cap is for style.", "The lost property one? It’s been there since we opened."], vendeurMerci: ["Excellent choice. It suits you already.", "Wear it well, and rinse it!", "You’ll float better in that. Well, I think so."], vendeurNon: { cher: "A little short on gold. Shall I put it aside?", deja: "You already have that one.", rien: "I don’t have that one." },
      hotesseTitre: "The hostess is listening", ouAller: "Where is…? (golden drops show you the way)", comment: "How does it work?", merci: "Thank you!",
      lieux: { cabines: "The cabins", casiers: "The lockers", boutique: "The shop", bassin: "The main pool", plongeoirs: "The diving boards", tobo: "The slide", lagon: "The lagoon", thermes: "The spa", ascenseur: "The lift", massages: "The massages", etoiles: "The star chamber", toit: "The roof terrace", serre: "The greenhouse and the beach", sortie: "The way out" },
      chemins: { tout: "Follow the golden drops, straight ahead. Well, almost.", thermes: "Through the door on the left. And keep your voice down, some are melting.", plongeoirs: "All the way down, on the right. Ten metres is high: there’s no shame in the ladder.", tobo: "Behind the lagoon. It goes out through the wall, don’t worry.", sortie: "Get dressed first, all right? The mayor insists.", massages: "Take the lift, first floor, on the left. They have warm hands.", etoiles: "First floor, on the right. You float in the dark. Many fall asleep.", toit: "The lift, all the way up. The drink is on us, and so is the view.", serre: "The glass door, at the back of the great hall. Mind the parrots: they repeat everything.", ascenseur: "Right there, against the wall. It goes ding: that’s normal." },
      questions: { forme: "What is fitness?", perf: "And performance?", trop: "How long in the sauna?", linge: "What about my clothes?", course: "How do I race?", heures: "When do you close?", haut: "What’s up there?", gym: "When is the water gym?", volley: "How do I play volleyball?" },
      reponses: { forme: "Sauna, steam room, cold bath: every round makes you fitter. When you’re fit, one task in four no longer tires you, even on the farm. It fades a little every day.", perf: "Laps, races, water gym: it pays off. You swim faster, and you run faster everywhere. It needs upkeep, like everything.", trop: "Half a minute, no more! Ten seconds in the cold water. Beyond that, your fitness melts away.", linge: "They’re waiting in your locker. Take them back, step into a cabin, and you’re presentable.", course: "Step onto a block, at the end of the main pool. With two of you on the blocks, you start together.", heures: (V) => (V.nuit ? "Never! At night the pools light up. That’s when it’s at its best." : "At ten in the evening. The lifeguard always whistles twice."), haut: "First floor: massages, herbal tea in front of the fish, and the star chamber. On the roof: a pool, a bar, and the whole valley in the spyglass. At the back of the great hall, the greenhouse and its beach.", gym: "Every four minutes, by the lagoon. You can’t miss Jean-Mi. Nobody can miss Jean-Mi.", volley: "Stand in the ring, hit when it closes. Hold an arrow as you hit and the ball goes that way. Seven points and you win." },
      corps: { forme: "fitness", perf: "performance" }, corpsAide: { forme: "When fit, up to one task in four costs no energy, everywhere in the game.", perf: "Performance makes you swim and run faster, everywhere in the game." }, nLongueurs: (n) => `🏊 ${n} lap${n > 1 ? "s" : ""}`, longueurs: (n, m) => `🏊 ${n} laps, ${m} metres!`,
      bientot: "Nearly too long…", sors: "Get out of there!", trop: { sauna: "🥵 Too long in the heat: your fitness is melting.", hammam: "🥵 Your head is spinning: your fitness is melting.", froid: "🥶 Too long in the cold: your fitness is slipping away.", jacuzzi: "🥴 Softened by the bubbles: your fitness is slipping away." },
      salles: { sauna: "Sauna", hammam: "Steam room", froid: "Cold bath" }, thermes: { sauna: "🔥 Hot enough! The cold bath awaits.", hammam: "💨 The steam has done its work.", froid: "❄️ Brrr… Feeling alive.", tour: "✨ The full round of the baths. Good as new." },
      guet: { court: ["No running!", "Easy, it’s slippery!", "Walk by the pool, please!"], plat: ["Ouch…", "Now that was a belly flop."], bravo: ["Superb!", "A work of art!", "Hats off."], plongeon: ["Not bad!", "Feet together!", "Tuck that head in!"], ferme: ["Closing time! Everybody out!", "Ten o'clock, out of the water!"] },
      caisse: ["I’m listening.", "Tell me everything.", "A question? I’ve heard them all.", "Yes? Take your time, the water stays warm."],
      /* 2026-12-24 (lot 2) — L'ÉTAGE, LE TOIT, LA SERRE (`bainsLieux.js`). */
      // 2026-12-24 — the guided tour (see the French table: the RANK of a line triggers a move).
      visite: {
        demande: "A tour of the house", sous: "The whole round, from the spa to the terrace: five minutes. Dressed or in a swimsuit, she’ll manage.", seul: "Just me", groupe: "With the others", joindre: "Join the tour", occupee: "A tour is under way.", revoir: "See my photo again",
        appelTitre: "The tour is about to leave", dans: (s) => `Leaving in ${s} s`, avec: (n) => (n ? `With ${n}` : "The others can still join"), partir: "Let’s go!", quitter: "Leave the tour", suite: "Next", inviteTitre: (n) => `${n} is off on a tour`, inviter: "Count me in!",
        titre: (i, n) => `Guided tour · ${i} of ${n}`, flane: "Take your time: let go of the arrows and you follow her again.", garder: "Keep the photo", fermer: "Close", fichier: "valley-town-pool.png",
        legende: (nom, j) => `${nom || "Valley Town pool"}, day ${j}`, rendues: "👟 You gave the overshoes back.", bienvenue: "🚩 Follow the pennant: hands off, you walk right behind her.", rejoint: (n) => `🚩 ${n} joins the tour.`, ville: (n) => `🚩 ${n} is waiting for company at the pool, for a guided tour.`,
        noms: { hall: "The hall", thermes: "The spa", bassin: "The main pool", plongeoirs: "The diving boards", tobo: "The slide", lagon: "The lagoon", serre: "The waterfall", plage: "The beach", etage: "The first floor", etoiles: "The star chamber", toit: "The terrace", photo: "The souvenir photo" },
        dabord: "With pleasure. Let me get my pennant.", appel: (s) => `With pleasure. We’ll give the others ${s} seconds, and off we go.`, attend: (n) => `Waiting for ${n}…`, attendVous: "I’ll wait for you. Take your time.", aurevoir: "As you wish. Make yourself at home.", jeanmi: "A tour! Arms up, the tour!", perroquet: "He repeats! He repeats!",
        /* 2026-12-25 — REWRITTEN: she talks to someone, in whole sentences. `{ a, dit, rep, suite }`: a word with a local, about every other tour, always LAST in a stop. */
        route: { plongeoirs: ["No running by the pool. Not even me, and believe me, I'm tempted."], serre: ["I'm taking you to the glasshouse, right at the end, behind the glass door. You'll see, it's so warm in there!"], plage: ["Mind what you say, the parrot repeats everything."], etage: ["We go back out the same door, and then the lift takes us upstairs.", "I counted: one tour is five hundred steps for me. I sleep very well at night."] },
        croises: {
          marche: ["Still walking, are you? How many laps is that now?", "I stopped counting yesterday."], menage1: ["Thank you, it's spotless, we hardly dare walk on it!", "Then walk along the side!"], menage2: ["We're just passing, we won't leave a mark, promise.", "You say that on every tour."],
          lecture: ["Is that book any good?", "I've been reading the same page for an hour."], bain: ["You're still in that bath?", "Five more minutes."], vendeur: ["I'll bring them back to you later, don't close!", "I'll put the nicest swimsuits up front!"], guet: ["All well up there?", "Everybody's floating!"], sieste: ["Quietly now, someone's asleep.", "I'm not asleep, I'm thinking."],
        },
        etapes: {
          hall: [(D) => (D.nom ? `Hello, and welcome to “${D.nom}”! I'm so glad to show you around. Just follow my little flag.` : "Hello, and welcome to the pool! I'm so glad to show you around. Just follow my little flag."), (D) => (D.habille ? "Here, let me lend you some overshoes for the tiles. They're too big for everyone, don't worry." : "Oh, you're already in your swimsuits? Perfect, that saves us time."), "The changing rooms are on the right, and that's the shop over there, we can stop by later if you like. Come on, let's start with the warmest part."],
          thermes: ["These are the baths. I do the sauna, then the steam room, and I finish under the icy water with a little scream.", "If you do the whole round, you'll feel great all day, even working in the fields."],
          bassin: ["And this is the big pool. It's fifty metres long and the water's at twenty-eight degrees, so there's no excuse for staying on the side.", (D) => (D.recMoi ? `Did you know the hundred-metre record is yours? ${D.rec}. I still can't get over it.` : D.rec ? `${D.recN} holds the hundred-metre record, in ${D.rec}. If you'd like to have a go, I'll hold the stopwatch.` : "Nobody has a time on the board for the hundred metres yet. You'd only have to reach the end."), (D) => (D.mouille ? "Can you hear the rain on the roof? I love swimming in this weather." : null), { a: "ligne7", dit: "The lady in lane seven comes every morning. Is it nice today?", rep: "A bit cold at first!", suite: "She tells me that every single day." }],
          plongeoirs: ["The diving boards go up to ten metres. I stop at three, and even then I hold on.", "But Momo will show you how it's done. Momo? Whenever you're ready!", "Two and a half turns! The judges gave him a nine, and he still talks to me about it."],
          tobo: [(D) => `That big tube is our slide. It's ${D.tube} metres long: it goes out through the wall, wanders about outside and comes back in over there.`, (D) => (D.tubeN ? `Right now the fastest is ${D.tubeN}. The secret is to lean into the bends.` : "A tip: lean right into the bends, that's where you pick up speed.")],
          lagon: ["The water here is thirty-one degrees. You tell yourself five minutes, and you come out an hour later all wrinkled.", "And the gentleman on the stage is Jean-Mi, he teaches the water gym. Hello, Jean-Mi!", "Right, let's go, or he'll never let us leave."],
          serre: ["The bridge goes behind the waterfall, through a little cave. Careful, it splashes a bit.", "Look at the walls: someone painted a cow, a train and a tractor there, a very long time ago.", "Well, I've always had my doubts about the tractor."],
          plage: ["And here's our beach! We had real sand brought in, and there are real waves, you'll see.", "The net is for volleyball. If you lose, ask for a rematch, nobody ever says no.", { a: "plage1", dit: "Are you comfortable there, madam?", rep: "I'm never moving again.", suite: "She was here yesterday too." }],
          etage: ["We keep our voices down a little here, people are having massages. I like to take my break up here.", "Here, I got you a herbal tea. Careful, it's still hot.", (D) => (D.n > 1 ? "And look at the fish, they're following us. You'd think they were on the tour too." : null), { a: "salon1", dit: "And you, are you enjoying that tea?", rep: "This is my fourth.", suite: "Well then, don't blame me." }],
          etoiles: ["This is the star room. You lie back in the water, all the lights go out, and the sky appears on the ceiling.", "There are five constellations, and they all come from around here. Try to find the teapot, it's the hardest.", { a: "flotte1", dit: "Is everything all right in there?", rep: "Shh…", suite: "Sorry, sorry." }],
          toit: [(D) => (D.neige ? "And here's the terrace. I think it's gorgeous in the snow. The water's warm, it's the walk to it that feels long." : D.nuit ? "And here's the terrace. At night you can see every lit window in the valley, I never tire of it." : "And here's the terrace! You can see the whole valley from here."), "Do use the telescope, it's for everyone. The mayor has his own binoculars, just across the way.", "And in the evening there's dancing on this floor. If you don't know how, ask Rosalinde or Firmin, they love it.", { a: "barman", dit: "Will you keep us a little table for later?", rep: "For you, always." }],
          photo: [(D) => (D.n > 1 ? "We always finish with a photo. Stand against the railing and squeeze in a little, so I get all of you." : "We always finish with a photo. Stand against the railing and look at me."), "Three… two… one…", "It came out lovely! I only cut off a tiny bit of sky.", "There, now you know the place. I'm going back to my desk. Come and see me if you need anything at all."],
        },
      },
      ascTitre: "Which floor?", etages: { etage: ["1", "Massages, lounge, star chamber"], rdc: ["0", "The pools, the lagoon, the spa"], toit: ["2", "The terrace, the pool, the ball"] }, ici: "you are here",
      titres: { etage: ["First floor", "Quiet, please"], toit: ["The terrace", "The whole valley"], serre: ["The greenhouse", "The weather is always fine here"], rdc: ["The great hall", "Twenty-eight degrees"] },
      souffle: { ins: "Breathe in… hold E", exp: "Breathe out… let go", fait: "Relaxed down to your toes." }, ciel: { vache: "The Cow", theiere: "The Teapot", dauphin: "The Dolphin", arrosoir: "The Watering Can", tracteur: "The Tractor" }, cielAide: "Look: the Valley Town sky is drawing itself.",
      lunette: { titre: (n, m) => `Lookout’s notebook: ${n} of ${m}`, aide: "Arrows: look around. E: step back.", aideDoigt: "Drag your finger to look around.", vu: "In the notebook!", tout: "The notebook is full. Nothing gets past you.", ami: (n) => `Hey, that’s ${n}! Down in town, none the wiser.`, noms: { cloches: "The church bells, striking the hours", maire: "The mayor at his window, looking back at you", train: "The train on the viaduct", ballon: "A hot-air balloon", pecheur: "A fisherman catching nothing", vache: "A cow from the farm", moulin: "The old windmill" }, rien: "Look closely: the valley has its habits." },
      planTobo: ["THE BIG SLIDE", "178 m, out and back in"],
      defi: { titre: (n) => `${n} challenges you`, monte: "Step onto any block: 100 metres.", regarde: "Watch the dive, then beat it.", bats: (v) => `To beat: ${v}. Pick your board.`, non: "Not now", deQui: (n) => `${n}’s dive. Your turn to do better.`, gagne: (n, v) => `🏅 You beat ${n}: ${v}`, perdu: (n, v) => `${n} still leads: ${v}`,
          course: ["Say, I saw you swim. Hundred metres?", "I’ve done my laps and I’m bored. Coming up?", "The next block is free. Care for a race?"], plongeon: ["Watch closely. Then it’s your turn.", "I saw you dive. Let me show you something."], partez: ["And no false starts!", "Last one to the wall buys the drinks!", "Good luck. You’ll need it."], atoi: ["Your turn! And point your toes.", "There. Beat that, if you can!", "The water’s lovely. I’ll wait here."],
          perdCourse: ["Well swum! I never saw it coming.", "You got me at the turn. Bravo.", "Back to training for me."], gagneCourse: ["Close! Push hard at the turn.", "Keep the rhythm and you’ll have me.", "That was tight. Again some other day?"], perdPlongeon: ["Well, hats off!", "All right, all right. Teach me?", "Even the judges clapped."], gagnePlongeon: ["Not bad! Let go a little earlier next time.", "So close. It’s the entry that counts.", "Bounce on the board first, it changes everything."], refus: ["No worries. Another time!", "As you like. Enjoy the water!"], tant: ["Right, back I go. Another time!", "Never mind, my laps are waiting."] },
      bal: { danses: [["The waltz", "One arrow a bar, and round you go"], ["The tango", "Slow, slow, quick, quick, slow"], ["The cha-cha-cha", "Two steps, then three times the same"], ["The java", "Tiny steps, great big spins"], ["Disco", "A tile each, all together"]], profs: ["Rosalinde", "Firmin"], titreDisque: "The gramophone", sousDisque: "The record sets the music, the steps and the decor. It plays three times, then the evening carries on.", tourne: "playing now", aide: "The arrows, as the ring closes.", avec: (n) => `with ${n}`, seul: "on the tiles", attend: (n) => `You hold out a hand to ${n}…`, pause: (n) => `Next record in ${n}`, suite: (n) => `${n} in a row`, quitter: "Leave the floor", invite: (n) => `🌹 You ask ${n} for a dance.`, refus: "Not this time. Another dance, maybe.", change: (d) => `🎶 ${d}!`, changeDe: (n, d) => `🎶 ${n} puts on a record: ${d.toLowerCase()}!`,
        fini: (j, n) => `${j} good steps out of ${n}`, mentions: ["You were floating.", "A lovely pair.", "So nearly there.", "Those toes will remember."], mentionsSeul: ["The mirror ball is still spinning.", "Quite a number.", "There is rhythm in there.", "Your tile was the next one."],
        appel: ["A dance? My feet are sturdy.", "The floor is bored without you.", "Come up, come up! Nobody will make you count.", "One, two, three… someone is missing.", "A swimsuit is as good as any ball gown."], appelDisco: ["Pick a tile, it is waiting for you.", "Firmin has been rehearsing his finger in the air all afternoon.", "Step up, shine, step down."], oui: [["With pleasure. I do the turning, you do the smiling.", "Fresh legs at last! Firmin has been running on coal since noon."], ["After you. I know every board of this floor.", "Hold on tight, it spins fast."]], bravo: ["You are floating!", "There! The floor is gone.", "They are watching. Keep going."], aie: ["Ouch, my foot!", "That was my foot. The good one.", "Ow. Other side!"], perdu: ["Breathe, and off we go again.", "Follow the arrow, I will do the rest."], verdict: [["I have not danced like that since the great ball at the town hall.", "Ask me again any time."], ["Very pretty. Another?", "You have the ear for it, that is what counts."], ["It came at the end. One more and you have it.", "There were some good bits."], ["My toes request a break.", "Nobody saw. Well, they did."]] },
      palets: { aide: "Up, down: take your place. Hold E, then release to push.", aideDoigt: "The arrows: take your place. Hold “Push”, then release.", toi: "You", tour: "Your turn", attends: (n) => `${n} to play`, reste: (n) => `${n} disc${n > 1 ? "s" : ""} to push`, record: (n) => `Best: ${n}`, vient: (n) => `🥌 ${n} joins the game. Take turns.`, parti: "Game left hanging. You finish on your own.", points: (n) => `${n} point${Math.abs(n) > 1 ? "s" : ""}`, neuf: "New best!", bien: "The tip of the triangle is worth ten.", gagne: (n) => `You beat ${n}`, perdu: (n) => `${n} wins`, egal: "A tie. This calls for a rematch.", quitter: "Leave", pousser: "Push" },
      gym: { titre: "Jean-Mi’s water gym", attend: (s) => `Starts in ${s}`, aide: "The arrows, as they reach the circle.", score: (j, v) => `${j} of ${v}`, fini: (j, n) => `${j} right moves out of ${n}`, serie: (n) => `${n} in a row`, bien: "Jean-Mi is proud. Loudly.", moyen: "Jean-Mi expects you at the next class.", quitter: "Leave", offre: (t) => `Press E for the solo · ${t}`, aideSolo: "Twice as fast. Miss two in a row and you go under.", figures: { pret: "Get ready…", appui: "Handstand!", vrille: "Windmill!", toupie: "Headspin!", pose: "FLEX!" }, flexMax: "💪 Flexing Pro Max! Jean-Mi dropped his shades." },
      volley: { sert: "Your serve", gagne: "You win the match!", perdu: "You lose the match.", notes: { parfait: "Perfect!", bien: "Good", tard: "Too early or too late" }, frappe: "Hit", quitter: "Leave the match" },
      lieu: {
        masseur: ["Make yourself comfortable. Breathe with the flower.", "No more talking. Just breathing.", "Relax your shoulders. No, more than that."], masseurFin: ["There. Brand new down to the toes.", "Get up slowly. The world can wait."],
        tisane: ["Careful, it’s hot.", "It steeped for exactly one lap.", "Sit in front of the fish. They love it."], infusion: (n) => ["🍵 Verbena from the garden", "🍵 Linden and honey", "🍵 Mint from the greenhouse", "🍵 Camomile", "🍵 Thyme and lemon"][n % 5],
        barman: ["The Sunset. Best drunk facing west.", "A Blue Lagoon. It’s green, I know.", "The Mermaid. She sings a little.", "The Porthole, our house recipe."], cocktail: (n) => ["🍹 A Sunset, on the town", "🍹 A Blue Lagoon, on the town", "🍹 A Mermaid, on the town", "🍹 A Porthole, on the town"][n], barmanSeul: ["On a clear day, you can see the farm.", "Snow or shine, the water is at thirty-four.", "When the horn blows, the cows answer."], sante: ["Cheers!", "To your health!", "To the pool!"], tchin: (n) => `🥂 Cheers, ${n}!`,
        corne: ["📯 The whole valley jumped.", "📯 A cow answered.", "📯 The mayor spilled his coffee.", "📯 All right. We get it, it’s a ship."],
        chateau: ["🏰 One tower.", "🏰 Two towers, and a doubt.", "🏰 The drawbridge holds. Almost.", "🏰 A window: someone could live here.", "🏰 A flag. It’s official.", "🏰 It’s perfect. Don’t touch it."],
        perroquet: ["No running!", "Feet together!", "Six more laps!", "Decent dress! Decent dress!", "Who put sand in the shower?", "Polly wants a towel."], repete: (q) => `${q}! ${q}!`,
        jeanmi: { appel: ["Gather round, you noodles!", "Everybody in the drink, and suck in that belly!", "Drop the hot dog and come sweat!", "Who’s scared of a wet bum? Nobody? Liars!"], entre: ["Ah, fresh meat! Show me that booty!", "Another noodle! We’ll cook you al dente.", "Welcome! Here we sweat, we giggle, we go again."], cours: ["Shake those buns!", "Higher, those arms! They look like spaghetti!", "Let your bums go, they did nothing wrong!", "I saw bubbles! Who made the bubbles?", "Even my rubber ring dances better!", "Sweat, you lazy mussels!", "My grandma does this in flip-flops!", "Clench and smile! In that order!", "Smells like sausage and victory!", "Wobble that ham!"], bravo: ["What a beast! What a machine!", "You’re a water bomb, you are!", "Now that’s a competition booty!", "Campsite world champion!"], rate: ["The other left, you potato!", "Are those arms or flippers?", "What was that? A cramp?", "That was me at my sister’s wedding!", "Never mind! Looking silly builds muscle.", "You dance like a beach umbrella!"], offre: ["Ladies and gents… FLEXING PRO MAX! Who dares?", "It’s FLEXING PRO MAX time! Any volunteers, or just wet chickens?"], solo: ["Stand back, it’s going to splash!", "Make way for the artist! Mind your armbands!"], tasse: ["And glug, and glug, and glug!", "You drank half the lagoon, leave me some!", "The spinning top broke down! Clap anyway!"], flex: ["FLEXING! PRO! MAX! I’ve got a tear in my eye, and it’s not the chlorine!", "Even I never did that. Well, I did. Better."], salut: ["Big round of applause, you mussels!", "You were beautiful. Less than me, but beautiful.", "Off to the showers, it smells like a zoo!"], repos: [(m) => `Next class in ${m} minute${m > 1 ? "s" : ""}! Go pee first. Not in the water!`, "The chain is real. The tan is butter.", "I’ve worked every campsite on the coast. Banned from three.", "A body like this takes upkeep. And sausages."], bientot: ["It’s time, lift those big buns!", "Warm up those bums, here it comes!"] },
        equipiers: { brice: "Brice", solene: "Solène", momo: "Momo", ines: "Inès" }, volleyStop: "🏐 The match ends here.",
      },
    },
    // 2026-12-24 — the pool is ordered at the mayor's desk (see the French table).
    piscine: {
      nom: "Town pool", fermer: "Close", alt: "Poster: the town pool, an ocean liner with its glass hall and its slide",
      affiche: (n, d, e) => ({ sur: "VALLEY TOWN PRESENTS", titre: (n || "The town pool").toUpperCase(), date: d < 0 ? (e && !e.nuit ? "OPEN 7 AM TO 10 PM" : "OPEN DAY AND NIGHT") : d ? `OPENS IN ${d} DAY${d > 1 ? "S" : ""}` : "OPENS TODAY", badge: d < 0 ? null : d ? `${d} TO GO` : "TODAY" }),
      titre: "Valley Town is building its pool",
      texte: "Everyone has signed and work has begun. It is in the north-east of town, at the end of the north road: drop by, it moves on every day.",
      refaitTitre: "The pool is getting a makeover", refaitTexte: "Closed for one day, while the paint dries.",
      quoi: [["🏊", "a 50-metre pool, eight lanes, and diving boards up to ten metres"], ["🌴", "a lagoon under the palms, and a big slide that goes out through the wall"], ["♨️", "a spa: sauna, steam room, cold bath"], ["🌅", "upstairs, massages and the star room; on the roof, a pool, a bar and a spyglass"], ["🏐", "a tropical greenhouse with its beach, its waves and its volleyball court"]],
      compte: "Time left before opening", j: "days", h: "hours", m: "min", chezToi: (t) => `Opens for you on ${t}`,
      etapes: ["The dig", "The frame", "The walls", "Front and glass", "Finishing", "Opening"],
      ouverteTitre: "The pool is open", ouverteTexte: "The ribbon is cut. The water is at 28 degrees, 31 in the lagoon.", ouverteOu: "North-east of Valley Town, at the end of the north road", entree: (p) => (p ? `Entry: ${p} gold for townspeople, free for farmers` : "Free entry"),
      terrainTitre: "What should we do with the north-east field?", terrainTexte: "It belongs to everyone. The mayor would like a pool there, but will not dig without the residents' agreement.",
      terrainQuoi: [["🏛️", "Go up to the mayor's office, upstairs at the town hall"], ["🥂", "Talk about the pool: there is a bottle on ice"], ["✍️", "Sign. Every farmer online has to sign; if you are alone, yours is enough"]],
      dossierDe: (n) => `A plan by ${n} is waiting on the mayor's desk.`, manque: (n) => `Still missing: ${n}'s signature.`,
      lire: "E: read the poster", lireTerrain: "E: read the sign", hublot: "E: look through the porthole", hublotFin: "E: step back",
      journal: (e, d) => [["The dig is open. The digger works from 7.30 am to 6.30 pm.", "The pillars are rising, the crane is up.", "The masons are on the walls, the roof frame is in place.", "Glass, tiles and letters are going up: INE is still missing.", "The pools are filling. Please do not touch the paint."][e - 1] || (e ? "It is open." : "The north-east field is waiting for a decision. The mayor is seeing residents."), d ? ` Opens in ${d} day${d > 1 ? "s" : ""}.` : ""].join(""),
      relire: "See the poster", carte: "Pool", carteChantier: "Pool (works)",
      potinsTerrain: ["The mayor wants the farm's opinion on the big field.", "A pool in the north-east? I would sign.", "They say there are three models in the mayor's office.", "No farmers, no pool. That is what I was told."],
      potins: ["Fifty metres! I have never swum that far.", "There will be a bar on the roof. The mayor insisted.", "Sand, in a greenhouse, in the mountains. Now I have seen it all.", "Someone called Jean-Mi will teach water aerobics. He is already warming up.", "Two days of works! My kitchen took sixty.", "My mother knitted me a swimsuit.", "They say the slide comes out through the wall.", "The crane swings right over my house.", "I cannot swim. There is still time.", "It looks like a ship. Only rounder."],
      potinsOuverts: ["The lagoon is at thirty-one.", "I swam six lengths. Well, two.", "The mayor slipped while cutting the ribbon.", "My hair is still wet.", "Eight lanes, and people still overtake me.", "I slept through the massage. I am told I snored.", "The parrot in the greenhouse repeated what I said about the mayor.", "The horn on the roof woke up my hens.", "Jean-Mi told me not to let go. I let go of everything.", "I saw my house through the spyglass. It needs painting.", "At volleyball, I am mostly good at fetching the ball."],
      chat: { ouvert: (n) => `${n} left a plan for the pool on the mayor's desk. Everyone has to sign.`, change: (n) => `${n} changed the pool plan. Everyone has to sign again.`, signe: (n, m) => `${n} signed for the pool. Still missing: ${m}.`, chantier: (n) => `Everyone has signed: work on the pool begins!`, travaux: () => "Everyone has signed: the pool works begin!", applique: () => "Everyone has signed: the changes to the pool are done." },
      dehors: "🚧 Work is starting: you were walked back to the other side of the fence.", fermeRefait: (t) => `Closed for works: it reopens in ${t}.`, fermeNuit: "Closed for the night. It opens at 7 am.", recette: (n) => `🏊 Pool tickets: +${n} gold`, duree: (j, h, m) => (j ? `${j} day${j > 1 ? "s" : ""}${h ? ` and ${h} h` : ""}` : h ? `${h} h${m ? ` ${String(m).padStart(2, "0")}` : ""}` : `${Math.max(1, m)} min`),
      maire: {
        tete: "The pool", retour: "Back", partir: "I'll leave you to it", merci: "Thank you, goodbye",
        or: (n) => `${n.toLocaleString("en-GB")} gold`, paye: "paid by the town hall", ouvre: (j) => `Opens ${j} days after the last signature`, travaux: (j) => (j ? `${j} day of works, closed` : "No works needed"), signatures: "Signatures", attend: "waiting",
        echanges: [
          { dit: "“Ah, there you are! Sit down. I have an idea for the north-east field. A pool. A big one. With palm trees.”", moi: ["Palm trees? Here?", "I already have my swimsuit."], reac: ["“That's what they said about the belfry. We'll water them!”", "“So do I! A striped one. My secretary begs me not to tell anyone.”"] },
          { dit: "“A fifty-metre pool, a slide that goes out through the wall, a spa, a greenhouse, a terrace on the roof. In two days. And the town hall pays.”", moi: ["Two days? Really?", "Who jumps in first?"], reac: ["“My crews are already camping in the car park. They brought the crane.”", "“The mayor, of course! From ten metres. Well… from one. We'll see.”"] },
        ],
        goCoupe: "So, what now?", coupe: ["“We celebrate! I was keeping this bottle for a good reason. Here it is.”", "“Cheers! And here's to whoever slips first.”", "“Cheers!”"], trinquer: "Clink glasses", sert: "The mayor pours you a glass…", sante: "To the pool!",
        vientDeSigner: (n) => `“${n} has just signed. Here is their sheet: only you are missing.”`, signeAutrement: (n) => `“Wait: ${n} has just signed a different sheet. Sign this one, and we will have to ask them again.”`,
        feuille: "“And now, the boring part. I filled everything in. Change what you like, and your name at the bottom.”", feuilleRevoir: "“The name, the colours, the hours: change them, and sign at the bottom.”",
        dossier: (n) => `“${n} signed for the pool, and there is champagne left. Will you have a glass with me?”`,
        attente: (n) => `“I have your signature. I'm still missing ${n}. Send them up, the bottle is on ice.”`,
        pret: "“Everyone who is here has signed. Say the word, and I send the crews.”",
        enCours: (t) => `“Work is moving along. ${t} to go. The name, the hours and the ticket can still change; the colours will have to wait.”`,
        ouverte: "“Your pool is doing well. I go every morning, to the cold bath. Well, next to it.”",
        goSigner: "I'll read it and sign.", goTrinquer: "With pleasure.", goLancer: "Start the works.", goRetirer: "I take my signature back.", goRevoir: "I'd like to change something.",
        rien: "“That's exactly what you already have. Change something, and we sign.”", chantier: "“Not during the works. Come back when they are over.”",
        couleurs: "Colours", couleur: { paquebot: "Cream and teal", corail: "Pink and mint", minuit: "White and navy" },
        reacCouleur: { paquebot: "“The classic. You never tire of it.”", corail: "“My secretary will want to live there.”", minuit: "“Elegant. I'll have to find my tie.”" },
        nomIci: "Its name", reacNom: (n) => `“${n}. It has a ring to it! I'll write it large on the plan.”`,
        horaires: "Hours", entree: "Ticket", nuit: "Day and night", jour: "7 am to 10 pm", prix: (p) => (p ? `${p} gold` : "Free"), prixAide: (r) => (r ? `“About ${r} gold a day for your shared purse. You always get in free.”` : "“Free for everyone. It will be loud.”"),
        signer: "Sign", fini: { chantier: "“Everyone has signed. We start right away: go and see, it's at the end of the north road.”", applique: "“Noted, and done.”", attente: (n) => `“Good. I'm still missing ${n}. The first shovel waits for the last signature.”`, retire: "“As you wish. I'll keep the field green.”" },
        attendez: "“One second, I'm looking for my stamp…”", hall: { ask: "What about the north-east field?", titre: "🏊 The pool", etat: ["Nothing has been decided. The mayor sees residents about it without an appointment.", "Go up to the office, upstairs. Every farmer online has to sign."], chantier: (t) => `The works are under way. ${t} to go.`, ouverte: "It is open. To change it, go up and see the mayor: no appointment needed." },
      },
    },
    panne: { titre: "The picture got lost", seul: "Your device had to make room. I am putting the valley back in order, you will be right back.", bouton: "This just happened twice: your device is short on memory. Close a few tabs, then reload. The 3D view will be lighter; the ⚙️ menu lets you turn it back up.", agir: "Reload" },
    liaison: {
      title: "The link between you", tip: (q) => `Link: ${q} — see the details`, ms: (n) => `${n} ms`, host: "host", you: "you", wait: "measuring",
      q: { bonne: "good", correcte: "fair", lente: "slow" },
      guest: "Your actions on the farm show at once on your screen. The others see them after this delay.",
      isHost: "You are the host: everyone's actions go through you.",
      best: (nom, a, b) => `With ${nom} as host, the average wait would go from ${b} to ${a} ms. Change the host in the lobby (👑).`,
      bestMe: (a, b) => `With you as host, the average wait would go from ${b} to ${a} ms. Change the host in the lobby (👑).`,
    },
    seedsLabel: "Seeds",
    foodLabel: "Snack",
    rodLabel: "Rod",
    seedTip: (name) => `${name} (click to pick another seed)`,
    toolsTip: (name) => `${name} (press 1 to switch tool, click to choose)`,
    foodTip: (e) => `Eat (snack, fish, or an edible animal product)`,
    rodTip: "Fishing rod: aim at the river water to fish",
    fenceTip: "Fence: place or remove a section on the targeted tile (press R to pick its orientation before placing)",
    wallTip: "Wall: place or remove a section on the targeted tile",
    pathTip: "Path: place or remove a tile on the targeted tile",
    bridgeTip: "Bridge: build a bridge tile on a river construction site (permanent, cannot be removed)",
    bridgeRenovateTip: "Renovate to stone: upgrades an already-built wooden bridge tile (stone look, resists nightly decay)",
    lampTip: "Lamp post: place or remove a lamp post on the targeted tile (15 real min to build, then functional: lights up an area at night)",
    scarecrowTip: "Scarecrow: place or remove a scarecrow on the targeted tile (10 real seconds to build). Does not block movement.",
    // Zip 251: hand tool + decorations.
    handTip: "Hand: place a decoration from your bag, move lamps/scarecrows/walls/mills/the cauldron/decorations, or store them back in your bag (R, except mill/cauldron: R just cancels the grab). Works on the farm and in town.",
    // Heal kit armed from the bag (click the "bandaids" row) — healing still
    // triggers automatically (E/Space) near an injured player or resident.
    healKitArmedTip: "Heal kit armed: walk up to an injured player or resident and press E (or Space) to heal them.",
    handMenuTitle: "🖐️ Decorations to place",
    handMenuEmpty: "No decorations in your bag. You get them as gifts from visitors.",
    handMoveHint: "Click an object to grab it, then click a tile to drop it (R = store in bag).",
    handHeldHint: "Click a tile to drop • R to store in your bag",
    moveConfirmBtn: "Confirm",
    moveCancelBtn: "Cancel",
    handGrabbed: "Object grabbed: click a tile to drop it, or R to store it.",
    handNothing: "Nothing to grab here. Arm a decoration above to place it.",
    decorBadSpot: "Can't place here.",
    decorNone: "You no longer have that decoration in your bag.",
    decorPicked: "Decoration stored in your bag.",
    objReturned: "Object stored in your inventory.",
    handToolName: "Hand",
    grassTip: "Grass: replant grass on a tilled tile (5 real seconds to build, permanent, cannot be removed)",
    millTip: "Mill: places a mill (1 real hour to build, continuously turns deposited wheat into flour, can only be removed once empty)",
    sucrerieTip: "Sugar mill: places a sugar mill (1 real hour to build, continuously turns deposited sugar cane into sugar sacks as long as Jérôme Martial lives there, can only be removed once empty)",
    herdTip: "Move: click an animal to pick it up, click again to drop it wherever you want",
    fenceDirToast: (kind) => `Fence orientation: ${kind === "h" ? "horizontal" : kind === "v" ? "vertical" : "automatic"}`,
    woodResTip: "Harvested wood: click to build or sell",
    stoneResTip: "Harvested stone: click to build or sell",
    gemsResTip: "Room gems (shared between all players): click to sell",
    flourResTip: "Room flour sacks (shared between all players, produced by mills): click to sell",
    sugarResTip: "Room sugar sacks (shared between all players, produced by sugarhouses): click to sell",
    goldResTip: "Farm gold (found while mining, shared between all players) — used by the jewelry workshop",
    craftMenuTitleWood: (n) => `🪵 Wood: ${n}`,
    craftMenuTitleStone: (n) => `🪨 Stone: ${n}`,
    craftMenuTitleGems: () => `💎 Shared gems`,
    craftMenuTitleFlour: () => `🌾 Shared flour`,
    craftMenuTitleSugar: () => `🍬 Shared sugar`,
    flourItemName: "Flour sack",
    sugarItemName: "Sugar sack",
    gemsSharedHint: "Shared between all players on the farm",
    soanFishSharedHint: "Caught by Soan, shared between all players on the farm",
    // Zip 260: Harald, the livestock agent.
    haraldRowTitle: (cost) => `🧺 Hire Harald: ${cost} gold`,
    haraldRowSub: "Livestock agent — roams the pen and collects animal produce (eggs, milk, wool, truffles) so nothing is wasted.",
    haraldNotHiredSub: "24h contract",
    haraldHiredUntil: (h) => `Hired — ${h}h left on contract`,
    haraldWorkingBtn: "On rounds",
    haraldStatusRounds: "Doing rounds around the pen",
    haraldSharedHint: "Collected by Harald, shared between all players on the farm",
    employeesHaraldName: "Harald",
    sawmillShopSub: "Lumberjack's workshop",
    buildFenceLabel: "Wooden fence",
    buildWallLabel: "Stone wall",
    buildPathLabel: "Paved path",
    buildCostWood: (n) => `${n} wood per section`,
    buildCostStone: (n) => `${n} stone per section`,
    buildCostPath: (n) => `${n} stone per tile`,
    buildBridgeWoodLabel: "Wooden bridge",
    buildBridgeStoneLabel: "Stone bridge",
    buildBridgeRenovateLabel: "Renovate to stone",
    buildCostBridgeWood: (n) => `${n} wood per tile`,
    buildCostBridgeStone: (n) => `${n} stone per tile`,
    equipBtn: "Equip",
    seedMenuTitle: "Choose a seed",
    toolMenuTitle: "Choose a tool",
    toastNeedWater: "Get close to the water and aim at the river to fish!",
    fxGem: (name) => `Gem: ${name}!`,
    fxBridge: "Bridge!",
    fxLeverOpen: "Bridge open!",
    fxLeverClosed: "Bridge closed!",
    fxMillDeposit: (n) => `+${n} wheat deposited`,
    fxSucrerieDeposit: (n) => `+${n} cane deposited`,
    fxFish: (name) => `+1 ${name.toLowerCase()}`,
    questTitle: "🎯 To do: discover the farm",
    questBtn: "🎯 To do",
    questReward: (n) => `+${n} gold`,
    questDone: (label, n) => `Quest done: ${label} (+${n} gold)!`,
    questAllDone: "🎉 Well done, you've covered the farm basics!",
    questLabels: {
      till: "Till a tile (hoe)",
      plant: "Plant a seed",
      water: "Water a crop (watering can)",
      chop: "Chop a tree (axe)",
      mine: "Break a rock (pickaxe)",
      fish: "Catch a fish (rod)",
      sell: "Sell something at the bin",
    },
    btnWell: "🪣 Well",
    whistleTip: "Whistle to call the horses back",
    mountPrompt: "[F] Mount the horse",
    dismountPrompt: "[F] Dismount",
    wellToast: "🪣 Teleported to the well!",
    torchTipOn: "Put out the torch",
    torchTipOff: "Take out a torch (scares wolves away)",
    wolfAteAnimal: () => "A wolf carried off a pen animal tonight!",
    // Aggressive wolves / bite (chantier 2026-07)
    wolfBiteTitle: "🐺 IT'S ATTACKING YOU!",
    wolfBiteHint: "Mash Space (or click) to fight it off!",
    wolfBiteWin: "You fought off the wolf!",
    wolfBiteFailChat: (who) => `🩸 ${who} was bitten by a wolf and dragged back home, injured.`,
    wolfBiteWinChat: (who) => `🐺 ${who} fought off an aggressive wolf!`,
    // Kill after 3 wins (chantier 2026-07, Guillaume's request)
    wolfKilledChat: (who) => `🗡️ ${who} slew an aggressive wolf after three fend-offs!`,
    // Evil creature / bite minigame (chantier 2026-07)
    evilBiteTitle: "👹 IT'S ATTACKING YOU!",
    evilBiteHint: "Mash Space (or click) to break free!",
    evilBiteWin: "You fought off the creature!",
    evilKilledChat: (who) => `🗡️ ${who} slew an evil creature after three fend-offs!`,
    rabbitCaughtChat: (who) => `🐇 ${who} caught a wild rabbit!`,
    injuredBanner: (mmss) => `🩸 Injured — forced rest (${mmss})`,
    toastInjured: "You're injured and can't act right now.",
    toastInjuredWait: (mmss) => `🩸 You're injured — ${mmss} of forced rest left. What you brought back is waiting for you.`,
    buyLabel: "Buy",
    shopHorseTitle: (cost) => `🐴 Horse: ${cost} gold`,
    shopHorseSub: "Moves much faster once mounted. Walk up to it and press F (can carry two riders).",
    shopHorseCount: (n, max) => `Horses on the farm: ${n}/${max}`,
    shopHorseMax: "🐴 Maximum number of horses reached.",
    horseCoatLabel: (coat) => coat === "black" ? "Buy (black)" : coat === "white" ? "Buy (white)" : "Buy (bay)",
    // 2026-09-12: selling an owned horse, from the shop.
    shopHorseOwnedHeader: "Owned horses",
    horseCoatName: (coat) => coat === "black" ? "Black horse" : coat === "white" ? "White horse" : "Bay horse",
    horseOwnedSub: (price) => `Bought for ${price} gold.`,
    horseMountedTag: "Mounted — cannot be sold",
    sellHorseBtn: (price) => `Sell (${price} gold)`,
    shopWellTitle: (cost) => `🪣 Well: ${cost} gold`,
    shopWellSub: "Adds a 2nd teleport point in the fields (🪣 button).",
    shopWellOwned: "🪣 Well already built.",
    shopAnimalsHeader: "🐮 Animal market",
    // Section headers of the reorganized shop (Guillaume's request 2026-07)
    shopSeedsHeader: "🌱 Seeds & crops",
    shopBuildHeader: "🏗️ Buildings",
    shopConsumablesHeader: "🎒 Consumables & care",
    shopStaffHeader: "🧑‍🌾 Employees",
    // House levels (Guillaume's validation 2026-07)
    houseRowTitle: (lvl) => `🏪 FARM MARKET STORE (level ${lvl})`, // zip 250: central house renamed (Guillaume)
    houseRowSub: "Upgrades the farm FARM MARKET STORE (new look at each level). Wood/stone taken from YOUR inventory, gold from the shared pot.",
    houseRowCost: (pal) => `Reach level ${pal.level}: ${pal.cost.money} gold + ${pal.cost.wood} wood + ${pal.cost.stone} stone — works: ${Math.round(pal.durationMs / 3600000)} h`,
    houseRowMax: "Maximum level reached!",
    houseUpgrading: (mn) => `🔨 Works in progress — done in ~${mn} min`,
    houseUpgradeBtn: "Start the works",
    houseWorksStarted: (name, lvl) => `${name} started the FARM MARKET STORE works (towards level ${lvl})!`,
    houseUpgraded: (lvl) => `🎉 The FARM MARKET STORE reached level ${lvl}!`,
    animalRowTitle: (name, cost) => `${name}: ${cost} gold`,
    animalRowSub: (prod, sell, hours) => `Produces every ${hours} h: ${prod} (sells for ${sell} gold)`,
    penFull: "The pen is full!",
    chatAnimalBought: (name) => `${name} joins the pen!`,
    promptSellAnimal: (price) => `[E] Sell the animal (${price} gold)`,
    chatAnimalSold: (name, price) => `💰 ${name} sold for ${price} gold.`,
    prodRowTitle: (name, n) => `${name} × ${n}`,
    fxProduct: (name) => `+1 ${name.toLowerCase()}`,
    fxCollect: "Collected!",
    fishBite: (name) => `A bite... a ${name.toLowerCase()}!`,
    fishTimingTitle: "🎣 Hook the fish!",
    fishTimingHint: "Click or Space when the cursor is in the green zone",
    fishHoldTitle: "🎣 Tire the fish out!",
    fishHoldHint: "Hold (click or Space) to keep the bar on the fish",
    fishReactTitle: "🎣 Get ready...",
    fishReactHint: "Click AS SOON AS the frame turns green!",
    fishReactNow: "NOW!",
    fishWin: "Nice catch!",
    fishFail: "The fish got away...",
    fishTooSoon: "Too soon! It escaped.",
    fishHaulHint: "Hold Space to reel in the fish. Release before the line snaps.",
    // 2026-09-03 (lot C) — see the French note: the bite no longer names the
    // catch (Guillaume: it shouldn't be known in advance) — only landing it does.
    evilFishBite: "Something bites... something stirs beneath the murky water.",
    evilFishCaught: (name) => `You reel in ${name.toLowerCase()}. Nothing to gain from it — but the water teems with strange life.`,
    promptShop: "[E] Shop",
    promptBin: "[E] Stores",
    promptBarn: "[E] Deposit at barn",
    promptBarnBuild: "[E] Build (mini-game)",
    promptSleep: "[E] Sleep",
    promptWake: "[E] Wake up",
    // Sleeping in the house (2026-07 chantier)
    toastSleepFull: "You're not tired, no need to sleep.",
    toastSleepDone: "Slept well! Energy refilled.",
    toastSleepEarly: "Woke up early.",
    // Heal kit (2026-07 chantier): another injured player can be healed
    // (press E nearby), cutting their forced rest down to 1 minute.
    healKitRowTitle: "🩹 Heal kit (free)",
    healKitRowSub: (n) => `Cuts an injured teammate's forced rest to 1 min (walk up to them, press E). In stock: ${n}`,
    healChat: (healer, hurt) => `🩹 ${healer} healed ${hurt}, forced rest cut down to 1 minute!`,
    toastNotInjured: "That farmer isn't injured anymore.",
    toastNoHealKit: "You need a heal kit (free at the shop).",
    toastHealTooFar: "Get closer to the injured farmer to heal them.",
    // Persistent collaborative barn (zip 158)
    barnHudLine: (level, max, cap) => `Barn ${level}/${max} · ${cap} animals max`,
    barnDeposited: (who, n, res) => `${who} brings ${n} ${res} to the barn.`,
    barnReadyChat: (money) => `🛖 The barn has enough materials, ${money} gold was taken from the shared pot: come over and press [E] to build!`,
    barnBuilt: (who, level) => `🎉 ${who} upgraded the barn to level ${level}!`,
    barnMiniFail: "Missed it! Come back to the barn to try again.",
    barnMiniTitle: (level) => `🔨 Building the barn (tier ${level})`,
    barnMiniSub: (hits, needed) => `Successful hits: ${hits}/${needed}`,
    barnMiniHint: "Click or press Space when the cursor is in the green zone.",
    toastBarnMax: "The barn is already at its maximum level.",
    toastFarBarn: "Get closer to the barn to deposit.",
    toastBarnReadyWait: "The barn is ready to be built: press E to start the mini-game.",
    toastBarnNotReady: "Still missing some materials before you can build.",
    toastBarnNeedMoney: "Wood and stone are ready, but the shared pot doesn't have enough gold to start the work.",
    // Zip 368: team-mission strings removed with the feature itself. The three
    // below stay: the collaborative BARN deposit reuses them (resolveBarnDeposit
    // and the barnDeposited chat line). Their "coop" name is historical.
    woodLabel: "wood",
    stoneLabel: "stone",
    toastCoopNothing: "You're not carrying the needed resource (wood or stone).",
    shopTitle: "🛒 Pierre's Shop",
    shopHint: "Purchases are paid from the team's shared pot.",
    seedsUsageHint: "Plant a seed on a tilled tile (hoe), then water it (equip the watering can: walk over it, or aim at it) until it's mature. Watering stays valid for 10 real hours; renew it or growth pauses.",
    seedRowSub: (cr) => `Grows in ${Math.round(cr.growMs / 3600000)} h (watered) · sells for ${cr.sell} gold · in stock: `,
    seedCostLabel: (cr) => `${cr.seedNameEn} : ${cr.seedCost} gold`,
    foodRowTitle: (cost) => `Snack: ${cost} gold`,
    foodRowSub: (e, stock) => `Restores ${e} energy · in stock: ${stock}`,
    toolsHeader: "⚒ Tool upgrades (less energy, more efficient)",
    toolUsage: {
      hoe: "Tills a grass tile so you can plant a seed on it.",
      can: "Waters a planted crop so it keeps growing. Watering stays valid for 10 real hours, then it needs renewing (walking over it with the can equipped is enough).",
      axe: "Chops trees to harvest wood. Each level also gives ×1.5 more wood per tree.",
      pick: "Breaks rocks to harvest stone (and sometimes a gem). Each level also gives ×1.5 more stone per rock.",
      scythe: "Trims wild bushes (you then walk through them without slowing down), then clears a trimmed bush to free the tile and gather a few twigs.",
    },
    toolRowTitle: (name, lvl) => `${name}: level ${lvl}`,
    toolMaxSub: "Maximum level reached!",
    toolUpSub: (lvl, cost) => `Upgrade to level ${lvl}: ${cost} gold`,
    buy1: "×1", buy5: "×5", buyOne: "Buy",
    upgrade: "Upgrade", maxLabel: "MAX",
    // ZIP 403 — the merged carry slot, and the two bag rows that replace the
    // food and rod slots (see the FR block).
    carryMenuTitle: "What do you want to carry?",
    carryNames: { herd: "Herding", hand: "Hand" },
    carrySubs: { herd: "pick up and set down an animal", hand: "place, move, stow an object" },
    bagGearTitle: "Snacks and gear",
    bagFoodRow: (n) => `Snacks × ${n}`,
    bagFoodSub: (e) => `Click to eat one: ${e} energy points.`,
    bagRodRow: "Fishing rod",
    bagRodSub: "Click to get it out, then aim at water. It goes away when you pick another slot.",
    rodArmedTip: "Out: aim at a water tile.",
    rodArmedToast: "🎣 Rod out. Aim at water; pick another slot to put it away.",
    rodStowedToast: "🎣 Rod put away: you've walked away from the water.",
    // 2026-09-04 — facilitated access, near any body of water.
    promptRod: "E: get the rod out",
    // ZIP 401 — short names for the build variants (see the FR block).
    buildNames: {
      fence: "Fence", wall: "Wall", path: "Paving", lamp: "Lamp post",
      scarecrow: "Scarecrow", grass: "Grass", mill: "Mill",
      cauldron: "Cauldron", bridgeWood: "Wooden bridge",
      bridgeStone: "Stone bridge", bridgeRenovate: "Renovate in stone",
    },
    cycleHint: (key) => `${key} again: next variant`,
    cycleList: (names, cur) => `Cycle: ${names.map(n => (n === cur ? `[${n}]` : n)).join(" → ")}`,
    cycleAlone: "Only one variant in stock: nothing to cycle through.",
    fenceRowTitle: (cost) => `Fence: ${cost} gold per section`,
    fenceRowSub: (n) => `Place or remove a section anywhere (key 4) · in stock: ${n}`,
    lampRowTitle: (cost) => `💡 Lamp post: ${cost} gold`,
    lampRowSub: (n) => `15 real min to build before it's functional, then lights up an area around it at night. Place or remove anywhere (key 4) · in stock: ${n}`,
    scarecrowRowTitle: (cost) => `🌾 Scarecrow: ${cost} gold`,
    scarecrowRowSub: (n) => `10 real seconds to build. Does not block movement. Place or remove anywhere (key 4) · in stock: ${n}`,
    grassRowTitle: (cost) => `🌱 Grass: ${cost} gold per unit`,
    grassRowSub: (n) => `Replant grass on a tilled tile (5 real seconds to build, permanent, cannot be removed) · in stock: ${n}`,
    millRowTitle: (cost) => `🏚️ Mill: ${cost} gold`,
    millRowSub: (n) => `Continuously turns deposited wheat into flour sacks (1 real hour to build) · in stock: ${n}`,
    sucrerieRowTitle: (cost) => `🏚️ Sugar mill: ${cost} gold`,
    sucrerieRowSub: () => `Continuously turns deposited sugar cane into sugar sacks, as long as Jérôme Martial lives there — movable like the other workshops`,
    binTitle: "🧾 Farm stores",
    binHint: "Everything the farm owns. Selling now happens at the fairground market in Valley Town — take the train.",
    cropRowTitle: (name, n) => `${name} × ${n}`,
    cropRowSub: (cr, n) => `${cr.sell} gold each · total ${n * cr.sell} gold`,
    woodRowTitle: (n) => `Wood × ${n}`,
    stoneRowTitle: (n) => `Stone × ${n}`,
    sellAll: "Sell all",
    mapTitle: (zone) => ({ town: "🗺️ Town map", court: "🗺️ Building plan" }[zone] || "🗺️ Valley map"),
    mapClose: "Click anywhere or press Esc or M to close",
    mapYou: "you",
    btnSettings: "Settings",
    btnHome: "🏠 House",
    btnMap: "🗺️ Map",
    btnEmployees: "👥 Staff",
    btnChat: "💬 Chat",
    btnChangeFarm: "🚜 Change farm",
    btnLeave: "Leave",
    homeToast: "🏠 Back to the house!",
    homeBlockedToast: "🌑 Can't teleport home from here... find the passage back.",
    darkPassageToast: "🌑 A cold darkness swallows you...",
    evilLakeSalveHave: "🧴 Creatures prowl around the lake. Your salve hides you from them: put it on before you fish.",
    evilLakeSalveHint: "🧴 Creatures prowl around the lake. A salve from the cauldron would hide you from them.",
    darkPassageReturnToast: "☀️ You find daylight again.",
    evilMonsterCaughtToast: "👹 A creature caught you... you wake up at home, injured.",
    // Zip 372: dark-world escape challenge (east gate). The run's own text is
    // NOT here — the challenge is a standalone page served from
    // public/templerun/, with its own FR/EN table (js/strings.js). These keys
    // only cover what the FARM shows around it.
    runEnteredChat: (name) => `🏃 ${name} steps through the gate and makes a run for it!`,
    // Zip 385 — The Muncher (Candy Land). Traduit dans l'esprit (règle zip
    // 371) : « rassasié jusqu'au niveau 10 » deviendrait lourd en anglais.
    candyEnteredChat: (name) => `🍭 ${name} feeds the friendly Candy monster in the middle of the lake.`,
    lugeEnteredChat: (name) => `🛷 ${name} crosses the rainbow bridge and drops into the Great Descent.`,
    candyMonsterAsk: "Feed the friendly Candy monster?",
    candyMonsterSub: "It guards the way into its game at the bottom of the syrup lake.",
    yes: "Yes",
    no: "No",
    lugeFinishToast: (gold) => `🛷 Run complete! +${gold} coins.`,
    lugeCandyToast: (gold) => `🍬 Sweets brought back: +${gold} coins.`,
    lugeAgainToast: "The slope stays open, but the finish bonus waits for your next visit.",
    lugeFinishChat: (name, gold) => `🛷 ${name} rode the Great Descent all the way down! +${gold} coins.`,
    // Zip 386 — see the French block.
    bridgeNoDest: "The bridge ends here. Something will move in one day.",
    // Zip 393 — The Labyrinth (end of the hedge bridge).
    labEnteredChat: (name) => `🕯️ ${name} crosses the hedge bridge and goes down into the labyrinth.`,
    labLostChat: (name, shards) => shards > 0
      ? `🕯️ ${name} never came back out of the labyrinth, but brings ${shards} shard(s).`
      : `🕯️ ${name} never came back out of the labyrinth, empty-handed.`,
    labWonChat: (name, gold) => `🏛️ ${name} made it out of the labyrinth! The lake gives up ${gold} gold.`,
    labLostToast: "🕯️ The dark got you... you wake up at the farm, hurt.",
    labShardsToast: (n) => `💎 +${n} shard(s) brought back from the labyrinth!`,
    // Zip 418 — The Glass Valley (public/crystal/).
    cryEnteredChat: (name) => `❄️ ${name} crosses the crystal bridge and goes down into the valley.`,
    cryLeftChat: (name) => `❄️ ${name} climbs back out of the glass valley.`,
    cryChapterToast: (n) => `📖 Chapter ${n} complete — the valley remembers you.`,
    cryShardsToast: (n) => `💎 +${n} frost shard(s) brought back from the valley!`,
    labWonToast: "😮‍💨 Out. The dark world's air has never felt so breathable.",
    labPrizeToast: (gold) => `🏛️ Way-out bounty: +${gold} gold! (once per visit to the labyrinth)`,
    bagLabTitle: "Labyrinth",
    bagLabBestSub: (n) => n > 0 ? `Best score: ${n}` : "Never went in.",
    candyGoldChat: (name, gold) => `🪙 ${name} fed the Muncher all the way to level 10 — out comes a treasure of ${gold} gold!`,
    candyCatChat: (name) => `🐱 ${name} cleared all fifteen Muncher levels and leaves with a candy cat.`,
    runLostChat: (name, candies) => candies > 0
      ? `🍬 ${name} got caught, but brought back ${candies} candy(ies).`
      : `🍬 ${name} got caught, empty-handed.`,
    runLostToast: "🐺 The pack got you... you wake up on the farm, injured.",
    runCandiesToast: (n) => `🍬 +${n} candy(ies) brought back from the dark world!`,
    // Zip 375. Traduit dans l'esprit et non littéralement (consigne du
    // zip 371) : le français joue sur le contraste entre "tu recules" et
    // "eux n'ont pas bougé", et c'est ce contraste qu'on garde.
    runAmbushToast: "🐺 You back off onto the bank... the pack doesn't.",
    // Zip 377. Traduit dans l'esprit (consigne du zip 371) : le français
    // enchaîne un soulagement puis une urgence, et c'est cet enchaînement
    // qu'on garde — « Phew! » puis un impératif sec.
    runEscapedToast: "😮‍💨 Phew! That was far too close. Now get out of here and find your residents.",
    runEscapedChat: (name, candies) => candies > 0
      ? `🛤️ ${name} took the side track and came back with ${candies} candy(ies), without a scratch.`
      : `🛤️ ${name} took the side track and came back without a scratch.`,
    bagRunTitle: "Escape challenge",
    bagCandiesRow: (n) => `${n} candy(ies)`,
    bagRunBestSub: (n) => n > 0 ? `Best score: ${n}` : "No score yet.",
    drownToast: "🌊 Glub glub... you sank! Carried back home, injured (1 min).",
    boatNoShore: "⛵ Too far from the bank to step out — get closer to the shore.",
    boatNotReady: "⛵ The ship isn't ready to take the water yet.",
    burnToast: "🔥 The bottom is still molten! Burned, carried back home (10 min).",   // zip 449 : voir la note côté français
    mapDarkPassage: "Dark passage",
    mapTownStation: "Station",          // zip 426 : voir la note côté français
    mapTownPlaza: "Main square",
    mapTownCourt: "Courthouse",
    mapTownHall: "Town hall",
    mapTownChurch: "Church",
    mapTownPark: "Park",
    mapTownOrchard: "Orchard",
    mapTownMarket: "Fairground",
    mapTownCemetery: "Cemetery",
    mapTownLake: "Lake",
    mapTownBelvedere: "Belvedere",
    healPartialChat: (healer, hurt, mn) => `${healer} applied a bandage to ${hurt}: ${mn} min of rest left (another bandage can help!)`,
    // Protection salve (2026-07 chantier): buyable at the shop, repels evil
    // creatures and makes the player immune to them for 10 minutes, so they
    // can explore/farm the evil side without worry.
    salveRowTitle: "🧴 Protection salve",
    salveRowSub: (n) => `When used: repels evil creatures and grants immunity to them for 10 min. Crafted at the cauldron (⚗️). In stock: ${n}`,
    salveUseLabel: "Use",
    salveUsedToast: "🧴 Salve applied: immune to evil creatures for 10 minutes.",
    toastNoSalve: "You need a protection salve (craft it at the cauldron).",
    immunityBanner: (t) => `🧴 Invisible and immune to evil creatures — ${t}`,
    // Protection salve cauldron (2026-07 chantier): cooperative recipe (1
    // amethyst + 2 trout + 1 pike).
    promptCauldron: "[E] Cauldron (brew)",
    promptCauldronIgnite: "[E] Light the cauldron 🔥",
    promptCauldronBrewing: (s) => `⏳ Brewing in progress... ${s}s`,
    promptCauldronCollect: "[E] Collect the salve",
    promptSalveDeposit: "[E] Deposit fish at the cauldron",
    promptSalveBrew: "[E] Start brewing",
    salveDeposited: (who, n, res) => `${who} deposits ${n} ${res} at the cauldron.`,
    salveIgnited: (who) => `🔥 ${who} lights the fire under the cauldron! Brewing in progress (1 min)...`,
    salveBrewed: (who) => `⚗️ ${who} collects a protection salve at the cauldron!`,
    // 480 bis — Star Essence, same trio of lines as the salve.
    oreDeposited: (who, n) => `${who} deposits ${n} comet shard${n > 1 ? "s" : ""} at the cauldron.`,
    lureIgnited: (who) => `🔥 ${who} lights the fire under the cauldron! Star Essence brewing (1 min 30)...`,
    lureBrewed: (who) => `⚗️ ${who} collects a Star Essence at the cauldron!`,
    toastFarCauldron: "Get closer to the cauldron to deposit or brew.",
    toastCauldronBrewing: "⏳ Already brewing, come back in a moment.",
    toastCauldronNothingToCollect: "Nothing to collect at the cauldron right now.",
    toastCauldronNeedTorch: "Light your torch first to start the fire under the cauldron!",
    toastCauldronHasEnough: "The cauldron already has all the fish it needs for this recipe.",
    cauldronNeedAmethyst: "The common gem reserve is missing an amethyst to start this recipe.",
    // Cauldron menu (2026-07 chantier, revamp): "deposit ingredients? Yes/No"
    // (becomes "Complete" once the team already started), then a "Ready!"
    // button once the recipe is complete — actually lighting the fire now
    // happens in the world (click/E on the cauldron, torch in hand), not
    // from a menu button. See cauldronPlaceIngredients/igniteCauldron/
    // tryOpenNearby, FermeGame.js.
    cauldronMenuTitle: "⚗️ What would you like to brew?",
    cauldronMenuHint: "Gather the ingredients on the scroll, then go light your torch and click the cauldron to start the fire.",
    cauldronProductSalveName: "🧴 Magic salve",
    cauldronProductLureName: "✨ Star Essence",
    scrollIngAmethyst: (have, need) => `${need} amethyst from the common reserve (${have}/${need})`,
    scrollIngTrout: (dep, need) => `${need} trout poured into the cauldron (${dep}/${need})`,
    scrollIngPike: (dep, need) => `${need} pike poured into the cauldron (${dep}/${need})`,
    scrollIngOre: (dep, need) => `${need} comet shard${need > 1 ? "s" : ""} from the evil world (${dep}/${need})`,
    cauldronScrollEffect: "“Who anoints their skin with it walks a while among the shadows, and the creatures of the night turn away from their path.”",
    cauldronLureScrollEffect: "“What the vial holds, no star flees any longer: it comes on its own, in measured steps.”",
    cauldronAddBtn: "🫗 Add the ingredients",
    cauldronReadyBtn: "✅ Ready!",
    cauldronReadyHint: "Recipe complete — go light your torch, then click the cauldron to start brewing!",
    cauldronIgniteHint: "Torch in hand, click the cauldron to light the fire and start brewing (1 min).",
    promptEvilCauldronPickup: "[E] Pick up the cauldron",
    // Zip 385 — see the French block: the last two fix a pre-existing
    // fall-through to promptBin ("sell at the bin") on trinkets and the maze
    // chest, live since zip 235.
    promptMazePrize: "[E] Open the chest",
    promptPassagePickup: "[E] Pick up the trinket",
    evilCauldronPickedToast: "⚗️ You picked up the cauldron! Bring it back to the farm and place it anywhere (Build tool).",
    toastCauldronAlreadyTaken: "This cauldron has already been picked up.",
    promptEvilShardsPickup: "[E] Pick up the comet shards",
    evilShardsPickedToast: "✨ You picked up a pile of comet shards! Prepare them with an amethyst at the cauldron for the Star Essence.",
    promptEvilStarPickup: "[E] Pick her up",
    toastShardsAlreadyTaken: "This pile of comet shards has already been picked up.",
    toastNoCauldronStock: "You aren't carrying a cauldron to place.",
    toastCauldronNotEmpty: "Empty the cauldron (deposited fish) before moving it.",
    cauldronRowTitle: "⚗️ Cauldron",
    cauldronRowSub: "Brought back from the evil world. Place it anywhere with the Build tool: it's then used to craft the protection salve or the Star Essence.",
    toastNoFishToDeposit: "You're not carrying any trout or pike to deposit.",
    toastNoOreToDeposit: "You're not carrying any comet shards to deposit.",
    toastCauldronMissing: "Missing ingredients (1 amethyst, 2 trout, 1 pike), or the cauldron isn't placed yet.",
    troutLabel: "trout",
    pikeLabel: "pike",
    farmHelpTip: "Help: the keys",
    farmHelpTitle: "🎮 The keys",
    farmHelpRows: [
      [["Arrows", "WASD"], "Move, in eight directions."],
      [["Space", "Click"], "Use the selected tool."],
      [["1 to 5"], "Pick a slot in the bar. 1 again: change tool."],
      [["E"], "Interact with what is right next to you."],
      [["Q"], "Talk to a visitor."],
      [["F"], "Mount or dismount a horse."],
      [["T"], "Write to the other players."],
      [["M"], "Open the map."],
      [["L"], "Where am I? An arrow points at your character."],
      [["Wheel"], "Zoom the view in or out."],
    ],
    farmHelpNote: "On a French keyboard, Q is the A key, and M is the comma.",
    toastTired: "Too tired! Eat a snack or wait for tomorrow.",
    toastFarShop: "Get closer to the shop!",
    toastFarBin: "Get closer to the sell bin!",
    toastNoGold: "Not enough gold!",
    toastToolMax: "Tool already at max level!",
    toastNoFence: "Out of fence sections, buy more at the shop!",
    toastNoWood: "Not enough wood!",
    toastNoStone: "Not enough stone!",
    toastNoWallStock: "Out of wall sections, craft more from stone!",
    toastNoPathStock: "Out of path tiles, craft more from stone!",
    toastNoLampStock: "Out of lamp posts, buy more at the shop!",
    toastNoScarecrowStock: "Out of scarecrows, buy more at the shop!",
    toastNoGrassStock: "Out of grass, buy more at the shop!",
    toastNoMillStock: "Out of mills, buy one at the shop!",
    toastMillNotEmpty: "Empty the mill first (it still has wheat to grind) before removing it.",
    toastNoWheatToDeposit: "You don't have any harvested wheat to deposit.",
    toastMillFull: "The mill is full of wheat, wait for it to grind some before depositing more.",
    // ZIP 402 — the five sentences the mill was missing (see the FR block).
    toastMillPlaced: "Mill placed. It needs about an hour of building before it runs.",
    toastMillTaken: "Mill back in your bag.",
    toastMillGround: "A mill goes on grass or tilled soil, not here.",
    toastMillOccupied: "Something is already on this tile.",
    toastMillOnCrop: "A crop is growing here: harvest it first.",
    toastNoMillBuilt: "No finished mill on the farm. Place one and let the building finish.",
    toastMillBuilding: "This mill is still being built. The countdown above it tells you how long is left.",
    millStoppedToast: "🌾 The mill has stopped — it's out of wheat to grind.",
    // Sugarhouse (sugar cane chantier): exact mirror of the 4 mill toasts above.
    toastNoSucrerieStock: "Out of sugarhouses, buy one at the shop!",
    toastSucrerieNotEmpty: "Empty the sugarhouse first (it still has cane to press) before removing it.",
    sucrerieStoppedToast: "🎋 The sugarhouse has stopped — it's out of cane to press.",
    toastNoCaneToDeposit: "You don't have any harvested sugar cane to deposit.",
    toastSucrerieFull: "The sugarhouse is full of cane, wait for it to press some before depositing more.",
    toastActionFailed: "Couldn't do that, try again.",
    toastNewDay: (day) => `☀ Day ${day}! Energy restored.`,
    chatWelcome: "Welcome to the farm! Press T to chat with your team.",
    chatToolUp: (name, lvl) => `${name} upgraded to level ${lvl}!`,
    chatSell: (gain, total) => `Sale: +${gain} gold! Shared pot: ${total} gold`,
    chatNewDay: (day) => `Day ${day}, have a great day on the farm!`,
    chatForecast: (k, part) => {
      const when = { morning: "this morning", afternoon: "this afternoon", evening: "this evening", night: "tonight" }[part] || "today";
      return ({
        overcast: `Grey skies ${when}.`, shower: `A few showers ${when}.`, rain: `Rain is coming ${when}, and it will last.`,
        storm: `A storm is building ${when}, grab a raincoat!`, dryStorm: `Heat lightning ${when}: flashes, not a drop.`,
        hail: `Watch out for hail ${when}!`, snowLight: `A few flakes ${when}.`, snow: `It will snow ${when}.`, snowHeavy: `Snowstorm ${when}!`,
        giboulee: `Sunshowers from ${when}: sun and showers taking turns.`, windy: `A gale ${when}, hold on to your hat!`,
      })[k] || "";
    },
    chatForecastTown: (txt) => txt ? `In town: ${txt.charAt(0).toLowerCase()}${txt.slice(1)}` : "In town: not a cloud.",
    wxEmoji: (k) => ({ overcast: "☁️", shower: "🌦️", rain: "🌧️", storm: "⛈️", dryStorm: "🌩️", hail: "🧊", snowLight: "🌨️", snow: "🌨️", snowHeavy: "❄️", giboulee: "🌦️", windy: "🌬️" })[k] || "☀️",
    tempC: (t) => `${t < 0 ? "\u2212" : ""}${Math.abs(t)}\u00a0°C`,
    chatTemps: (lo, hi) => `Between ${lo} and ${hi} today.`,
    chatJoin: (name) => `${name} joined the farm.`,
    chatLeave: (name) => `${name} left the farm.`,
    fxWood: (n) => `+${n} wood`,
    fxStone: (n) => `+${n} stone`,
    fxMagicOre: (n) => `+${n} comet shard${n > 1 ? "s" : ""}`,
    fxHarvest: (name, n) => `+${n || 1} ${name.toLowerCase()}`,
    fxGold: (n) => `+${n} gold`,
    fxEat: "Yum!",
    chatSend: "Message… (Enter to send)",
    hireLabel: "Hire",
    gregRowTitle: (cost) => `🧑‍🌾 Hire Greg: ${cost} gold`,
    gregRowSub: "Field worker — auto-waters everything every 10h, and carries out your till/plant orders.",
    gregNotHiredSub: "2-day contract",
    gregHiredUntil: (h) => `Hired — ${h}h left on contract`,
    gregOrderBtn: "Give an order",
    gregOrderTitle: "Order Greg to till, plant then water",
    gregOrderCountLabel: "Number of seeds",
    gregOrderCost: (n) => `Cost: ${n} gold`,
    gregOrderHint: "Greg will till smartly around wherever you're standing when you launch the order: he tops up tiles already planted with the same crop first, then plants new tiles (up to 5 seeds each) until the requested seeds are used up.",
    gregOrderArmBtn: "Choose this order",
    gregOrderFab: "📍 Send Greg here",
    /* ZIP 404 — Greg plants orchards, and fells the ones you mark. */
    gregOrderSaplingTitle: "Orchard saplings",
    gregOrderSaplingHint: (max) => `Greg drops one sapling per free tile, packed tight around wherever you launch the order. No tilling, no watering: an orchard needs neither. The farm only takes ${max} orchards in all — he stops dead at the cap and says so.`,
    gregOrderSaplingCountLabel: "Number of saplings",
    gregOrderSaplingRoom: (n) => `Room left on the farm: ${n}`,
    /* ⚠️ FELLING IS IRREVERSIBLE: hours of growth and up to 1,400 gold. Hence
       Guillaume's click-selection rather than a blind order — you point, you
       count, you re-read, THEN you confirm. */
    gregOrderChopBtn: "🪓 Mark orchards to fell",
    gregChopArmHint: "Click the orchards to fell. Click again to unmark one.",
    gregChopCount: (n) => `${n} orchard${n > 1 ? "s" : ""} marked`,
    gregChopFab: "🪓 Send Greg to fell them",
    gregChopNone: "That's not one of your orchards.",
    toastGregChopDone: (n) => `🪓 Greg is on it: ${n} orchard${n > 1 ? "s" : ""} to fell.`,
    toastGregNoOrchardRoom: "The farm already has a full orchard — Greg has nowhere left to plant!",
    gregOrderCancel: "Cancel order",
    toastGregNotHired: "Greg isn't hired (anymore)!",
    toastGregBusy: "Greg is still finishing an order — wait until he's done!",
    toastGregNoRoom: "Greg can't find free space for that!",
    toastGregNoFertilizer: "No fertilizer left in stock!",
    gregCoffeeBtn: "☕ Coffee (SuperGreg)",
    toastGregCoffeeCooldown: "Greg still needs to recover before another coffee!",
    toastNoCoffee: "No Ethiopian coffee left in stock!",
    soanRowTitle: (cost) => `🎣 Hire Soan: ${cost} gold`,
    soanRowSub: "Fisher — fishes at the river on your order, can stay there all day.",
    soanNotHiredSub: "24h contract",
    soanHiredUntil: (h) => `Hired — ${h}h left on contract`,
    soanOrderBtn: "Send fishing",
    soanRecallBtn: "Recall",
    soanStatusRoam: "Wandering, waiting for orders",
    soanStatusToRiver: "Heading to the river",
    soanStatusFishing: "Fishing at the river",
    soanStatusBreak: "On break, taking a walk",
    toastSoanNotHired: "Soan isn't hired (anymore)!",
    toastSoanNoRiver: "Soan can't find a reachable river!",
    soanCoffeeBtn: "☕ Coffee (SuperSoan)",
    toastSoanCoffeeCooldown: "Soan still needs to recover before another coffee!",
    beekeeperOrderBtn: "Send to harvest",
    beekeeperRecallBtn: "Recall",
    beekeeperStatusWorking: "Harvesting honey at the hive",
    beekeeperStatusBreak: "On break, taking a walk",
    beekeeperStatusIdle: "Waiting for orders",
    toastBeekeeperNoHive: "The beehive isn't built yet!",
    toastBeekeeperBusy: "René is already harvesting!",
    beekeeperBreakChat: (name) => `${name} takes a break.`,
    // Next zip (Guillaume's request): "SuperRené" — coffee makes him work
    // non-stop (no breaks) and harvest honey much faster for 5h.
    reneCoffeeBtn: "☕ Coffee (SuperRené)",
    toastReneCoffeeCooldown: "René still needs to recover before another coffee!",
    // "Super Tristan" (2026-07, comic coffee effect): 20 coffees at once,
    // SuperGreg-style (no multi-step gauge like René's).
    tristanCoffeeBtn: "☕ Coffee ×20 (SuperTristan)",
    toastTristanCoffeeCooldown: "Tristan still needs to recover before another coffee!",
    toastTristanNotHere: "Tristan hasn't moved in yet!",
    employeesTitle: "👥 Active staff",
    employeesHint: "Employees currently under contract, with direct access to give them an order.",
    employeesGregName: "Greg",
    employeesSoanName: "Soan",
    fertilizerShopLabel: "Fertilizer",
    fertilizerShopBuy: (cost) => `Buy (${cost} gold)`,
    fertilizerShopStock: (n) => `Stock: ${n}`,
    fertilizerOrderBtn: "Spread fertilizer",
    fertilizerOrderTitle: "Order Greg to spread fertilizer",
    fertilizerOrderCost: "Cost: 1 fertilizer (5x5 area)",
    fertilizerOrderHint: "Greg will speed up the growth of every already-planted crop in a 5x5 square around wherever you're standing when you launch the order.",
    fertilizerOrderArmBtn: "Choose this order",
    fertilizerOrderAvailable: (n) => `Fertilizer available: ${n}`,
    // --- Zip 235 ---
    berryLabel: "Berries",
    /* ⚠️ ZIP 404 — see the French block: two different things were called
       "fruit". This one is the apple picked off a forest tree (18 gold); the
       orchard fruit lives under `binFruitsTitle` (70 to 110 gold). Now that
       both sell in the SAME place, one shared word would be unreadable. */
    fruitLabel: "Wild apples",
    perPiece: (p) => `${p} gold / each`,
    toastBerriesPicked: (n) => `🫐 +${n} berrie(s)`,
    toastFruitPicked: (n) => `🍎 +${n} wild apple(s)`,
    toastFruitCooldown: "This tree has already been picked today.",
    passageWorldToast: (name) => `🌀 This week the passage leads to: ${name}.`,
    // --- Zip 392: developer menu (Cmd/Ctrl+Shift+X, host only) ---
    /* ZIP 398 — orchards, fruit, punnets, products, pet names. */
    orchardTip: (name) => `${name} — click a grass or soil tile to plant it. It will stay.`,
    orchardShopTitle: "Orchard saplings",
    /* ⚠️ ZIP 404 — the key number is a PARAMETER now, not text. 401 fixed
       "key 8" into "key 6", 403 had to fix "key 6" into "key 4": a text that
       spells out a key number is a text that goes stale. This one gets its
       number from `SLOT_ORDER`, so it can no longer lie. */
    orchardShopHint: (key) => `Plant them once. They stay, and bear fruit every season — no replanting, ever. Pick them from the Seeds slot (key ${key}), then click a grass or soil tile.`,
    orchardRowSub: (mature, cycle, min, max, fruit, seasons) =>
      `Ripe in ${mature} h · ${min}–${max} ${fruit.toLowerCase()} every ${cycle} h · ${seasons}`,
    orchardOwned: (n) => `In store: ${n}`,
    seasonName: (k) => ({ spring: "spring", summer: "summer", autumn: "autumn", winter: "winter" }[k] || k),
    toastOrchardBusy: "That tile is already taken.",
    toastOrchardGround: "You need soil or grass to plant an orchard.",
    toastOrchardMax: "The farm already has a full orchard.",
    toastOrchardNoSapling: "You have no such sapling in store.",
    toastOrchardYoung: "This plant is still too young.",
    toastOrchardNotReady: "Nothing to pick yet — it is growing its fruit back.",
    toastOrchardOffSeason: "This fruit is out of season.",
    toastFruitsPicked: (n, fruit) => `🧺 ${n} ${fruit.toLowerCase()}${n > 1 ? "s" : ""}! The tree stays.`,
    /* ZIP 404 — orchard fruit moved down to the SELLING BIN, next to the crops,
       the fish and the berries. The bag keeps what you MAKE (jams, yoghurts,
       tart), because a workshop is not a stock. */
    binFruitsTitle: "Orchard fruit",
    binNoFruits: "No orchard fruit yet. Plant an orchard: it gives without replanting.",
    seedMenuOrchardTitle: "Orchard saplings",
    fruitRowSub: (unit, size, price) => `${unit} gold each · punnet of ${size}: ${price} gold (+25%)`,
    sellOneBtn: (gold) => `Sell ${gold}`,
    sellPunnetBtn: (gold) => `Punnet ${gold}`,
    punnetShort: "Not enough to fill a punnet.",
    toastPunnetShort: "Not enough to fill a punnet.",
    fruitSoldChat: (who, fruit, gold) => `${who} sold ${fruit.toLowerCase()} (+${gold} gold).`,
    punnetSoldChat: (who, fruit, gold) => `${who} sold a punnet of ${fruit.toLowerCase()} (+${gold} gold).`,
    bagProductsTitle: "Fruit products",
    productRowSub: (nf, fruit, others, gold) =>
      `${nf} ${fruit.toLowerCase()}${nf > 1 ? "s" : ""}${others ? " + " + others : ""} → ${gold} gold`,
    ingSugar: (n) => `${n} sugar`,
    ingFlour: (n) => `${n} flour`,
    ingMilk: (n) => `${n} milk`,
    ingEgg: (n) => `${n} egg`,
    productMakeBtn: "Make",
    productLack: (what) => ({ fruit: "Not enough fruit", sugar: "No sugar", flour: "No flour", milk: "No milk", egg: "No eggs" }[what] || "Missing an ingredient"),
    toastProductNoFruit: "Not enough fruit for that recipe.",
    toastProductNoSugar: "The farm is short on sugar.",
    toastProductNoFlour: "The farm is short on flour.",
    toastProductNoMilk: "You need milk.",
    toastProductNoEgg: "You need eggs.",
    toastProductMade: (name) => `🍯 ${name}!`,
    productSoldChat: (who, name, gold) => `${who} sold ${name.toLowerCase()} (+${gold} gold).`,
    bagNameBtn: "Name",
    bagRenameBtn: "Rename",
    petNameTitle: "Name this companion",
    petNameHint: (max) => `Up to ${max} characters. Leave empty to go back to its species name.`,
    petNameConfirm: "Give this name",
    petNameClear: "Clear the name",
    petNamedToast: (name) => `🐾 Its name is ${name}.`,
    devNeuf: {
      menu: { chercher: "Search: snow, garfield, organ…", fermer: "Close", aide: "Explanation", derniers: "Recent", vide: (q) => `Nothing for "${q}".`, rien: "Nothing is forced.", forces: (l) => `Forced: ${l}`, rendre: "↩️ Reset all", nouveautes: "📰 What's new", retour: "← Back to the tools",
        qui: { tous: "👥 everyone", moi: "👤 me" }, quiAide: { tous: "Changes the game for every player on the farm", moi: "Only changes your screen" } },
      onglets: [["aller", "📍 Go to"], ["temps", "🌦️ Weather"], ["scenes", "🎬 Scenes"], ["ferme", "🌾 Farm"], ["quete", "⭐ Quest"], ["ajouts", "🎛️ Extras"], ["ecran", "🖥️ Display"]],
      t: { ville: "Farm and town", monuments: "In front of", nature: "Around", dedans: "Interiors", piscine: "Pool", tribunal: "Courthouse (closed)", terres: "Passage land", chats: "The three cats", meteo: "Today's weather", saison: "Season", avancee: "Progress", neige: "Snow and ice", sol: "On the ground", arbres: "Trees", glace: "Ice",
        morceau: "Piece", depuis: "From", park: "Skatepark", monture: "Test ride", chantier: "Works on the square", heure: "Time", vitesse: "Speed", chantierPiscine: "Pool building site", couleur: "Colour", avance: "Save time", habitants: "Residents", placer: "Stand", maire: "Mayor", revoir: "Watch again", fete: "Party", zero: "Wipe", blocs: "As a block", persos: "Character style", qualite: "Quality and smoothness", vue3d: "3D view" },
      mots: { aller: "teleport place", neige: "winter lake pond skate", concert: "organ music church", or: "money cash", avance: "buildings crops home furniture", quete: "star ship boat", qualite: "frames per second slow fps performance" },
      aide: { meteo: "Holds for the current day, on the farm and in town, then the rotation resumes. It builds up gradually: a storm takes a minute or two.", saison: "Holds until \"Real season\": trees, snow, wildlife, honey and orchards follow it. Progress drives falling leaves, frosts and buds.", neige: "Forces snow and ice on your screen. \"Weather\" hands back to the real weather.", concert: "Starts an evening right away, without changing the time or the day. You stay where you are. Nothing is saved.", park: "\"Park at mine\" lays the park in any season; a test ride is picked up with F in the park, without renting." },
      dedans: "At any hour, even when the place is closed.", chatsVille: "Go to Valley Town first: they live there.", maintenant: (x) => `Now: ${x}`, avancee: (v) => (v == null ? "📅 Real" : `${Math.round(v * 100)}%`), finir: "⏩ Finish buildings and crops", meubles: "🪑 One of each piece of furniture", rotation: "🔄 Planned rotation",
      eteints: (n) => (n ? `${n} extra(s) off.` : "Everything is on."), rallumer: "💡 Turn all on", fam: { cathedrale: "⛪ Cathedral", piscine: "🏊 Pool", mairie: "🏛️ Town hall", garfield: "👗 Garfield", salon: "💇 Froufrou", nature: "🍃 Weather and nature", gens: "🧍 Characters", reste: "🧩 The rest" },
    },
    devQuete: STAR_DEV_EN,
    devMenuTitle: "🛠️ Developer menu",
    devWorldChat: (who, land) => `${who} forced the passage to ${land}.`,
    devRotationChat: (who) => `${who} restored the normal passage rotation.`,
    devWorldSection: "Passage land",
    devWorldNatural: (name, day) => `Left alone, the passage would lead today (day ${day}) to: ${name}.`,
    // --- Zip 392: collapsible notification panel ---
    notifPanelLabel: (n) => n > 1 ? `${n} notifications. Hover to see them, click to keep them open.` : "1 notification. Hover to see it, click to keep it open.",
    // 2026-12-27 — mute what scrolls by (💬 button and ⚙️ wheel)
    avisCouper: "Mute scrolling messages. Replies to what you do stay.",
    avisRendre: "Bring back scrolling messages",
    reglages: {
      titre: "Settings", fermer: "Close", defaut: "↺ Restore the original settings", onglets: [["son", "🔊 Sound"], ["image", "🖥️ Picture"], ["jeu", "🌾 Game"], ["touches", "🎮 Controls"]],
      son: { t: "Game sounds", d: "Footsteps, bells, water, organ, storms." }, volume: { t: "Sound volume", d: "Doesn't affect the background music." }, musique: { t: "Background music", d: "Playing softly during the game." }, morceau: { t: "Now playing", foret: "A forest break", suivant: "⏭ Next" },
      q3d: { t: "3D quality", d: "Light if the picture stutters or the device heats up.", c: { auto: "Automatic", legere: "Light", haute: "High" } }, ips: { t: "3D smoothness", d: "30 frames per second spares the battery.", toutes: "Maximum", trente: "30 fps" },
      eclairs: { t: "Lightning in storms", d: "Soft: the thunder stays, the screen barely flashes.", c: { francs: "Full", doux: "Soft" } }, compteur: { t: "Frame counter", d: "Frames per second, at the top, everywhere, 3D included.", lu: (n, pire, palier) => `${n} fps · slowest ${pire} ms${palier ? ` · eased ${palier}` : ""}` }, plein: { t: "Full screen", d: "Press Esc to leave it." },
      zoom: { t: "View distance", d: "On the farm and in town. The mouse wheel works too.", normal: "Normal" }, noms: { t: "Names above heads", d: "Players: without the residents' names.", c: { tous: "All", joueurs: "Players", aucun: "None" } }, avis: { t: "Scrolling messages", d: "The farm's announcements. Replies to what you do always stay." },
      main: { t: "Joystick side", d: "On the right, the action buttons move to the left.", c: { gauche: "Left", droite: "Right" } }, boutons: { t: "Control size", d: "", c: { normaux: "Normal", grands: "Large" } },
      touches: [["Move", [[["W", "A", "S", "D"], "Walk (or the arrow keys)"], [["Shift"], "Run"], [["Space"], "Act, jump"], [["F"], "Get on or off a horse"]]], ["Act", [[["E"], "Enter, talk, open"], [["1", "…", "5"], "Choose a tool"], [["R"], "Turn or change what you hold"], [["V"], "See through your own eyes, in the 3D places"]]], ["Look", [[["M"], "Map"], [["L"], "Where am I?"], [["+", "−"], "Zoom in, zoom out"], [["0"], "Normal zoom"]]], ["Talk", [[["T"], "Write a message"], [["Esc"], "Close a window"]]]],
    },
    vue3dTrente: (v) => "🎞️ 3D frame rate: " + (v ? "30 per second" : "full"),
    vue3dReglage: (v) => "👁️ 3D view: " + ({ auto: "automatic", legere: "light", haute: "high" })[v],
    devHealSection: "Injury",
    devHealNone: "You're not injured.",
    devHealRemaining: (mn) => mn > 1 ? `Forced rest: ${mn} minutes left.` : "Forced rest: under a minute left.",
    devHealBtn: "Heal me",
    devHealToast: "🛠️ Injury healed.",
    devTeleportName: (k) => ({
      dansCloches: "🔔 The bell chamber", dansCrypte: "🕯️ The crypt", dansSalon: "💇 Froufrou's salon", dansGarfield: "👗 Maison Garfield, with Leo", dansGarfieldCarla: "👗 Maison Garfield, with Carla", dansEtage: "🏊 Upstairs", dansToit: "🏊 The roof", dansSerre: "🌴 The greenhouse",
      farm: "🏠 The farm",
      passage: "🌑 By the passage",
      town: "🚉 Valley Town — the station",
      townPlaza: "⛲ Valley Town — the plaza",          // zip 425
      townPool: "🏊 Valley Town — the pool",
      townBains: "🏊 Valley Town — inside the pool",
      townMairie: "🏛️ Valley Town — inside the town hall",
      townNef: "⛪ Valley Town — inside the cathedral",
      townPark: "🛹 Valley Town — the skatepark (east gate)",            // 2026-10-12
      townPlaceEast: "🏗️ Valley Town — the east lane (the works)",
      townCourt: "⚖️ Valley Town — the courthouse",
      townHall: "🏛️ Valley Town — the town hall (steps)",
      townBoulo: "🎯 Valley Town — the boules ground",
      townChurch: "⛪ Valley Town — the church (forecourt)",
      townBelvedere: "🔭 Valley Town — the belvedere",
      townBoutique: "👗 Valley Town — Upper Town",
      townSalon: "💈 Valley Town — the hair salon",
      townMarket: "🎪 Valley Town — the fairground",      // zip 426
      townLake: "🏞️ Valley Town — the river and the pier",
      townPasse: "⛵ Valley Town — the narrows (way out to sea)",
      townPond: "🦆 Valley Town — the park pond",
      townHouses: "🏘️ Valley Town — the old-town houses",
      townRuin: "🏚️ Valley Town — the haunted house",
      townCrater: "☄️ Valley Town — the crater",
      court: "⚖️ Courthouse — the hall",
      courtUpper: "🗂️ Courthouse — first floor",
      courtBasement: "🔒 Courthouse — basement",
      hall: "🏛️ Town hall — the hall",
      hallUpper: "📜 Town hall — upper floor",
      church: "⛪ Church — the nave",
      churchLoft: "🎹 Church — the organ loft",
      churchTower: "🔔 Church — the belfry",            // zip 444
      world: "🌀 The current land",
      bridge: "🌉 Foot of the bridge",
      rescue: "🎣 The rescue spot (haul)",
    }[k] || k),
    devWorldForcedToast: (name) => `🛠️ The passage now leads to: ${name}.`,
    devWorldRotationToast: "🛠️ Rotation restored: the passage follows the game day again.",
    devTeleportToast: (name) => `🛠️ Teleported: ${name}.`,
    devBanner: (name) => `Forced land: ${name}`,
    questWorldBanner: (name) => `🌀 The passage stays open to: ${name}`,
    questWorldTitle: "The stars need this world: the passage stays open there for as long as the quest needs it.",
    devBannerTitle: "The developer menu is forcing the world (passage, season). Any player can restore the normal rotation with Cmd/Ctrl+Shift+X.",
    devBannerSeason: (s) => `Forced season: ${s}`,   // 2026-10-12 (evening): the forced season gets its reminder, like the land
    passageLootToast: (gold) => `✨ +${gold} gold!`,
    passagePetToast: (name) => `🐾 You tamed a ${name}!`,
    mazePrizeToast: (gold) => `🏆 Maze prize: +${gold} gold!`,
    candySpeedToast: "🍬 Speed candy: +50% for 1 min!",
    sleepInHouseToast: "🛏️ Sleep well in Valley Town.",
    townHouseStyleChangeBtn: (n, total) => `Facade: ${n} / ${total} (R to change)`,
    townHouseStyleOnly: "Only one facade of this size for now — more are coming.",
    meetAtHallBtn: "Meet at townhall",
    seasonRotate: (name) => `🌦️ New season: ${name}.`,
    // --- Zip 236: personal bag ---
    bagBtn: "Bag",
    bagTitle: "My bag",
    bagPetsTitle: (n, max) => `Companions (${n} / ${max})`,
    bagNoPets: "No companions yet. Catch one in the dark passage!",
    bagDecorTitle: "Decorations",
    bagNoDecor: "No decorations yet. Visitors gift them after a deal.",
    bagDecorHint: "Equip the hand tool (8) to place them on the farm or in town.",
    bagReleaseBtn: "Release",
    bagReleasedToast: (name) => `👋 ${name} returns to the wild.`,
    bagPetsFull: (max) => `Bag full (${max} companions). Release one to catch another.`,
    // Zip 368: bag capacity (C.MAX_PETS) and walking limit (C.MAX_PETS_WALKING)
    // are two separate caps — a stowed companion is still yours, it just
    // doesn't follow you around.
    bagPetsWalkingLine: (n, max) => `Out walking: ${n} / ${max}. The others wait in your bag.`,
    bagPetWalking: "Out walking",
    bagPetStowed: "In the bag",
    bagWalkBtn: "Walk",
    bagStowBtn: "Stow",
    bagWalkFull: (max) => `Already ${max} companions out walking. Stow one to take another.`,
    bagHealTitle: "Healing",
    bagSalveRow: (n) => `Immunity salve × ${n}`,
    bagSalveSub: "Use it before entering the dark passage.",
    bagHealKitRow: (n) => `Bandaids × ${n}`,
    bagHealKitSub: "Heal another injured player.",
    bagEnergyTitle: "Energy",
    bagEnergyRow: (e, max) => `${e} / ${max}`,
    bagSleepHint: "Sleep at home (farm or Valley Town, press E) to recharge without buying snacks.",
    petCaughtToast: (name) => `🐾 ${name} joins your bag!`,
    // --- Zip 237: barter + common pets ---
    giftUseful: (n, item) => `${n} ${item}`,
    swapTitle: (name) => `${name} offers a trade`,
    swapWantLabel: "They want:",
    swapGiveLabel: "In return:",
    swapAcceptBtn: "Trade",
    swapNotEnough: "You don't have enough goods for this trade.",
    swapDone: (name, give) => `Trade done with ${name}: you get ${give}!`,
    notifSwap: "offers a trade",
    swapPocket: (have, n) => `${have} / ${n} in pocket`,
    /* ---- Zip 388: potted flowers, selling decor, living companions ---- */
    decorUnitPrice: (gold) => `Resale: ${gold} gold each`,
    decorSellOne: "Sell 1",
    decorSellAll: (n) => `Sell all ${n}`,
    decorSellTitle: "Sell a decoration",
    decorSellSub: (name, n, total) => `Sell ${n} × ${name} for ${total} gold?`,
    decorSellWarn: "Decorations are gifts: you cannot buy them back.",
    decorSellConfirm: "Sell",
    decorSoldToast: (n, name, gold) => `💰 Sold ${n} × ${name} for ${gold} gold.`,
    bagDecorSellHint: (n) => `${n} decoration${n > 1 ? "s" : ""} in your bag. Sell the ones piling up — the gold goes to the shared purse.`,
    cancelBtn: "Cancel",
    petOfferTitle: "A visitor offers you a companion",
    petOfferSub: (name) => `They are offering you ${name}. Up to you.`,
    petOfferHint: (rel) => `Only visitors who have become friends (${rel} friendship points) will hand over an animal.`,
    petOfferAccept: "Accept",
    petReleaseTitle: "Release this companion?",
    petReleaseSub: (name) => `${name} will go back to living in the wild.`,
    petReleaseWarn: "This is permanent: it will not come back.",
    petReleaseConfirm: "Release",
    bagWalkAllBtn: "Walk them all",
    bagStowAllBtn: "Stow them all",
    bagWalkFullBtn: (max) => `${max} already out`,
    // Zip 427 — Valley Town prompts.
    mapTownBoutique: "Maison Garfield",
    mapTownSalon: "Salon",
    devResidentsBtn: (n) => `${n} residents`,
    devResidentsChat: (who, n) => `🛠️ ${who} moved residents in: the farm now has ${n}.`,
    devMoneySection: "Money",
    devMoneyBtn: (n) => `+${n} gold`,
    devMoneyChat: (who, n) => `🛠️ ${who} gave themselves ${n} gold.`,
    devParkForce: "🛹 Park on my screen",
    devParkMount: (k) => ({ skate: "🛹 Skateboard", roller: "🛼 Rollerblades", scooter: "🛴 Scooter", bmx: "🚲 BMX" }[k] || "🚶 No ride"),
    devChantierType: (t) => (t === "demontage" ? "🔨 Dismantling (start of summer)" : "🏗️ Assembly (start of spring)"),
    devChantierStop: "⏹ Stop the works",
    devChantierClock: (m) => `${2 + Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, "0")} pm`,
    devChantierSpeed: (v) => (v ? `×${v}` : "⏸ Frozen"),
    // 2026-10-12 (evening): four states — "live" running, "done" finished but kept (the result stays on the square), "park" park on my screen, "season" nothing tried.
    devChantierNow: (kind, clock, type, v) => kind === "live" ? `Running: ${clock}, ${type === "demontage" ? "dismantling" : "assembly"}, ${v ? "×" + v : "frozen"}.`
      : kind === "done" ? `Test works finished: the square keeps the result (${type === "demontage" ? "the empty square" : "the park"}). "Stop the works" gives it back to its season.`
      : kind === "park" ? "Park on my screen: the square shows the park, whatever the season."
      : "No test running: the square follows its season.",
    devPlaceNatural: (kind, clock, type) => `With no test and no forced season (real time), the square now carries: ${({ winter: "the ice rink", park: "the skatepark", market: "the empty square" })[kind] || `the ${type === "demontage" ? "dismantling" : "assembly"} works, ${clock}`}.`,
    devParkSettleToast: "🛠️ The square changed under your feet: you are now on the east lane.",
    // 2026-10-12 (evening) — the normal rotation, at the top of the menu: what is forced, and the button that gives everything back.
    devResetChat: (who) => `${who} put everything back on the normal rotation (land, season, weather).`,   // no "🛠️": `broadcastChat` already adds the icon
    devResetToast: "🛠️ Everything is back on the normal rotation.",
    devOffSnow: "❄️ Forced snow",
    devConcertSection: "🎻 Concert at the cathedral", devConcertDe: { annonce: "from the notice (3 min before)", portes: "from the doors opening", musique: "10 s before the music", bravo: "from the last note" }, devConcertStop: "Stop the test", devOffConcert: "🎻 Test concert",
    devOffPerf: "⚙️ Fixed quality",
    devPerfHint: "The game lightens itself on a machine that struggles: tier 1, no more sun shadows; tier 2, no more reflections in the water. Here a tier is forced to see what a slow machine would get; \"Measure\" gives control back to the measurement. The counter (frames per second, ms, tier) shows at the top left.",
    devPerfBtn: (t) => (t == null ? "🔄 Measure (auto)" : ["⚙️ Tier 0: full", "⚙️ Tier 1: no sun shadows", "⚙️ Tier 2: no shadows or reflections"][t]),
    devPerfShow: "📈 FPS counter",
    devWeatherBtn: (k) => ({ clear: "☀️ Clear", overcast: "☁️ Overcast", windy: "🌬️ Gale", shower: "🌦️ Shower", giboulee: "🌦️ Sunshowers", rain: "🌧️ Rain", storm: "⛈️ Storm", dryStorm: "🌩️ Dry storm", hail: "🧊 Hail", snowLight: "🌨️ Light snow", snow: "🌨️ Snow", snowHeavy: "❄️ Snowstorm" }[k] || "🔄 Rotation"),
    devSeasonBtn: (k) => ({ spring: "🌸 Spring", summer: "☀️ Summer", autumn: "🍂 Autumn", winter: "❄️ Winter" }[k] || "🔄 Real season"),
    devWeatherChat: (who, k) => k ? `🛠️ ${who} ordered today's weather: ${({ clear: "clear skies", overcast: "overcast", windy: "gale", shower: "shower", giboulee: "sunshowers", rain: "rain", storm: "storm", dryStorm: "dry storm", hail: "hail", snowLight: "light snow", snow: "snow", snowHeavy: "snowstorm" })[k]}.` : `🛠️ ${who} returned the weather to its rotation.`,
    devSeasonChat: (who, k) => k ? `🛠️ ${who} forced the season: ${k}.` : `🛠️ ${who} restored the real season.`,
    devSeasonP: (v) => (v == null ? "📅 Real progress" : `📅 Season at ${Math.round(v * 100)} %`),
    devSeasonPChat: (who, v) => v == null ? `🛠️ ${who} restored the season's real progress.` : `🛠️ ${who} set the season to ${Math.round(v * 100)} %.`,
    // 2026-10-31 — the character drawing, SHARED (formerly "✨ Detailed characters" in ⚙️, which only applied to one device).
    devPersoBtn: (v) => (v === "simple" ? "✏️ Simple" : v === "detaille" ? "✨ Detailed" : "🧱 Old"),
    devPersoChat: (who, v) => `${who} switched the characters to the ${v === "simple" ? "simple" : v === "detaille" ? "detailed" : "old"} drawing.`,   // no "🛠️": `broadcastChat` already adds the icon
    // 2026-10-31 — THE BOULES GROUND, LOT 3: playing (`BouloHud.js`, `bouloJeu.js`).
    bouloPiste: (k) => (k === "b" ? "the plane-tree pitch" : "the town-hall pitch"),
    bouloFmt: (m) => (m === "trois" ? "three players, each for themselves" : m === "solo" ? "practice" : m === "dbl" ? "doubles" : "one-on-one"),
    bouloPts: (n) => `${n} points`,
    bouloPromptOpen: "E: start a game of boules",
    bouloPromptJoin: (name) => `E: join ${name}'s game`,
    bouloOpenTitle: (piste) => `A game on ${piste}`,
    bouloOpenHint: (n) => `Other players in town will see it and join with E at the edge of the pitch (${n} players).`,
    bouloSoloHint: "Alone on the pitch: the jack, your three boules, and the next end starts where it lies. No points, just your best distance.",
    bouloOpenBtn: "Open the game", bouloSoloBtn: "Practise", bouloCancel: "Cancel", bouloLeave: "Leave", bouloGo: "Start the game",
    bouloLobby: (name, fmt, cible) => `${name}'s game — ${fmt}, to ${cible}`,
    bouloSlotFree: "waiting…", bouloWaitOthers: "Waiting for the other players.", bouloReady: "Everyone is here.",
    bouloWaitOwner: (name) => `${name} will start the game.`,
    bouloInvite: (name, fmt, piste) => `${name} opens a game of boules (${fmt}) on ${piste}: E at the edge of the pitch to play.`,
    bouloSolo: "Practice", bouloMene: (n) => `End ${n}`, bouloBest: (cm) => `best boule: ${cm} cm`,
    bouloCoin: (name) => `🪙 Heads or tails: ${name} goes first.`,
    bouloYourTurn: "Your turn.", bouloYourBut: "Your turn: throw the jack.", bouloYourPlacer: "Three misses: place the jack by hand.",
    bouloTurnOf: (name, phase) => (phase === "but" ? `${name} throws the jack.` : phase === "placer" ? `${name} places the jack.` : `${name}'s turn.`),
    bouloGeste: (g) => ({ roulette: "Roll", demi: "Half-lob", plombee: "High lob", tir: "Shot" }[g] || g),
    bouloStepGeste: "Pick your throw (1 to 4).", bouloStepDonnee: "Aim: move the pointer over the pitch and click (or arrows, then Enter).",
    bouloStepPlacer: "Click where to place the jack.", bouloStepJauge: "The landing spot swings along its rail: click (or Space) as it passes through the gold ring.",
    bouloVerdict: { pile: "Spot on!", bien: "Nice", court: "Short", long: "Long", tropCourt: "Way short", tropLong: "Way long" }, bouloBack: "Back (Esc)",
    bouloWins: (name, a, b) => `${name} ${name.includes(" & ") ? "win" : "wins"}, ${a} to ${b}.`, bouloFanny: "Fanny!",
    bouloRevanche: "Rematch", bouloClose: "Close the game", bouloAbandon: "Give up", bouloAbandonSure: "Give up (no winner)", bouloStopSolo: "Stop",
    bouloPause: (names, min) => `Paused: ${names} left town (${min} min left).`,
    bouloClosable: (names) => `${names} didn't come back: the game can be closed, with no winner.`,
    bouloNoPiste: "There is no pitch here.", bouloAlready: "You are already playing a game of boules.", bouloBusy: "This pitch is taken.",
    bouloNotOpen: "This game is no longer waiting for players.", bouloFull: "The game is full.", bouloNotIn: "You are not in this game.",
    bouloNotOwner: "Only the player who opened the game can start it.", bouloWaiting: "Players are still missing.", bouloPaused: "The game is paused.",
    bouloRefused: "That throw didn't go through: the game changed in the meantime. Play again.", bouloSnow: "The boules ground is closed under the snow.",
    // 2026-11-01 — THE BOULES GROUND, LOT 4: the town's boules players (`boulistes.js`, `bouloBot.js`). Their lines keep the southern
    // French expressions (his note: "comic, even in English, with expressions from the south of France"). {v}: your wins, {d}: your losses.
    bouloPromptDefi: (name) => `E: challenge ${name}`,
    bouloValider: "Confirm (Enter)",
    bouloDec: ".",
    bouloEgalite: "tie",
    bouloStepDonneeTouch: "Aim: tap where the boule should land, then tap the same spot again (or Confirm).",
    bouloDefiTitle: (name) => `A game against ${name}?`,
    bouloDefiBilan: (name, v, d) => (v + d === 0 ? `You have never played ${name} yet.` : `Against ${name}: ${v} win${v === 1 ? "" : "s"}, ${d} loss${d === 1 ? "" : "es"}.`),
    bouloDefiPrime: (n) => `Prize for a win: ${n} gold (the first of the day against each of them).`,
    bouloDefiPrimeDone: "Prize already won today against this one: glory only.",
    bouloDefiTat: "Head-to-head",
    bouloDefiDbl: (a, b, c) => `Doubles: you and ${a} against ${b} and ${c}`,
    bouloDefiDblHint: "Another player can take your partner's place before the start (E at the edge of the lane).",
    bouloDefiBtn: "Play",
    bouloDefiCede: (name) => `${name} and the others are finishing their end and coming over.`,
    bouloHabBusy: (name) => `${name} is finishing a game first.`,
    bouloHabGone: "The boules club has gone home.",
    bouloPrimeWon: (who, name, n) => `🏆 ${who} beats ${name}: +${n} gold.`,
    bouloSpect: (piste) => `You're watching the game on ${piste} — stand up to come back.`,
    bouloBarks: {
      Fernand: {
        arrive: ["Right. Do we play, or watch the trees grow?", "Dry ground today. Perfect.", "Come on, the boules won't throw themselves."],
        defi: ["You? Against me? Fine. No crying afterwards.", "A game? All right. But I don't give presents.", "Té, an amateur. Take your place."],
        bilan0: ["Never played you. Let's see what that arm can do.", "A newcomer. I'm taking notes."],
        bilanJ: ["{v} to {d} for you. It won't last.", "You lead {v} to {d}. Enjoy it, kid."],
        bilanH: ["{d} to {v} for me. Shall we carry on with the lesson?", "I lead {d} to {v}. Back for more?"],
        carreau: ["Carreau. Like a land survey: to the millimetre.", "Té, vé! A clean carreau.", "There. That's how it's done."],
        subit: ["Peuchère… my finest boule.", "Hmph. Lucky shot.", "That one really escagasses me."],
        colle: ["Twelve centimetres. I can eyeball it.", "It's kissing the jack. Next.", "Measure it if you like. It's mine."],
        rate: ["Boudu… it's the sun.", "The ground's bumpy right there. I told the town hall.", "No comments, please."],
        mene: ["Three. We count, we don't argue.", "Now that's pétanque."],
        gagne: ["Good game. Come back whenever you fancy losing again.", "Not bad, kid. Not enough, but not bad."],
        perd: ["Well. Well played. My round.", "Fan de chichourle… you got me. Here, your prize."],
        fanny: ["Fanny! Off you go and kiss Fanny, no grumbling.", "Not a single point… Bonne mère, the shame of the neighbourhood."],
        beau: ["Not bad. For an amateur.", "Hm. Nice."],
        depart: ["Right, it's dark. See you tomorrow — and practise.", "I'm off home. The soup won't wait for me."],
        cede: ["We'll finish this end and come over. Patience, youngster.", "Two minutes, we're finishing here."],
        mesure: ["No need for a tape, it's mine. … Fine, measure it.", "We measure. To the millimetre, like a land survey."],
      },
      Mireille: {
        arrive: ["Hello, hello! Who's keeping score? Me, obviously.", "I brought my tape measure. You never know with Fernand."],
        defi: ["With pleasure! But I'm counting, mind.", "A game? Go on — and no cheating, I can see you."],
        bilan0: ["Our first game together! I'm writing it down.", "I don't know you yet. That's about to change."],
        bilanJ: ["{v} to {d} for you. It's in my notebook.", "You lead {v} to {d}. Not for long."],
        bilanH: ["{d} to {v} for me. Shall I remind you of the score?", "I lead {d} to {v}. Did you revise?"],
        carreau: ["Carreau! Did you see? Did everyone see?", "Hop, right into its place! Like tidying a pencil case."],
        subit: ["Oh, you knocked it away! How rude!", "My boule! I was still measuring it…"],
        colle: ["Ha! That one doesn't even need measuring.", "Stuck to the jack. One point to us, no discussion."],
        rate: ["Well. Let's say that one was just to see.", "It happens to the best. Rarely, but it happens."],
        mene: ["Three points! I'm writing them in red.", "Let me count: three. Not two. Three."],
        gagne: ["Well played anyway! Come back any time.", "And that's the game! Underlined twice."],
        perd: ["Bravo! I won't dispute it. For once.", "Beaten fair and square. Almost. Bravo!"],
        fanny: ["Fanny! Oh, the poor thing… you have to kiss her, it's tradition!"],
        beau: ["Oh, a lovely one!", "Fine boule, I admit it."],
        depart: ["See you tomorrow! And I've written everything down.", "Good night! Fernand, will you carry the boules?"],
        cede: ["We'll finish this end and come, promise!", "One minute! I'll count the points and come over."],
        mesure: ["Oh no, this one gets measured!", "Nobody touch a thing: I'm getting my tape measure."],
      },
      Toinou: {
        arrive: ["Lovely weather, eh? Reminds me of the lake back in '87…", "Hello, everyone! I came, but I promise nothing."],
        defi: ["With me? Oh, that's kind! I'll do my best.", "A game? Gladly! But I aim the way I fish, mind."],
        bilan0: ["We've never played together! What a fine day.", "First time? Me too, nearly."],
        bilanJ: ["You lead {v} to {d}. No surprise, you've got the touch!", "{v} to {d} for you… I'll win one day, té."],
        bilanH: ["{d} to {v} for me?! Well I never.", "I'm leading {d} to {v}? Somebody tell Fernand!"],
        carreau: ["A carreau?! Me? Boudu, that's a story to tell!", "Fan de chichourle, I made a carreau! Nobody will believe me."],
        subit: ["That one went far. Like my pike.", "Peuchère, that one didn't last long."],
        colle: ["Oh, it's kissing the jack! Look at that!", "Stuck! Like a minnow in the landing net."],
        rate: ["Fan de chichourle, what a cagade!", "Ah, that one fancied a swim.", "Oops. It's the wind. There's no wind? Still the wind."],
        mene: ["Three points! I think that's a first in my life.", "Three for us! Let's celebrate… with well water."],
        gagne: ["I won?! Boudu! I'll be telling it till Christmas.", "Won! Fisherman's luck, surely."],
        perd: ["Bravo, bravo! A pleasure to watch.", "You beat me, but I had a lovely time. Here, your prize."],
        fanny: ["Fanny! For once it isn't me!"],
        beau: ["Oh, what a boule! Like my pike of '87!", "Bravo! Now that's pretty!", "Té, look at that, right on the jack!"],
        depart: ["Right, I'm off. Tomorrow I'll tell you about the catfish.", "Good night, all! And beware of tall tales."],
        cede: ["Coming! Let me finish and I'll be right there.", "Two seconds, I'll pick up and come!"],
        mesure: ["Measure it? I say it's ours!", "It comes down to a hair… or a fish scale."],
      },
    },
    // AUDIT 2026-10 (FIX-004) — the switch of the high-resolution civic paving prototype (solHD.js).
    rinkNoSkates: "⛸️ The boards stop you: put on skates (rink chalet). Keep pushing to go in anyway… at your own risk.",
    rinkPrivate: "🏁 Rink booked: a race is on. Watch from the boards!",
    rinkToast: (k, price) => ({
      rinkClosed: "⛸️ The rink only opens in winter.", rinkBusy: "🏁 A race already has the ice.", rinkNeedSkates: "⛸️ Put on skates first.",
      rinkSmoothFar: "🧊 Step up to the chalet counter to ask for the resurfacer.", rinkSmoothBusy: "🏁 A race has the ice: the resurfacer will wait.",
      rinkSmoothRunning: "🧊 The resurfacer is already on the ice.", rinkSmoothClean: "🧊 The ice is already smooth: nothing to redo.",
      rinkBookWait: "🧊 The resurfacer is still on the rink: try again in a moment.",
      rinkFar: "⛸️ Get closer to the rink.", rinkNoGold: `🏁 The till needs ${price} gold to book the ice.`,
      rinkBooked: "🏁 Rink booked! The others have 30 seconds to join the grid.", rinkTtBooked: "⏱️ Time trial: on the ice, the start is coming!",
      rinkNotOpen: "🏁 Entries are closed.", rinkFull: "🏁 The grid is full (four skaters).", rinkCancelled: `🏁 Race cancelled, the ${price} gold go back to the till.`,
    })[k] || "🏁",
    raceLobbyTitle: (owner) => `Speed race — organised by ${owner}`,
    raceSlotBot: "a resident",
    raceLobbyStart: (s, laps) => `${laps} laps, counter-clockwise · start in ${s} s`,
    raceJoin: "⛸️ Join the grid", raceGo: "🏁 Start!", raceCancel: "Cancel the race", raceLeave: "Leave",
    raceJoinWhy: (sk, near, full) => full ? "The grid is full." : !sk ? "You need skates (rink chalet)." : !near ? "Get closer to the rink." : "",
    raceResults: "Race results", raceTtResults: "Time trial", raceNewRecord: "New rink record!",
    raceBot: "resident", raceDnf: "DNF", raceRecords: "Records", raceClose: "Close",
    raceOngoing: "Race on", raceLap: "Lap", racePlace: "Place", raceRecordShort: "record",
    raceOrd: (n) => (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"), raceLapN: (n) => `Lap ${n}`, raceGoWord: "GO!",
    raceLastLap: "FINAL LAP!", raceFinish: "FINISH!", raceDraft: "slipstream",
    raceShopTitle: "Book the rink", raceShopBusy: "A race has the ice — come back in a bit.",
    raceShopNeedSkates: "Rent skates first: no racing in boots.",
    raceShopHint: (laps, price) => `${laps} laps around the cone island. A four-skater race (residents fill the grid) or a time trial against the record's ghost. ${price} gold from the till.`,
    raceBookRace: "Host a race", raceBookTt: "Time trial",
    raceRecRace: "Records — race", raceRecTt: "Records — time trial", raceNoRecord: "none yet",
    // 2026-11-21 (night) — the night's additions, one switch each (`AJOUTS`, FermeGame.js)
    services: {
      title: { affiche: "The tournament poster", borne: "The 1987 survey stone", soupe: "Friday's soup", lampions: "The paper lanterns", jalons: "The survey stakes", bouteille: "The message in a bottle" },
      place: { news: "the square's news board", station: "the farm's station" },
      promptTalk: (n) => `E: talk to ${n}`,
      promptPost: "E: put up the tournament poster",
      promptDig: "E: dig out the stone (one stroke)",
      promptVisit: { lampions: "E: light the lantern", jalons: "E: plant the stake", bouteille: "E: fish out the bottle" },
      tooEarly: "The lanterns are lit at nightfall (6 pm).",
      offer: {
        affiche: ["The club's holding a tournament on Saturday!", "One poster on the square's board, one at your farm's station. Straight, mind."],
        borne: ["In 1987 I planted a survey stone by your river, three paces from the water.", "Dig it out and read me its number. With two, it goes twice as fast."],
        soupe: ["My knees won't take me down to the lake any more.", "Two fish from your river, for Friday's soup?"],
        lampions: ["We're playing late tonight.", "Light the three lanterns around the pétanque ground at nightfall?"],
        jalons: ["The town hall is redoing your farm's land registry.", "Plant my three stakes in your meadow, on the circles."],
        bouteille: ["A bottle's been floating in your river for days.", "Fish it out? You never know, with bottles."],
      },
      waiting: { affiche: "One in the square, one at your station.", borne: "Three paces from the water. Not four.", soupe: "One more fish and I've got my soup.",
        lampions: "Three lanterns, at nightfall.", jalons: "Three stakes, on the meadow's circles.", bouteille: "It's floating by the bank of your river." },
      thanks: {
        affiche: "Straight? I suppose. Thank you!",
        borne: "Number 14! I told the mayor.",
        soupe: "These smell of the upper river. Josette always said those were the best.",
        lampions: "Look at that… We could play all night.",
        jalons: "Aligned to the centimetre. I couldn't have done better.",
        bouteille: "\u201cCome home soon, the soup's getting cold.\u201d … That's Josette's handwriting.",
      },
      contact: {
        affiche: "Fernand's looking for someone patient: go and see him.",
        borne: "Toinou doesn't dare ask. Go and see him.",
        soupe: "Mireille was looking for you, I think.",
        lampions: "Fernand needs you again.",
        jalons: "Toinou saw something in your river.",
        bouteille: "Keep the flowers, lad: she loved them.",
      },
      accept: "On my way", later: "Later", bye: "See you", done: "Done", drop: "Give up", defi: "A game instead?",
      give: (n) => `Give ${n} fish`,
      noFish: "You have no fish on you — your river has plenty.",
      notYet: "Not yet.",
      reward: (gift, n) => `🎁 ${gift} (to place at home) · ${n} gold`,
      hud: "Favour",
      obj: {
        post: (left, have, need) => `Put up the posters: ${left} (${have}/${need})`,
        return: (g) => `Go back to ${g} at the pétanque ground (2 pm to 10 pm)`,
        dig: (have, need) => `Dig out the stone by the farm's river, three paces from the water (${have}/${need})`,
        deliver: (have, need) => `Bring two fish to Toinou at the pétanque ground (${have}/${need})`,
        visit: {
          lampions: (have, need, early) => `Light the pétanque ground's lanterns${early ? ", at nightfall" : ""} (${have}/${need})`,
          jalons: (have, need) => `Plant the stakes in the farm's meadow, on the circles (${have}/${need})`,
          bouteille: () => "Fish the bottle out of the farm's river",
        },
      },
      chat: {
        accept: (who, g, t) => `${who} is doing ${g} a favour: "${t}".`,
        post: (who, place) => `${who} put up a poster on ${place}.`,
        dug: (who) => `${who} dug out Fernand's stone: "No. 14 — 1987".`,
        gave: (who, n) => `${who} gives ${n} fish to Toinou.`,
        visit: { lampions: (who) => `${who} lights a lantern at the pétanque ground.`, jalons: (who) => `${who} plants a stake in the meadow.`, bouteille: (who) => `${who} fishes a bottle out of the river!` },
        done: (g, n) => `Favour done for ${g}: ${n} gold in the shared purse.`,
        gift: (g, who, item) => `${g} gives ${who}: ${item}.`,
        contact: (g, n) => `${g} sends you to ${n}.`,
        drop: (who, t) => `${who} gives up "${t}" (for now).`,
      },
    },
    devPiscineAuto: "As signed", devPiscineZero: "0. The field", devPiscineAff: "Show the poster",
    devAjoutsHint: "Each addition of that night switches off in one click: off, it draws nothing and the game is as before. Remembered per machine; nothing goes over the network.",
    devAjoutNames: { garfieldVie: "🐈 Maison Garfield: the customers, Carla and Leo bickering, Bobbin the cat", garfieldPratique: "🛍️ Maison Garfield: customers order, try on and buy", garfieldFaux: "🙃 Maison Garfield: Leo sometimes brings the wrong item", mairieJardin: "🐟 The town hall: the carp, the fountain and the sound of water in the garden", maireCorps: "🧑‍⚖️ The five sculpted mayors, in their office (off: the old ones; applies at the next visit)", maireDecor: "🪑 The mayor's office, rebuilt (off: the old room; applies at the next visit)", salonVie: "💇 The salon is alive: the regulars under the dryers, Pompon the poodle", salonYeux: "🪞 The salon through your own eyes, with real mirrors (V)", mairieVie: "🏛️ The town hall is alive: the usher’s rounds, visitors on the benches", mairieSoleil: "🏛️ Sun (and moon) through the town hall oculus", mairieYeux: "🏛️ The town hall in 3D, under the dome (V)", concert: "🎻 One evening in three, a concert at the cathedral", nefOmbres: "🔦 Night in the crypt: the shadows and the noises", nefCrypte: "🕯️ The crypt under the cathedral (gate left of the clock)", nefVie: "⛪ A little life: Sister Marthe’s rounds, genuflections, other sisters (rare)", concertPorteurs: "🎻 Concert: the players set up and clear the stage themselves", nefAgir: "⛪ Act from the 3D view (E)", nefCloture: "⛪ Look closely at the choir screen (E)", nefStatues: "⛪ The statues’ cards (E)", nefCloches: "⛪ The new bell chamber", nefMonde: "⛪ 3D view computed from where you stand (V)", nefEffets: "⛪ 3D view: light shafts, dust, stone grain, reflections", nefTour: "⛪ Sister Marthe’s visit", nefYeux: "⛪ The camera looks up when you stand still", nefOrganiste: "⛪ Master Aurélien practises the organ", predict: "⚡ Instant guest actions (till, plant, chop… without waiting for the host)", clouds: "☁️ Cloud shadows", stepOff: "🛹 Getting off on a park deck (side step)", stemUp: "🛴 Scooter stem kept upright on steep walls", wetFacades: "🌧️ Facades get wet in the rain", cranes: "🕊️ Migrating cranes", cranesCall: "🔊 The cranes' call (not yet listened to)", homeFade: "🏠 Fade when changing floors, at home", salonWash: "💈 Salon windows whitewashed during the works", mirrorWalk: "🪞 Walking in place in the fitting-room mirror", doorFlip: "🚪 Kitchen door opening to the right (when going home)", persoSoigne: "✏️ Neater characters: side fringe, arms apart from the body", wardrobeFlat: "👗 Maison Garfield clothes in two tones (simple style)", breath: "😮‍💨 Breath fog in cold weather", dew: "💧 Morning dew and the trails left in it", umbrella: "☂️ Umbrellas in the rain", puddleRefl: "🪞 Reflections in puddles", mist: "🌫️ Morning mist on the farm", regards: "👀 Looking at each other: face to face, at whoever speaks, townsfolk look up", services: "📜 Favours: the pétanque club\u2019s missions (Mireille, Fernand, Toinou)", trainRide: "🚂 The train ride between the farm and the town (off: the old fade to black)", poolFish: "Pool: the fish upstairs", poolStars: "Pool: the constellations", poolSpyglass: "Pool: the roof spyglass", poolHorn: "Pool: the helm and the horn", poolToast: "Pool: clinking glasses", poolParrots: "Pool: the parrots", poolWaves: "Pool: the waves", poolGym: "Pool: Jean-Mi's water gym", poolVolley: "Pool: volleyball", poolCrane: "Pool: stepping back for the crane", poolTour: "Pool: the guided tour", poolBal: "🌹 Pool: the rooftop ball, its evenings and its gramophone", poolPalets: "🥌 Pool: rooftop shuffleboard", poolDuel: "🏁 Pool: regulars who challenge you (swim, dive)", poolFlex: "💪 Pool: the “Flexing Pro Max” solo at Jean-Mi’s gym", poolZoom: "Pool: camera distance by place", poolFriendsSeen: "Pool: friends in town, seen through the spyglass" },   // one entry per key of `AJOUTS` (tools/verify-nuages.mjs holds it)
    devSnowDepth: (v) => (v == null ? "🔄 Weather" : v === 0 ? "∅ No snow" : `❄️ ${v} cm`),
    devSnowTrees: (v) => (v == null ? "🌲 Trees: weather" : ["🌳 Bare", "🌲 Light", "🎄 Heavy"][v]),
    devIce: (v) => (v == null ? "🧊 Pond: weather" : v === 0 ? "💧 Pond open" : v < 1 ? "🧊 Ice forming" : v < 2 ? "🧊 Nearly frozen" : "🧊 Pond frozen"),
    devLake: (v) => (v == null ? "⛸️ Lake: weather" : v < 5.3 ? "🌊 Lake open" : v < 5.8 ? "⛸️ Shore ice" : v < 6.3 ? "⛸️ Lake half frozen" : "⛸️ Lake frozen"),
    devSnowClear: "🧹 Clear the tracks",
    devFaunaCat: (i) => ["🐈 The ginger cat (market)", "🐈‍⬛ The black cat (church)", "🐈 The calico (harbour)"][i],
    devFaunaNeedTown: "🛠️ The cats live in Valley Town: take the train first.",
    devBuildHint: "Instantly finishes anything in progress (lamp posts, scarecrows, mill, cauldron, grass regrowth, crops, animal production). For testing a feature without the wait.",
    devBuildChat: (who, n) => n > 0 ? `🛠️ ${who} finished ${n} construction${n > 1 ? "s" : ""}/crop${n > 1 ? "s" : ""} in progress.` : `🛠️ ${who} looked for constructions in progress: there were none.`,
    salonPlate: "OPENING SOON",
    promptTownBoutique: "E: enter Maison Garfield",
    promptTownBoutiqueShut: "E: shop premises (empty)",
    promptTownBoutiqueWorks: "E: Maison Garfield (under works)",
    promptTownBoutiqueOff: "E: Maison Garfield (closed for the night)",
    promptTownSalon: "E: enter Froufrou's",
    promptTownSalonShut: "E: hair salon (empty)",
    promptTownSalonWorks: "E: hair salon (under works)",
    promptTownSalonOff: "E: Froufrou's (closed)",
    promptTownNews: "E: read the notice board",
    promptTownBench: "E: sit down",
    promptTownWish: "E: make a wish",
    promptTownKiosk: "E: listen to the bandstand",
    promptTownPier: "E: skip stones",
    promptTownView: "E: look over the valley",

    /* Zip 427 — Valley Town social life (see the FR block for the design note:
       lines are picked from a SHARED seed, never sent over the wire). */
    townActLines: {
      sit: ["This is the good life.", "Five minutes. Just five.", "My feet, at my age...", "Busy today, isn't it.", "Not moving from here till noon.", "You see the whole town pass by from this bench."],
      fountain: ["The water is cold.", "They say it grants wishes. They say a lot of things.", "It has been running longer than all of us.", "We used to toss coins in, as kids.", "Wouldn't drink from it, if I were you."],
      kiosk: ["They should play more often.", "This reminds me of something.", "One day I'll get up there.", "There used to be a band, you know.", "This town could use more music."],
      stall: ["Too dear. As always.", "Nothing riper than that?", "I'll take both. No, all three.", "It's the season, and yet.", "Come back tomorrow, it'll be better."],
      well: ["That one's good water.", "Wants dredging, one of these days.", "Nobody really uses it anymore.", "Mind the rim, it's slippery."],
      grave: ["Hello, you.", "We think of you, you know.", "A year already.", "I come by every Sunday."],
      pier: ["Anything biting out there?", "The lake is flat as a plate.", "I like it here when nobody's about.", "Got a rod, at least?", "This jetty creaks more than it used to."],
      view: ["You can see the farm from up here.", "The whole valley. All ours.", "Worth the climb.", "On a clear day you can see the bell tower.", "Don't get too close to the edge."],
      window: ["I'd never dare wear that.", "One day. One day.", "Have you SEEN the price?", "Must have cost a fortune.", "Look, the same one in blue."],
      board: ["Well now.", "Another meeting...", "Ah, that one's new.", "They change the notice every week.", "There's one about you, actually."],
      statue: ["He had more hair than that.", "Nobody even remembers who it was.", "Someone should clean that up.", "The pigeons don't show him much respect."],
      pray: ["A bit of quiet.", "Thank you for the harvest.", "To each their own way.", "Two minutes of peace does you good."],
      // Zip 428 : les six quartiers rendus vivants (voir E.townSpots).
      shore: ["The far bank always looks greener.", "Some days I'd just stay here.", "Smells of silt, and that's fine by me.", "Looks like the water's dropped.", "There used to be a boat here."],
      pond: ["Twice as many ducks this year.", "The water's low.", "They say there are carp in there.", "Don't overfeed them.", "A heron comes by some mornings."],
      orchard: ["Ripe in ten days or so.", "Nobody ever prunes this one.", "One each, that's the rule.", "Don't take the green ones.", "The owner looks the other way."],
      craft: ["They're hammering away in there.", "That lad does good work.", "I should have learned a trade like that.", "Noisy little workshop, that.", "Never a day off, that one."],
      fair: ["Bigger than I remembered.", "Trestles go up on Thursday.", "We'll have to come back on a fair day.", "Going to need hands to set it all up.", "Rained all day last year."],
      flowers: ["Who looks after these, anyway?", "They're holding up well this year.", "You can smell them from here.", "New this year, apparently.", "Don't pick them, someone's watching."],
      stroll: ["Right then.", "Which way was it again?", "Nice out.", "Three more streets.", "Not looking for anything in particular.", "Nice to get some air."],
      talk: [],
    },
    // Zip 431 — see the FR block for the design note: local random pick, no
    // network sync, only the pressing player sees this card.
    townChatGreet: ["Oh, hello there!", "Ah, it's you.", "Nice day for a walk, isn't it?", "Been a while.", "You're from the farm, aren't you?", "What brings you round here?", "Good to see you.", "I think we've met."],
    townChatGeneric: ["Nothing new around here.", "The town hasn't changed much.", "Same old routine.", "You should come back on market day.", "We manage, one way or another.", "Nothing much ever happens here, and that's just fine."],
    townMeetAlly: [
      "There you are! Down here too?",
      "I was just looking for you.",
      "Drink before the train?",
      "Here, keep this. I'll make you another.",
    ],
    townMeetFoe: [
      "Oh. You.",
      "Just passing. Not staying.",
      "We are not doing this here.",
      "It's a big town. Take the other pavement.",
    ],
    townMeetNeutral: [
      "Fine day to come down.",
      "Farm letting you breathe too?",
      "We see each other daily and never speak.",
      "Have you seen the new shop up top?",
    ],
    townGuestRel: {
      spouse: "partner", son: "son", daughter: "daughter", brother: "brother", sister: "sister",
      grandmother: "grandmother", grandson: "grandson", cousin: "cousin", assistant: "assistant",
    },
    townGuestOf: (rel, who) => `${who}'s ${rel}`,
    townGuestLines: [
      "So this is Valley Town.",
      "I'd heard about it. It's bigger than I thought.",
      "Wait for me!",
      "Can I go up the steps? Can I?",
      "A whole day without milking anything. Luxury.",
    ],
    townTripChat: (n) => `🚂 ${n} is heading down to Valley Town for a while.`,
    townTripBackChat: (n) => `🚂 ${n} is back from Valley Town.`,
    townTripGuestChat: (n, g) => `🚂 ${n} is off to Valley Town, with ${g} in tow.`,
    newsBoardTitle: "Notice board",
    // 2026-10-04 — the gazette and the small ads (gazette.js).
    gazette: {
      masthead: "The Valley Town Gazette",
      dateLine: (day, season) => `Day ${day} · ${season}`,
      head: {
        launch: ["The Star Boat has put to sea", "The whole town came down to the harbour to see La Belle Étoile sail."],
        finale: ["The harbour gets ready for a party", "The mayor promises an inauguration people will talk about for years."],
        wreck: ["Vandals at the shipyard", "Nobody knows yet who smashed the hull. The town hall is meeting."],
        meteor: ["A meteor falls near town", "Onlookers crowd around the still-warm crater."],
        fallen: ["Stones rain on the valley", "Farmers report smoking holes in their fields."],
        warned: ["The observatory issues a notice", "A rain of stones is expected tonight or the next. Bring the animals in."],
        yardTaken: (who) => ["The silted harbour will reopen", `${who ? who + "'s farm" : "Our neighbours"} took on the old shipyard.`],
        yardOffer: ["The town hall wants the harbour back", "It is looking for a farm to restore the old shipyard. Notice below."],
        election: (k, name) => ["Election day", `${name} wins and takes the town hall for a new term.`],
        newcomer: (n) => ["A new face on the farm", `${n} just moved in. Drop by and say hello.`],
        piscineTerrain: ["What about a pool?", "The mayor is keeping the north-east field for the residents, and is waiting for their agreement at the town hall."],
        piscineAnnonce: ["A pool for Valley Town", "The residents have signed: the town hall breaks ground in the north-east."],
        piscineOuverte: ["The pool opens its doors", "The mayor cut the ribbon, then slipped. The water is lovely."],
        filler0: ["The fairground is buzzing", "Traders say they have never seen so many pumpkins."],
        filler1: ["The square's pigeons on strike", "They demand more crumbs. The bakery has not replied."],
        filler2: ["Best hedge contest", "The jury will come unannounced. Trim straight."],
        filler3: ["The fountain has been cleaned", "Forty-two coins and a hat were fished out."],
        filler4: ["The train runs on time", "Gustave insists everyone should know."],
        filler5: ["All quiet in Valley Town", "The best day for a walk by the lake."],
      },
      brief: {
        wxTomorrow: (k, part) => {
          const when = { morning: "in the morning", afternoon: "in the afternoon", evening: "in the evening", night: "at night" }[part] || "during the day";
          return "Tomorrow: " + ({ overcast: "grey skies", shower: "a few showers", rain: "rain", storm: "a storm", dryStorm: "a dry storm",
            hail: "hail", snowLight: "a few flakes", snow: "snow", snowHeavy: "a snowstorm",
            giboulee: "sunshowers between bright spells", windy: "a gale" }[k] || "changeable weather") + " " + when + ".";
        },
        piscine: (e, d) => !e ? "North-east field: the mayor is waiting for the residents' opinion." : `Pool: ${["the dig", "the frame", "the walls", "the front", "the finishing"][e - 1]} under way, opens in ${d} day${d > 1 ? "s" : ""}.`,
        wxFine: "Tomorrow: clear skies, not a cloud.",
        mayor: (name, next) => `At the town hall: ${name}. Next election on day ${next}.`,
        voyage: "Eduardo is at sea. His hold will come back full.",
        inTown: (n) => `${n} of the farm's residents ${n > 1 ? "are" : "is"} strolling in town today.`,
        candles: (n) => `${n} candle${n > 1 ? "s" : ""} burning at the church.`,
        medal: (n) => n > 1 ? `The farm wears the Star Boat medal (completed ${n} times).` : "The farm wears the Star Boat medal.",
        ads: (n) => `${n} small ad${n > 1 ? "s" : ""} today, below.`,
      },
      adsTitle: "Small ads",
      adsNone: "No ads today. Come back tomorrow.",
      adGood: (key, n) => ({
        crop0: `${n} turnip${n > 1 ? "s" : ""}`, crop1: `${n} potato${n > 1 ? "es" : ""}`, crop2: `${n} tomato${n > 1 ? "es" : ""}`,
        crop3: `${n} pumpkin${n > 1 ? "s" : ""}`, egg: `${n} egg${n > 1 ? "s" : ""}`, fish: `${n} fish`,
        wood: `${n} logs`, stone: `${n} stones`,
      }[key] || `${n} ×`),
      adWhy: (key, i) => {
        const P = {
          crop0: ["for a winter soup", "for the rabbits", "for tomorrow's market"],
          crop1: ["for a Sunday gratin", "for the street party", "to make chips"],
          crop2: ["for a sauce", "for preserves", "for a seasonal salad"],
          crop3: ["for a pie", "to decorate the door", "for the biggest-pumpkin contest"],
          egg: ["for a cake", "for pancakes", "for a giant omelette"],
          fish: ["for Friday dinner", "to smoke in the garden", "for a very insistent cat"],
          wood: ["to fix a fence", "for the winter", "for a new bench"],
          stone: ["for a low wall", "to pave a path", "to wedge a wheelbarrow"],
        }[key] || ["for some business of theirs"];
        return P[i % P.length];
      },
      adLine: (name, good, why) => `${name} is looking for ${good} ${why}.`,
      adReward: (g) => `Reward: ${g} gold`,
      adExpires: "Until tonight",
      adHave: (h, n) => `In your bag: ${h}/${n}`,
      adDeliver: "Deliver",
      adTakenBy: (who) => `Taken by ${who}`,
      adShort: "You're short.",
      adDoneChat: (who, name, good, g) => `${who} delivered ${good} to ${name} (+${g} gold for the farm).`,
      adTakenToast: (who) => `Too late: ${who} already took it.`,
      adShortToast: "Something's missing from your bag.",
      sealed: "Official notice",
      society: "Society column",
    },
    newsBoardSub: "Valley Town square",
    newsBoardInTown: "In town right now",
    newsBoardNobody: "Nobody about. The square is yours.",
    newsBoardWith: (g) => `with ${g}`,
    newsBoardTies: "Word around town",
    newsBoardAlly: (a, b) => `${a} and ${b} are inseparable.`,
    newsBoardFoe: (a, b) => `${a} and ${b} no longer speak.`,
    newsBoardNoTies: "Nothing to report. For now.",
    newsBoardNotices: "Posted this month",
    newsBoardSalon: (st) => st === "neutre" ? "Hair salon: opening soon, Upper Town. Waiting for the hairdresser."
      : st === "travaux" ? "Froufrou's: works under way (everything is pink)."
      : "Froufrou's: open 9 am to 7 pm, closed one day in seven. Haute coiffure, 5,000 gold a session.",
    newsBoardBoutique: "Maison Garfield: by appointment, Upper Town.",
    newsBoardBoutiqueSoon: "Maison Garfield: premises leased. The owner has not moved in yet.",
    newsBoardCourt: "Courthouse: services being installed.",
    newsBoardClose: "Close",
    boutiqueTitle: "Maison Garfield",
    boutiqueSub: "Upper Town — by appointment",
    boutiqueLockedToast: "🔒 The premises are empty. Word is a certain Carla Garfield has leased them, but she still lives elsewhere: make her a resident of the valley and she will move in.",
    boutiqueWorksToast: (d) => "🔨 Carla is getting her shop ready: the windows are whitewashed. Opening " + (d <= 1 ? "tomorrow" : "in " + d + " days") + ".",
    newsBoardBoutiqueWorks: (d) => "Maison Garfield: works under way, opening " + (d <= 1 ? "tomorrow" : "in " + d + " days") + ", Upper Town.",
    boutiqueSlotHat: "Hats",
    boutiqueSlotScarf: "Scarves",
    boutiqueSlotOutfit: "Outfits",
    boutiqueSlotTint: "Colours",
    boutiqueSlotSkin: "Skin",
    skinTitle: "My skin tone",
    skinSubFirst: "Pick your skin tone. This first choice is free.",
    skinSub: (n, max) => n > 0 ? `You have ${n} change${n > 1 ? "s" : ""} left out of ${max}, no more.` : "No changes left: your skin tone is final.",
    skinSubInvite: "New: you can now choose your skin tone. This first choice is free, then only 2 changes.",
    skinKeep: "Keep mine",
    skinLater: "Later",
    skinNoMore: "No more skin tone changes left.",
    skinWorn: "Current",
    boutiqueBuy: "Buy",
    boutiqueWear: "Wear",
    boutiqueWorn: "Worn",
    boutiqueRemove: "Take off",
    boutiqueOwned: "Owned",
    boutiqueNoGold: "Not enough gold. Carla did not look surprised.",
    boutiqueBought: (n) => `✨ ${n} — it's yours.`,
    boutiqueNothing: "None",
    boutiqueGold: (g) => `${g} gold`,
    boutiqueClose: "Leave",
    // 2026-10-21 — the fitting room
    fitTurn: "Turn in front of the mirror",
    fitYours: "That's what you're wearing.",
    fitToBuy: (names) => `To wear this look, buy: ${names} —`,
    fitWearAll: "Wear the look",
    fitReset: "My outfit",
    fitSkinTrying: "Trying a skin tone: pick it in the Skin tab.",
    fitSkinChoose: "Take this tone",
    fitSkinYours: "Your tone",
    // 2026-10-21 — the hair salon (lot 2: the mirror and the session)
    salonTitle: "Froufrou's",
    salonSub: "Haute coiffure — Upper Town",
    salonTabF: "Women", salonTabM: "Men", salonTabX: "Wild", salonTabDye: "Colour", salonTabBeard: "Beard",
    salonOrigin: "Your original cut",
    salonNatural: "Natural",
    salonNoBeard: "Clean-shaven",
    salonSummary: (cut, dye, beard) => `Cut: ${cut} · Colour: ${dye} · Beard: ${beard}`,
    salonPrice: (n) => `One session: ${n} gold, all included.`,
    salonSit: "Take a seat",
    salonSame: "That's already your look.",
    salonReset: "My look",
    salonDone: "💇 Froufrou steps back, hands clasped: “Sublime. Absolutely sublime.”",
    salonNoGold: "Not enough gold for the session. Froufrou sighs, then forgives you.",
    froufrouLines: [
      "Come in, Your Majesty! This chair has waited centuries for you.",
      "Darling, these ends cried for help. I'm coming!",
      "My princess, we don't cut hair here: we write legends.",
      "Don't move! The light on this profile is divine.",
      "Pink? Blue? Sweetheart, life is too short for shy brown.",
      "I'm crying. It's the beauty. It'll pass. No, it won't.",
      "Braids to the floor, and the whole valley will follow you with their eyes.",
      "Sit down, my treasure. Genius never keeps you waiting — it lets you savour.",
    ],
    carlaShopLines: [
      "At last, someone who found the right address.",
      "Touch, touch. You cannot damage anything you could not pay for.",
      "It is not expensive: it is CORRECT.",
      "No, I do not do discounts. Leo, we do not do discounts.",
      "You wear that better than half my clients in the capital.",
    ],
    leoUpsellLines: [
      "Madame is right. Madame is always right.",
      "Excellent choice! Well — Madame chose it.",
      "Shall I wrap it? I'll wrap it. I'm wrapping it.",
      "Madame has the same one. Nicer, obviously.",
      "It is a unique piece. We have fourteen.",
    ],
    leoRole: "Leo, at the till",
    salonLockedToast: (n) => `💈 The salon is waiting for its hairdresser. Word is a certain Froufrou only takes the train for a valley with at least ${n} artisans.`,
    salonWorksToast: (d) => "🔨 Froufrou is painting everything pink. Opening " + (d <= 1 ? "tomorrow" : "in " + d + " days") + ".",
    salonDayOffToast: "💈 Closed today: Froufrou is out strolling in town. Open again tomorrow.",
    salonHoursToast: (night) => night ? "💈 Closed: Froufrou is asleep above the salon. Opens at 9 am." : "💈 Closed: the salon opens 9 am to 7 pm. Froufrou is strolling in town.",
    froufrouMovedInChat: "💈 Froufrou unpacks above the salon: “My darlings, Upper Town will never be the same.”",
    froufrouVisitLines: [
      "What light in this valley! All it lacks is a real hairdresser.",
      "My treasure, your hair is calling me. I can hear it from here.",
      "They told me of an empty salon in Upper Town. Empty! What a waste.",
      "Your Majesty, a farm that thrives deserves heads that shine.",
      "I only settle where there is talent. And here, it's starting to smell of talent.",
    ],
    froufrouGossip: [
      "Froufrou called me “Your Highness”. I said thank you. I didn't know what else to say.",
      "Have you seen Froufrou's jacket? I saw it from the lookout.",
      "They say Froufrou sings while he cuts. In tune, too.",
      "Froufrou says my ends are “a tragedy”. I liked my ends.",
      "Carla and Froufrou talked fabrics for an hour. I understood nothing. It was wonderful.",
      "Since Froufrou arrived, Upper Town smells of hairspray and roses.",
    ],
    wishTitle: "Make a wish",
    wishToast: (c) => `🪙 You toss ${c} gold into the fountain.`,
    wishNoGold: (c) => `A wish costs ${c} gold. The fountain does not do credit.`,
    wishCooldown: "The fountain has heard you already today. It hates being nagged.",
    wishBack: (g) => `✨ A coin floats up. Then another. ${g} gold.`,
    wishNothing: "✨ Nothing happens. So it was probably the right wish.",
    // 2026-09-26 — the cat you feed, the net and the notebook.
    catName: (c) => ({ roux: "the ginger cat", noir: "the black cat", tricolore: "the calico cat" })[c] || "the cat",
    catMilkToast: (nm, n, max) => n >= max ? `🥛 ${nm[0].toUpperCase() + nm.slice(1)} laps up the milk and rubs against you.` : `🥛 ${nm[0].toUpperCase() + nm.slice(1)} laps up every last drop. (${n}/${max})`,
    catAdoptedToast: (nm) => `💛 ${nm[0].toUpperCase() + nm.slice(1)} has adopted you. It will come and see you in town.`,
    catGiftToast: (nm, fish) => `🐟 ${nm[0].toUpperCase() + nm.slice(1)} drops a ${fish.toLowerCase()} at your feet. Thanks…?`,
    catMilkToday: (nm) => `${nm[0].toUpperCase() + nm.slice(1)} has had its milk today.`,
    catMilkNone: "You'd need some milk (cow's or goat's).",
    promptCatMilk: "[E] Give the cat some milk",
    promptNetBfly: "[E] Swing the net (butterfly)",
    promptNetCarp: "[E] Swing the net (carp)",
    netBoughtToast: (g) => `🥅 A net! (−${g} gold). Get close to a butterfly or a carp, then E.`,
    /* 2026-10-04 — the skate chalet, the ice (`patin.js`). */
    promptTownSkates: "E: the skate chalet",
    promptTownSkatesBack: "E: return the skates",
    chantierEvacToast: "🚧 The works are starting and the square is closing: you are walked back to the edge, through the gate.",
    skateShopTitle: "The skate chalet",
    skateShopHint: "Skate rental, open all winter, by the pier. The park pond freezes after the first clear nights; the lake only takes in a hard frost — keep an eye on it.",
    skateShopClosed: "Shutters closed. The chalet only opens with winter, when the pond ices over.",
    skatesTitle: "Ice skates (rental)",
    skatesDesc: (min) => `A pair of boots on steel blades, rented for ${min} minutes — skating or not, the clock starts at the counter. On the ice you glide, carve wide turns, stop sideways. Without them, the ice is merciless.`,
    skatesOwnedDesc: "Your skates are rented: step onto the ice and they lace themselves. Hold run to push harder, steer against your slide to stop. Space jumps, V spins (V, V, V: faster and faster; both together: the axel), hold B to skate backwards, hold C for a hard stop. When the time is up, bring them back to a chalet (E at the counter): one minute late, then a penalty.",
    skateKitTitle: "Your gear",
    skateKitType: (t) => ({ classic: "Recreational skates", race: "Racing skates" }[t] || t),
    skateKitTypeDesc: (t) => ({
      classic: "A skate for an easy glide: short, lively blade that stops short.",
      race: "Long blades: a little faster, a longer glide, and edge turns that hardly cost any speed. A sideways stop takes a bit more ice.",
    }[t] || ""),
    skateKitSuit: "Speed suit",
    skateKitSuitDesc: "Skin-tight and aerodynamic: a little faster, a little less drag. It takes the colour you pick. Rink only: on a frozen pond or lake, only the skates come out.",
    skateKitSuitNone: "No suit",
    skateKitColor: "Colour",
    skateKitColorName: (i) => ["White", "Red", "Blue", "Green", "Yellow", "Black", "Pink", "Violet"][i] || "",
    skateKitTotal: (g) => `Total: ${g} gold`,
    skateKitPreview: "Preview",
    skateTrickToast: (kind, n, turns) => (kind === "axel" ? "✨ Axel!" : kind === "spin" ? "🌀 " + (turns >= 2 ? ["", "", "Double spin", "Triple spin", "Quad spin"][Math.min(4, turns)] + (turns > 4 ? ` (${turns} turns)` : "") : "Spin") + "!" : "⛸️ Jump!") + (n >= 2 ? ` Combo ×${n}` : ""),
    duoName: (f) => ({ ronde: "the round", parade: "the two-swan glide", saut: "the synchro jump" }[f] || f),
    duoAsking: (n, f) => `🤝 You offer ${n} your hand — ${f}. Press H again to change figure.`,
    duoAsked: (n, f) => `🤝 ${n} offers ${f} — press H to take their hand!`,
    duoNone: "🤝 Nobody in reach: skate up to someone wearing skates (2 tiles), then press H.",
    duoSlow: "🤝 Slow down: take hands when stopped or gliding gently.",
    duoSpace: "🤝 Not enough ice for that figure: move away from the boards.",
    duoToast: (key) => ({ duoGone: "🤝 The offer has expired.", duoBusy: "🤝 That skater is already doing a figure." }[key] || ""),
    skateTrickNeedSpeed: "An axel needs speed: get moving first.",
    parkRideHint: "🛹 Arrows: ride · Shift: push hard, pump · Space (hold, release): jump · V / G: tricks · F: get off — the “?” at the bottom right has it all",
    parkSpinLabel: (deg) => `${deg}`,
    parkFakie: "fakie",
    parkBail: "Ouch!",
    parkPiro: (n) => `${n}-turn pirouette`,
    parkMeters: (m) => `${m} m`,
    parkGateNo: "🛹 No riding out of the park: press F to get off.",
    parkDismountNo: "🛹 Not here: get off on ground you can stand on, clear of the railings.",
    parkShopTitle: "The park shack",
    parkShopHint: (min) => `Rent a ride for ${min} minutes, then press F in the park to get on (and off).`,
    parkShopClosed: "The shack is closed: the park is only set up in spring.",
    parkKindName: (k) => ({ skate: "Skateboard", roller: "Inline skates", scooter: "Scooter", bmx: "BMX" }[k]),
    parkKindDesc: (k) => ({
      skate: "The most playful: flips (V), shove-its (G), lands backwards with ease, grinds in 50-50 or boardslide.",
      roller: "The tightest turns, the fastest spins, grabs (V, G); also lands backwards.",
      scooter: "The easiest: stops hard, turns short. Barspin (V), tailwhip (G). At the top of a curve, turn around in the air.",
      bmx: "The fastest, the highest: you pedal. Barspin (V), tailwhip (G). At the top of a curve, turn around in the air.",
    }[k]),
    parkColor: "Color",
    parkRent: (g, min) => `Rent (${g} gold, ${min} min)`,
    parkRentedLeft: (mm, ss) => `Rented — ${mm} min ${String(ss).padStart(2, "0")} s left`,
    parkRentedDesc: (name) => `Your ride (${name}) is waiting: F in the park to get on. Fancy something else? Pick it and swap: the time left keeps running, you only pay the difference.`,
    parkKindCurrent: "yours",
    parkSwapCost: (g) => (g > 0 ? `+${g} gold` : "included"),
    parkSwap: (g, name) => `Swap — ${name}${g > 0 ? ` (+${g} gold)` : ""}`,
    parkSwapToast: (name, g) => `🛹 Swapped: ${name}${g > 0 ? ` (−${g} gold)` : ""}. Your rental time keeps running.`,
    parkRentToast: (g, min) => `🛹 Ride rented for ${min} minutes (−${g} gold). In the park, press F to get on!`,
    parkHaveToast: "🛹 Your rental is still running: press F in the park to get on.",
    parkClosedToast: "🛹 The shack is closed: the park is only set up in spring.",
    parkFarToast: "🛹 Step up to the counter.",
    parkNoGoldToast: (g) => `🛹 Renting costs ${g} gold — the shared purse can't cover it.`,
    parkEndToast: "🛹 Your rental is over: the ride goes back to the shack.",
    promptParkMount: (k) => `F: get on the ${({ skate: "skateboard", roller: "inline skates", scooter: "scooter", bmx: "BMX" })[k] || "ride"}`,
    helpThen: "then",
    parkHelpTip: "Help: skatepark controls",
    parkHelpTitle: (name) => (name ? `🛹 ${name}: controls` : "🛹 The skatepark: controls"),
    parkHelpRows: (t, touch) => {
      const K = touch
        ? { dir: ["Pad"], push: ["Pump"], jump: ["Jump"], v: [(t && t.v) || "Trick"], g: [(t && t.g) || "Trick"], stop: ["Brake"], off: ["Get off"], ax: "Pad ↔", ay: "Pad ↕", any: "Pad" }
        : { dir: ["Arrows", "WASD"], push: ["Shift"], jump: ["Space"], v: ["V"], g: ["G"], stop: ["C"], off: ["F"], ax: "←→", ay: "↑↓", any: "Arrow" };
      const r = [
        [K.dir, "Ride: ahead to push, back to brake, sideways to turn."],
        [K.push, "Push hard; in the dip of a curve, pump to go higher."],
        [K.jump, "Hold: charge — the longer you hold, the higher you go (a second for the highest). Release: jump."],
      ];
      if (t && t.v) {
        r.push([K.v, touch ? "In the air." : `In the air: ${t.v}.`], [K.g, touch ? "In the air." : `In the air: ${t.g}.`]);
        const S = t.spin || {};
        if (t.roller) r.push([[K.any, "+" + K.v[0]], "In the air: a spin, toward the arrow — each extra V adds half a turn (360, 540, 720…)."]);
        else {
          const nm = (slot) => (S[slot] ? (slot === "gy" && t.gy ? `a 360 ${t.gy.toLowerCase()}` : "a 360 (thrown on the quarter, it comes back down: a 540)") : t[slot]);
          for (const [slot, key, ax] of [["vx", "v", "ax"], ["vy", "v", "ay"], ["gx", "g", "ax"], ["gy", "g", "ay"]]) {
            const n = nm(slot);
            if (n) r.push([[K[ax], "+" + K[key][0]], `In the air: ${n}.`]);
          }
        }
        if (t.more && t.more.length) r.push([[], `Press the same key again during the trick to extend it, if there's air left: ${t.more.map(([a, b]) => `${a} → ${b}`).join(", ")}.`]);
        if (t.vg) r.push([[K.v[0], "›" + K.g[0]], `${t.vg}.`]);
        if (t.gv) r.push([[K.g[0], "›" + K.v[0]], `${t.gv}.`]);
        if (t.roller) {
          r.push([K.v, "On the ground, slow: the pirouette — each extra V spins it faster."]);
          r.push([K.g, "(hold) At the top of a curve, on the coping: the handplant, one hand on the pipe. Release: drop back in."]);
        }
      } else r.push([[K.v[0], K.g[0]], "In the air: your rented ride's tricks."]);
      r.push([K.dir.slice(0, 1), "In the air: turn toward it (the opposite way: a 180). Hands off, you line up on your own."]);
      const gl = t && t.grinds && t.grinds.length ? t.grinds.map((x) => `${x.name} ${x.cross ? "sideways" : "lined up"}`).join(", ") : "";
      r.push([[], `Grinds${gl ? ` (${gl})` : ""}: land on a rail, an edge, a coping — it locks on by itself.`]);
      r.push([K.stop, "(hold) Hard brake."]);
      r.push([K.off, touch ? "Get off (landed). Get on: the action button." : "Get on, get off (landed)."]);
      return r;
    },
    parkHelpNote: (rented) => `A trick still spinning at landing means a bail. The mini-ramp's U: roll in by the slope on its south side.${rented ? " Another ride? The shack swaps it." : " Rides are rented at the shack, east of the gate."}`,
    parkRideHintTouch: "🛹 The pad: ride and turn · Jump: hold to charge, release · tricks: in the air · Pump: in the dips of the curves",
    parkBtnJump: "Jump",
    parkBtnJumpSub: "hold, release",
    parkBtnTrickSub: "in the air",
    parkBtnPump: "Pump",
    parkBtnPumpSub: "the curves",
    parkBtnBrake: "Brake",
    parkBtnOff: "Get off",
    skateTrickHint: "⛸️ Space: jump · V (V, V, V: faster): spin · both: axel · B: backwards · C: hard stop · H: two-skater figure · ?: help",
    skateHelpTip: "Help: skating controls",
    skateHelpTitle: "⛸️ Skating: the controls",
    skateHelpRows: [
      [["Arrows", "WASD"], "Push, carve in a curve. Against your motion: soft brake."],
      [["Shift"], "Push harder (spends energy)."],
      [["Space"], "Jump — a big spray when you land."],
      [["V"], "Spin. V, V, V…: it spins up (four levels)."],
      [["Space", "+V"], "Axel: a jump with a spin (needs speed)."],
      [["B"], "(hold) Backwards."],
      [["C"], "(hold) Hard stop: dead stop, big spray."],
      [["H"], "Pairs: next to a skater wearing skates (2 tiles), H offers your hand. H again: change figure (round, two-swan glide, synchro jump). They press H to accept."],
    ],
    skateHelpNote: "Coasting fast, the swan happens on its own. No tricks during a race. Ask for the resurfacer at the chalet counter.",
    iceLevelName: (lv) => ["Smooth ice", "Marked ice", "Scratched ice", "Worn ice"][lv] || "",
    lakeFrozenToast: "🧊 The southern lake has just frozen over: the shore is solid, get your skates!",
    iceShopTitle: "Ice maintenance",
    iceShopHint: "The ice wears down with skaters. When it is rough, the resurfacer redoes it — free, any time (except during a race).",
    iceShopAsk: "Ask for the resurfacer",
    iceShopRunning: (s) => `The resurfacer is on the ice… ${s} s`,
    iceShopBusy: "A race has the ice.",
    iceSmoothStart: (s) => `🧊 The resurfacer is heading onto the ice — the rink will be smooth in ${s} s.`,
    iceSmoothFast: "🏁 The ice has just been redone for the race.",
    iceWornToast: "🧊 The ice is worn: you can ask for the resurfacer at the chalet counter.",
    skatesRentedLeft: (m, s) => `Rented — ${m}:${String(s).padStart(2, "0")} left`,
    skatesRent: (g, min) => `Rent ${min} min (${g} gold)`,
    skatesBoughtToast: (g, min) => `⛸️ Skates rented for ${min} minutes (−${g} gold). Off to the pond — or the lake, if it froze.`,
    skatesHaveToast: "⛸️ Your skates are already rented — the clock is still running.",
    skatesClosedToast: "⛸️ The chalet is closed until winter.",
    skatesFarToast: "⛸️ Step up to the counter.",
    skatesNoGoldToast: (g) => `⛸️ Renting costs ${g} gold — the shared purse can't cover it.`,
    skatesWarnToast: "⛸️ One minute of rental left: bring the skates back to the chalet.",
    skatesWarn2Toast: (s) => `⛸️ ${s} seconds! Bring the skates back to the chalet (E at the counter).`,
    skatesEndedToast: "⛸️ Rental over: the skates are back at the chalet.",
    skatesDueToast: "⛸️ Rental over: please bring the skates back to the chalet (E at the counter). One minute, then a penalty.",
    skatesDueAlert: (s) => `⛸️ Please bring the skates back to the chalet — penalty in ${s} s`,
    skatesDueFinedAlert: "⛸️ Penalty paid — please bring the skates back: step off the ice and they'll be returned",
    skatesLateLabel: (m, s) => `${m}:${String(s).padStart(2, "0")} late`,
    skatesReturnBtn: "Return the skates",
    skatesReturnEarlyHint: "Returned early, nothing is refunded.",
    skatesBanLabel: (t) => `No new rental for ${t} (late return).`,
    skatesBannedToast: (s) => `⛸️ No new rental for ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} — the skates came back late.`,
    skatesBackToast: "⛸️ Skates returned. Thank you!",
    skatesBackLateToast: (min) => `⛸️ Skates returned late: no new rental for ${min} min.`,
    skatesBackNoneToast: "⛸️ You have no skates to return.",
    skatesFinedToast: (g) => `⛸️ Late: a ${g} gold penalty (shared purse). Bring the skates back to the chalet.`,
    iceNoSkatesWarn: "🧊 Bare ice: without skates you won't stay on your feet. The lake chalet rents them in winter.",
    brazierWarnToast: "🔥 It's getting hot… step back from the brazier!",
    brazierBurnToast: (s) => `🔥 Ouch! Burned against the brazier. ${s} s of rest, blowing on the burn.`,
    iceFallToast: (s) => `🤕 Whoops! Without skates the ice is merciless. ${s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}` : `${s} s`} of rest, catching your breath at the edge of the ice.`,
    fishFrozen: "🧊 The water's frozen: your line would bounce off the ice.",
    /* 2026-10-05 — the snowman (`bonhomme.js`). */
    promptSnowStart: "E: shape a snowball",
    promptSnowDrop: "E: set down (it grows as you roll) · R: lift, size fixed · K: smash",
    promptSnowStack: "E: set it on the snowman · R: lift it",
    promptSnowTooBig: "Too big to sit on top — E: set it beside · R: lift it",
    promptSnowDropCarry: "E: set down · R: roll, it grows again · K: smash",
    promptSnowStackCarry: "E: set it on the snowman · R: roll it",
    promptSnowTooBigCarry: "Too big to sit on top — E: set it beside · R: roll it",
    promptSnowTakeTop: "E: lift (size fixed) · R: roll · K: kick",
    promptSnowDeco: "E: dress the snowman · K: kick",
    snowCarryToast: "☃️ Ball lifted: it keeps its size. R to roll it again.",
    snowRollToast: "☃️ You're rolling it: it grows again. R to lift it.",
    snowTooBigToast: "☃️ Too big to stay on the other one: it sits beside it.",
    snowThawing: "☃️ It's melting… too late to dress it.",
    snowRefuse: (r) => ({ busy: "☃️ You're already rolling a ball.", gone: "☃️ Someone took it before you.", done: "☃️ This snowman is finished: dress it instead.", full: "☃️ There are already plenty of snowmen around here — the ball fell apart.", none: "☃️ The ball fell apart.", thaw: "☃️ It's melting… too late to dress it.", notDone: "☃️ It still needs a ball." }[r] || "☃️ The ball fell apart."),
    snowDecoTitle: "The snowman",
    snowDecoHint: "Pick its accessories. Anyone can change them — and it will melt with the snow.",
    snowDecoSlot: (k) => ({ hat: "Hat", scarf: "Scarf", nose: "Nose", arms: "Arms", extra: "Final touch" }[k] || k),
    snowDecoOpt: (k, v) => ({ none: "None", tophat: "Top hat", beanie: "Beanie", bucket: "Bucket", beret: "Beret", red: "Red", green: "Green stripes", blue: "Blue", carrot: "Carrot", twigs: "Twigs", broom: "Broom", pipe: "Pipe", buttons: "Buttons" }[v] || v),
    snowDecoOk: "That's him!",
    netHaveToast: "You already have a net.",
    netNoGoldToast: (g) => `The till needs ${g} gold for the net.`,
    netMissToast: (carp) => carp ? "💦 Missed — the carp dives." : "💨 Missed — it got away.",
    netCarpToast: (n) => `🐟 A carp in the net! Released at once — the town hall forbids fishing them. (${n} in the notebook)`,
    netBflyToast: (nm, first, k, tot) => `🦋 ${nm}! Released${first ? ` — new species in the notebook (${k}/${tot})` : ` (${k}/${tot} species)`}.`,
    bflyName: (sp) => ({ pieride: "A cabbage white", citron: "A brimstone", azure: "A common blue", vulcain: "A red admiral", paon: "A peacock", machaon: "A swallowtail" })[sp] || "A butterfly",
    bflyShort: (sp) => ({ pieride: "Cabbage white", citron: "Brimstone", azure: "Common blue", vulcain: "Red admiral", paon: "Peacock", machaon: "Swallowtail" })[sp] || sp,
    marketNetTitle: "The stall next door",
    marketNetDesc: "An ash-handled net: butterflies, carp (to be released).",
    marketNetBuy: (g) => `Buy — ${g} gold`,
    marketNetOwned: "You have one.",
    netLogTitle: "📓 Notebook",
    netLogCarp: (n) => `Carp caught and released: ${n}`,
    netLogBfly: (k, tot) => `Butterflies: ${k}/${tot} species`,
    spyglassLines: [
      "🔭 From here the farm is a green square with smoke over it. It's lovely.",
      "🔭 You see the train long before you hear it.",
      "🔭 The whole valley fits in one breath.",
      "🔭 Someone left a field unwatered. You can see it from here.",
    ],
    kioskEmpty: "🎵 The bandstand is empty. The acoustics are excellent.",
    kioskLines: [
      "🎵 A tune starts up. Nobody knows where from.",
      "🎵 Someone claps. Then everyone does.",
      "🎵 Three notes, and the whole square slows down.",
    ],
    pierLines: [
      "🌊 One skip. Two. Three. The lake says nothing.",
      "🌊 The water is so flat you can see the sky in it.",
      "🌊 A fish jumps. You are the only witness.",
    ],
    benchToast: "🪑 You sit down. The world carries on without you for a moment.",
    townSitHint: "E: sit down",
    benchSitToast: "🪑 You sit down. Any direction key to get going again.",
    benchFullToast: "🪑 That bench is full. There are others.",
    gpsDistance: (m) => m + " m",
    gpsSet: (m) => "🧭 Destination set — " + m + " m. Click it again to cancel.",
    gpsCleared: "🧭 Destination cleared.",
    gpsArrived: "🧭 You have arrived.",
    gpsHint: "Click the map to set a destination",
    marketTitle: "Fairground market",
    marketHint: "Prices move every day. This is the ONLY place to sell your produce — and you never get less than the farm's old bin used to pay.",
    marketFamAll: "All",
    marketMax: "Max",
    marketNoneInFamily: "Nothing from that family in your stores.",
    marketCartTotal: (n, g) => n + (n > 1 ? " items" : " item") + " · " + g + " gold",
    marketCartBonus: (b) => "including +" + b + " gold from today's prices",
    marketClear: "Clear",
    marketAllMax: "Everything, max",
    marketSellBtn: (g) => "Sell · " + g + " gold",
    marketBuildWarn: "⚠️ Also used for building (fences, walls, paths).",
    marketJewelryHint: "Price set by its maker — market rates do not apply.",
    marketNothing: "Nothing to sell in that basket.",
    marketArchSign: "MARKET",
    punnetRowLabel: (name, n) => name + " punnet (\u00d7" + n + ")",
    sharedStockHint: "Shared farm store.",
    marketOnlyTag: "\u2192 Valley Town market",
    marketDayHint: "🎉 MARKET DAY. Prices are high today, the whole valley came down.",
    marketEmpty: "Your pockets are empty. Come back with something to sell.",
    marketFamily: (f) => ({ crop: "Crops", fish: "Fishing", product: "Farm", forage: "Foraging", material: "Materials" }[f] || f),
    marketUnitLine: (p, base) => p + " gold each (bin: " + base + ")",
    marketBonus: (b) => "· +" + b + " each",
    promptTownMarket: "E: sell at the market",
    touchRun: "Run (toggle)", touchMap: "Map", touchAct: "Act / jump",
    touchZoomIn: "Zoom in", touchZoomOut: "Zoom out", // 2026-09-22 ter
    btnZoomReset: "🔍 Reset zoom", // 2026-09-23 — always-on button, back to the middle notch
    kickRefused: "💅 Carla Garfield works for nobody here. She'll leave when she chooses to.",
    boutiqueClosedToast: (d, n) => d === 0
      ? "💅 Maison Garfield opens today — Carla hasn't arrived yet."
      : "💅 Closed. Carla only keeps shop " + (n > 1 ? n + " days" : "one day") + " a week: come back in " + d + " day" + (d > 1 ? "s" : "") + ".",
    carlaOffDuty: "💅 Carla is off duty today.",
    chatMarketSell: (gain, bonus, money) => "Sold at the market: " + gain + " gold (+" + bonus + " vs the bin). Till: " + money + ".",
    toastFarMarket: "🎪 Selling only happens at the fairground market in Valley Town. Take the train!",
    toastMarketNothing: "🎪 Your basket is empty.",
    promptTownStand: "↑ ↓ ← → : stand up  ·  Space: throw bread",
    birdCrumbsToast: "You crumble a crust. The pigeons are coming…",
  },
};

export function fstr(lang) {
  return FERME_STR[lang === "en" ? "en" : "fr"];
}
