// Grille du top 10 mobile, mesurée au doigt sur le téléphone : un seul gros bouton à l'accueil,
// un seul écran avant de jouer, premier geste guidé par la main fantôme en moins de 10 s, cibles
// de 44 px, contrastes, et fin de combat qui arrive en file puis se relance en un toucher.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { TITRE_BOSS, TITRES_VICTOIRE } from '../../src/core/praise';
import { etat, finirDialogues, surveillerErreurs } from './outils';

type Rgb = [number, number, number];
const BLANC: Rgb = [255, 255, 255];
const NOIR: Rgb = [0, 0, 0];

const lum = (c: number[]) => {
  const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!);
};
const rgba = (css: string) => {
  const [r, g, b, a = 1] = css.match(/[\d.]+/g)!.map(Number) as [number, number, number, number?];
  return { c: [r, g, b] as Rgb, a };
};
/** Pose une couleur CSS (éventuellement transparente) sur un fond opaque. */
const poser = (css: string, fond: Rgb): Rgb => {
  const { c, a } = rgba(css);
  return c.map((v, k) => v * a + fond[k]! * (1 - a)) as Rgb;
};
const contraste = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

/** Contraste du texte d'un élément sur son propre fond (composé sur le pire fond derrière lui). */
async function lisible(page: Page, sel: string, derriere: Rgb[] = [BLANC, NOIR]) {
  const { color, bg } = await page.locator(sel).first().evaluate((el) => {
    let e: Element | null = el;
    let bg = 'rgba(0, 0, 0, 0)';
    while (e && rgbaVide(bg)) {
      bg = getComputedStyle(e).backgroundColor;
      e = e.parentElement;
    }
    return { color: getComputedStyle(el).color, bg };
    function rgbaVide(c: string) {
      return c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
    }
  });
  for (const d of derriere) {
    const fond = poser(bg, d);
    expect(contraste(poser(color, fond), fond), `contraste de « ${sel} »`).toBeGreaterThanOrEqual(4.5);
  }
}

/** Attend qu'un élément soit visible et immobile (animations d'entrée finies). */
async function stable(loc: Locator) {
  await expect(loc).toBeVisible();
  await expect.poll(() => loc.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity).length), { timeout: 10_000 }).toBe(0);
  let avant = await loc.boundingBox();
  await expect
    .poll(async () => {
      const b = await loc.boundingBox();
      const same = !!b && !!avant && Math.abs(b.x - avant.x) < 0.5 && Math.abs(b.y - avant.y) < 0.5 && Math.abs(b.width - avant.width) < 0.5;
      avant = b;
      return same;
    }, { timeout: 10_000, intervals: [150] })
    .toBe(true);
}

