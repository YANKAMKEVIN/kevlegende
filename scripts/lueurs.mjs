// Lueurs du HUD d'exploration peintes une fois pour toutes en images (src/ui/lueur/*.webp).
//
// Pourquoi des images : sur l'émulateur Android de la CI (rendu logiciel SwiftShader), peindre
// ces dégradés CSS au-dessus du canvas au lancement de la partie fait planter qemu (essais en CI :
// sans les dégradés du HUD le parcours passe, avec n'importe quelle moitié d'entre eux il plante).
// Une image fixe ne demande au GPU qu'une simple texture. Le dessin reste celui des dégradés
// d'origine : Chromium les peint ici, à trois fois la taille CSS, et sharp les enregistre en WebP.
//
// Régénérer (changement voulu du dessin) : PW_CHROMIUM=/chemin/vers/chrome node scripts/lueurs.mjs
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const ECHELLE = 3;
/** nom → taille CSS de référence (l'image est étirée à 100 % × 100 % de sa boîte) et dégradés. */
const LUEURS = {
  'hud-voile': [400, 150, 'radial-gradient(70% 80% at 25% 0%, rgba(250, 244, 246, 0.95), rgba(250, 244, 246, 0)), linear-gradient(180deg, rgba(246, 238, 242, 0.92), rgba(246, 238, 242, 0.7) 45%, rgba(246, 238, 242, 0))'],
  'hud-consigne': [470, 150, 'radial-gradient(38% 55% at 84% 38%, rgba(255, 232, 176, 0.4), rgba(255, 232, 176, 0)), radial-gradient(closest-side at 48% 50%, rgba(255, 241, 204, 0.97), rgba(255, 237, 194, 0.94) 50%, rgba(255, 231, 178, 0.66) 72%, rgba(255, 226, 166, 0.24) 89%, rgba(255, 224, 160, 0))'],
  grain: [24, 24, 'radial-gradient(closest-side, #fff6d6, #ffd06a 45%, rgba(255, 200, 90, 0.35) 75%, rgba(255, 190, 80, 0))'],
  anneau: [160, 160, 'radial-gradient(closest-side, rgba(40, 30, 60, 0.26), rgba(40, 30, 60, 0.16) 55%, rgba(255, 226, 150, 0.88) 71%, rgba(255, 236, 180, 0.32) 84%, rgba(255, 236, 180, 0))'],
  'anneau-guide': [160, 160, 'radial-gradient(closest-side, rgba(40, 30, 60, 0.3), rgba(40, 30, 60, 0.2) 55%, rgba(255, 220, 130, 1) 71%, rgba(255, 230, 160, 0.5) 84%, rgba(255, 236, 180, 0))'],
  'anneau-coeur': [48, 48, 'radial-gradient(closest-side, #fff8e0, #ffd98a 42%, rgba(255, 200, 100, 0))'],
  'halo-a': [110, 120, 'radial-gradient(closest-side, rgba(255, 246, 214, 1), rgba(255, 228, 156, 0.95) 45%, rgba(255, 216, 134, 0.75) 68%, rgba(255, 200, 110, 0))'],
};

const navigateur = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await navigateur.newPage({ deviceScaleFactor: ECHELLE, viewport: { width: 600, height: 400 } });
for (const [nom, [l, h, fond]] of Object.entries(LUEURS)) {
  await page.setContent(`<body style="margin:0;background:transparent"><div style="width:${l}px;height:${h}px;background:${fond}"></div></body>`);
  const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: l, height: h } });
  const sortie = new URL(`../src/ui/lueur/${nom}.webp`, import.meta.url).pathname;
  await sharp(png).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(sortie);
  console.log(`${nom}.webp : ${l * ECHELLE} × ${h * ECHELLE} px`);
}
await navigateur.close();
