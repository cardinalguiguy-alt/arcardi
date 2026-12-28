#!/bin/sh
# hdv-essai.sh — un essai rapide d'un décor du nouvel hôtel de ville (2026-12-28). Usage : sh tools/hdv-essai.sh <dossier> <décor[:tout]> [finesse 14] [échantillons 24] [jour,nuit]
D=$1; /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender/hdv.py -- "$D" "${3:-14}" "${4:-24}" "$2" "${5:-jour}" > "$D/log-${2%%:*}.txt" 2>&1; grep -n "Error\|File \"\|OBJETS\|PIÈCE" "$D/log-${2%%:*}.txt" | tail -12
python3 - "$D" <<'P'
import glob, os, sys
from PIL import Image
for f in glob.glob(sys.argv[1] + "/tout-*.png"):
    i = Image.open(f).convert("RGBA"); b = Image.new("RGBA", i.size, (20, 16, 18, 255)); b.alpha_composite(i); b.convert("RGB").save(f.replace("tout-", "vu-"))
P