/** Toucher maintenu (vrai doigt, par le protocole du navigateur). */
async function appui(page: Page, x: number, y: number, ms: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await page.waitForTimeout(ms);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

/** Toutes les cibles visibles d'un écran mesurent au moins 44 × 44 px. */
async function cibles44(page: Page, racine: string) {
  const petites = await page.evaluate((sel) => {
    return [...document.querySelectorAll(`${sel} button, ${sel} [role=button], ${sel} .croix`)]
      .filter((b) => (b as HTMLElement).offsetParent !== null && !(b as HTMLButtonElement).disabled)
      .map((b) => ({ t: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 24), r: b.getBoundingClientRect() }))
      .filter(({ r }) => r.width < 44 || r.height < 44)
      .map(({ t, r }) => `${t} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }, racine);
  expect(petites, `cibles trop petites dans ${racine}`).toEqual([]);
}

async function accueil(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

test('grille : un gros bouton, on joue dès le premier toucher, premier geste guidé en moins de 10 s', async ({ page }) => {
  const erreurs = await surveillerErreurs(page);
  await accueil(page);
  const t0 = Date.now();
  const h = page.viewportSize()!.height;
  // Le chrono du premier geste ne compte que le parcours du joueur, pas le temps des mesures.
  let tMesures = 0;
  const mesure = async (fn: () => Promise<void>) => {
    const t = Date.now();
    await fn();
    tMesures += Date.now() - t;
  };

  // Accueil : un seul bouton d'action, centré entre 72 et 79 % de la hauteur, au moins 240 × 52.
  const principal = page.getByTestId('principal');
  await stable(principal);
  await mesure(async () => {
    await expect(principal).toHaveText('Nouvelle partie');
    await expect(page.locator('.titre .btn-principal')).toHaveCount(1);
    await expect(page.locator('.titre-actions button')).toHaveCount(1);
    const b = (await principal.boundingBox())!;
    expect((b.y + b.height / 2) / h).toBeGreaterThanOrEqual(0.72);
    expect((b.y + b.height / 2) / h).toBeLessThanOrEqual(0.79);
    expect(b.width).toBeGreaterThanOrEqual(240);
    expect(b.height).toBeGreaterThanOrEqual(52);
    await lisible(page, '.titre-pied');
    await lisible(page, '.titre-logo p');
    await lisible(page, '[data-testid=principal]');
    await cibles44(page, '.titre');
  });

  // Toucher 1 : « Nouvelle partie », et on joue. Le titre de l'acte et le récit défilent en bandeau.
  await principal.tap();
  await expect.poll(async () => (await etat(page)).mode).toBe('exploration');
  expect((await etat(page)).attente).toBeNull();
  const bandeau = page.locator('.bandeau-recit');
  await mesure(async () => {
    await expect(bandeau).toBeVisible();
    await expect(bandeau).toContainText('Acte I · Le Fanal qui vacille');
    await expect(bandeau.locator('.bandeau-texte')).toContainText('Au-dessus d');
    await expect(bandeau).toHaveCSS('pointer-events', 'none');
    await expect(page.locator('.carton:visible, .dialogue-boite:visible')).toHaveCount(0);
    await lisible(page, '.bandeau-texte', [NOIR]);
    await lisible(page, '.bandeau-titre', [NOIR]);
    // Le bandeau ne cache ni l'objectif du HUD.
    const bb = (await bandeau.boundingBox())!;
    const ob = (await page.locator('.hud-objectif').boundingBox())!;
    expect(bb.y >= ob.y + ob.height || bb.y + bb.height <= ob.y || bb.x >= ob.x + ob.width || bb.x + bb.width <= ob.x, 'bandeau et objectif se chevauchent').toBe(true);
  });

  // On joue : la main fantôme désigne la croix (branche vers Odile), le reste du HUD s'assombrit.
  const main = page.getByTestId('main-guide');
  await stable(main);
  const mb = (await main.boundingBox())!;
  await mesure(async () => {
    await expect(main).toHaveAttribute('data-cible', 'croix');
    await expect(main).toHaveCSS('pointer-events', 'none');
    await expect(page.locator('.btn-a')).toHaveCSS('filter', /brightness\(0\.5\)/);
    expect(mb.y).toBeGreaterThanOrEqual(0);
    expect(mb.y + mb.height).toBeLessThanOrEqual(h);
    await lisible(page, '.hud-objectif', [NOIR, BLANC]);
    await expect(page.locator('.hud-objectif')).toContainText('Odile');
    await cibles44(page, '.hud');
  });

  // Premier geste : on appuie « à travers » la main, c'est la croix qui le reçoit et Aël marche.
  const cx = mb.x + mb.width / 2;
  const cy = mb.y + mb.height / 2;
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('.croix'), [cx, cy])).toBe(true);
  const avant = await etat(page);
  await appui(page, cx, cy, 450);
  await expect.poll(async () => (await etat(page)).x).toBeGreaterThan(avant.x);
  const premierGeste = Date.now() - t0 - tMesures;
  console.log(`premier geste : ${(premierGeste / 1000).toFixed(1)} s après l'accueil (mesures exclues : ${(tMesures / 1000).toFixed(1)} s)`);
  expect(premierGeste, 'premier geste en moins de 10 s').toBeLessThan(10_000);

  // On suit la main jusqu'à Odile, puis le bouton A qu'elle désigne ouvre le dialogue.
  for (let i = 0; i < 20 && (await etat(page)).attente === null; i++) {
    if ((await main.count()) === 0) break;
    const cible = await main.getAttribute('data-cible');
    const zone = (await page.locator(cible === 'a' ? '.btn-a' : '.croix').boundingBox())!;
    if (cible === 'a') {
      await appui(page, zone.x + zone.width / 2, zone.y + zone.height / 2, 120);
    } else {
      const dir = await main.getAttribute('data-dir');
      const [fx, fy] = dir === 'droite' ? [0.88, 0.5] : dir === 'gauche' ? [0.12, 0.5] : dir === 'haut' ? [0.5, 0.12] : [0.5, 0.88];
      await appui(page, zone.x + zone.width * fx, zone.y + zone.height * fy, 220);
    }
    await page.waitForTimeout(250);
  }
  await expect.poll(async () => (await etat(page)).attente).toBe('dit');
  await expect(main).toHaveCount(0);
  await lisible(page, '.dialogue-boite .texte', [BLANC]);
  await lisible(page, '.dialogue-boite .nom', [BLANC]);
  await finirDialogues(page);
  const fin = await etat(page);
  expect(fin.flags).toContain('intro_vue');
  await page.waitForTimeout(300);
  await expect(main).toHaveCount(0);
  await expect(page.locator('.btn-a')).not.toHaveCSS('filter', /brightness/);

  // La main ne revient jamais : ni en marchant, ni après rechargement de la partie.
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowLeft');
  await expect(main).toHaveCount(0);
  await page.evaluate(() => window.__kevlegende!.app.autoSauver());
  await page.reload();
  const continuer = page.getByTestId('principal');
  await stable(continuer);
  await expect(continuer).toHaveText('Continuer');
  await expect(page.locator('.titre .btn-principal')).toHaveCount(1);
  await cibles44(page, '.titre');
  await lisible(page, '.btn-discret');
  await continuer.tap();
  await expect.poll(async () => (await etat(page)).mode).toBe('exploration');
  await page.waitForTimeout(500);
  await expect(main).toHaveCount(0);
  expect(erreurs).toEqual([]);
});

/** Nouvelle partie déjà guidée jusqu'au bout (pour les combats). */
async function partieEnCours(page: Page) {
  await accueil(page);
  await page.getByTestId('principal').tap();
  await expect.poll(async () => (await etat(page)).mode).toBe('exploration');
  await page.evaluate(() => window.__kevlegende!.evenement('odile'));
  await finirDialogues(page);
  expect((await etat(page)).flags).toContain('intro_vue');
}

test('grille : la victoire arrive en file, nomme l’exploit et finit sur la prochaine récompense', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await partieEnCours(page);
  await page.evaluate(() => window.__kevlegende!.app.j!.demarrerCombat(['gelee_rosee'], { fuite: true, defaiteOk: false }));
  await expect(page.locator('.combat')).toBeVisible();
  await cibles44(page, '.combat');
  for (let i = 0; i < 150 && !(await page.locator('.res-carte').isVisible()); i++) {
    const attaque = page.getByRole('button', { name: 'Attaquer' });
    if (await attaque.isVisible()) await attaque.click();
    await page.waitForTimeout(200);
  }
  const carte = page.locator('.res-carte');
  await expect(carte).toBeVisible();
  const titre = (await page.getByTestId('titre-resultat').textContent())!;
  expect([...TITRES_VICTOIRE, TITRE_BOSS]).toContain(titre);
  await expect(page.getByTestId('exploit')).toHaveText(/^1 créature vaincue en \d+ coups?/);
  await expect(page.getByTestId('suite')).toHaveText(/^Aël : encore \d+ XP avant le niveau \d+\.$/);
  // Une ligne toutes les 300 ms, la prochaine récompense en dernier.
  const rangs = await carte.locator('[style*="--i"]').evaluateAll((els) => els.map((e) => Number((e as HTMLElement).style.getPropertyValue('--i'))));
  expect(rangs).toEqual(rangs.map((_, i) => i));
  expect(rangs.length).toBeGreaterThanOrEqual(4);
  const derniere = carte.locator('[style*="--i"]').last();
  await expect(derniere).toHaveAttribute('data-testid', 'suite');
  expect(parseFloat(await derniere.evaluate((e) => getComputedStyle(e).animationDelay))).toBeCloseTo((rangs.length - 1) * 0.3, 2);
  await stable(derniere);
  for (const sel of ['[data-testid=titre-resultat]', '[data-testid=exploit]', '.res-carte .gains', '[data-testid=suite]']) await lisible(page, sel);
  await cibles44(page, '.res-carte');
  await expect(page.getByText('Revanche')).toHaveCount(0);
  // Le bouton répond tout de suite : la célébration ne bloque pas la main.
  await page.getByRole('button', { name: 'Continuer' }).tap();
  await expect(page.locator('.combat')).toBeHidden();
});

test('grille : en mouvement réduit, toute la carte de victoire est là sans attendre', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await partieEnCours(page);
  await page.evaluate(() => window.__kevlegende!.app.j!.demarrerCombat(['gelee_rosee'], { fuite: true, defaiteOk: false }));
  for (let i = 0; i < 150 && !(await page.locator('.res-carte').isVisible()); i++) {
    const attaque = page.getByRole('button', { name: 'Attaquer' });
    if (await attaque.isVisible()) await attaque.click();
    await page.waitForTimeout(200);
  }
  const delais = await page.locator('.res-carte [style*="--i"]').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationDelay));
  expect(delais.every((d) => parseFloat(d) === 0)).toBe(true);
});

