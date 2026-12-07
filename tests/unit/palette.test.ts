// Couleurs : contrastes des textes (≥ 4,5:1) et éléments distincts pour les daltoniens (ΔE ≥ 10).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COULEUR_ELEMENT, SIGLE_ELEMENT } from '../../src/ui/combat/vue';
import { contrast, deltaE, hex, simulate, type Deficiency } from '../support/vision';

const css = readFileSync(new URL('../../src/ui/styles.css', import.meta.url), 'utf8');
const jeton = (nom: string) => {
  const m = css.match(new RegExp(`--${nom}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`jeton introuvable : ${nom}`);
  return hex(m[1]!);
};
const DALTONISMES: Deficiency[] = ['protanopie', 'deutéranopie', 'tritanopie'];

describe('palette : lisibilité', () => {
  it('textes brun-prune, ambre et sarcelle sur le parchemin : 4,5:1 au moins', () => {
    for (const fond of [jeton('creme'), hex('#fffaf0'), hex('#fff0c9'), hex('#f3ead9')]) {
      for (const texte of ['encre', 'encre-douce', 'prune', 'ambre-encre', 'sarcelle-encre']) {
        expect(contrast(jeton(texte), fond), `${texte}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  it('fond crème plutôt que blanc pur, encre prune plutôt que noir', () => {
    expect(css).not.toMatch(/--creme:\s*#fff(fff)?\b/i);
    expect(css).not.toMatch(/--encre:\s*#000(000)?\b/i);
  });
  it('les textes ne prennent plus l’ambre ou la sarcelle claires sur le parchemin', () => {
    expect(css).not.toMatch(/(?<!-)color:\s*var\(--ambre-fonce\)/);
    expect(css).not.toMatch(/(?<!-)color:\s*var\(--sarcelle\)/);
  });
  it('le bouton principal (encre sur ambre) et le texte crème sur la nuit tiennent 4,5:1', () => {
    expect(contrast(jeton('encre'), jeton('ambre'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(jeton('creme'), hex('#1a1424'))).toBeGreaterThanOrEqual(4.5);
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
      expect(deltaE(simulate(jeton('sarcelle'), d), simulate(hex('#8a3a4a'), d)), d).toBeGreaterThanOrEqual(10);
      expect(deltaE(simulate(jeton('vert'), d), simulate(jeton('bleu'), d)), d).toBeGreaterThanOrEqual(10);
    }
    expect(css).toMatch(/\.jeton\.ennemis \{[^}]*border-radius: 6px/);
  });
});
