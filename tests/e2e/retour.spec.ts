// Bouton retour du téléphone : la décision prise par l'appli Android (natif.ts) se lit dans le
// navigateur par le crochet, sur le même chemin que le parcours e2e/android.mjs.
import { expect, test } from '@playwright/test';
import { nouvellePartie } from './outils';

const retour = (p: import('@playwright/test').Page) => p.evaluate(() => window.__kevlegende!.retour());

test('retour : menu en exploration, sortie au titre même avec une partie sauvegardée, retour dans « Charger »', async ({ page }) => {
  // Titre sans partie : le retour ferme l'appli.
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('button', { name: 'Suivre la lueur' })).toBeVisible();
  expect(await retour(page)).toBe('exit');

  // En exploration : le retour ouvre le menu.
  await nouvellePartie(page);
  expect(await retour(page)).toBe('menu');

  // Retour au titre depuis le carnet (partie sauvegardée) : la lueur reprend la partie, et le retour ferme l'appli.
  await page.locator('.hud-menu').tap();
  await expect(page.locator('.menu')).toBeVisible();
  await page.locator('[data-o=options]').tap();
  await page.getByRole('button', { name: 'Retour au titre' }).tap();
  await expect(page.locator('.titre-actions button')).toHaveText(['Suivre la lueur', 'Nouvelle partie', 'Charger']);
  expect(await retour(page)).toBe('exit');

  // Sous-menu « Charger » : le retour y revient au menu du titre, puis ferme l'appli.
  await page.getByRole('button', { name: 'Charger', exact: true }).tap();
  await expect(page.locator('.titre-actions.sous-menu')).toBeVisible();
  expect(await retour(page)).toBe('b');
  await page.getByRole('button', { name: 'Retour', exact: true }).tap();
  await expect(page.locator('.titre-actions.sous-menu')).toHaveCount(0);
  expect(await retour(page)).toBe('exit');
});
