// Identité « La lumière du fanal » (360 × 800) : la peinture d'Aël en plein écran, la lampe vers
// 75 % de la hauteur, le bouton principal dans son halo (« Suivre » et « la lueur » de part et
// d'autre de la flamme), le titre et les choix écrits dans la brume ; en jeu, la consigne dans une
// tache de lumière, l'anneau de lumière, la lanterne. Polices embarquées, cibles, contrastes mesurés
// sur l'image, mouvement réduit, décors insensibles au toucher, et rien de ce qui fait tomber
// l'émulateur Android au-dessus du canvas pendant la partie.
import { expect, test, type Page } from '@playwright/test';
import { etat, finirDialogues, lisibleAA, surveillerErreurs } from './outils';

async function accueil(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByTestId('principal')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** La flamme (dessin en data-URI base64) marque-t-elle cet élément, sans prendre le toucher ? */
const flammeSur = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const s = getComputedStyle(el, '::before');
    return s.content !== 'none' && s.display !== 'none' && s.backgroundImage.startsWith('url("data:image/svg+xml;base64,') && s.pointerEvents === 'none';
  });

/** Textes de moins de 12 px et éléments qui sortent de l'écran (hors listes qui défilent et décors rognés). */
async function defauts(page: Page, racine: string) {
  return page.evaluate((sel) => {
    const out: string[] = [];
    const nom = (e: Element) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ').join('.')}`;
    for (const e of document.querySelectorAll<HTMLElement>(`${sel}, ${sel} *`)) {
      if (e.offsetParent === null && getComputedStyle(e).position !== 'fixed') continue;
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      // Un signe décoratif masqué aux lecteurs d'écran (« ▼ » de la flamme de suite) n'est pas un texte.
      const texte = !e.closest('[aria-hidden=true]') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim() !== '');
      if (texte && parseFloat(s.fontSize) < 12) out.push(`texte de ${s.fontSize} : ${nom(e)}`);
      if (texte && !/Berkshire Swash|Crimson Pro/.test(s.fontFamily) && !e.closest('textarea')) out.push(`police ${s.fontFamily} : ${nom(e)}`);
      const decor = s.pointerEvents === 'none' && !texte;
      const defile = !!e.closest('.menu-corps, .liste, .commandes, .onglets, .frise, .titre-actions.sous-menu');
      if (!decor && !defile && (r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5)) out.push(`hors écran : ${nom(e)} ${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}`);
    }
    if (document.scrollingElement!.scrollWidth > innerWidth || document.scrollingElement!.scrollHeight > innerHeight) out.push('la page défile');
    return [...new Set(out)];
  }, racine);
}

/**
 * Au-dessus du canvas pendant la partie : ni filtre, ni flou d'arrière-plan, ni mélange de calques,
 * ni découpe, ni will-change, ni ombre floue, ni dégradé répété ; aucune animation
 * sans fin (la main du premier geste est posée, immobile).
 */
async function interditsEnPartie(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const nom = (e: Element, p: string) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ').join('.')}${p}`;
    for (const e of document.querySelectorAll<HTMLElement>('.ui, .ui *')) {
      if (e.closest('.titre, .cache')) continue;
      for (const p of ['', '::before', '::after']) {
        const s = getComputedStyle(e, p || null);
        if (p && s.content === 'none') continue;
        const n = nom(e, p);
        if (s.filter !== 'none') out.push(`filter : ${n}`);
        if ((s as CSSStyleDeclaration & { backdropFilter: string }).backdropFilter && (s as CSSStyleDeclaration & { backdropFilter: string }).backdropFilter !== 'none') out.push(`backdrop-filter : ${n}`);
        if (s.mixBlendMode !== 'normal') out.push(`mix-blend-mode : ${n}`);
        if (s.clipPath !== 'none') out.push(`clip-path : ${n}`);
        if (s.willChange !== 'auto') out.push(`will-change : ${n}`);
        if (/repeating-/.test(s.backgroundImage)) out.push(`dégradé répété : ${n}`);
        if (e.closest('.hud') && /gradient\(/.test(s.backgroundImage)) out.push(`dégradé CSS dans le HUD : ${n}`);
        for (const ombre of [s.boxShadow, s.textShadow]) for (const m of ombre.matchAll(/(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g)) if (Number(m[3]) > 0) out.push(`ombre floue de ${m[3]} px : ${n}`);
      }
    }
    for (const a of document.getAnimations()) {
      const cible = (a.effect as KeyframeEffect | null)?.target;
      if (a.effect?.getTiming().iterations === Infinity && a.playState === 'running' && !(cible instanceof Element && cible.closest('.titre'))) out.push(`animation sans fin : ${a instanceof CSSAnimation ? a.animationName : '?'} sur ${cible instanceof Element ? nom(cible, '') : '?'}`);
    }
    return [...new Set(out)];
  });
}

