// Pose le décor peint d'une carte dans le jeu : recadre l'image produite d'après le guide
// (zone de la carte, MARGE_BAS rangées comprises), l'écrit en WebP dans public/monde et met le catalogue à jour.
// Usage : npx vite-node outils/monde/carte/poser.ts <id> <image.png>
import { readdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { CARTES } from '../../../src/data/maps';
import { compilerCarte } from '../../../src/core/world/map';
import { MARGE_BAS } from '../../../src/render/maplayer';
import { cadreGuide, GUIDE_H, GUIDE_W, idDecor } from '../../../src/render/peint/decor';

/** Pixels par case dans l'image du jeu [D] : net sur un téléphone (case affichée jusqu'à 64 px CSS × 2). */
const PX_JEU = 48;

const [id, source] = process.argv.slice(2);
const def = id ? CARTES[id] : undefined;
if (!def || !source) throw new Error('Usage : poser.ts <id> <image.png>');
const c = compilerCarte(def);
const k = cadreGuide(c.largeur, c.hauteur, MARGE_BAS);
const img = sharp(source);
const { width = 0, height = 0 } = await img.metadata();
// L'outil d'image peut rendre un autre format que le guide : on ramène l'image au format du guide.
const base = await img.resize(GUIDE_W, GUIDE_H, { fit: 'fill' }).toBuffer();
const sortie = `public/monde/${idDecor(id!)}.webp`;
await sharp(base)
  .extract({ left: k.x0, top: k.y0, width: c.largeur * k.px, height: (c.hauteur + MARGE_BAS) * k.px })
  .resize(c.largeur * PX_JEU, (c.hauteur + MARGE_BAS) * PX_JEU)
  .webp({ quality: 88 })
  .toFile(sortie);
const ids = readdirSync('public/monde').filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort();
writeFileSync('src/render/peint/catalogue.ts', `// Éléments peints présents dans public/monde (écrit par outils/monde/traiter.py ; un test vérifie la liste).\nexport const MONDE: ReadonlySet<string> = new Set<string>([\n${ids.map((i) => `  '${i}',`).join('\n')}\n]);\n`);
console.log(`${sortie} (source ${width} × ${height})`);
