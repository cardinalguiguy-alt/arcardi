# Les sources de l'orgue (2026-12-25)

Onze fichiers de **Tobis Notenarchiv** : BWV 525 (deux copies de chaque mouvement), 526, 577, 578. La musique est de J.-S. Bach (domaine public) ; ces gravures sont
sous licence **CC BY-NC-SA 4.0**. Quelle: www.tobis-notenarchiv.de

- La mention de la source est affichée au bas du cahier de l'orgue. Elle doit y rester.
- **`bwv849b.ly`** (la fugue en ut dièse mineur) n'est pas de lui : partition en texte de **Mutopia** (D. Castellone, d'après Breitkopf 1866, référence Mutopia-2006/07/02-596),
  **domaine public**, sans aucune condition.
- ⚠️ **Pas d'usage commercial** : si Arcardi devient payant un jour, ces huit pièces se remplacent.

`python3 tools/build-orgue-bach.py` les convertit en `components/ferme/orguePiecesBach.js` ; ses décisions (fautes corrigées, notes douteuses) sont en tête du script.
