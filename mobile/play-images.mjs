// Images de la fiche Google Play, tirées des visuels peints du jeu :
//   icon.png (512 × 512, PNG 32 bits) et featureGraphic.jpg (1024 × 500, sans transparence).
// Lancer : npm run play:images   (les PNG produits sont versionnés dans fastlane/metadata)
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'fastlane/metadata/android/fr-FR/images');
mkdirSync(OUT, { recursive: true });

await sharp(join(ROOT, 'mobile/icone-512.png')).ensureAlpha().png({ palette: false, compressionLevel: 9 })
  .toFile(join(OUT, 'icon.png'));

// L'affiche du titre (1600 × 900) recadrée au format 2,048:1, Aël et le Fanal gardés dans le cadre.
const titre = sharp(join(ROOT, 'public/art/titre.webp'));
const { width = 1600 } = await titre.metadata();
const h = Math.round(width * 500 / 1024);
await titre.extract({ left: 0, top: 70, width, height: h }).resize(1024, 500).removeAlpha()
  .jpeg({ quality: 90, mozjpeg: true }).toFile(join(OUT, 'featureGraphic.jpg'));
console.log(`Images de la fiche écrites dans ${OUT}`);
