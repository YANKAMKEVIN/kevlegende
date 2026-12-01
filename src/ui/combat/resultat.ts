// Carte de fin de combat : titre qui varie, exploit nommé, gains, puis la prochaine récompense
// en dernier. Les lignes arrivent en file (une toutes les 300 ms, sans délai en mouvement réduit) ;
// le bouton répond tout de suite, la célébration ne bloque jamais la main.
import type { BattleEvent, BattleState } from '../../core/battle/types';
import type { Jeu, Recompense } from '../../core/game';
import { phraseExploit, prochaineRecompense, raisonDefaite, titreVictoire, TITRE_DEFAITE, type BilanCombat } from '../../core/praise';
import { hero } from '../../data/heroes';
import { item } from '../../data/items';
import { skill } from '../../data/skills';
import { bouton, h } from '../dom';

/** Compteurs tenus pendant le combat (remis à zéro à chaque combat). */
export class Compteurs {
  coups = 0;
  breches = 0;
  faiblesses = 0;
  ko = 0;
  reset(): void {
    this.coups = this.breches = this.faiblesses = this.ko = 0;
  }
  noter(ev: BattleEvent, b: BattleState): void {
    if (ev.t === 'brise') this.breches++;
    else if (ev.t === 'degats' && ev.faible && b.combattants.find((c) => c.uid === ev.cible)?.camp === 'ennemis') this.faiblesses++;
    else if (ev.t === 'ko' && b.combattants.find((c) => c.uid === ev.cible)?.camp === 'heros') this.ko++;
  }
  bilan(b: BattleState): BilanCombat {
    const heros = b.combattants.filter((c) => c.camp === 'heros');
    return {
      ennemis: b.combattants.filter((c) => c.camp === 'ennemis').length,
      coups: Math.max(1, this.coups),
      breches: this.breches,
      faiblesses: this.faiblesses,
      boss: b.boss,
      pv: heros.reduce((s, c) => s + Math.max(0, c.pv), 0),
      pvMax: heros.reduce((s, c) => s + c.stats.pvMax, 0),
      ko: this.ko,
    };
  }
}

/** Ligne de la file : `--i` fixe son rang d'apparition. */
const ligne = (i: number, classe: string, texte: string, testid?: string) => h('p', { class: `file ${classe}`, style: `--i:${i}`, 'data-testid': testid }, texte);

export interface ActionsResultat {
  continuer: () => void;
  reessayer: () => void;
  reprendre: () => void;
}

export function carteVictoire(j: Jeu, b: BattleState, c: Compteurs, rec: Recompense, a: ActionsResultat): HTMLElement {
  const bilan = c.bilan(b);
  const lignes: HTMLElement[] = [];
  let i = 0;
  lignes.push(h('h2', { class: 'file', style: `--i:${i++}`, 'data-testid': 'titre-resultat' }, titreVictoire(bilan, b.rng)));
  lignes.push(ligne(i++, 'exploit', phraseExploit(bilan), 'exploit'));
  lignes.push(ligne(i++, 'gains', `+${rec.xp} XP · +${rec.or} ◈`));
  for (const o of rec.butin) lignes.push(ligne(i++, 'butin', `Butin : ${item(o).nom}`));
  for (const n of rec.niveaux) {
    lignes.push(ligne(i++, 'niveau', `${hero(n.hero).nom} passe au niveau ${n.a} !`));
    for (const s of n.nouvellesCompetences) lignes.push(ligne(i++, 'nouvelle', `Nouvelle technique : ${skill(s).nom}`));
  }
  const equipe = j.p.equipe.map((x) => ({ nom: hero(x.id).nom, niveau: x.niveau, xp: x.xp }));
  lignes.push(ligne(i++, 'prochaine', prochaineRecompense(equipe), 'suite'));
  return h('div', { class: 'res-carte' }, lignes, bouton('Continuer', a.continuer, 'btn btn-principal'));
}

export function carteDefaite(b: BattleState, a: ActionsResultat): HTMLElement {
  const restants = b.combattants.filter((c) => c.camp === 'ennemis' && c.pv > 0).map((c) => ({ nom: c.nom, faiblesseConnue: c.revelees.length > 0 }));
  return h(
    'div',
    { class: 'res-carte defaite' },
    h('h2', {}, TITRE_DEFAITE),
    h('p', { 'data-testid': 'raison' }, raisonDefaite(restants)),
    bouton('Réessayer le combat', a.reessayer, 'btn btn-principal'),
    bouton('Reprendre la dernière sauvegarde', a.reprendre, 'btn btn-discret'),
  );
}

export function carteSimple(titre: string, a: ActionsResultat): HTMLElement {
  return h('div', { class: 'res-carte' }, h('h2', {}, titre), bouton('Continuer', a.continuer, 'btn btn-principal'));
}
