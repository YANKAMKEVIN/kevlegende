#!/usr/bin/env bash
# Production des éléments peints du monde, sur le Mac (Codex).
# Usage : outils/monde/produire.sh DOSSIER_TRAVAIL
#   DOSSIER_TRAVAIL contient generer.sh, prompts/ (copiés depuis ce dossier) ; les images vont dans DOSSIER_TRAVAIL/out.
#   Les références de liste.txt sont des chemins du dépôt, converties une fois en PNG dans DOSSIER_TRAVAIL/refs.
#   Toutes les 12 images, les nouvelles sont converties en WebP dans outils/monde/brut/ puis commitées et poussées.
set -uo pipefail
DEPOT="$(cd "$(dirname "$0")/../.." && pwd)"
TRAVAIL="$(cd "$1" && pwd)"
BRANCHE="$(git -C "$DEPOT" rev-parse --abbrev-ref HEAD)"
mkdir -p "$TRAVAIL/prompts" "$TRAVAIL/refs" "$TRAVAIL/out" "$DEPOT/outils/monde/brut"
cp "$DEPOT"/outils/monde/prompts/*.txt "$TRAVAIL/prompts/"
cp "$DEPOT/outils/monde/generer.sh" "$TRAVAIL/generer.sh"; chmod +x "$TRAVAIL/generer.sh"

ref_png() { # chemin du dépôt -> PNG absolu
  local src="$DEPOT/$1" nom; nom="$(echo "$1" | tr '/' '_' | sed 's/\.[a-z]*$//').png"
  [[ -f "$TRAVAIL/refs/$nom" ]] || dwebp -quiet "$src" -o "$TRAVAIL/refs/$nom" 2>/dev/null || sips -s format png "$src" --out "$TRAVAIL/refs/$nom" >/dev/null
  echo "$TRAVAIL/refs/$nom"
}

publier() {
  local n=0
  for png in "$TRAVAIL"/out/*.png; do
    local id; id="$(basename "$png" .png)"
    grep -q "^$id\( \|$\)" "$DEPOT/outils/monde/liste.txt" || continue
    [[ -f "$DEPOT/outils/monde/brut/$id.webp" ]] && continue
    cwebp -quiet -q 92 -exact "$png" -o "$DEPOT/outils/monde/brut/$id.webp" && n=$((n+1))
  done
  [[ $n -eq 0 ]] && return
  git -C "$DEPOT" add outils/monde/brut
  git -C "$DEPOT" commit -q -m "Monde peint : $n images brutes de plus ($(ls "$DEPOT"/outils/monde/brut | wc -l | tr -d ' ') au total)"
  for i in 1 2 3 4; do
    git -C "$DEPOT" pull -q --no-rebase --no-edit origin "$BRANCHE" && git -C "$DEPOT" push -q origin "$BRANCHE" && break
    sleep $((i * 5))
  done
}

# Construit la file des commandes manquantes.
FILE="$TRAVAIL/file.txt"; : > "$FILE"
while read -r id reste; do
  [[ -z "$id" || -f "$TRAVAIL/out/$id.png" || -f "$DEPOT/outils/monde/brut/$id.webp" ]] && continue
  args=""
  set -- $reste
  while [[ $# -gt 0 ]]; do [[ "$1" == "-i" ]] && { args="$args -i $(ref_png "$2")"; shift 2; } || shift; done
  echo "$id$args" >> "$FILE"
done < "$DEPOT/outils/monde/liste.txt"
echo "$(wc -l < "$FILE" | tr -d ' ') images à produire"

# Par lots de 12 (3 en parallèle), publication après chaque lot.
split -l 12 "$FILE" "$TRAVAIL/lot_"
for lot in "$TRAVAIL"/lot_*; do
  xargs -P 3 -L 1 "$TRAVAIL/generer.sh" < "$lot"
  rm -f "$lot"
  publier
done
publier
echo "TERMINE $(ls "$DEPOT"/outils/monde/brut | wc -l | tr -d ' ') images dans outils/monde/brut"
