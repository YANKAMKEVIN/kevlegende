// Outils partagés des parcours Playwright.
import { expect, type Page } from '@playwright/test';

export const etat = (p: Page) => p.evaluate(() => window.__kevlegende!.etat());

export async function surveillerErreurs(p: Page): Promise<string[]> {
  const erreurs: string[] = [];
  p.on('pageerror', (e) => erreurs.push(String(e)));
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('fonts.g')) erreurs.push(m.text());
  });
  return erreurs;
}

/** Nouvelle partie depuis l'écran titre, en touchant l'écran comme un joueur jusqu'à pouvoir marcher. */
export async function nouvellePartie(p: Page): Promise<void> {
  await p.goto('/');
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.getByTestId('principal').click();
  for (let i = 0; i < 80; i++) {
    const s = await etat(p);
    if (s.mode === 'exploration' && s.attente === null) break;
    if (await p.locator('.carton:not(.cache)').isVisible()) await p.locator('.carton').click();
    else if (await p.locator('.choix-btn').first().isVisible()) await p.locator('.choix-btn').first().click();
    else if (await p.locator('.dialogue-boite').isVisible()) await p.locator('.dialogue-boite').click();
    await p.waitForTimeout(120);
  }
  await expect.poll(async () => (await etat(p)).mode).toBe('exploration');
}

/** Fait défiler dialogues et choix (premier choix) jusqu'au retour à l'exploration. */
export async function finirDialogues(p: Page, max = 60): Promise<void> {
  for (let i = 0; i < max; i++) {
    const s = await etat(p);
    if (s.attente === null) return;
    if (s.attente === 'choix') await p.locator('.choix-btn').first().click();
    else if (s.attente === 'dit') await p.locator('.dialogue-boite').click();
    else if (s.attente === 'titre') await p.locator('.carton').click();
    else return;
    await p.waitForTimeout(80);
  }
}

/**
 * Contraste réel d'un texte, mesuré sur l'image : chaque ligne de texte de l'élément est capturée
 * avec ses lettres effacées (leur lueur éventuelle reste, c'est le fond qu'elles éclairent), puis la
 * couleur du texte est comparée aux pixels du fond. Renvoie le contraste du 5e centile le plus
 * défavorable, ligne par ligne : la brume et la lueur sont des dégradés posés sur la peinture ou
 * sur le monde, leur fond n'a pas de couleur unique.
 */
export async function contrasteMesure(p: Page, sel: string): Promise<number> {
  const lignes = await p.locator(sel).first().evaluate((el) => {
    const out: { x: number; y: number; w: number; h: number; c: string }[] = [];
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.textContent!.trim()) continue;
      const parent = n.parentElement!;
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const b of r.getClientRects()) {
        const x = Math.max(0, Math.floor(b.left));
        const y = Math.max(0, Math.floor(b.top));
        const w = Math.min(innerWidth, Math.ceil(b.right)) - x;
        const h = Math.min(innerHeight, Math.ceil(b.bottom)) - y;
        if (w > 2 && h > 2) out.push({ x, y, w, h, c: getComputedStyle(parent).color });
      }
    }
    el.setAttribute('data-mesure', '');
    const st = document.createElement('style');
    st.id = 'style-mesure';
    st.textContent = '[data-mesure], [data-mesure] * { color: transparent !important; -webkit-text-fill-color: transparent !important; caret-color: transparent !important; }';
    document.head.append(st);
    return out;
  });
  expect(lignes.length, `aucun texte visible dans « ${sel} »`).toBeGreaterThan(0);
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const sharp = (await import('sharp')).default;
  let pire = Infinity;
  try {
    for (const l of lignes) {
      const png = await p.screenshot({ clip: { x: l.x, y: l.y, width: l.w, height: l.h }, animations: 'disabled' });
      const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const [r, g, b] = l.c.match(/[\d.]+/g)!.map(Number) as [number, number, number];
      const lt = luminance(r, g, b);
      const cs: number[] = [];
      for (let i = 0; i < data.length; i += info.channels) {
        const lf = luminance(data[i]!, data[i + 1]!, data[i + 2]!);
        cs.push((Math.max(lt, lf) + 0.05) / (Math.min(lt, lf) + 0.05));
      }
      cs.sort((a, b2) => a - b2);
      pire = Math.min(pire, cs[Math.floor(cs.length * 0.05)]!);
    }
  } finally {
    await p.evaluate(() => {
      document.getElementById('style-mesure')?.remove();
      document.querySelector('[data-mesure]')?.removeAttribute('data-mesure');
    });
  }
  return pire;
}

function luminance(r: number, g: number, b: number): number {
  const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Le texte de l'élément est lisible (AA : 4,5:1 au moins), mesuré sur l'image réelle. */
export async function lisibleAA(p: Page, sel: string, seuil = 4.5): Promise<void> {
  expect(await contrasteMesure(p, sel), `contraste mesuré de « ${sel} »`).toBeGreaterThanOrEqual(seuil);
}
