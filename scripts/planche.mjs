// Planche de validation (recette Pokemake, ingrédient 15) : une capture de chaque lieu de l'aventure,
// au format d'un téléphone en paysage, prise pendant que le bot joue le jeu construit.
// Usage : npm run build && npm run planche   →   build/planche/<nn>-<carte>.png et build/planche/planche.webp
// Variables : PORT (4174 par défaut), PW_CHROMIUM (navigateur à utiliser), PLANCHE_MAX (nombre de lieux, pour essayer).
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const port = Number(process.env.PORT || 4174);
const max = Number(process.env.PLANCHE_MAX || Infinity);
const sortie = 'build/planche';
const ECRAN = { width: 915, height: 412 }; // Pixel 7 en paysage, comme les parcours Playwright.

rmSync(sortie, { recursive: true, force: true });
mkdirSync(sortie, { recursive: true });

const serveur = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore' });
const url = `http://localhost:${port}/`;
for (let i = 0; i < 100; i++) {
  try {
    if ((await fetch(url)).ok) break;
  } catch {
    await new Promise((r) => setTimeout(r, 200));
  }
}

const navigateur = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const captures = [];
try {
  const page = await navigateur.newPage({ viewport: ECRAN, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(1500);
  const prendre = async (nom) => {
    const f = join(sortie, `${String(captures.length).padStart(2, '0')}-${nom}.png`);
    await page.screenshot({ path: f });
    captures.push({ f, nom });
    console.log(`  ${captures.length} · ${nom}`);
  };
  await prendre('titre');
  await page.getByTestId('principal').click();
  await page.waitForTimeout(1800);
  const etat = () => page.evaluate(() => window.__kevlegende.etat());
  const vus = new Set([(await etat()).carte]);
  await prendre((await etat()).carte);
  const n = await page.evaluate(() => window.__kevlegende.etapesBot);
  for (let k = 0; k < n && captures.length - 1 < max; k++) {
    await page.evaluate((k) => window.__kevlegende.bot(k + 1, k), k);
    const carte = (await etat()).carte;
    if (vus.has(carte)) continue;
    vus.add(carte);
    await page.waitForTimeout(1500); // fondu d'arrivée et images peintes
    await prendre(carte);
  }
  if (erreurs.length) console.warn(`Erreurs de la page :\n${erreurs.join('\n')}`);
} finally {
  await navigateur.close();
  serveur.kill();
}

// Planche : vignettes à mi-taille, 4 par ligne, nom du lieu en légende.
const W = Math.round(ECRAN.width / 2);
const H = Math.round(ECRAN.height / 2);
const L = 22;
const cols = 4;
const lignes = Math.ceil(captures.length / cols);
const legende = (t) => Buffer.from(`<svg width="${W}" height="${L}"><rect width="100%" height="100%" fill="#1d2433"/><text x="8" y="16" font-family="sans-serif" font-size="13" fill="#f3e9d2">${t}</text></svg>`);
const pieces = [];
for (const [i, c] of captures.entries()) {
  const x = (i % cols) * W;
  const y = Math.floor(i / cols) * (H + L);
  pieces.push({ input: await sharp(c.f).resize(W, H).toBuffer(), left: x, top: y });
  pieces.push({ input: legende(`${i} · ${c.nom}`), left: x, top: y + H });
}
await sharp({ create: { width: W * cols, height: lignes * (H + L), channels: 3, background: '#1d2433' } })
  .composite(pieces)
  .webp({ quality: 82 })
  .toFile(join(sortie, 'planche.webp'));
console.log(`Planche : ${join(sortie, 'planche.webp')} (${captures.length} captures)`);
