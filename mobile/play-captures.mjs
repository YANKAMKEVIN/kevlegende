// Captures d'écran téléphone pour la fiche Google Play (1080 × 1920, 9:16), prises dans le vrai jeu.
// Usage : npm run build && node mobile/play-captures.mjs
// Écrit fastlane/metadata/android/fr-FR/images/phoneScreenshots/1.png … 4.png.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const PORT = Number(process.env.PORT || 4179);
const SORTIE = new URL('../fastlane/metadata/android/fr-FR/images/phoneScreenshots/', import.meta.url).pathname;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const serveur = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
try {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://localhost:${PORT}`)).ok) break; } catch { /* pas encore prêt */ }
    await pause(500);
  }
  mkdirSync(SORTIE, { recursive: true });
  const nav = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const ouvrir = () => nav.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  let p = await ouvrir();
  const etat = () => p.evaluate(() => window.__kevlegende.etat());
  const photo = async (n) => { await pause(900); await p.screenshot({ path: `${SORTIE}${n}.png` }); };

  await p.goto(`http://localhost:${PORT}/`);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForSelector('[data-testid=principal]');
  await photo(1);

  // Nouvelle partie : on avance les dialogues d'ouverture jusqu'à la marche libre.
  // Chaque partie dans un contexte neuf : la sauvegarde d'une partie précédente ne revient pas.
  const nouvellePartie = async () => {
    await p.close();
    p = await ouvrir();
    await p.goto(`http://localhost:${PORT}/`);
    await p.getByTestId('principal').click();
    for (let i = 0; i < 120; i++) {
      const s = await etat();
      if (s.mode === 'exploration' && s.attente === null) break;
      if (await p.locator('.carton:not(.cache)').isVisible()) await p.locator('.carton').click();
      else if (await p.locator('.choix-btn').first().isVisible()) await p.locator('.choix-btn').first().click();
      else if (await p.locator('.dialogue-boite').isVisible()) await p.locator('.dialogue-boite').click();
      await pause(150);
    }
  };

  // Plus loin dans l'aventure : le bot joue, puis on attend que les bandeaux d'arrivée s'effacent.
  const explorer = async (etapes, n) => {
    await nouvellePartie();
    await p.evaluate((k) => window.__kevlegende.bot(k), etapes);
    for (let i = 0; i < 60; i++) {
      const s = await etat();
      if (s.attente === null) break;
      if (await p.locator('.carton:not(.cache)').isVisible()) await p.locator('.carton').click();
      else if (await p.locator('.choix-btn').first().isVisible()) await p.locator('.choix-btn').first().click();
      else if (await p.locator('.dialogue-boite').isVisible()) await p.locator('.dialogue-boite').click();
      await pause(150);
    }
    // Le récit d'ouverture défile en bandeau pendant les premières minutes de jeu : le bot ayant
    // avancé de plusieurs actes en un instant, on le range comme s'il avait fini de défiler.
    await p.evaluate(() => document.querySelector('.bandeau-recit')?.classList.add('cache'));
    await pause(6000);
    await photo(n);
  };
  await explorer(40, 2);
  await explorer(110, 3);

  // Combat contre un groupe de l'acte en cours.
  await p.evaluate(() => window.__kevlegende.app.j.demarrerCombat(['pirate_brume', 'mouette_pirate'], { fuite: true, defaiteOk: true }));
  await p.waitForSelector('.combat');
  await pause(1500);
  await photo(4);
  await nav.close();
  console.log(`Captures écrites dans ${SORTIE}`);
} finally {
  serveur.kill();
}
