// Couleurs : la planche 16 bits (pêche, bleu, or, nuit), contrastes des textes (≥ 4,5:1), pixels
// nets, et éléments distincts pour les daltoniens (ΔE ≥ 10).
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COULEUR_ELEMENT, SIGLE_ELEMENT } from '../../src/ui/combat/vue';
import { TEINTES } from '../../src/ui/pixel/sprites';
import { contrast, deltaE, hex, simulate, type Deficiency } from '../support/vision';

const dossier = new URL('../../src/ui/', import.meta.url);
const css = [new URL('styles.css', dossier), ...readdirSync(new URL('styles/', dossier)).map((f) => new URL(`styles/${f}`, dossier))].map((u) => readFileSync(u, 'utf8')).join('\n');
const jeton = (nom: string) => {
  const m = css.match(new RegExp(`--${nom}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`jeton introuvable : ${nom}`);
  return hex(m[1]!);
};
const DALTONISMES: Deficiency[] = ['protanopie', 'deutéranopie', 'tritanopie'];

describe('palette : la planche 16 bits', () => {
  it('les quatre teintes de la planche sont les jetons de base', () => {
    expect(css).toMatch(/--peche:\s*#f4b48a/i);
    expect(css).toMatch(/--bleu-fanal:\s*#5b7fb5/i);
    expect(css).toMatch(/--or:\s*#f6d36b/i);
    expect(css).toMatch(/--nuit:\s*#1d2440/i);
  });
  it('les sprites reprennent exactement ces teintes', () => {
    expect([TEINTES.peche, TEINTES.bleu, TEINTES.or, TEINTES.nuit].map((c) => c.toLowerCase())).toEqual(['#f4b48a', '#5b7fb5', '#f6d36b', '#1d2440']);
    for (const [nom, cle] of [['nuit-profonde', 'nuitProfonde'], ['nuit-claire', 'nuitClaire'], ['peche-ombre', 'pecheOmbre'], ['or-ombre', 'orOmbre'], ['ecume', 'ecume']] as const) expect(hex(TEINTES[cle])).toEqual(jeton(nom));
  });
});

describe('palette : lisibilité', () => {
  it('textes écume, or, pêche et alerte sur les fenêtres nuit : 4,5:1 au moins', () => {
    for (const fond of ['nuit', 'nuit-claire', 'nuit-profonde']) {
      for (const texte of ['ecume', 'ecume-douce', 'or', 'peche', 'alerte']) {
        expect(contrast(jeton(texte), jeton(fond)), `${texte} sur ${fond}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  it('touches pêche et or (lettrage nuit), jetons de la frise (lettrage écume) : 4,5:1 au moins', () => {
    expect(contrast(jeton('nuit'), jeton('peche'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(jeton('nuit'), jeton('or'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(jeton('ecume'), jeton('camp-heros'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(jeton('ecume'), jeton('camp-ennemis'))).toBeGreaterThanOrEqual(4.5);
  });
  it('le bleu de la planche, trop pâle pour un texte sur la nuit, ne sert qu’aux filets et aux cadres', () => {
    expect(css).not.toMatch(/(?<![-\w])color:\s*var\(--bleu-fanal\)/);
  });
  it('pixels nets : aucun arrondi, aucun flou, aucune ombre diffuse', () => {
    expect(css).not.toMatch(/border-radius:\s*[1-9]/);
    expect(css).not.toMatch(/blur\(|backdrop-filter/);
    // Toute ombre s'écrit « x y 0 … » : le troisième nombre (le flou) vaut toujours 0.
    const ombres = [...css.matchAll(/(?:^|[\s,(])(-?\d+(?:px)?) (-?\d+(?:px)?) (\d+(?:px)?) (?:-?\d+(?:px)? )?(?:var\(|rgba\(|#)/gm)];
    expect(ombres.length).toBeGreaterThan(20);
    expect(ombres.filter((m) => parseInt(m[3]!, 10) !== 0).map((m) => m[0])).toEqual([]);
  });
});

describe('palette : daltonisme', () => {
  it('les éléments (faiblesses à viser) restent distincts deux à deux (ΔE ≥ 10)', () => {
    const els = Object.keys(COULEUR_ELEMENT) as (keyof typeof COULEUR_ELEMENT)[];
    for (const d of DALTONISMES) {
      for (let i = 0; i < els.length; i++) {
        for (let k = i + 1; k < els.length; k++) {
          const a = els[i]!;
          const b = els[k]!;
          expect(deltaE(simulate(hex(COULEUR_ELEMENT[a]), d), simulate(hex(COULEUR_ELEMENT[b]), d)), `${a} / ${b} en ${d}`).toBeGreaterThanOrEqual(10);
        }
      }
    }
  });
  it('chaque élément porte aussi son initiale (jamais la couleur seule)', () => {
    const sigles = Object.values(SIGLE_ELEMENT);
    expect(new Set(sigles).size).toBe(sigles.length);
    expect(Object.keys(SIGLE_ELEMENT).sort()).toEqual(Object.keys(COULEUR_ELEMENT).sort());
  });
  it('héros et ennemis de la frise, PV et PS : couleurs distinctes, et forme différente pour les camps', () => {
    for (const d of DALTONISMES) {
      expect(deltaE(simulate(jeton('camp-heros'), d), simulate(jeton('camp-ennemis'), d)), d).toBeGreaterThanOrEqual(10);
      expect(deltaE(simulate(jeton('vert'), d), simulate(jeton('bleu'), d)), d).toBeGreaterThanOrEqual(10);
    }
    // Héros : jeton à coins crantés (ombres en croix). Ennemis : carré plein, bordé d'écume.
    expect(css).toMatch(/\.jeton\.heros \{[^}]*box-shadow: 0 -2px 0 0 var\(--camp-heros\)/);
    expect(css).toMatch(/\.jeton\.ennemis \{[^}]*border: 2px solid var\(--ecume\)/);
  });
});
