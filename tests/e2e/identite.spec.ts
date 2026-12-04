// Identité « 16 bits assumé » : fenêtres en pixels, police bitmap embarquée, verbe du jeu,
// curseur en fanal qui suit le clavier comme le doigt, rien d'arrondi ni de flou, et tout tient
// sur un petit téléphone (360 × 800).
import { expect, test, type Page } from '@playwright/test';
import { etat, finirDialogues, surveillerErreurs } from './outils';

const NUIT = 'rgb(29, 36, 64)';

async function accueil(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByTestId('principal')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** Le fanal (sprite en data-URI) est-il dessiné devant cet élément ? */
const fanalSur = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const s = getComputedStyle(el, '::before');
    return s.content !== 'none' && s.display !== 'none' && s.backgroundImage.startsWith('url("data:image/svg+xml') && s.pointerEvents === 'none';
  });

/** Défauts d'habillage d'un écran : arrondis, flous, textes trop petits, éléments hors de l'écran. */
async function defauts(page: Page, racine: string) {
  return page.evaluate((sel) => {
    const out: string[] = [];
    const nom = (e: Element) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ').join('.')}`;
    for (const e of document.querySelectorAll<HTMLElement>(`${sel}, ${sel} *`)) {
      if (e.offsetParent === null && getComputedStyle(e).position !== 'fixed') continue;
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (parseFloat(s.borderTopLeftRadius) > 0) out.push(`arrondi : ${nom(e)}`);
      if (/blur/.test(`${s.filter}${s.backdropFilter}`)) out.push(`flou : ${nom(e)}`);
      for (const ombre of [s.boxShadow, s.textShadow]) for (const m of ombre.matchAll(/(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g)) if (Number(m[3]) > 0) out.push(`ombre diffuse : ${nom(e)}`);
      const texte = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim() !== '');
      if (texte && parseFloat(s.fontSize) > 0 && parseFloat(s.fontSize) < 12) out.push(`texte de ${s.fontSize} : ${nom(e)}`);
      if (texte && !s.fontFamily.includes('Pixelify Sans')) out.push(`police ${s.fontFamily} : ${nom(e)}`);
      const defile = !!e.closest('.menu-corps, .liste, .commandes, .onglets, .frise');
      if (!defile && (r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5)) out.push(`hors écran : ${nom(e)} ${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}`);
    }
    return [...new Set(out)];
  }, racine);
}

/** Flèche tenue le temps de quelques images : le jeu lit les directions à chaque image, pas à l'événement. */
async function fleche(page: Page, touche: 'ArrowDown' | 'ArrowUp') {
  await page.keyboard.down(touche);
  await page.waitForTimeout(80);
  await page.keyboard.up(touche);
}

/** Les lignes de menu visibles font au moins 48 px de haut. */
async function lignes48(page: Page, sel: string) {
  const petites = await page.locator(sel).evaluateAll((els) => els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => ({ t: e.textContent!.trim().slice(0, 20), h: e.getBoundingClientRect().height })).filter((x) => x.h < 48).map((x) => `${x.t} ${x.h}`));
  expect(petites, `lignes de moins de 48 px : ${sel}`).toEqual([]);
}

