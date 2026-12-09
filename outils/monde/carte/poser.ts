// Pose le décor peint d'une carte dans le jeu : recadre l'image produite d'après le guide
// (zone de la carte, MARGE_BAS rangées comprises), à sa résolution d'origine (sans agrandir), l'écrit en WebP dans public/monde et met le catalogue à jour.
// Usage : npx vite-node outils/monde/carte/poser.ts <id> <image.png>
import { readdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { CARTES } from '../../../src/data/maps';
import { compilerCarte } from '../../../src/core/world/map';
import { MARGE_BAS } from '../../../src/render/maplayer';
import { cadreGuide, idDecor } from '../../../src/render/peint/decor';
// @ts-expect-error module JavaScript sans types
import { BUDGET } from '../../../scripts/budget.mjs';


const [id, source] = process.argv.slice(2);
const def = id ? CARTES[id] : undefined;
if (!def || !source) throw new Error('Usage : poser.ts <id> <image.png>');
const c = compilerCarte(def);
const k = cadreGuide(c.largeur, c.hauteur, MARGE_BAS);
const img = sharp(source);
const { width = 0, height = 0 } = await img.metadata();
// L'outil d'image peut rendre un autre format que le guide : on ramène l'image au format du guide.
const base = await img.resize(k.W, k.H, { fit: 'fill' }).toBuffer();
const sortie = `public/monde/${idDecor(id!)}.webp`;
const recadre = await sharp(base).extract({ left: k.x0, top: k.y0, width: c.largeur * k.px, height: (c.hauteur + MARGE_BAS) * k.px }).toBuffer();
// Qualité WebP la plus haute qui tient dans le budget d'une image (scripts/check-budget.mjs), marge de 5 %.
let qualite = 88;
let webp = await sharp(recadre).webp({ quality: qualite }).toBuffer();
while (webp.length > BUDGET.image * 0.95 && qualite > 60) webp = await sharp(recadre).webp({ quality: (qualite -= 4) }).toBuffer();
writeFileSync(sortie, webp);
const ids = readdirSync('public/monde').filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort();
writeFileSync('src/render/peint/catalogue.ts', `// Éléments peints présents dans public/monde (écrit par outils/monde/traiter.py ; un test vérifie la liste).\nexport const MONDE: ReadonlySet<string> = new Set<string>([\n${ids.map((i) => `  '${i}',`).join('\n')}\n]);\n`);
console.log(`${sortie} (source ${width} × ${height}, WebP qualité ${qualite}, ${Math.round(webp.length / 1024)} Ko)`);