/** La lueur de `sel` est une image peinte d'avance (scripts/lueurs.mjs), chargée et décodée. */
async function lueurPeinte(page: Page, sel: string, pseudo = '') {
  const fond = await page.locator(sel).first().evaluate((e, p) => getComputedStyle(e, p || null).backgroundImage, pseudo);
  const url = /^url\("(.+\.webp)"\)$/.exec(fond)?.[1];
  expect(url, `lueur de ${sel}${pseudo} : ${fond}`).toBeTruthy();
  expect(await page.evaluate((u) => new Promise<number>((ok) => { const i = new Image(); i.onload = () => ok(i.naturalWidth); i.onerror = () => ok(0); i.src = u; }), url!)).toBeGreaterThan(0);
}

/** Les cibles visibles (boutons, croix) mesurent au moins `min` px de côté. */
async function cibles(page: Page, sel: string, min: number) {
  // Mesure au repos : pendant l'apparition d'une feuille (translation), les boîtes tombent sur des fractions de pixel.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.then(() => undefined, () => undefined))).then(() => undefined));
  const petites = await page.locator(sel).evaluateAll((els, m) => els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => ({ t: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 20), r: e.getBoundingClientRect() })).filter(({ r }) => r.width < m || r.height < m).map(({ t, r }) => `${t} ${Math.round(r.width)}×${Math.round(r.height)}`), min);
  expect(petites, `cibles de moins de ${min} px : ${sel}`).toEqual([]);
}

/** Flèche tenue le temps de quelques images : le jeu lit les directions à chaque image, pas à l'événement. */
async function fleche(page: Page, touche: 'ArrowDown' | 'ArrowUp' | 'ArrowRight') {
  await page.keyboard.down(touche);
  await page.waitForTimeout(80);
  await page.keyboard.up(touche);
  await page.waitForTimeout(80);
}

