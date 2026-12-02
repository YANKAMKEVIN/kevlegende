// Premier geste guidé : la main mène Aël jusqu'à Odile, puis au bouton A ; ensuite plus jamais.
import { describe, expect, it } from 'vitest';
import { Jeu } from '../../src/core/game';
import { etapeGuide, GUIDE_FINI } from '../../src/core/guide';
import { MONDE } from '../../src/data/monde';
import { deballer, emballer } from '../../src/save/schema';

/** Nouvelle partie : l'Acte I s'ouvre sur son récit (affiché en bandeau par l'interface, sans attendre de toucher). */
function reveil(graine = 3): Jeu {
  const j = Jeu.nouvelle(MONDE, graine);
  expect(j.attente?.type).toBe('titre');
  if (j.attente?.type === 'titre') expect(j.attente.recit).toContain('le Fanal a vacillé');
  j.continuer();
  expect(j.mode).toBe('exploration');
  expect(j.attente).toBeNull();
  return j;
}

/** Suit la main comme un joueur : un pas dans la direction montrée, ou A quand elle le montre. */
function suivre(j: Jeu, max = 30): number {
  for (let n = 0; n < max; n++) {
    const e = etapeGuide(j);
    if (!e) return n;
    if (e.cible === 'a') {
      expect(j.interagir()).toBe('pnj');
      return n + 1;
    }
    j.deplacer(e.dir);
  }
  throw new Error('la main ne mène pas à Odile');
}

describe('guide du premier geste', () => {
  it('commence sur la croix, puis montre A face à Odile, en quelques gestes', () => {
    const j = reveil();
    expect(etapeGuide(j)).toEqual({ cible: 'croix', dir: 'droite' });
    const gestes = suivre(j);
    expect(gestes).toBeLessThanOrEqual(10);
    expect(j.attente?.type).toBe('dit');
    expect(etapeGuide(j)).toBeNull();
  });

  it('disparaît une fois Odile écoutée et ne revient jamais, même après rechargement', () => {
    const j = reveil();
    suivre(j);
    while (j.attente) j.continuer();
    expect(j.p.flags[GUIDE_FINI]).toBe(true);
    expect(j.p.inventaire['lanterne']).toBe(1);
    expect(j.p.quetes['q_fanal']).toBe('active');
    expect(etapeGuide(j)).toBeNull();
    const k = Jeu.charger(MONDE, deballer(emballer(j.p)).partie);
    expect(etapeGuide(k)).toBeNull();
    k.deplacer('gauche');
    expect(etapeGuide(k)).toBeNull();
    expect(k.objectif()).toContain('Fendril');
  });

  it('Odile retient Aël à la porte tant qu’elle ne lui a pas parlé', () => {
    const j = reveil();
    expect(j.objectif()).toContain('Odile');
    j.p.x = 6;
    j.p.y = 7;
    expect(j.deplacer('bas')).toBe('evenement');
    expect(j.p.carte).toBe('maison_ael');
    expect(j.attente?.type).toBe('dit');
    while (j.attente) j.continuer();
    expect(etapeGuide(j)).not.toBeNull();
  });

  it('ne guide que dans la maison, hors dialogue', () => {
    const j = reveil();
    j.p.carte = 'clairval';
    expect(etapeGuide(j)).toBeNull();
  });

  it('une ancienne partie (intro déjà vue) parle à Odile comme avant', () => {
    const j = reveil();
    j.p.flags[GUIDE_FINI] = true;
    j.p.x = 8;
    j.p.y = 4;
    j.p.dir = 'droite';
    expect(etapeGuide(j)).toBeNull();
    j.interagir();
    let soin = false;
    while (j.attente) {
      if (j.attente.type === 'dit' && j.attente.texte.includes('récupéré toutes ses forces')) soin = true;
      j.continuer();
    }
    expect(soin).toBe(true);
  });
});
