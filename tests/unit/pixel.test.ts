// Habillage 16 bits : sprites en pixels (fanal, croix, main…) et vocabulaire du jeu.
import { describe, expect, it } from 'vitest';
import { installerHabillage } from '../../src/ui/pixel/habillage';
import { SPRITES, svgSprite, taille, uriSprite, type NomSprite } from '../../src/ui/pixel/sprites';

const noms = Object.keys(SPRITES) as NomSprite[];

describe('sprites en pixels', () => {
  it('chaque grille est rectangulaire et ne nomme que des couleurs connues', () => {
    for (const n of noms) {
      const s = SPRITES[n];
      const { l, h } = taille(s);
      expect(l, n).toBeGreaterThan(0);
      expect(h, n).toBeGreaterThan(0);
      for (const ligne of s.lignes) {
        expect(ligne.length, `${n} : largeur`).toBe(l);
        for (const c of ligne) if (c !== '.') expect(Object.keys(s.couleurs), `${n} : « ${c} »`).toContain(c);
      }
    }
  });

  it('le SVG est net : coordonnées entières, crispEdges, ni dégradé, ni filtre, ni référence interne', () => {
    for (const n of noms) {
      const svg = svgSprite(SPRITES[n]);
      const { l, h } = taille(SPRITES[n]);
      expect(svg).toContain(`viewBox="0 0 ${l} ${h}"`);
      expect(svg).toContain('shape-rendering="crispEdges"');
      expect(svg).not.toMatch(/url\(|<filter|Gradient|<image|href/);
      const d = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]!).join('');
      expect(d).toMatch(/^(M\d+ \d+h\d+v1h-\d+z)+$/);
    }
  });

  it('une couleur absente de la palette du sprite est refusée', () => {
    expect(() => svgSprite({ lignes: ['A?'], couleurs: { A: '#000000' } })).toThrow(/inconnue/);
  });

  it("l'URI passe le contrôle d'autonomie de l'appli (data:, aucun « # » nu, aucun appel réseau)", () => {
    for (const n of noms) {
      const uri = uriSprite(SPRITES[n]);
      expect(uri.startsWith('url("data:image/svg+xml,')).toBe(true);
      expect(uri.slice(4)).not.toMatch(/#|https?:\/\/(?!www\.w3\.org)/);
    }
  });

  it('le fanal et sa seconde flamme se superposent au pixel près', () => {
    expect(taille(SPRITES.flamme)).toEqual(taille(SPRITES.fanal));
    // La seconde image ne repeint que le verre : jamais l'armature ni le contour.
    SPRITES.flamme.lignes.forEach((ligne, y) => [...ligne].forEach((c, x) => {
      if (c !== '.') expect('NOF', `(${x},${y})`).toContain(SPRITES.fanal.lignes[y]![x]!);
    }));
  });

  it('chaque sprite devient une variable CSS --spr-…', () => {
    const poses = new Map<string, string>();
    installerHabillage({ style: { setProperty: (k: string, v: string) => poses.set(k, v) } } as unknown as HTMLElement);
    expect([...poses.keys()].sort()).toEqual(noms.map((n) => `--spr-${n}`).sort());
    expect(poses.get('--spr-fanal')).toBe(uriSprite(SPRITES.fanal));
  });
});
