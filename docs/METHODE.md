# MÉTHODE — COMMENT MENER UN CHANTIER SUR ARCARDI

> Décidé avec Guillaume le 2026-12-25, d'après la mesure de quatorze sessions. À lire avant un chantier (un lieu, un jeu, un système) ;
> un petit correctif n'en a pas besoin. Neutre vis-à-vis de l'agent : des fichiers et des commandes `node`.

Pourquoi : huit défauts trouvés par lui en deux jours, que rien ne cherchait ; 44 résumés de contexte en cinq sessions, dont 17 pour la piscine ;
aucune recherche de référence pour la cathédrale, l'orgue ni la piscine.

## La barre : la cathédrale et la piscine

> Guillaume, 2026-12-29 : « mon niveau d'exigence c'est ce qu'on a fait dans l'église et la piscine désormais. Pour le niveau de documentation, l'exécution et les choix. »

Un lieu n'est pas livré tant qu'il ne tient pas à côté d'elles. Ce qu'elles ont, et qu'un lieu neuf doit avoir :
- **les choix** : un dossier de références réelles avant le plan ; un parti fort, propre au lieu ; un bâtiment qu'on TRAVERSE, à la bonne échelle ; une activité qui n'existe nulle part ailleurs, jouable à deux ;
- **l'exécution** : images de Blender, lumière du jour et de la nuit ; des gens qui y vivent et à qui l'on parle ; des sons à lui ; la vue par ses yeux (V) ; aucune saccade, mesurée ;
- **la documentation** : une fiche dans `docs/chantiers/`, le pourquoi en commentaires datés, un banc `verify-…`, le journal du README, la ligne du routeur, et ce qui n'a PAS été vu.

## 1. La fiche de chantier : `docs/chantiers/<nom>.md`

**Un lot = une session.** Ce qui n'est pas dans la fiche est perdu au premier résumé. On l'ouvre avant de coder, on la met à jour à chaque étape
franchie (pas à la fin), et une session neuve repart d'elle seule. Une page, pas un journal :

```
# <Chantier>, lot n : <ce qu'un joueur pourra faire de plus>
Demande : ses mots, cités.
Décidé par lui : …            Tranché par moi (réversible) : …
Ne doit pas changer : …
Références : ce qu'on en retient, et l'adresse (§2)
Où : fichiers et fonctions touchés
Fait, et vu en jeu : …        Reste : …        Pas vu : …
Tournée « avant » : --pour avant-<nom>
```

Le lot fini : le récit va en tête du README du module, la REPRISE de `CLAUDE.md` désigne la suite, et la fiche est supprimée avec le chantier.

## 2. Le dossier de références, avant de dessiner ou de coder

**Tout ce qui existe dans la vraie vie se regarde avant de s'inventer** : un bâtiment, un instrument, un sport, un geste, un animal, un métier. De
mémoire, on obtient l'idée générale et des détails faux (les cinq pièces d'orgue, à relire pour cette raison).

- **Quoi** : trois à six sources. Des plans et des cotes, des photos sous plusieurs angles, la règle officielle d'un sport, la notice d'un
  mécanisme, un ou deux jeux qui ont réussi la même chose, et pourquoi.
- **Ce qu'on en garde** : dans la fiche, cinq à dix lignes de faits utilisables (proportions, matières, ordre des gestes) avec l'adresse. Pas de copie de pages.
- **Ce qu'on n'en fait pas** : reprendre l'image, la musique ou le texte de quelqu'un dans le jeu. On s'inspire ; on n'intègre que du domaine public ou une licence
  qui le permet, notée dans la fiche. Tout téléchargement se demande d'abord à Guillaume.
- **Une vidéo ne se regarde pas** : on en lit la page, la transcription ou des images fixes. Si un mouvement compte, demander à Guillaume un lien ou une capture.
- **Quand s'en passer** : un bogue, une saccade, une collision, un réglage. La réponse est dans le code et dans la mesure.

## 3. La tournée, avant et après : `tools/tournee.mjs`

```
node tools/tournee.mjs --pour avant-<nom>  [lieux touchés]     AVANT la première modification
node tools/tournee.mjs --contre avant-<nom> [lieux touchés]    à la fin, puis une fois sans lieu : le reste n'a pas bougé
```

Elle photographie chaque lieu aux crans de zoom utiles, de jour, de nuit, sous la pluie et sous la neige, franchit les portes par le vrai chemin, compte
les images sautées et relève les erreurs. **Les planches se LISENT** : le texte ne connaît que les pannes, pas la laideur ni l'incohérence. Ce qu'on cherche :
un objet coupé par le cadre, deux styles côte à côte, une taille fausse contre ses voisins, un dehors et un dedans qui ne se correspondent pas.
Elle ne voit ni le son, ni l'ombre des nuages, ni deux joueurs, ni un vrai iPad. Dans les écarts, l'eau et les passants font un bruit de 3 à 7 % : regarder l'image avant de conclure.
La tournée entière dure six minutes : la lancer en arrière-plan ; pendant le travail, ne nommer que les lieux touchés (une minute).

## 4. L'œil neuf, avant une grosse livraison

Qui a construit voit ce qu'il a voulu faire. Si l'outil propose des sous-agents, un second agent juge sans connaître le code (sinon : relire les planches en
dernier, sa liste de contrôle en main). On lui donne la demande de Guillaume mot pour mot, les planches, les références, et RIEN du code ni de nos
raisons. Consigne :

> Tu es le joueur qui a demandé ceci. Regarde ces planches. Donne au plus dix défauts, du plus gênant au moins gênant : où (planche, photo), ce qui
> cloche, pourquoi ça gênerait en jouant. Ne propose pas de code. Si une photo ne permet pas de juger, dis-le.

On vérifie chaque remarque en jeu avant de corriger : il peut se tromper. Une fois par lot, pas à chaque retouche.

## 5. Savoir si ça marche

À chaque livraison de chantier, deux chiffres dans le README du module : **les défauts que Guillaume a trouvés après coup** (huit pour la piscine et la
cathédrale) et **les résumés de contexte du lot** (viser deux au plus). Si le premier ne baisse pas au bout de trois chantiers, changer de méthode.
