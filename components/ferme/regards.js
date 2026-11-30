/* =============================================================================
   regards.js — ON SE REGARDE (2026-11-22), PUR.
   -----------------------------------------------------------------------------
   Guillaume, en me laissant la main : « tu peux aussi ajouter des améliorations sociales ». Le plus simple des gestes sociaux manquait :
   deux joueurs arrêtés côte à côte pour parler restaient chacun tourné où ses pieds l'avaient laissé, comme deux inconnus à un arrêt de
   bus. Ici, chacun se tourne vers l'autre — et le monde aussi :
   · ON SE FAIT FACE : un joueur arrêté depuis un instant (`IDLE_MS`) près d'un autre personnage arrêté (`TALK_R` cases) se tourne vers
     lui ; l'autre en fait autant. Deux amis qui s'arrêtent ensemble se retrouvent face à face.
   · ON REGARDE CELUI QUI PARLE : quand un joueur écrit au chat, ceux qui sont arrêtés autour (`CHAT_R` cases) se tournent vers lui le
     temps de la phrase (`CHAT_MS`) — on voit à qui l'on parle.
   · LES HABITANTS LÈVENT LES YEUX : un habitant arrêté suit du regard le joueur qui passe près de lui (`SEE_R`), et deux habitants
     arrêtés l'un près de l'autre se font face (`PAIR_R`).
   ⚠️ CE QUI N'EST PAS TOUCHÉ : rien ne change pour qui bouge, travaille (outil, pêche, fouille, halage), est assis, monté, au patin, en
   pose (le lancer d'un bouliste) — `busy`. ET RIEN NE CONTREDIT UN GESTE : un personnage qui se tourne EXPRÈS à l'arrêt (sa direction
   change sans qu'il ait bougé) garde la sienne jusqu'à son prochain pas (`manual`) — on ne tourne pas le joueur qui vise un champ.
   ⚠️ Seule la direction DESSINÉE change (FermeGame.js, `drawCharacter`) ; la position, la direction du jeu (celle des outils, des
   interactions) et le réseau ne bougent pas : chacun calcule les regards de ce qu'il voit (§3, rien ne circule).
   Désactivable : menu dev, « Ajouts de la nuit du 21 novembre » (`AJOUTS.regards`, FermeGame.js). Banc : `tools/verify-regards.mjs`.
   ========================================================================== */

export const REGARDS = {
  IDLE_MS: 1100,   // arrêté depuis au moins ça avant de se tourner (passer à côté de quelqu'un ne fait pas pivoter)
  TALK_R: 2.4,     // cases : deux joueurs qui se parlent
  SEE_R: 2.6,      // cases : un habitant voit passer un joueur
  PAIR_R: 1.6,     // cases : deux habitants qui bavardent
  CHAT_R: 5,       // cases : on se tourne vers qui écrit au chat…
  CHAT_MS: 4500,   // … le temps de lire sa phrase
  FRESH_MS: 300,   // un personnage non redessiné depuis ça n'est plus là (il est hors de la vue, ou parti)
  HOLD_MS: 1200,   // un regard tient au moins ça avant de changer de cible (pas de va-et-vient entre deux voisins)
};

/* La direction de A vers B (0 face, 1 dos, 2 profil gauche, 3 profil droit — celles de `p.dir`), ou null s'ils sont confondus. L'axe
   dominant l'emporte ; à l'oblique, le profil (on se voit mieux de profil que de dos). */
export function dirToward(ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  if (dx * dx + dy * dy < 0.09) return null;
  if (Math.abs(dx) * 1.15 >= Math.abs(dy)) return dx > 0 ? 3 : 2;
  return dy > 0 ? 0 : 1;
}