test('grille : la défaite est courte, dit pourquoi et se relance en un toucher', async ({ page }) => {
  await partieEnCours(page);
  await page.evaluate(() => window.__kevlegende!.app.j!.demarrerCombat(['scorpion_ambre'], { fuite: false, defaiteOk: false }));
  for (let i = 0; i < 80 && !(await page.locator('.res-carte').isVisible()); i++) {
    const defense = page.getByRole('button', { name: 'Défense' });
    if (await defense.isVisible()) await defense.click();
    await page.waitForTimeout(200);
  }
  const carte = page.locator('.res-carte.defaite');
  await expect(carte).toBeVisible();
  await expect(carte.locator('h2')).toHaveText('Le groupe est à terre…');
  await expect(page.getByTestId('raison')).toHaveText(/^Scorpion d'ambre tient encore debout\. .*Brèche\.$/);
  expect((await page.getByTestId('raison').textContent())!.length).toBeLessThan(140);
  await expect(page.getByText('Revanche')).toHaveCount(0);
  await lisible(page, '[data-testid=raison]');
  await lisible(page, '.res-carte.defaite h2');
  await lisible(page, '.res-carte .btn-discret');
  await cibles44(page, '.res-carte');
  // Un seul toucher relance le même combat.
  await page.getByRole('button', { name: 'Réessayer le combat' }).tap();
  await expect(carte).toBeHidden();
  await expect(page.locator('.combat')).toBeVisible();
  expect((await etat(page)).mode).toBe('combat');
});
