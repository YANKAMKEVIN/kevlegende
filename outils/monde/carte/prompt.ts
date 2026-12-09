// Prompt d'un décor de carte, tiré de ses données : lieu (commentaire d'en-tête du fichier de carte), ambiance,
// et légende des seules couleurs présentes dans son guide. Relire avant de générer : c'est un point de départ.
// Usage : npx vite-node outils/monde/carte/prompt.ts <id> [<id>…]   →   outils/monde/prompts/carte_<id>.txt
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compilerCarte } from '../../../src/core/world/map';
import { CARTES } from '../../../src/data/maps';
import { cadreGuide } from '../../../src/render/peint/decor';
import { natures } from './plan';
import { AMBIANCES, CIEL, FALAISE, ile, LEGENDE, VIDE } from './legende';

/** Première ligne de commentaire du fichier de la carte (« // Clairval, village natal… »). */
function entete(id: string): string {
  for (const acte of readdirSync('src/data/maps').filter((d) => d.startsWith('acte'))) {
    const f = join('src/data/maps', acte, `${id}.ts`);
    try {
      return readFileSync(f, 'utf8').split('\n')[0]!.replace(/^\/\/\s*/, '').trim();
    } catch {
      /* pas dans cet acte */
    }
  }
  return CARTES[id]!.nom;
}

export function prompt(id: string): string {
  const def = CARTES[id]!;
  const c = compilerCarte(def);
  const k = cadreGuide(c.largeur, c.hauteur);
  const ouvert = ile(def.ambiance);
  const lignes = [...natures(c).map((n) => LEGENDE[n] ?? LEGENDE.herbe!), ouvert ? CIEL : VIDE, ...(ouvert ? [FALAISE] : [])].map((e) => `- ${e.nom[0]!.toUpperCase()}${e.nom.slice(1)} : ${e.peindre}.`);
  const lieu = ouvert ? 'une île flottante au-dessus de la mer de nuages' : def.ambiance === 'grotte' ? 'un lieu souterrain' : 'une pièce intérieure';
  return [
    `DÉCOR DE CARTE ENTIÈRE : ${def.nom}. ${entete(id)} C'est ${lieu}, ${AMBIANCES[def.ambiance]}. Image au format ${k.W} × ${k.H}, vue de dessus de trois quarts (projection oblique frontale, sans point de fuite), comme le décor peint d'une carte de RPG 2D HD moderne.`,
    '',
    `L'image jointe est le PLAN EXACT de la carte, en aplats de couleur sur une grille de cases de ${k.px} px. Respecte la position et la forme de chaque zone au pixel près, mais peins-les de façon organique : aucune case, aucun bord en escalier, aucune grille visible.`,
    ...lignes,
    '',
    "N'ajoute AUCUN bâtiment, aucun meuble, aucun personnage, aucun animal, aucun objet, aucun coffre, aucun panneau : ils seront posés par-dessus. Les zones praticables doivent rester dégagées. Ombres teintées bleu-violet, lumière venant d'en haut à gauche, même main que les illustrations du jeu (gouache et aquarelle, pinceau net, aucun trait noir).",
    '',
  ].join('\n');
}

for (const id of process.argv.slice(2)) {
  if (id === 'clairval') continue; // prompt écrit à la main pour le pilote
  writeFileSync(`outils/monde/prompts/carte_${id}.txt`, prompt(id));
  console.log(`outils/monde/prompts/carte_${id}.txt`);
}
