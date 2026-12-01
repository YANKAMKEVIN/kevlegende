// Mots de fin de combat : titres variés, exploit nommé, prochaine récompense, défaite expliquée.
import { describe, expect, it } from 'vitest';
import { phraseExploit, prochaineRecompense, raisonDefaite, titreVictoire, TITRE_BOSS, TITRES_VICTOIRE, type BilanCombat } from '../../src/core/praise';
import { xpPourNiveau } from '../../src/core/progression';

const bilan = (b: Partial<BilanCombat> = {}): BilanCombat => ({ ennemis: 2, coups: 3, breches: 0, faiblesses: 0, boss: false, pv: 50, pvMax: 80, ko: 0, ...b });

describe('titres de victoire', () => {
  it('six à huit titres distincts, tous exclamatifs', () => {
    expect(TITRES_VICTOIRE.length).toBeGreaterThanOrEqual(6);
    expect(TITRES_VICTOIRE.length).toBeLessThanOrEqual(8);
    expect(new Set(TITRES_VICTOIRE).size).toBe(TITRES_VICTOIRE.length);
    for (const t of TITRES_VICTOIRE) expect(t).toMatch(/ !$/);
  });
  it('varient d’un combat à l’autre et restent stables pour un même combat', () => {
    const vus = new Set<string>();
    for (let g = 0; g < 40; g++) vus.add(titreVictoire(bilan(), g * 7919));
    expect(vus.size).toBeGreaterThanOrEqual(6);
    expect(titreVictoire(bilan(), 12345)).toBe(titreVictoire(bilan(), 12345));
  });
  it('un boss a son propre titre', () => {
    expect(titreVictoire(bilan({ boss: true }), 1)).toBe(TITRE_BOSS);
  });
});

describe('phrase d’exploit', () => {
  it('nomme les créatures, les coups et les Brèches', () => {
    expect(phraseExploit(bilan({ breches: 2 }))).toBe('2 créatures vaincues en 3 coups, 2 Brèches ouvertes.');
    expect(phraseExploit(bilan({ ennemis: 1, coups: 1, breches: 1 }))).toBe('1 créature vaincue en 1 coup, 1 Brèche ouverte.');
  });
  it('salue un combat sans dégât, les faiblesses touchées, ou une victoire de justesse', () => {
    expect(phraseExploit(bilan({ pv: 80 }))).toContain('sans une égratignure');
    expect(phraseExploit(bilan({ faiblesses: 3 }))).toContain('3 faiblesses touchées');
    expect(phraseExploit(bilan({ pv: 10 }))).toContain('de justesse');
    expect(phraseExploit(bilan({ ko: 1 }))).toContain('de justesse');
    expect(phraseExploit(bilan())).toBe('2 créatures vaincues en 3 coups.');
  });
});

describe('prochaine récompense', () => {
  it('annonce le héros le plus proche de son prochain niveau', () => {
    const t = prochaineRecompense([
      { nom: 'Aël', niveau: 3, xp: xpPourNiveau(3) },
      { nom: 'Mira', niveau: 3, xp: xpPourNiveau(4) - 5 },
    ]);
    expect(t).toBe('Mira : encore 5 XP avant le niveau 4.');
  });
  it('au niveau maximal, le dit simplement', () => {
    expect(prochaineRecompense([{ nom: 'Aël', niveau: 60, xp: 0 }])).toContain('niveau maximal');
  });
});

describe('défaite', () => {
  it('dit qui tient encore debout et comment s’y prendre, en une ligne', () => {
    expect(raisonDefaite([{ nom: 'Loup de brume', faiblesseConnue: false }])).toBe('Loup de brume tient encore debout. Essayez d’autres éléments pour trouver sa faiblesse et ouvrir une Brèche.');
    const t = raisonDefaite([
      { nom: 'Gelée', faiblesseConnue: true },
      { nom: 'Gelée', faiblesseConnue: false },
      { nom: 'Corbeau', faiblesseConnue: false },
    ]);
    expect(t).toBe('Gelée ×2 et Corbeau tiennent encore debout. Frappez la faiblesse repérée pour ouvrir une Brèche.');
    expect(t.length).toBeLessThan(140);
  });
});
