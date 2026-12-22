#!/bin/sh
# ─────────────────────────────────────────────────────────────────────────────
# hook-bancs.sh — LE FILET QUI MANQUAIT LE 2026-09-05.
# ─────────────────────────────────────────────────────────────────────────────
# Ce jour-là, DEUX bancs de contrôle étaient rouges depuis des jours sans que
# personne le sache : le §10 de CLAUDE.md annonçait « TOUS RELANCÉS » en en
# nommant huit sur vingt. Aucun des deux ne signalait un défaut de jeu — les
# deux étaient des bancs dont la règle avait vieilli sous une livraison plus
# récente. Mais tant qu'ils rougissaient pour leur propre raison, la règle
# qu'ils existent pour tenir n'était plus tenue par personne.
#
# ⚠️ UN BANC ROUGE N'EST PAS UNE DETTE QUI ATTEND : C'EST UNE PROTECTION QUI A
# DÉJÀ CESSÉ. D'où ce hook — appelé par le HARNAIS au démarrage d'une session,
# en plus de ce que l'agent relance lui-même (CLAUDE.md §2). Il se lance aussi à la
# main, une fois, en fin de livraison quand un module partagé a bougé.
#
# ⚠️ IL EST MUET QUAND TOUT EST VERT, et c'est délibéré : un filet qui parle à
# chaque session cesse d'être lu au bout de trois. Il ne parle que pour dire
# qu'une protection est tombée.
#
# ⚠️ QUATRE À LA FOIS (2026-12-22) : l'un après l'autre, les soixante prenaient 251 s
# pour une limite de 300 s (`timeout` de settings.json) — au-delà, le filet serait
# coupé sans rien dire. Le plancher est le plus long banc (`verify-skatepark`, 99 s).
# Le dossier partagé `tools/.cache` supporte les bancs simultanés : `loadFerme`
# (lib-canvas.mjs) y écrit par `rename`. `async: true` : il ne bloque JAMAIS un tour.
# ─────────────────────────────────────────────────────────────────────────────
cd "$(dirname "$0")/.." || exit 0
red=$(ls tools/verify-*.mjs 2>/dev/null \
  | xargs -P 4 -I{} sh -c 'node "$1" >/dev/null 2>&1 || basename "$1" .mjs' _ {} \
  | sort | tr '\n' ' ')
if [ -n "$red" ]; then
  printf '{"systemMessage":"BANCS ROUGES : %s— un banc rouge ne peut plus rien dire du defaut suivant (CLAUDE.md 10)."}\n' "$red"
fi
exit 0
