// Couleurs et matière de « La lumière du fanal » : la planche D (brume, nuit, lueur, nuage),
// contrastes des textes (≥ 4,5:1, y compris sur la brume posée sur du noir), dégradés doux
// (ni arrêt franc ni répétition), aucune propriété qui fait tomber l'émulateur Android, et
// éléments distincts pour les daltoniens (ΔE ≥ 10).
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COULEUR_ELEMENT, SIGLE_ELEMENT } from '../../src/ui/combat/vue';
import { TEINTES } from '../../src/ui/lueur/dessins';
import { contrast, deltaE, hex, simulate, type Deficiency, type Rgb } from '../support/vision';

const dossier = new URL('../../src/ui/', import.meta.url);
const css = [new URL('styles.css', dossier), ...readdirSync(new URL('styles/', dossier)).map((f) => new URL(`styles/${f}`, dossier))].map((u) => readFileSync(u, 'utf8')).join('\n');
const jeton = (nom: string) => {
  const m = css.match(new RegExp(`--${nom}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`jeton introuvable : ${nom}`);
  return hex(m[1]!);
};
const DALTONISMES: Deficiency[] = ['protanopie', 'deutéranopie', 'tritanopie'];
/** Couleur `c` posée avec l'opacité `a` sur le fond `f`. */
const poser = (c: Rgb, a: number, f: Rgb): Rgb => c.map((v, k) => Math.round(v * a + f[k]! * (1 - a))) as Rgb;
const NOIR: Rgb = [0, 0, 0];

/** Les dégradés de la feuille, chacun découpé en arrêts de couleur (virgules de premier niveau). */
function degrades(source: string): { texte: string; arrets: string[] }[] {
  const out: { texte: string; arrets: string[] }[] = [];
  for (const m of source.matchAll(/(?:repeating-)?(?:linear|radial|conic)-gradient\(/g)) {
    let i = m.index! + m[0].length;
    let prof = 1;
    let part = '';
    const parts: string[] = [];
    for (; i < source.length && prof > 0; i++) {
      const c = source[i]!;
      if (c === '(') prof++;
      if (c === ')') prof--;
      if (prof === 0) break;
      if (c === ',' && prof === 1) {
        parts.push(part.trim());
        part = '';
      } else part += c;
    }
    parts.push(part.trim());
    out.push({ texte: source.slice(m.index!, i + 1), arrets: parts.filter((p) => /rgba?\(|#[0-9a-f]{3,6}|var\(--|transparent/i.test(p)) });
  }
  return out;
}

describe('palette : la planche D', () => {
  it('les quatre teintes de la planche sont les jetons de base, et les dessins les reprennent', () => {
    expect(css).toMatch(/--brume:\s*#efe6ee/i);
    expect(css).toMatch(/--nuit:\s*#1e2f55/i);
    expect(css).toMatch(/--lueur:\s*#ffd98a/i);
    expect(css).toMatch(/--nuage:\s*#f6be96/i);
    for (const [nom, cle] of [['brume', 'brume'], ['nuit', 'nuit'], ['lueur', 'lueur'], ['nuage', 'nuage'], ['brume-claire', 'brumeClaire'], ['nuit-douce', 'nuitDouce'], ['lueur-claire', 'lueurClaire'], ['braise', 'braise']] as const) expect(hex(TEINTES[cle])).toEqual(jeton(nom));
  });
});

describe('palette : lisibilité', () => {
  it('encres de nuit, encre brune, braise et alerte sur la brume, même posée à 97 % sur du noir : 4,5:1 au moins', () => {
    const fonds = ['brume', 'brume-claire', 'lavande'].flatMap((f) => [jeton(f), poser(jeton(f), 0.97, NOIR)]);
    for (const fond of fonds) for (const texte of ['nuit', 'nuit-douce', 'encre', 'braise-texte', 'alerte']) expect(contrast(jeton(texte), fond), `${texte} sur ${fond}`).toBeGreaterThanOrEqual(4.5);
  });
  it('dans la lueur (option visée, consigne, lanterne) : encre et nuit à 4,5:1 au moins', () => {
    for (const fond of ['lueur', 'lueur-claire', 'nuage']) for (const texte of ['encre', 'nuit', 'braise-texte']) expect(contrast(jeton(texte), jeton(fond)), `${texte} sur ${fond}`).toBeGreaterThanOrEqual(4.5);
  });
  it('cartons de nuit (lueur et écume) et jetons de la frise (écume) : 4,5:1 au moins', () => {
    for (const texte of ['lueur', 'ecume', 'lueur-claire']) expect(contrast(jeton(texte), jeton('nuit')), texte).toBeGreaterThanOrEqual(4.5);
    expect(contrast(jeton('ecume'), jeton('camp-heros'))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(jeton('ecume'), jeton('camp-ennemis'))).toBeGreaterThanOrEqual(4.5);
  });
  it('la braise de la planche, trop claire pour un texte sur la brume, ne sert qu’aux jauges et aux décors', () => {
    expect(contrast(jeton('braise'), jeton('brume-claire'))).toBeLessThan(4.5);
    expect(css).not.toMatch(/(?<![-\w])color:\s*var\(--braise\)/);
    expect(css).not.toMatch(/(?<![-\w])color:\s*var\(--nuage\)/);
  });
});

describe('matière : rien de ce qui fait tomber l’émulateur Android', () => {
  it('ni mélange de calques, ni filtre, ni flou d’arrière-plan, ni découpe, ni will-change dans les feuilles', () => {
    expect(css).not.toMatch(/mix-blend-mode|backdrop-filter|clip-path|will-change|(?<![-\w])filter\s*:/);
  });
  it('des dégradés doux : jamais répétés, jamais d’arrêt franc', () => {
    // Ceux des feuilles et ceux que scripts/lueurs.mjs peint en images pour le HUD.
    const tous = degrades(css + readFileSync(new URL('../../scripts/lueurs.mjs', import.meta.url), 'utf8'));
    expect(tous.length).toBeGreaterThan(25);
    for (const d of tous) {
      expect(d.texte, 'dégradé répété').not.toMatch(/^repeating-/);
      const positions: number[] = [];
      for (const a of d.arrets) {
        const pos = [...a.matchAll(/(?:^|\s)(-?[\d.]+)%(?=\s|$)/g)].map((m) => Number(m[1]));
        expect(pos.length, `deux positions sur un arrêt (bande nette) : ${d.texte}`).toBeLessThanOrEqual(1);
        if (pos.length) positions.push(pos[0]!);
      }
      for (let i = 1; i < positions.length; i++) expect(positions[i]! - positions[i - 1]!, `arrêt franc dans ${d.texte}`).toBeGreaterThanOrEqual(5);
    }
  });
  it('aucun dessin en pixels ni police bitmap de l’ancienne identité', () => {
    expect(css).not.toMatch(/Pixelify|--spr-|image-rendering|steps\(/);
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
    // Héros : jeton rond. Ennemis : carré bordé d'écume.
    expect(css).toMatch(/\.jeton\.heros \{[^}]*border-radius: 50%/);
    expect(css).toMatch(/\.jeton\.ennemis \{[^}]*border-radius: 0; border: 2px solid var\(--ecume\)/);
  });
});
