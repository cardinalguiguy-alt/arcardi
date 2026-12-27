/* =============================================================================
   mairie.js — L'HÔTEL DE VILLE, DEDANS : SON PLAN (2026-12-27, lot 1, EN COURS : le jeu ne le lit pas encore)
   -----------------------------------------------------------------------------
   Pur : aucun dessin, aucun réseau. Le même plan sert à Blender (`tools/mairie-plan.mjs` → `tools/blender/mairie.py`), et servira à la collision et au jeu.
   REPÈRE : celui de la cathédrale (`nef.js`) : une case = 16 px d'art, x vers l'est, y vers le sud (vers nous), z vers le haut ; un point se voit en (x, y − z).
   LE PARTI : la façade porte un lanterneau vert au milieu du toit ; dessous, il y a donc une ROTONDE, d'après celle de l'hôtel de ville de Dublin : huit colonnes cannelées, comme les huit pans du lanterneau,
   en cercle, un couloir rond derrière elles, une coupole à caissons percée d'un oculus. Au centre, la ville en miniature. On entre par le sud, comme sur la façade.
   La fiche, les références et ce qui reste : `docs/chantiers/mairie.md`.
   ========================================================================== */
export const W = 44, H = 34, HALL = { x: 22, y: 20, r: 9, rc: 6.3 };
/* Les hauteurs : les lambris, le haut des colonnes, l'entablement, le plafond du couloir rond, la naissance de la coupole, son oculus. */
export const Z = { lambris: 2.6, colonne: 7.3, entable: 8.2, mur: 7.7, coupole: 9.6, oculus: 1.7, coupe: 1.05 };
/* Huit colonnes ; aucune dans les quatre axes, où sont les portes. L'angle : 0 à l'est, un quart de tour au nord. ⚠️ Douze, comme à Dublin, cachaient le comptoir et le tableau ; et
   l'anneau qu'elles portent couvre, vu du dessus, ce qui est plus haut que 4 cases sur le mur du nord : on n'y accroche rien d'utile. */
export const COLONNES = Array.from({ length: 8 }, (_, i) => { const a = (22.5 + 45 * i) * Math.PI / 180; return { a, x: HALL.x + HALL.rc * Math.cos(a), y: HALL.y - HALL.rc * Math.sin(a), r: 0.5, sud: Math.sin(a) < 0 }; });
export const PORTES = [{ id: "mariages", a: Math.PI, l: 3.2 }, { id: "maire", a: Math.PI / 2, l: 3.2 }, { id: "plans", a: 0, l: 3.2 }, { id: "sortie", a: -Math.PI / 2, l: 3.6 }];
/* La maquette : toute Valley Town (224 cases sur 168) au quarantième. `versMaquette` dira où planter le drapeau d'un joueur. */
export const MAQUETTE = { x: HALL.x, y: HALL.y, l: 5.6, p: 4.2, z: 1.12, ech: 1 / 40 };
export const versMaquette = (tx, ty) => [MAQUETTE.x - MAQUETTE.l / 2 + tx * MAQUETTE.ech, MAQUETTE.y - MAQUETTE.p / 2 + ty * MAQUETTE.ech];
/* Le comptoir de Léonie suit le mur rond, au nord-est ; le tableau des cours lui fait pendant au nord-ouest, la pendule que l'huissier remonte est à côté d'elle. */
export const COMPTOIR = { r0: 7.15, r1: 7.85, a0: 43 * Math.PI / 180, a1: 67 * Math.PI / 180, z: 1.4 }, TABLEAU = { a: 119.5 * Math.PI / 180, l: 2.9, z0: 1.3, z1: 3.6 }, PENDULE = { a: 38 * Math.PI / 180 };
