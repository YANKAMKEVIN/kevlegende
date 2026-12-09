// Guide de disposition d'une carte peinte : la grille de la carte en aplats de couleur, à joindre au prompt
// (outils/monde/prompts/carte_<id>.txt, écrit par prompt.ts). L'image peinte doit suivre ce plan case pour case.
// Usage : npx vite-node outils/monde/carte/guide.ts <id> [<id>…]   →   outils/monde/carte/guides/carte_<id>.png
// Format : 1536 × 1024 ou 1024 × 1536 (cadreGuide) ; la carte, en cases entières, est centrée, avec MARGE_BAS
// rangées en plus pour la roche qui pend sous l'île. Le reste est du ciel (île) ou du noir (grotte, intérieur).
import { ecrireGuide } from './plan';

for (const id of process.argv.slice(2)) await ecrireGuide(id);
