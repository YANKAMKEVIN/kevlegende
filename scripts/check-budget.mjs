// Garde-fou de performance mobile (recette Pokemake, ingrédient 14) : le jeu reste léger.
// Sans argument : vérifie les images sources (public/ et src/). Avec --dist : vérifie aussi le jeu construit.
// Budgets [D] du 2026-12-09, avec de la marge sur l'existant (image la plus lourde 255 Ko, jeu 22 Mo, code 456 Ko).
import { readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import sharp from 'sharp';
import { BUDGET } from './budget.mjs';


const IMAGES = ['.webp', '.png', '.jpg', '.jpeg', '.gif', '.avif', '.svg'];
const fichiers = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? fichiers(join(dir, e.name)) : [join(dir, e.name)]));
const ko = (n) => `${Math.round(n / 1024)} Ko`;

const erreurs = [];
for (const racine of ['public', 'src']) {
  for (const f of fichiers(racine)) {
    const ext = extname(f).toLowerCase();
    if (!IMAGES.includes(ext)) continue;
    if (!BUDGET.formats.includes(ext)) erreurs.push(`${f} : format ${ext} (convertir en WebP)`);
    const poids = statSync(f).size;
    if (poids > BUDGET.image) erreurs.push(`${f} : ${ko(poids)} > ${ko(BUDGET.image)}`);
    if (ext !== '.svg') {
      const { width = 0, height = 0 } = await sharp(f).metadata();
      if (Math.max(width, height) > BUDGET.cote) erreurs.push(`${f} : ${width} × ${height} px > ${BUDGET.cote} px`);
    }
  }
}

if (process.argv.includes('--dist')) {
  const tout = fichiers('dist');
  const total = tout.reduce((s, f) => s + statSync(f).size, 0);
  const js = tout.filter((f) => f.endsWith('.js')).reduce((s, f) => s + statSync(f).size, 0);
  if (total > BUDGET.dist) erreurs.push(`dist : ${ko(total)} > ${ko(BUDGET.dist)}`);
  if (js > BUDGET.js) erreurs.push(`code JavaScript : ${ko(js)} > ${ko(BUDGET.js)}`);
  console.log(`Jeu construit : ${(total / 1024 / 1024).toFixed(1)} Mo, dont ${ko(js)} de code.`);
}

if (erreurs.length) {
  console.error(`Budget de performance dépassé :\n${erreurs.join('\n')}`);
  process.exit(1);
}
console.log('Budget de performance : OK');
