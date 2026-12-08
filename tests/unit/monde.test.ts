// Monde peint : lisières organiques, couverture des matières, catalogue des images et planches de personnages.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { MapDef } from '../../src/core/world/mapdef';
import { TILES } from '../../src/core/world/tiles';
import { APP } from '../../src/data/maps/apparences';
import { CARTES } from '../../src/data/maps';
import { MONDE } from '../../src/render/peint/catalogue';
import { alphaLisiere, bruitLisiere, bruitValeur, rampe, seuillerMasque } from '../../src/render/peint/fondu';
import { couvre, MATIERES, texturesPour } from '../../src/render/peint/matieres';
import { casePose, nomPerso, poseMarche } from '../../src/render/peint/monde';
import { solSous } from '../../src/render/tiles';

const racine = new URL('../../', import.meta.url);
const liste = readFileSync(new URL('outils/monde/liste.txt', racine), 'utf8')
  .split('\n')
  .map((l) => l.split(' ')[0]!)
  .filter(Boolean);
const produits = new Set([...liste, 'sol_herbe', 'sol_paves', 'sol_terre']);
const fondDe = (m: MapDef) =>
  m.solDefaut === 'a' ? 'a' : m.ambiance === 'grotte' ? 'c' : m.ambiance === 'desert' ? 's' : m.ambiance === 'neige' ? 'n' : m.ambiance === 'pale' ? (m.solDefaut === '+' ? '+' : 'j') : '.';

describe('lisières organiques', () => {
  it('rampe douce, bornée, monotone', () => {
    expect(rampe(0, 1, -1)).toBe(0);
    expect(rampe(0, 1, 2)).toBe(1);
    expect(rampe(0, 1, 0.5)).toBeCloseTo(0.5);
    expect(rampe(0, 1, 0.3)).toBeLessThan(rampe(0, 1, 0.31));
  });
  it('un sol plein reste plein, le vide reste vide, le bord dépend du bruit', () => {
    expect(alphaLisiere(1, 0)).toBe(1);
    expect(alphaLisiere(0, 1)).toBe(0);
    expect(alphaLisiere(0.5, 0.1)).toBeLessThan(alphaLisiere(0.5, 0.9));
  });
  it('bruit dans [0,1], déterministe et raccordable', () => {
    for (let i = 0; i < 200; i++) {
      const v = bruitLisiere(i * 7.3, i * 3.1, 24, 5);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    expect(bruitValeur(3.4, 1.2, 8, 1)).toBe(bruitValeur(3.4, 1.2, 8, 1));
    expect(bruitValeur(1.5, 2.5, 8, 1)).toBeCloseTo(bruitValeur(9.5, 10.5, 8, 1));
  });
  it('le seuil ne touche que la lisière', () => {
    const px = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255, 0, 0, 0, 128]);
    seuillerMasque(px, 3, 1, 24);
    expect(px[3]).toBe(0);
    expect(px[7]).toBe(255);
    expect([0, 255].includes(px[11]!) || (px[11]! > 0 && px[11]! < 255)).toBe(true);
  });
});

describe('matières peintes', () => {
  it('chaque sol posé sur une carte a sa matière peinte, et sa texture est au catalogue de production', () => {
    const manque = new Set<string>();
    for (const m of Object.values(CARTES)) {
      const fond = fondDe(m);
      const chars = new Set([...m.plan.join(''), ...Object.values(m.sol ?? {}), m.solDefaut]);
      for (const ch of chars) {
        const t = TILES[solSous(ch, fond)];
        if (!t || t.id === 'ciel') continue;
        if (!MATIERES[t.id]) manque.add(`${m.id}:${t.id}`);
      }
    }
    expect([...manque]).toEqual([]);
    for (const tex of texturesPour(Object.keys(MATIERES) as never)) expect(produits.has(tex), tex).toBe(true);
  });
  it('une matière couvre les cases de rang supérieur (pas de trou sous une lisière)', () => {
    expect(couvre(MATIERES.chemin!, MATIERES.herbe)).toBe(true);
    expect(couvre(MATIERES.herbe!, MATIERES.chemin)).toBe(false);
    expect(couvre(MATIERES.herbe!, undefined)).toBe(false);
  });
});

describe('catalogue des images', () => {
  it('correspond exactement aux fichiers de public/monde', () => {
    const fichiers = readdirSync(new URL('public/monde/', racine))
      .filter((f) => f.endsWith('.webp'))
      .map((f) => f.replace(/\.webp$/, ''))
      .sort();
    expect([...MONDE].sort()).toEqual(fichiers);
  });
  it('la production couvre chaque décor, chaque état allumé et chaque habitant', () => {
    const types = new Set<string>();
    const actifs = new Set<string>();
    for (const m of Object.values(CARTES))
      for (const p of m.props ?? []) {
        types.add(p.type);
        if (p.etat) actifs.add(p.type);
      }
    for (const t of types) expect(produits.has(`prop_${t}`), t).toBe(true);
    for (const t of ['fanal', 'levier', 'brasero', 'miroir', 'puits', 'autel', 'cloche', 'coeur_glace', 'dormeur', 'trone', 'arbre_lune'])
      expect(actifs.has(t) && produits.has(`prop_${t}_actif`), t).toBe(true);
    for (const k of Object.keys(APP)) expect(produits.has(`perso_${k}`), k).toBe(true);
    for (const id of ['prop_coffre', 'prop_coffre_actif', 'prop_porte_bois', 'perso_ael']) expect(produits.has(id), id).toBe(true);
  });
});

describe('planches de personnages', () => {
  it('héros en marche sur 4 × 4, habitants immobiles sur 1 × 4', () => {
    expect(casePose('ael', 'gauche', 0)).toEqual({ col: 0, ligne: 1 });
    expect(casePose('ael', 'haut', 3)).toEqual({ col: 3, ligne: 3 });
    expect(casePose('odile', 'droite', 2)).toEqual({ col: 2, ligne: 0 });
  });
  it('la marche parcourt les 4 poses peintes sur deux cases, immobile en pose 0', () => {
    expect(poseMarche(5, 0)).toBe(0);
    const vues = new Set<number>();
    for (const pas of [0, 1]) for (const m of [0.1, 0.4, 0.6, 0.9]) vues.add(poseMarche(pas, m));
    expect([...vues].sort()).toEqual([0, 1, 2, 3]);
  });
  it('chaque apparence retrouve son nom de planche', () => {
    for (const [k, a] of Object.entries(APP)) expect(nomPerso(a)).toBe(k);
    expect(nomPerso(APP.odile, 'ael')).toBe('ael');
  });
});
