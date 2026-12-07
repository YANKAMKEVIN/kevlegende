import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const page = readFileSync(new URL('../../public/confidentialite.html', import.meta.url), 'utf8');

describe('page de confidentialité (Google Play)', () => {
  it('donne une adresse de contact joignable', () => {
    expect(page).toContain('mailto:kevin-creations-contact@googlegroups.com');
  });

  it('nomme le jeu et son éditeur', () => {
    expect(page).toContain('Kevlegende');
    expect(page).toContain('Kevin Creations');
  });

  it('est en français et lisible sur mobile', () => {
    expect(page).toMatch(/<html lang="fr">/);
    expect(page).toContain('name="viewport"');
  });

  it('ne charge aucun script ni traceur', () => {
    expect(page).not.toMatch(/<script/i);
  });
});
