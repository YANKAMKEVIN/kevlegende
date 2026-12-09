// Arrivée sur une carte : l'écran reste noir jusqu'à ce que ses images peintes soient prêtes (recette Pokemake, ingrédient 8).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compilerCarte } from '../../src/core/world/map';
import { CARTES } from '../../src/data/maps';
import { MONDE } from '../../src/render/peint/catalogue';
import { attendreImages, ESSENCES, imagesCarte } from '../../src/render/peint/carte';
import { idDecor } from '../../src/render/peint/decor';
import { nomPerso } from '../../src/render/peint/monde';
import { solsCarte } from '../../src/render/maplayer';
import { texturesCarte } from '../../src/render/peint/sols';

const cartes = Object.values(CARTES).map(compilerCarte);

describe('images peintes d’une carte', () => {
  it('ne demande que des images qui existent, et toutes celles du sol, des habitants et de l’équipe', () => {
    for (const c of cartes) {
      const ids = imagesCarte(c, ['ael', 'mira']);
      for (const id of ids) expect(MONDE.has(id), `${c.def.id} : ${id}`).toBe(true);
      if (MONDE.has(idDecor(c.def.id))) expect(ids, c.def.id).toContain(idDecor(c.def.id));
      else for (const t of texturesCarte(solsCarte(c))) expect(ids, `${c.def.id} : sol ${t}`).toContain(t);
      for (const n of c.def.pnj ?? []) expect(ids, `${c.def.id} : ${n.id}`).toContain(`perso_${nomPerso(n.apparence)}`);
      expect(ids).toContain('perso_ael');
      expect(ids).toContain('perso_mira');
    }
  });

  it('demande les arbres de l’essence de la carte et les falaises des îles', () => {
    const avecArbres = cartes.filter((c) => !MONDE.has(idDecor(c.def.id)) && c.grille.some((l) => l.includes('T')));
    for (const c of avecArbres) expect(imagesCarte(c), c.def.id).toContain(`arbre_${ESSENCES[c.def.id] ?? 'feuillu'}`);
    // Tant qu'il reste des cartes en sols peints : falaise de l'île selon son sol.
    for (const c of cartes.filter((c) => !MONDE.has(idDecor(c.def.id)) && c.def.ambiance === 'jour' && c.def.solDefaut === '.'))
      expect(imagesCarte(c), c.def.id).toContain('falaise_herbe');
    const maison = cartes.find((c) => c.def.id === 'maison_ael')!;
    expect(imagesCarte(maison).some((id) => id.startsWith('falaise_'))).toBe(false);
  });

  it('une carte au décor peint n’attend que son décor et ce qui est posé dessus', () => {
    const clairval = cartes.find((c) => c.def.id === 'clairval')!;
    const ids = imagesCarte(clairval, ['ael']);
    expect(ids).toContain('carte_clairval');
    expect(ids.some((id) => id.startsWith('sol_') || id.startsWith('falaise_') || id.startsWith('arbre_'))).toBe(false);
    expect(ids).toEqual(expect.arrayContaining(['prop_maison', 'prop_puits', 'perso_ael', 'prop_coffre']));
  });
});

describe('attente des images', () => {
  const ImageOrigine = globalThis.Image;
  afterEach(() => {
    vi.useRealTimers();
    (globalThis as { Image?: unknown }).Image = ImageOrigine;
  });

  it('se résout tout de suite quand rien n’est à charger', async () => {
    expect(await attendreImages([], 1000)).toBe(true);
  });

  it('ne bloque jamais plus que le délai maximal', async () => {
    vi.useFakeTimers();
    // Une image qui ne finit jamais de charger (réseau coupé).
    (globalThis as { Image?: unknown }).Image = class {
      decoding = '';
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src = '';
    };
    const id = [...MONDE].find((x) => x.startsWith('perso_'))!;
    const p = attendreImages([id], 1200);
    await vi.advanceTimersByTimeAsync(1199);
    let fini: boolean | undefined;
    void p.then((v) => (fini = v));
    await Promise.resolve();
    expect(fini).toBeUndefined();
    await vi.advanceTimersByTimeAsync(2);
    expect(await p).toBe(false);
  });
});