/* Le registre d'une carte : chaque personnage dessiné s'y déclare à chaque image (`see`), et demande qui regarder (`lookDir`). */
export function makeRegards() {
  const reg = new Map();      // id → { x, y, dir, moving, isPlayer, name, busy, zone, seen, idleSince, stopDir, manual, target, since }
  const spoke = new Map();    // nom → instant où il a écrit au chat
  const dist2 = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
  return {
    /* `info` : { x, y (cases), dir, moving, isPlayer, name, busy, zone } ; `now` en ms (horloge locale : seules des durées comptent). */
    see(id, info, now) {
      let e = reg.get(id);
      if (!e) { e = { idleSince: null, stopDir: info.dir, manual: false, target: null, since: 0 }; reg.set(id, e); }
      e.x = info.x; e.y = info.y; e.isPlayer = !!info.isPlayer; e.name = info.name; e.busy = !!info.busy; e.zone = info.zone; e.seen = now;
      if (info.moving || info.busy) { e.idleSince = null; e.manual = false; e.target = null; e.stopDir = info.dir; }
      else if (e.idleSince == null) { e.idleSince = now; e.stopDir = info.dir; }
      else if (info.dir !== e.stopDir) e.manual = true;       // il s'est tourné exprès : on le laisse
      e.dir = info.dir; e.moving = !!info.moving;
    },
    /* Quelqu'un a écrit au chat (`name` : le nom affiché, celui de `addChat`). */
    spoke(name, now) { if (name) spoke.set(name, now); },
    /* La direction à DESSINER pour `id` à l'instant `now`, ou null (la sienne). */
    lookDir(id, now) {
      const R = REGARDS, e = reg.get(id);
      if (!e || e.busy || e.manual || e.moving || e.idleSince == null || now - e.idleSince < R.IDLE_MS) return null;
      const live = (o) => o && o !== e && now - o.seen <= R.FRESH_MS && o.zone === e.zone;
      const idle = (o) => !o.moving && !o.busy && o.idleSince != null && now - o.idleSince >= R.IDLE_MS;
      let best = null, bestD = Infinity, bestChat = null, bestChatT = -1;
      for (const [oid, o] of reg) {
        if (!live(o)) continue;
        const d = dist2(e, o);
        // celui qui vient d'écrire au chat, s'il est assez près — le plus récent l'emporte
        if (o.isPlayer && o.name && d <= R.CHAT_R * R.CHAT_R) {
          const t = spoke.get(o.name);
          if (t != null && now - t <= R.CHAT_MS && t > bestChatT) { bestChat = oid; bestChatT = t; }
        }
        let ok = false;
        if (e.isPlayer) ok = idle(o) && d <= R.TALK_R * R.TALK_R;                                  // deux arrêtés qui se parlent
        else if (o.isPlayer) ok = d <= R.SEE_R * R.SEE_R;                                         // l'habitant suit le joueur des yeux
        else ok = idle(o) && d <= R.PAIR_R * R.PAIR_R;                                            // deux habitants qui bavardent
        if (!ok) continue;
        // un habitant préfère toujours un joueur à un autre habitant
        const dd = d - (!e.isPlayer && o.isPlayer ? 100 : 0);
        if (dd < bestD) { bestD = dd; best = oid; }
      }
      let pick = bestChat || best;
      // un regard tient un moment avant de changer de cible (sauf pour celui qui parle : on se tourne vers lui tout de suite)
      if (e.target && e.target !== pick && !bestChat && now - e.since < R.HOLD_MS && live(reg.get(e.target))) pick = e.target;
      if (pick !== e.target) { e.target = pick; e.since = now; }
      if (!pick) return null;
      const o = reg.get(pick);
      return dirToward(e.x, e.y, o.x, o.y);
    },
    /* Oublie ceux qu'on n'a pas vus depuis longtemps (appelé de temps en temps). */
    prune(now) { for (const [k, o] of reg) if (now - o.seen > 5000) reg.delete(k); for (const [k, t] of spoke) if (now - t > 60000) spoke.delete(k); },
    size: () => reg.size,
    /* Les JOUEURS visibles de la carte `zone`, à l'instant `now` (le parapluie pour deux s'en sert) : [{ id, x, y, busy }]. */
    players(now, zone) { const out = []; for (const [k, o] of reg) if (o.isPlayer && o.zone === zone && now - o.seen <= REGARDS.FRESH_MS) out.push({ id: k, x: o.x, y: o.y, busy: o.busy }); return out; },
    dump: () => [...reg.entries()].map(([k, o]) => ({ id: k, x: +o.x.toFixed(2), y: +o.y.toFixed(2), dir: o.dir, moving: o.moving, busy: o.busy, manual: o.manual, idle: o.idleSince, pl: o.isPlayer, zone: o.zone, seen: Math.round(o.seen) })),   // le harnais
  };
}
