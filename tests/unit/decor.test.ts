// Décor peint composé par carte : le guide de disposition et le recadrage partagent le même cadre.
import { describe, expect, it } from 'vitest';
import { compilerCarte } from '../../src/core/world/map';
import { CARTES } from '../../src/data/maps';
import { cadreGuide, GUIDE_H, GUIDE_W, idDecor } from '../../src/render/peint/decor';

describe('cadre du guide de disposition', () => {
  it('Clairval : cases de 32 px, carte centrée, roche sous l’île comprise', () => {
    const c = compilerCarte(CARTES.clairval!);
    expect(cadreGuide(c.largeur, c.hauteur)).toEqual({ W: 1536, H: 1024, px: 32, x0: 128, y0: 0 });
  });
  it('toute carte tient dans le guide, en cases entières', () => {
    for (const def of Object.values(CARTES)) {
      const c = compilerCarte(def);
      const k = cadreGuide(c.largeur, c.hauteur);
      expect(k.px, def.id).toBeGreaterThanOrEqual(8);
      expect(k.x0 + c.largeur * k.px).toBeLessThanOrEqual(k.W);
      expect(k.y0 + (c.hauteur + 2) * k.px).toBeLessThanOrEqual(k.H);
      expect([k.W, k.H].sort()).toEqual([GUIDE_H, GUIDE_W].sort());
      expect(k.x0).toBeGreaterThanOrEqual(0);
      expect(k.y0).toBeGreaterThanOrEqual(0);
    }
  });
  it('passe en portrait quand la carte est haute (Col du Vent)', () => {
    const c = compilerCarte(CARTES.col!);
    const k = cadreGuide(c.largeur, c.hauteur);
    expect([k.W, k.H, k.px]).toEqual([1024, 1536, 33]);
  });
  it('nomme l’image de décor d’une carte', () => {
    expect(idDecor('clairval')).toBe('carte_clairval');
  });
});
