// Guide de disposition d'une carte peinte : la grille de la carte en aplats de couleur, à joindre
// au prompt (outils/monde/prompts/carte_<id>.txt, avec outils/monde/generer.sh carte_<id> -i carte/guides/carte_<id>.png). L'image peinte doit suivre ce plan case pour case.
// Usage : npx vite-node outils/monde/carte/guide.ts <id>   →   outils/monde/carte/guides/carte_<id>.png
// Format : 1536 × 1024 (format de l'outil d'image) ; la carte, cases de PX pixels, est centrée,
// avec MARGE_BAS rangées en plus pour la roche qui pend sous l'île. Le reste est du ciel.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { compilerCarte } from '../../../src/core/world/map';
import { TILES } from '../../../src/core/world/tiles';
import { CARTES } from '../../../src/data/maps';
import { MARGE_BAS } from '../../../src/render/maplayer';
import { cadreGuide } from '../../../src/render/peint/decor';

/** Couleur d'aplat de chaque nature de case (lisible par le modèle d'image, pas une palette de jeu). */
const COULEURS: Record<string, [number, number, number]> = {
  ciel: [214, 232, 246], herbe: [126, 180, 88], fleurs: [196, 214, 96], herbe_haute: [78, 140, 60], chemin: [204, 164, 104],
  pave: [176, 170, 160], arbre: [36, 86, 52], eau: [52, 140, 200], pont: [140, 90, 50], quai: [120, 90, 60], roche: [120, 116, 110],
  buisson: [60, 120, 60], sable: [232, 210, 150], plancher: [180, 130, 80], mur: [90, 70, 60],
};
const FALAISE: [number, number, number] = [150, 120, 95];

const id = process.argv[2];
const def = id ? CARTES[id] : undefined;
if (!def) throw new Error(`Carte inconnue : ${id}`);
const c = compilerCarte(def);
const k = cadreGuide(c.largeur, c.hauteur);
const px = Buffer.alloc(k.W * k.H * 3);
const poser = (x0: number, y0: number, w: number, h: number, col: [number, number, number]) => {
  for (let y = Math.max(0, y0); y < Math.min(k.H, y0 + h); y++)
    for (let x = Math.max(0, x0); x < Math.min(k.W, x0 + w); x++) px.set(col, (y * k.W + x) * 3);
};
poser(0, 0, k.W, k.H, COULEURS.ciel!);
const nature = (x: number, y: number) => TILES[c.grille[y]?.[x] ?? 'o']?.id ?? 'ciel';
for (let y = 0; y < c.hauteur + MARGE_BAS; y++)
  for (let x = 0; x < c.largeur; x++) {
    const nat = nature(x, y);
    let col = nat === 'ciel' ? undefined : (COULEURS[nat] ?? COULEURS.herbe!);
    // Roche sous le bord de l'île : jusqu'à MARGE_BAS cases sous la dernière case de terre.
    if (!col) for (let d = 1; d <= MARGE_BAS && !col; d++) if (nature(x, y - d) !== 'ciel') col = FALAISE;
    if (col) poser(k.x0 + x * k.px, k.y0 + y * k.px, k.px, k.px, col);
  }
mkdirSync('outils/monde/carte/guides', { recursive: true });
const sortie = `outils/monde/carte/guides/carte_${id}.png`;
await sharp(px, { raw: { width: k.W, height: k.H, channels: 3 } }).png().toFile(sortie);
console.log(`${sortie} : carte ${c.largeur} × ${c.hauteur} cases de ${k.px} px, origine (${k.x0}, ${k.y0})`);
