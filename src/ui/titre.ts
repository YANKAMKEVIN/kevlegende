// Écran titre « La lumière du fanal » : la peinture d'Aël tenant son fanal occupe tout l'écran,
// cadrée pour que la lampe tombe vers 75 % de la hauteur. Le bouton principal est le halo de la
// lampe : « Suivre » et « la lueur » s'écrivent de part et d'autre de la flamme, l'acte (ou la
// partie reprise) en dessous. Le titre et les choix secondaires s'écrivent dans la brume.
import type { Dir } from '../core/types';
import type { Bouton } from '../input/controles';
import { art } from '../render/assets';
import { bouton, h, vider } from './dom';
import { ListeNav } from './listenav';

/** Le vocabulaire du jeu : on ne « joue » pas, on suit la lueur du fanal. */
export const VERBE = { suivre: 'Suivre', lueur: 'la lueur', nouvelle: 'Nouvelle partie', charger: 'Charger', reprendre: 'Reprendre' } as const;
/** Libellé complet du bouton principal. */
export const VERBE_PRINCIPAL = `${VERBE.suivre} ${VERBE.lueur}`;
/** Sous la flamme, pour une nouvelle partie. */
export const ACTE_UN = 'Acte I · le Fanal qui vacille';

export interface EmplacementResume {
  id: string;
  titre: string;
  detail: string;
  valide: boolean;
}

export interface RappelsTitre {
  continuer: (() => void) | null;
  /** Où reprend la partie la plus récente (« Acte 1 · Clairval · … »), si elle existe. */
  reprise: string | null;
  nouvelle: () => void;
  emplacements: () => EmplacementResume[];
  charger: (id: string) => void;
  son: (id: string) => void;
}

/** Lieu de reprise : les deux premiers éléments du résumé (« Acte 1 · Clairval »). */
export const lieuReprise = (detail: string): string => detail.split(' · ').slice(0, 2).join(' · ');

export class EcranTitre {
  readonly el: HTMLElement;
  private actions: HTMLElement;
  private peinture: HTMLElement;
  private nav: ListeNav;
  private sousMenu = false;

  constructor(private r: RappelsTitre) {
    this.peinture = h('div', { class: 'titre-peinture', role: 'img', 'aria-label': 'Aël tient son fanal devant les îles flottantes' });
    this.actions = h('div', { class: 'titre-actions' });
    const deco = (classe: string) => h('div', { class: classe, 'aria-hidden': 'true' });
    this.el = h(
      'div',
      { class: 'titre cache' },
      this.peinture,
      deco('brume titre-voile'),
      h('header', { class: 'titre-logo' }, h('h1', {}, 'Kevlegende'), h('p', {}, 'Les Fanaux de la Brume'), h('small', {}, 'un conte en cinq actes')),
      h('div', { class: 'titre-lampe', 'aria-hidden': 'true' }, deco('halo halo-grand'), deco('halo halo-coeur'), deco('braise b1'), deco('braise b2'), deco('braise b3')),
      deco('brume titre-brume-bas'),
      this.actions,
      h('p', { class: 'titre-pied' }, 'Cinq fanaux à rallumer · se joue hors connexion'),
    );
    this.nav = new ListeNav(this.actions);
  }

  ouvrir(r?: RappelsTitre): void {
    if (r) this.r = r;
    this.el.classList.remove('cache', 'titre-part');
    const img = art('titre');
    this.peinture.style.backgroundImage = img ? `url("${img.src}")` : '';
    this.principal();
  }
  masquer(): void {
    this.el.classList.add('cache');
  }
  /** Sous-menu « Charger » ouvert (le bouton retour y revient au menu au lieu de fermer l'appli). */
  get enSousMenu(): boolean {
    return this.sousMenu;
  }

  private principal(): void {
    this.sousMenu = false;
    vider(this.actions);
    this.actions.classList.remove('sous-menu');
    this.el.classList.remove('titre-sous-menu');
    const continuer = this.r.continuer;
    const sous = continuer && this.r.reprise ? `${VERBE.reprendre} · ${lieuReprise(this.r.reprise)}` : ACTE_UN;
    const flamme = bouton('', () => this.partir(continuer ?? (() => this.r.nouvelle())), 'btn-flamme', { 'data-testid': 'principal', 'aria-describedby': 'titre-sous', 'data-mode': continuer ? 'reprendre' : 'nouvelle' });
    flamme.append(h('span', { class: 'mot mot-g' }, VERBE.suivre), ' ', h('span', { class: 'mot mot-d' }, VERBE.lueur));
    this.actions.append(flamme, h('p', { class: 'titre-sous', id: 'titre-sous' }, sous));
    const discrets: HTMLElement[] = [];
    if (continuer) discrets.push(bouton(VERBE.nouvelle, () => this.partir(() => this.r.nouvelle()), 'btn-brume'));
    if (this.r.emplacements().some((e) => e.valide)) discrets.push(bouton(VERBE.charger, () => this.charger(), 'btn-brume'));
    if (discrets.length) this.actions.append(h('nav', { class: 'titre-discrets', 'aria-label': 'Menu' }, discrets.flatMap((b, i) => (i ? [h('i', { 'aria-hidden': 'true' }), b] : [b]))));
    this.nav.i = 0;
    this.nav.maj();
  }

  private charger(): void {
    this.sousMenu = true;
    this.r.son('menu');
    vider(this.actions);
    this.actions.classList.add('sous-menu');
    this.el.classList.add('titre-sous-menu');
    this.actions.append(h('h2', {}, 'Charger une partie'));
    for (const e of this.r.emplacements()) {
      const b = bouton('', () => this.partir(() => this.r.charger(e.id)), 'ligne-objet', { disabled: !e.valide });
      b.append(h('span', { class: 'lo-nom' }, e.titre), h('span', { class: 'lo-desc' }, e.detail));
      this.actions.append(b);
    }
    this.actions.append(bouton('Retour', () => this.principal(), 'btn'));
    this.nav.i = 0;
    this.nav.maj();
  }

  /** On quitte le titre : le halo et la brume s'arrêtent pendant le fondu (moins à composer). */
  private partir(action: () => void): void {
    this.el.classList.add('titre-part');
    action();
  }

  bouton(b: Bouton): void {
    if (b === 'a') this.nav.valider();
    else if (this.sousMenu) this.principal();
  }
  dir(d: Dir): void {
    this.nav.dir(d);
  }
}
