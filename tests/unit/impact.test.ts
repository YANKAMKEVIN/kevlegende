// Coups qui portent : arrêt sur coup, taillade, chiffres qui jaillissent, bannière de Brèche, vibrations.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { arretCoup, BANNIERE, banniereBreche, motifVibration, popNombre, TAILLADE, taillade, vibrer } from '../../src/ui/combat/impact';

describe('arrêt sur coup', () => {
  it('plus long pour une faiblesse ou un critique, plus encore pour une Brèche', () => {
    const normal = arretCoup({});
    const fort = arretCoup({ faible: true });
    expect(arretCoup({ critique: true })).toBe(fort);
    expect(fort).toBeGreaterThan(normal);
    expect(arretCoup({ breche: true })).toBeGreaterThan(fort);
    expect(arretCoup({ breche: true })).toBeLessThanOrEqual(0.2);
    expect(normal).toBeGreaterThan(0);
  });

  it('aucun en mouvement réduit', () => {
    expect(arretCoup({ breche: true }, true)).toBe(0);
    expect(arretCoup({ faible: true }, true)).toBe(0);
  });
});

describe('taillade', () => {
  it('se trace très vite puis s’efface en s’amincissant', () => {
    const debut = taillade(0.01)!;
    const trace = taillade(0.07)!;
    const fin = taillade(TAILLADE * 0.95)!;
    expect(debut.trace).toBeGreaterThan(0);
    expect(debut.trace).toBeLessThan(1);
    expect(trace.trace).toBeCloseTo(1);
    expect(trace.alpha).toBeCloseTo(1);
    expect(fin.alpha).toBeLessThan(0.2);
    expect(fin.epaisseur).toBeLessThan(trace.epaisseur);
    expect(taillade(TAILLADE)).toBeNull();
    expect(taillade(-0.1)).toBeNull();
  });
});

describe('chiffres qui jaillissent', () => {
  it('dépasse puis se pose à sa taille', () => {
    let pic = 0;
    for (let a = 0; a <= 0.16; a += 0.005) pic = Math.max(pic, popNombre(a, 1).echelle);
    expect(pic).toBeGreaterThan(1.25);
    expect(pic).toBeLessThan(1.6);
    expect(popNombre(0, 1).echelle).toBeCloseTo(0.4);
    expect(popNombre(0.5, 1).echelle).toBe(1);
  });

  it('monte en arc vers son côté, puis s’efface', () => {
    const g = popNombre(0.3, -1);
    const d = popNombre(0.3, 1);
    expect(g.dx).toBeLessThan(0);
    expect(d.dx).toBeGreaterThan(0);
    expect(d.dy).toBeLessThan(0);
    expect(popNombre(0.55, 1).dy).toBeLessThan(popNombre(0.2, 1).dy);
    expect(popNombre(0.5, 1).alpha).toBe(1);
    expect(popNombre(1.3, 1).alpha).toBe(0);
  });
});

describe('bannière de Brèche', () => {
  it('glisse depuis la gauche, tient au centre, repart à droite', () => {
    expect(banniereBreche(0)!.x).toBeCloseTo(-1);
    expect(Math.abs(banniereBreche(0.4)!.x)).toBeLessThan(0.05);
    expect(banniereBreche(0.4)!.alpha).toBe(1);
    expect(banniereBreche(BANNIERE * 0.99)!.x).toBeGreaterThan(0.8);
    expect(banniereBreche(BANNIERE)).toBeNull();
  });

  it('le combat déclenche la bannière, la taillade et l’arrêt sur coup', () => {
    const src = readFileSync('src/ui/combat/lecture.ts', 'utf8');
    expect(src).toMatch(/vue\.breche\(/);
    expect(src).toMatch(/vue\.frapper\(/);
    expect(src).toMatch(/arretCoup\(/);
  });
});

describe('vibrations', () => {
  afterEach(() => vi.unstubAllGlobals());
  const total = (p: number[]) => p.reduce((a, b) => a + b, 0);

  it('plus le moment compte, plus ça vibre', () => {
    expect(total(motifVibration('victoire'))).toBeGreaterThan(total(motifVibration('breche')));
    expect(total(motifVibration('breche'))).toBeGreaterThan(total(motifVibration('critique')));
    expect(total(motifVibration('critique'))).toBeGreaterThan(total(motifVibration('faible')));
    expect(total(motifVibration('faible'))).toBeGreaterThan(total(motifVibration('coup')));
  });

  it('suit le réglage Vibrations', () => {
    const vibrate = vi.fn();
    const store: Record<string, string> = {};
    vi.stubGlobal('navigator', { vibrate, maxTouchPoints: 0 });
    vi.stubGlobal('window', { localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => (store[k] = v) } });
    vibrer('breche');
    expect(vibrate).toHaveBeenCalledWith(motifVibration('breche'));
    store['kevlegende:options'] = JSON.stringify({ vibrations: false });
    vibrate.mockClear();
    vibrer('breche');
    expect(vibrate).not.toHaveBeenCalled();
  });
});
