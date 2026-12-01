// Écran titre : illustration, logo et un seul gros bouton sous le pouce (« Nouvelle partie » ou
// « Continuer ») ; Nouvelle partie et Charger passent en boutons discrets quand une partie existe.
import type { Dir } from '../core/types';
import type { Bouton } from '../input/controles';
import { art } from '../render/assets';
import { bouton, h, vider } from './dom';
import { ListeNav } from './listenav';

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
      h('div', { class: 'titre-logo' }, h('h1', {}, 'Kevlegende'), h('p', {}, 'Les Fanaux de la Brume')),
      this.actions,
      h('p', { class: 'titre-pied' }, 'Cinq actes · Hors connexion · Entrée pour jouer'),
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

  private principal(): void {
    this.sousMenu = false;
    vider(this.actions);
    this.actions.classList.remove('sous-menu');
    const geant = 'btn btn-principal btn-geant';
    const nouvelle = () => this.r.nouvelle();
    const continuer = this.r.continuer;
    this.actions.append(continuer ? bouton('Continuer', () => continuer(), geant, { 'data-testid': 'principal' }) : bouton('Nouvelle partie', nouvelle, geant, { 'data-testid': 'principal' }));
    const discrets = h('div', { class: 'titre-discrets' });
    if (continuer) discrets.append(bouton('Nouvelle partie', nouvelle, 'btn btn-discret'));
    if (this.r.emplacements().some((e) => e.valide)) discrets.append(bouton('Charger', () => this.charger(), 'btn btn-discret'));
    if (discrets.childElementCount) this.actions.append(discrets);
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