test.describe('identité : la lumière du fanal', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('titre : la peinture plein écran, on suit la lueur dans le halo de la lampe, polices embarquées', async ({ page }) => {
    const erreurs = await surveillerErreurs(page);
    const reseau: string[] = [];
    page.on('request', (r) => {
      if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:')) reseau.push(r.url());
    });
    await accueil(page);
    const principal = page.getByTestId('principal');
    await expect(principal).toHaveText('Suivre la lueur');
    await expect(page.getByText(/Jouer|Appareiller|Reprendre le cap/)).toHaveCount(0);
    await expect(page.locator('.titre-sous')).toHaveText('Acte I · le Fanal qui vacille');
    // Polices : Berkshire Swash (titre, verbe) et Crimson Pro (texte), chargées depuis les fichiers du jeu.
    const chargees = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')));
    expect(chargees).toEqual(expect.arrayContaining(['Berkshire Swash', 'Crimson Pro']));
    for (const sel of ['.titre-logo h1', '.mot-g', '.mot-d']) expect(await page.locator(sel).evaluate((e) => getComputedStyle(e).fontFamily)).toMatch(/^"?Berkshire Swash/);
    for (const sel of ['.titre-logo p', '.titre-sous', '.titre-pied']) expect(await page.locator(sel).evaluate((e) => getComputedStyle(e).fontFamily)).toMatch(/^"?Crimson Pro/);

    // La peinture occupe tout l'écran ; la lampe tombe vers 75 % de la hauteur, au centre.
    const peinture = (await page.locator('.titre-peinture').boundingBox())!;
    expect(peinture).toEqual({ x: 0, y: 0, width: 360, height: 800 });
    expect(await page.locator('.titre-peinture').evaluate((e) => getComputedStyle(e).backgroundImage)).toContain('titre');
    const lampe = (await page.locator('.titre-lampe').boundingBox())!;
    expect(lampe.y / 800).toBeGreaterThan(0.72);
    expect(lampe.y / 800).toBeLessThan(0.79);
    expect(Math.abs(lampe.x - 180)).toBeLessThan(2);
    // Le bouton principal est le halo : la flamme entre « Suivre » et « la lueur », l'acte dessous.
    const [b, sous] = await Promise.all([principal, page.locator('.titre-sous')].map(async (l) => (await l.boundingBox())!));
    // Boîtes des lettres elles-mêmes (la lueur qui les porte déborde autour).
    const lettres = (sel: string) => page.locator(sel).evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width }; });
    const [g, d] = [await lettres('.mot-g'), await lettres('.mot-d')];
    expect(g!.x + g!.width).toBeLessThan(lampe.x - 16);
    expect(d!.x).toBeGreaterThan(lampe.x + 16);
    expect(Math.abs(g!.y - d!.y)).toBeLessThan(1);
    expect(b!.x).toBeLessThan(lampe.x);
    expect(b!.x + b!.width).toBeGreaterThan(lampe.x);
    expect(sous!.y).toBeGreaterThan(b!.y + b!.height - 1);
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest('[data-testid=principal]') !== null, [lampe.x, lampe.y])).toBe(true);
    // Le titre est calé à gauche dans la brume du ciel (pas centré sur l'affiche).
    const h1 = (await page.locator('.titre-logo h1').boundingBox())!;
    expect(h1.x).toBeLessThan(40);
    expect(h1.y + h1.height).toBeLessThan(800 * 0.2);
    // Décors : brume, halo et braises ne prennent aucun toucher.
    for (const sel of ['.titre-voile', '.titre-brume-bas', '.titre-lampe', '.halo-grand', '.titre-logo']) await expect(page.locator(sel)).toHaveCSS('pointer-events', 'none');
    // Contrastes mesurés sur l'image, cibles et textes.
    for (const sel of ['.titre-logo h1', '.titre-logo p', '.titre-logo small', '.mot-g', '.mot-d', '.titre-sous', '.titre-pied']) await lisibleAA(page, sel);
    await cibles(page, '.titre button', 48);
    expect(await defauts(page, '.titre')).toEqual([]);
    expect(reseau, 'aucun appel hors du jeu').toEqual([]);
    expect(erreurs).toEqual([]);
  });

  test('la lueur suit le clavier et le doigt, au titre, dans « Charger » et dans le carnet de route', async ({ page }) => {
    await accueil(page);
    await page.getByTestId('principal').tap();
    await expect.poll(async () => (await etat(page)).mode).toBe('exploration');
    await page.evaluate(() => window.__kevlegende!.evenement('odile'));
    await finirDialogues(page);
    await page.evaluate(() => window.__kevlegende!.app.autoSauver());
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    const lignes = page.locator('.titre-actions button');
    await expect(lignes).toHaveText(['Suivre la lueur', 'Nouvelle partie', 'Charger']);
    await expect(page.locator('.titre-sous')).toHaveText(/^Reprendre · Acte 1 · /);
    await cibles(page, '.titre button', 44);
    for (const sel of ['.titre-discrets button >> nth=0', '.titre-discrets button >> nth=1']) await lisibleAA(page, sel);
    const active = () => page.locator('.titre-actions button.focus').allTextContents();
    expect(await active()).toEqual(['Suivre la lueur']);
    // Les traits de lumière sous les mots marquent le halo visé.
    expect(await page.getByTestId('principal').evaluate((e) => getComputedStyle(e, '::after').opacity)).toBe('1');
    // Clavier : la lueur passe d'un choix à l'autre, et revient.
    await fleche(page, 'ArrowDown');
    expect(await active()).toEqual(['Nouvelle partie']);
    expect(await page.getByTestId('principal').evaluate((e) => getComputedStyle(e, '::after').opacity)).toBe('0');
    expect(await page.locator('.btn-brume.focus').evaluate((e) => getComputedStyle(e).backgroundImage)).toContain('radial-gradient');
    await fleche(page, 'ArrowRight');
    expect(await active()).toEqual(['Charger']);
    await fleche(page, 'ArrowUp');
    await fleche(page, 'ArrowUp');
    expect(await active()).toEqual(['Suivre la lueur']);
    // Doigt : dès qu'il se pose sur un choix, la lueur y est (avant même la validation).
    await lignes.nth(2).dispatchEvent('pointerdown', { bubbles: true, pointerType: 'touch' });
    expect(await active()).toEqual(['Charger']);
    await lignes.nth(2).tap();
    await expect(page.locator('.titre-actions.sous-menu .ligne-objet').first()).toBeVisible();
    expect(await flammeSur(page, '.titre-actions.sous-menu .focus')).toBe(true);
    await cibles(page, '.titre-actions.sous-menu button', 48);
    await lisibleAA(page, '.titre-actions.sous-menu h2');
    await lisibleAA(page, '.titre-actions.sous-menu .lo-desc');
    expect(await defauts(page, '.titre')).toEqual([]);
    await page.keyboard.press('Backspace');
    await expect(page.locator('.titre-actions.sous-menu')).toHaveCount(0);
    await page.getByTestId('principal').tap();
    await expect.poll(async () => (await etat(page)).mode).toBe('exploration');

    // Carnet de route : onglet ouvert éclairé, flamme sur la ligne visée au doigt.
    await page.locator('.hud-menu').tap();
    await expect(page.locator('.menu')).toBeVisible();
    await page.locator('[data-o=options]').tap();
    await expect(page.locator('.onglet.actif')).toHaveText('Options');
    const vib = page.locator('.menu-corps button', { hasText: 'Vibrations' });
    await vib.dispatchEvent('pointerdown', { bubbles: true, pointerType: 'touch' });
    await expect(vib).toHaveClass(/focus/);
    await expect(page.locator('.menu-corps .focus')).toHaveCount(1);
    expect(await flammeSur(page, '.menu-corps .focus')).toBe(true);
    await cibles(page, '.menu-corps button', 48);
    for (const sel of ['.menu h2', '.onglet.actif', '.menu-corps .focus', '.menu-infos']) await lisibleAA(page, sel);
    expect(await defauts(page, '.menu')).toEqual([]);
    expect(await interditsEnPartie(page)).toEqual([]);
  });

  test('en jeu : consigne dans la lumière, anneau, lanterne et Halte, rien d’interdit au-dessus du canvas', async ({ page }) => {
    const erreurs = await surveillerErreurs(page);
    await accueil(page);
    await page.getByTestId('principal').tap();
    await expect.poll(async () => (await etat(page)).mode).toBe('exploration');
    await page.evaluate(() => document.fonts.ready);
    // La consigne s'écrit dans une tache de lumière (image peinte d'avance), ni fond plein ni cadre.
    const obj = page.locator('.hud-objectif');
    await expect(obj).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(obj).toHaveCSS('border-top-width', '0px');
    await lueurPeinte(page, '.hud-objectif');
    await expect(obj).toHaveCSS('pointer-events', 'none');
    // La croix est un anneau de lumière, le bouton A la lanterne, la pause une petite lanterne « Halte ».
    for (const [sel, pseudo] of [['.hud', '::before'], ['.croix', '::before'], ['.croix', '::after'], ['.a-halo', ''], ['.grain', '']] as const) await lueurPeinte(page, sel, pseudo);
    await expect(page.locator('.croix')).toHaveCSS('border-radius', '50%');
    expect(await page.locator('.a-lanterne').evaluate((e) => getComputedStyle(e).backgroundImage)).toMatch(/^url\("data:image\/svg\+xml;base64,/);
    await expect(page.locator('.btn-a b')).toHaveText('agir');
    await expect(page.locator('.hud-menu')).toContainText('Halte');
    expect(await page.locator('.halte-lanterne').evaluate((e) => getComputedStyle(e).backgroundImage)).toMatch(/^url\("data:image\/svg\+xml;base64,/);
    // Les dessins ne prennent aucun toucher : c'est la croix qui reçoit le doigt, jusque sur ses flèches.
    for (const [sel, pseudo] of [['.croix', '::before'], ['.croix', '::after'], ['.croix i', ''], ['.a-lanterne', ''], ['.a-halo', '']] as const) expect(await page.locator(sel).first().evaluate((e, p) => getComputedStyle(e, p || null).pointerEvents, pseudo)).toBe('none');
    const croix = (await page.locator('.croix').boundingBox())!;
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.classList.contains('croix'), [croix.x + croix.width / 2, croix.y + croix.height * 0.12])).toBe(true);
    await cibles(page, '.hud button, .hud .croix', 48);
    expect(await interditsEnPartie(page)).toEqual([]);
    // Après le premier geste, toujours rien d'animé au repos au-dessus du canvas.
    await page.evaluate(() => window.__kevlegende!.evenement('odile'));
    await finirDialogues(page);
    await page.waitForTimeout(3000);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity && !((a.effect as KeyframeEffect).target as Element).closest('.titre')).map((a) => `${a instanceof CSSAnimation ? a.animationName : a instanceof CSSTransition ? a.transitionProperty : '?'} sur ${((a.effect as KeyframeEffect).target as Element).className}`))).toEqual([]);
    for (const sel of ['.hud-lieu-nom', '.hud-acte', '.hud-objectif small', '.hud-objectif-texte', '.hud-or-nombre', '.halte-mot', '.btn-a b']) await lisibleAA(page, sel);
    expect(await defauts(page, '.hud')).toEqual([]);

    // Dialogue : feuille de brume, portrait dans son médaillon de lueur.
    await page.evaluate(() => window.__kevlegende!.evenement('odile'));
    await expect(page.locator('.dialogue-boite')).toBeVisible();
    await page.locator('.dialogue-boite').click();
    await page.waitForTimeout(400);
    await expect(page.locator('.portrait')).toHaveCSS('border-radius', '50%');
    await expect(page.locator('.portrait img')).toBeVisible();
    for (const sel of ['.dialogue-boite .nom', '.dialogue-boite .texte']) await lisibleAA(page, sel);
    expect(await defauts(page, '.dialogue')).toEqual([]);
    expect(await interditsEnPartie(page)).toEqual([]);
    await finirDialogues(page);

    // Combat : feuille d'ordres, flamme sur « Attaquer », la lueur suit le clavier.
    await page.evaluate(() => window.__kevlegende!.app.j!.demarrerCombat(['gelee_rosee'], { fuite: true, defaiteOk: false }));
    const attaquer = page.getByRole('button', { name: 'Attaquer' });
    await expect(attaquer).toBeVisible();
    await expect(attaquer).toHaveClass(/focus/);
    expect(await flammeSur(page, '.commandes .focus')).toBe(true);
    await fleche(page, 'ArrowDown');
    await expect(page.locator('.commandes .focus')).toHaveCount(1);
    await expect(attaquer).not.toHaveClass(/focus/);
    await cibles(page, '.combat button', 44);
    await page.waitForTimeout(300);
    for (const sel of ['.commandes .focus', '.cc-nom', '.frise .jeton.heros']) await lisibleAA(page, sel);
    expect(await defauts(page, '.combat')).toEqual([]);
    expect(await interditsEnPartie(page)).toEqual([]);
    expect(erreurs).toEqual([]);
  });

  test('mouvement : le halo respire et la brume dérive au titre, tout s’arrête en mouvement réduit', async ({ page }) => {
    await accueil(page);
    const anim = (sel: string) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).animationName);
    expect(await anim('.halo-grand')).toBe('souffle');
    expect(await anim('.titre-voile')).toBe('derive');
    expect(await anim('.braise')).toBe('monte-braise');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const sel of ['.halo-grand', '.halo-coeur', '.titre-voile', '.titre-brume-bas', '.braise']) expect(await anim(sel)).toBe('none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    // On quitte le titre : halo, braises et brume s'arrêtent pendant le fondu vers la partie.
    await page.getByTestId('principal').tap();
    for (const sel of ['.halo-grand', '.titre-voile', '.braise']) expect(await anim(sel)).toBe('none');
    // Le mouvement ne touche que transform et opacity.
    const proprietes = await page.evaluate(() => [...document.styleSheets].flatMap((f) => [...f.cssRules]).filter((r): r is CSSKeyframesRule => r instanceof CSSKeyframesRule).flatMap((k) => [...k.cssRules].flatMap((r) => [...(r as CSSKeyframeRule).style])));
    expect([...new Set(proprietes)].sort()).toEqual(['opacity', 'transform']);
  });

  test('téléphone couché : la lampe reste sous le pouce, rien ne déborde', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 360 });
    await accueil(page);
    const lampe = (await page.locator('.titre-lampe').boundingBox())!;
    expect(lampe.y / 360).toBeGreaterThan(0.7);
    expect(lampe.y / 360).toBeLessThan(0.8);
    const b = (await page.getByTestId('principal').boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.y + b.height).toBeLessThanOrEqual(360);
    expect(await defauts(page, '.titre')).toEqual([]);
  });
});
