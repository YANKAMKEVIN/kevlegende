#!/usr/bin/env bash
# Décors de carte : génère N candidats par carte avec Codex (sur le Mac), en JPEG dans carte/candidats/.
# Usage (depuis outils/monde) : ./carte/lot.sh 2 maison_ael mairie bois …
# Prérequis : guides (carte/guide.ts) et prompts (carte/prompt.ts) déjà commités.
set -uo pipefail
cd "$(dirname "$0")/.."
N="$1"; shift
mkdir -p carte/candidats
for ID in "$@"; do
  for V in $(seq 1 "$N"); do
    DEST="carte/candidats/carte_${ID}_v${V}.jpg"
    [[ -f "$DEST" ]] && continue
    if ./generer.sh "carte_$ID" -i "carte/guides/carte_$ID.png" || ./generer.sh "carte_$ID" -i "carte/guides/carte_$ID.png"; then
      sips -s format jpeg -s formatOptions 85 "out/carte_$ID.png" --out "$DEST" >/dev/null && echo "OK $DEST"
    else
      echo "ECHEC $ID v$V"
    fi
  done
done
