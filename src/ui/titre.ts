// Écran titre : trois fenêtres en pixels (plaque du titre, peinture encadrée, menu). Le menu n'a
// qu'une grande ligne sous le pouce, « Appareiller » ou « Reprendre le cap » ; « Nouveau départ » et
// « Carnets » la suivent en lignes discrètes quand une partie existe.
import type { Dir } from '../core/types';
import type { Bouton } from '../input/controles';
import { art } from '../render/assets';
import { bouton, h, vider } from './dom';
import { ListeNav } from './listenav';

/** Le vocabulaire du jeu : on ne « joue » pas, on appareille. */
export const VERBE = { nouvelle: 'Appareiller', continuer: 'Reprendre le cap', recommencer: 'Nouveau départ', charger: 'Carnets' } as const;

export interface EmplacementResume {
  id: string;
  titre: string;
  detail: string;
  valide: boolean;
}

export interface RappelsTitre {
  continuer: (() => void) | null;
  nouvelle: () => void;
  emplacements: () => EmplacementResume[];
  charger: (id: string) => void;
  son: (id: string) => void;
}

export class EcranTitre {
  readonly el: HTMLElement;
  private actions: HTMLElement;
  private fond: HTMLElement;
  private nav: ListeNav;
  private sousMenu = false;

  constructor(private r: RappelsTitre) {
    this.fond = h('div', { class: 'titre-fond' });
    this.actions = h('div', { class: 'titre-actions' });
    this.el = h(
      'div',
      { class: 'titre cache' },
      this.fond,
      h('div', { class: 'titre-logo' }, h('h1', {}, 'Kevlegende'), h('p', {}, 'Les Fanaux de la Brume'), h('i', { class: 'titre-fanal', 'aria-hidden': 'true' })),
      this.actions,
      h('p', { class: 'titre-pied' }, 'Cinq actes · Hors connexion · Entrée pour appareiller'),
    );
    this.nav = new ListeNav(this.actions);
  }

  ouvrir(r?: RappelsTitre): void {
    if (r) this.r = r;
    this.el.classList.remove('cache');
    const img = art('titre');
    this.fond.style.backgroundImage = img ? `url("${img.src}")` : '';
    this.principal();
  }
  masquer(): void {
    this.el.classList.add('cache');
  }
  /** Sous-menu « Carnets » ouvert (le bouton retour y revient au menu au lieu de fermer l'appli). */
  get enSousMenu(): boolean {
    return this.sousMenu;
  }

  private principal(): void {
    this.sousMenu = false;
    vider(this.actions);
    this.actions.classList.remove('sous-menu');
    const geant = 'btn btn-principal btn-geant';
    const nouvelle = () => this.r.nouvelle();
    const continuer = this.r.continuer;
    this.actions.append(continuer ? bouton(VERBE.continuer, () => continuer(), geant, { 'data-testid': 'principal' }) : bouton(VERBE.nouvelle, nouvelle, geant, { 'data-testid': 'principal' }));
    const discrets = h('div', { class: 'titre-discrets' });
    if (continuer) discrets.append(bouton(VERBE.recommencer, nouvelle, 'btn btn-discret'));
    if (this.r.emplacements().some((e) => e.valide)) discrets.append(bouton(VERBE.charger, () => this.charger(), 'btn btn-discret'));
    if (discrets.childElementCount) this.actions.append(discrets);
    else this.actions.append(h('p', { class: 'titre-note' }, 'Acte I · Cinq Fanaux à rallumer'));
    this.nav.i = 0;
    this.nav.maj();
  }

  private charger(): void {
    this.sousMenu = true;
    this.r.son('menu');
    vider(this.actions);
    this.actions.classList.add('sous-menu');
    for (const e of this.r.emplacements()) {
      const b = bouton('', () => this.r.charger(e.id), 'ligne-objet', { disabled: !e.valide });
      b.append(h('span', { class: 'lo-nom' }, e.titre), h('span', { class: 'lo-desc' }, e.detail));
      this.actions.append(b);
    }
    this.actions.append(bouton('Retour', () => this.principal(), 'btn'));
    this.nav.i = 0;
    this.nav.maj();
  }

  bouton(b: Bouton): void {
    if (b === 'a') this.nav.valider();
    else if (this.sousMenu) this.principal();
  }
  dir(d: Dir): void {
    this.nav.dir(d);
  }
}
