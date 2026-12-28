#!/bin/zsh
# crypte-vues.sh — LES VUES DE JOUR DE LA CRYPTE QUI MANQUENT ENCORE (2026-12-28)
#   zsh tools/crypte-vues.sh [dossier de travail]      deux minutes par vue ; relancé, il reprend où il en était
# Calcule ce qui n'est pas dans public/town/nef/, convertit après CHAQUE vue, puis contrôle. Ne touche à rien d'autre, n'ouvre pas la crypte (`AJOUTS.nefCrypte`, FermeGame.js).
# ⚠️ Le Mac branché (il s'arrête à 15 % de batterie), et aucun autre calcul de Blender en même temps : à deux, la carte graphique manque de mémoire et Blender quitte.
cd "${0:A:h}/.."; D=${1:-${TMPDIR:-/tmp}/arcardi-crypte}; B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; mkdir -p $D
pgrep -f "Blender -b" >/dev/null && { echo "Blender calcule déjà : attendre qu'il ait fini."; exit 1; }
[ -f $D/cuve.png ] || python3 tools/blender/crypte_reliefs.py $D || exit 1
node --no-warnings tools/crypte-plan.mjs $D || exit 1
for i in {0..24}; do
  [ -f public/town/nef/cr-oeil-$i-jour.webp ] && continue
  b=$(pmset -g batt); n=$(echo $b | grep -o '[0-9]*%' | head -1 | tr -d %); if echo $b | grep -q "Battery Power" && [ "$n" -le 15 ]; then echo "Batterie à $n % : arrêt, tout ce qui est fait est gardé."; exit 1; fi
  echo "vue $i…"; $B -b -P tools/blender/crypte.py -- $D jour 4096 22 yeux:$i > $D/vue-$i.log 2>&1; [ -f $D/pano-y$i-jour.png ] || { echo "vue $i ratée : $D/vue-$i.log"; exit 1; }
  python3 tools/build-crypte.py $D vues || exit 1
done
node --no-warnings tools/verify-crypte.mjs | tail -3