test.describe('identité 16 bits', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('titre : on appareille, police bitmap embarquée, trois fenêtres en pixels, rien de centré sur une affiche', async ({ page }) => {
    const erreurs = await surveillerErreurs(page);
    const reseau: string[] = [];
    page.on('request', (r) => {
      if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:')) reseau.push(r.url());
    });
    await accueil(page);
    const principal = page.getByTestId('principal');
    await expect(principal).toHaveText('Appareiller');
    await expect(page.getByText(/Jouer|Nouvelle partie/)).toHaveCount(0);
    await expect(page.locator('.titre-pied')).toContainText('Entrée pour appareiller');
    // Police de titre : Pixelify Sans, chargée depuis les fichiers du jeu.
    expect(await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')))).toContain('Pixelify Sans');
    for (const sel of ['.titre-logo h1', '[data-testid=principal]', '.titre-pied']) expect(await page.locator(sel).evaluate((e) => getComputedStyle(e).fontFamily)).toContain('Pixelify Sans');
    // Matière : fenêtres nuit à cadre net, la peinture dans le même cadre (plus d'affiche plein écran).
    for (const sel of ['.titre-logo', '.titre-actions']) await expect(page.locator(sel)).toHaveCSS('background-color', NUIT);
    const [fond, logo, h1] = await Promise.all(['.titre-fond', '.titre-logo', '.titre-logo h1'].map(async (s) => (await page.locator(s).boundingBox())!));
    expect(fond!.x).toBeGreaterThanOrEqual(12);
    expect(fond!.x + fond!.width).toBeLessThanOrEqual(360 - 12);
    expect(fond!.height).toBeLessThan(800 * 0.7);
    await expect(page.locator('.titre-fond')).toHaveCSS('border-top-width', '2px');
    expect(await page.locator('.titre-fond').evaluate((e) => getComputedStyle(e).backgroundImage)).toContain('titre');
    await expect(page.locator('.titre-logo h1')).toHaveCSS('text-align', 'start');
    expect(h1!.x + h1!.width / 2, 'le titre est calé à gauche, pas centré').toBeLessThan(180 - 16);
    expect(logo!.y + logo!.height).toBeLessThan(fond!.y + 40);
    // Le fanal marque la ligne active ; celui de la plaque est un décor qui ne prend aucun toucher.
    expect(await fanalSur(page, '[data-testid=principal]')).toBe(true);
    await expect(page.locator('.titre-fanal')).toHaveCSS('pointer-events', 'none');
    await lignes48(page, '.titre-actions button');
    expect(await defauts(page, '.titre')).toEqual([]);
    expect(reseau, 'aucun appel hors du jeu').toEqual([]);
    expect(erreurs).toEqual([]);
  });

  test('le fanal suit le clavier et le doigt, dans le menu du titre comme dans le carnet', async ({ page }) => {
    await accueil(page);
    await page.getByTestId('principal').tap();
    await expect.poll(async () => (await etat(page)).mode).toBe('exploration');
    await page.evaluate(() => window.__kevlegende!.evenement('odile'));
    await finirDialogues(page);
    await page.evaluate(() => window.__kevlegende!.app.autoSauver());
    await page.reload();
    const lignes = page.locator('.titre-actions button');
    await expect(lignes).toHaveText(['Reprendre le cap', 'Nouveau départ', 'Carnets']);
    await lignes48(page, '.titre-actions button');
    const active = () => page.locator('.titre-actions button.focus').allTextContents();
    expect(await active()).toEqual(['Reprendre le cap']);
    // Clavier : le fanal descend d'une ligne, puis remonte.
    await fleche(page, 'ArrowDown');
    expect(await active()).toEqual(['Nouveau départ']);
    expect(await fanalSur(page, '.titre-actions button.focus')).toBe(true);
    expect(await page.locator('.titre-actions button:not(.focus)').first().evaluate((e) => getComputedStyle(e, '::before').content)).toBe('none');
    await fleche(page, 'ArrowUp');
    expect(await active()).toEqual(['Reprendre le cap']);
    // Doigt : dès qu'il se pose sur une ligne, le fanal y est (avant même la validation).
    await lignes.nth(2).dispatchEvent('pointerdown', { bubbles: true, pointerType: 'touch' });
    expect(await active()).toEqual(['Carnets']);
    await lignes.nth(2).tap();
    await expect(page.locator('.titre-actions.sous-menu .ligne-objet').first()).toBeVisible();
    expect(await fanalSur(page, '.titre-actions.sous-menu .focus')).toBe(true);
    expect(await defauts(page, '.titre')).toEqual([]);
    await page.getByRole('button', { name: 'Retour' }).tap();
    await page.getByTestId('principal').tap();
    await expect.poll(async () => (await etat(page)).mode).toBe('exploration');

    // Carnet de route : onglet ouvert souligné d'or, fanal sur la ligne visée au doigt.
    await page.locator('.hud-menu').tap();
    await expect(page.locator('.menu')).toBeVisible();
    await page.locator('[data-o=options]').tap();
    await expect(page.locator('.onglet.actif')).toHaveText('Options');
    const vib = page.locator('.menu-corps button', { hasText: 'Vibrations' });
    await vib.dispatchEvent('pointerdown', { bubbles: true, pointerType: 'touch' });
    await expect(vib).toHaveClass(/focus/);
    await expect(page.locator('.menu-corps .focus')).toHaveCount(1);
    expect(await fanalSur(page, '.menu-corps .focus')).toBe(true);
    await lignes48(page, '.menu-corps button');
    expect(await defauts(page, '.menu')).toEqual([]);
  });

  test('HUD, dialogue et combat dans la même matière, sur 360 × 800', async ({ page }) => {
    const erreurs = await surveillerErreurs(page);
    await accueil(page);
    await page.getByTestId('principal').tap();
    await expect.poll(async () => (await etat(page)).mode).toBe('exploration');
    // HUD : l'objectif est une fenêtre nuit marquée du fanal (plus de bulle crème), touches pêche.
    await expect(page.locator('.hud-objectif')).toHaveCSS('background-color', NUIT);
    expect(await page.locator('.hud-objectif').evaluate((e) => getComputedStyle(e, '::before').backgroundImage)).toContain('data:image/svg+xml');
    await expect(page.locator('.hud-menu')).toHaveCSS('background-color', 'rgb(244, 180, 138)');
    await expect(page.locator('.bandeau-recit')).toHaveCSS('pointer-events', 'none');
    // Les dessins de la croix (sprite, flèches) ne prennent aucun toucher : c'est la croix qui les reçoit.
    for (const [sel, pseudo] of [['.croix', '::before'], ['.croix i', '']] as const) expect(await page.locator(sel).first().evaluate((e, p) => getComputedStyle(e, p || null).pointerEvents, pseudo)).toBe('none');
    const croix = (await page.locator('.croix').boundingBox())!;
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.classList.contains('croix'), [croix.x + croix.width / 2, croix.y + croix.height * 0.12])).toBe(true);
    expect(await defauts(page, '.hud')).toEqual([]);

    // Dialogue : fenêtre nuit, portrait peint dans le cadre, chevron en pixels.
    await page.evaluate(() => window.__kevlegende!.evenement('odile'));
    await expect(page.locator('.dialogue-boite')).toBeVisible();
    await page.locator('.dialogue-boite').click();
    await expect(page.locator('.dialogue-boite')).toHaveCSS('background-color', NUIT);
    await expect(page.locator('.portrait')).toHaveCSS('border-top-width', '2px');
    await expect(page.locator('.portrait img')).toBeVisible();
    await expect(page.locator('.suite')).toBeVisible();
    await page.waitForTimeout(300);
    expect(await defauts(page, '.dialogue')).toEqual([]);
    await finirDialogues(page);

    // Combat : fenêtre d'ordres, fanal sur « Attaquer », cartes des héros.
    await page.evaluate(() => window.__kevlegende!.app.j!.demarrerCombat(['gelee_rosee'], { fuite: true, defaiteOk: false }));
    const attaquer = page.getByRole('button', { name: 'Attaquer' });
    await expect(attaquer).toBeVisible();
    await expect(attaquer).toHaveClass(/focus/);
    expect(await fanalSur(page, '.commandes .focus')).toBe(true);
    await fleche(page, 'ArrowDown');
    await expect(page.locator('.commandes .focus')).toHaveCount(1);
    await expect(attaquer).not.toHaveClass(/focus/);
    await expect(page.locator('.commandes')).toHaveCSS('background-color', NUIT);
    await lignes48(page, '.commandes button');
    await page.waitForTimeout(300);
    expect(await defauts(page, '.combat')).toEqual([]);
    expect(erreurs).toEqual([]);
  });

  test('mouvement réduit : le fanal ne vacille plus et ne se balance plus', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await accueil(page);
    const anim = (sel: string, pseudo: string | null) => page.locator(sel).first().evaluate((e, p) => getComputedStyle(e, p).animationName, pseudo);
    expect(await anim('[data-testid=principal]', '::before')).toBe('none');
    expect(await anim('[data-testid=principal]', '::after')).toBe('none');
    expect(await anim('.titre-fanal', null)).toBe('none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(await anim('[data-testid=principal]', '::after')).toContain('fanal-vacille');
    // Le mouvement ne touche que transform et opacity.
    const proprietes = await page.evaluate(() => [...document.styleSheets].flatMap((f) => [...f.cssRules]).filter((r): r is CSSKeyframesRule => r instanceof CSSKeyframesRule).flatMap((k) => [...k.cssRules].flatMap((r) => [...(r as CSSKeyframeRule).style])));
    expect([...new Set(proprietes)].sort()).toEqual(['opacity', 'transform']);
  });
});
