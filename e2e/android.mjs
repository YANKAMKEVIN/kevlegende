/**
 * Parcours complet de l'appli Android de KEVLEGENDE sur un vrai Android (émulateur de la CI ou
 * téléphone branché en USB) : installation, démarrage, visuels et polices embarqués, pont natif,
 * « Suivre la lueur » et dialogues au doigt, marche à la croix tactile, bouton retour (menu, sortie
 * du menu), arrière-plan (sauvegarde automatique), paysage, cadence d'images, retour au titre
 * (la lueur reprend la partie sauvegardée) puis sortie de l'appli.
 *
 * Lancer : npm run mobile:test -- [chemin/vers/app.apk]
 * (APK de debug par défaut : il autorise l'inspection de la WebView par adb)
 */
import { back, check, diag, finish, homeAndBack, inForeground, launch, measureFps, MIN_FPS, rotate, sh, shot, sleep, tapOn, until, VERSION } from './android-kit.mjs';

const APK = process.argv[2] || 'android/app/build/outputs/apk/debug/app-debug.apk';
const etat = (page) => page.evaluate(() => window.__kevlegende.etat());
const menuOuvert = (page) => page.evaluate(() => { const m = document.querySelector('.menu'); return !!m && !m.classList.contains('cache') && m.offsetParent !== null; });

/** Touche l'écran comme un joueur (cartons, choix, bulles de dialogue) jusqu'à pouvoir marcher. */
async function jusquExploration(page) {
  for (let i = 0; i < 90; i++) {
    const s = await etat(page);
    if (s.mode === 'exploration' && s.attente === null) return true;
    const cible = await page.evaluate(() => {
      const vis = (sel) => { const e = document.querySelector(sel); return !!e && !e.classList.contains('cache') && e.offsetParent !== null; };
      return vis('.carton') ? '.carton' : vis('.choix-btn') ? '.choix-btn' : vis('.dialogue-boite') ? '.dialogue-boite' : null;
    });
    // Les premiers au vrai doigt ; ensuite clic direct (l'émulateur logiciel est lent).
    if (cible && i < 6) await tapOn(page, cible);
    else if (cible) await page.evaluate((sel) => document.querySelector(sel).click(), cible);
    await sleep(cible ? 250 : 600);
  }
  return false;
}

