// Habillage « La lumière du fanal » : dessins vectoriels embarqués et vocabulaire du jeu.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { installerHabillage } from '../../src/ui/lueur/habillage';
import { DESSINS, uriDessin, type NomDessin } from '../../src/ui/lueur/dessins';
import { ACTE_UN, lieuReprise, VERBE, VERBE_PRINCIPAL } from '../../src/ui/titre';

const noms = Object.keys(DESSINS) as NomDessin[];

describe('dessins de la lueur', () => {
  it('chaque dessin est un SVG autonome : ni dégradé, ni filtre, ni image, ni référence interne', () => {
    for (const n of noms) {
      const s = DESSINS[n];
      expect(s, n).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+">.*<\/svg>$/);
      expect(s, n).not.toMatch(/url\(|<filter|Gradient|<image|href|<style|<script/);
    }
  });

  it("l'URI est en base64 et passe le contrôle d'autonomie de l'appli (aucun « # » nu, aucun appel réseau)", () => {
    for (const n of noms) {
      const uri = uriDessin(DESSINS[n]);
      expect(uri.startsWith('url("data:image/svg+xml;base64,')).toBe(true);
      expect(uri.slice(4)).not.toMatch(/#|https?:/);
      expect(atob(uri.slice(31, -2))).toBe(DESSINS[n]);
    }
  });

  it('chaque dessin devient une variable CSS --des-…', () => {
    const poses = new Map<string, string>();
    installerHabillage({ style: { setProperty: (k: string, v: string) => poses.set(k, v) } } as unknown as HTMLElement);
    expect([...poses.keys()].sort()).toEqual(noms.map((n) => `--des-${n}`).sort());
    expect(poses.get('--des-lanterne')).toBe(uriDessin(DESSINS.lanterne));
  });
});

describe('lueurs du HUD', () => {
  // Peints au lancement de la partie, des dégradés CSS au-dessus du canvas faisaient planter
  // l'émulateur Android de la CI : le HUD d'exploration n'en a aucun, ses lueurs sont des images.
  const hud = readFileSync(new URL('../../src/ui/styles/hud.css', import.meta.url), 'utf8');
  it("aucun dégradé CSS dans le HUD d'exploration", () => {
    expect(hud).not.toMatch(/gradient\(/);
  });
  it('chaque lueur est une image WebP embarquée dans le dépôt', () => {
    const images = [...hud.matchAll(/url\('\.\.\/lueur\/([a-z-]+\.webp)'\)/g)].map((m) => m[1]!);
    expect(new Set(images).size).toBeGreaterThanOrEqual(7);
    for (const f of images) {
      expect(existsSync(new URL(`../../src/ui/lueur/${f}`, import.meta.url)), f).toBe(true);
      const octets = readFileSync(new URL(`../../src/ui/lueur/${f}`, import.meta.url));
      expect(octets.subarray(8, 12).toString('latin1'), f).toBe('WEBP');
    }
  });
});

describe('vocabulaire', () => {
  it('on ne joue pas : on suit la lueur, « Suivre » et « la lueur » de part et d’autre de la flamme', () => {
    expect(VERBE_PRINCIPAL).toBe('Suivre la lueur');
    expect([VERBE.suivre, VERBE.lueur]).toEqual(['Suivre', 'la lueur']);
    expect(Object.values(VERBE).join(' ')).not.toMatch(/Jouer|Appareiller|cap/i);
    expect(ACTE_UN).toBe('Acte I · le Fanal qui vacille');
  });
  it('la partie reprise se dit par son acte et son lieu', () => {
    expect(lieuReprise('Acte 2 · Port-Venteux · Niv. 7 · Aël, Mira · 3 h 05')).toBe('Acte 2 · Port-Venteux');
  });
});