let error = null;
try {
  const t0 = Date.now();
  const page = await launch(APK);
  await until(page, 'le jeu démarre', () => window.__kevlegende?.etat().ecran === 'titre' && document.querySelector('[data-testid=principal]')?.textContent === 'Suivre la lueur', 30000);
  check(true, `appli ouverte et écran titre affiché en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  const artOk = await page
    .waitForFunction(() => performance.getEntriesByType('resource').some((e) => /\/art\/titre\.webp$/.test(e.name)), null, { timeout: 30000 })
    .then(() => true, () => false);
  check(artOk, 'affiche peinte du titre embarquée et chargée');
  // Polices réellement chargées par l'écran titre, depuis les fichiers de l'appli : Berkshire Swash
  // (titre, « Suivre la lueur ») et Crimson Pro (sous-titre, acte) ; aucune autre.
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  const polices = await page.evaluate(() => [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')))].sort().join(', '));
  check(polices === 'Berkshire Swash, Crimson Pro', `polices embarquées chargées hors ligne (${polices || 'aucune'})`);
  check(await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid=principal].focus'), '::after').opacity === '1'), 'halo de la lampe visé : traits de lumière allumés sous « Suivre la lueur »');
  check(await page.evaluate(() => window.Capacitor?.isNativePlatform() && document.documentElement.classList.contains('natif')), 'pont natif Capacitor actif');
  check((await sh('logcat -d -s Capacitor/Console:*')).includes(`KEVLEGENDE natif prêt v${VERSION}`), `plugin App branché (journal : « natif prêt v${VERSION} »)`);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'portrait : aucun débordement horizontal');
  await shot('1-titre');

  // « Suivre la lueur » au doigt (nouvelle partie), intro et dialogues jusqu'à l'exploration
  await tapOn(page, '[data-testid=principal]');
  await until(page, 'la partie commence au toucher de « Suivre la lueur »', () => window.__kevlegende.etat().ecran === 'jeu', 20000);
  await shot('2-intro');
  if (!(await jusquExploration(page))) throw new Error('l’exploration ne commence pas après l’intro');
  check(await page.evaluate(() => !!document.querySelector('.croix')?.offsetParent && !!document.querySelector('.hud-menu')?.offsetParent), 'anneau de lumière (croix) et lanterne « Halte » affichés');

  // Marche à la croix tactile (doigt maintenu)
  const avant = await etat(page);
  let apres = avant;
  for (const fy of [0.9, 0.1]) {
    await tapOn(page, '.croix', { holdMs: 1500, fx: 0.5, fy });
    await sleep(500);
    apres = await etat(page);
    if (apres.x !== avant.x || apres.y !== avant.y) break;
  }
  check(apres.x !== avant.x || apres.y !== avant.y, `la croix tactile fait marcher Aël (${avant.x},${avant.y} → ${apres.x},${apres.y})`);
  await shot('3-exploration');

  const fps = await measureFps(page);
  check(fps >= MIN_FPS, `cadence en exploration : ${fps.toFixed(0)} images/s (minimum ${MIN_FPS} sur l'émulateur sans carte graphique)`);

  // Bouton retour du téléphone : ouvre le menu, puis le referme
  await sleep(800);
  await back();
  if (await until(page, 'retour en exploration : menu ouvert', () => { const m = document.querySelector('.menu'); return !!m && !m.classList.contains('cache'); }, 8000)) check(true, "retour en exploration : le menu s'ouvre (l'appli ne se ferme pas)");
  else await diag('retour en exploration');
  await shot('4-menu');
  await back();
  if (await until(page, 'retour dans le menu : menu fermé', () => { const m = document.querySelector('.menu'); return !m || m.classList.contains('cache'); }, 8000)) check(true, 'retour dans le menu : le menu se ferme');

  // Arrière-plan (bouton accueil) : la partie est sauvegardée, puis on la retrouve telle quelle
  const pos = await etat(page);
  await page.evaluate(() => Object.keys(localStorage).filter((k) => /auto/i.test(k)).forEach((k) => localStorage.removeItem(k)));
  await homeAndBack();
  await sleep(1500);
  const sauve = await page.evaluate(() => window.__kevlegende.app.saves.plusRecente()?.emplacement ?? null);
  const ici = await etat(page);
  if (!check(sauve === 'auto' && ici.ecran === 'jeu' && ici.carte === pos.carte && ici.x === pos.x && ici.y === pos.y, `après un passage en arrière-plan : partie sauvegardée (${sauve}) et retrouvée sur place`)) await diag('après accueil');

  // Paysage (téléphone tenu à l'horizontale)
  await rotate(page, 1);
  const land = await page.evaluate(() => {
    const inside = (sel) => { const b = document.querySelector(sel)?.getBoundingClientRect(); return !!b && b.width > 0 && b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1; };
    const c = document.querySelector('canvas').getBoundingClientRect();
    return { w: innerWidth, h: innerHeight, landscape: innerWidth > innerHeight, overflow: document.documentElement.scrollWidth > innerWidth + 1, canvas: c.width >= innerWidth - 1 && c.height >= innerHeight - 1, croix: inside('.croix'), menu: inside('.hud-menu') };
  });
  check(land.landscape && !land.overflow && land.canvas && land.croix && land.menu, `paysage : monde plein écran, croix et menu à l'écran (${JSON.stringify(land)})`);
  await shot('5-paysage');
  await rotate(page, 0);

  // Retour au titre depuis le menu, la lueur reprend la partie, puis sortie par le bouton retour
  if (!(await menuOuvert(page))) await tapOn(page, '.hud-menu');
  await until(page, 'menu ouvert', () => !!document.querySelector('.menu:not(.cache)'), 8000);
  await tapOn(page, '[data-o=options]');
  await tapOn(page, 'text=Retour au titre');
  await until(page, 'retour au titre depuis le menu', () => window.__kevlegende.etat().ecran === 'titre', 15000);
  check(await page.evaluate(() => { const b = document.querySelector('[data-testid=principal]'); return b?.textContent === 'Suivre la lueur' && b.dataset.mode === 'reprendre' && document.querySelector('.titre-sous')?.textContent.startsWith('Reprendre'); }), 'au titre : « Suivre la lueur » reprend la partie sauvegardée');
  await sleep(800);
  await back();
  await sleep(2500);
  if (!check(!(await inForeground()), "retour depuis le titre : l'appli se ferme")) await diag('retour au titre');
} catch (e) {
  error = e;
}
await finish(error);
