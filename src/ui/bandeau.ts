// Récit d'ouverture en bandeau : on joue tout de suite, le récit défile phrase par phrase au-dessus
// de la carte. Le bandeau ne prend aucun toucher, attend pendant les dialogues, menus et combats,
// et n'écrit dans le DOM qu'au changement de phrase (rien n'est alloué à chaque image).
import { h } from './dom';

/** Temps d'affichage d'une phrase : de quoi la lire sans quitter Aël des yeux trop longtemps. */
export function dureePhrase(texte: string): number {
  return Math.min(9, 3 + texte.length * 0.045);
}

/** Découpe un récit en phrases courtes pour le bandeau (texte inchangé, mot pour mot). */
export function phrases(recit: string): string[] {
  return recit.split('\n').flatMap((l) => l.match(/[^.!?…]+[.!?…]+\s*/g) ?? [l]).map((p) => p.trim()).filter(Boolean);
}

export class BandeauRecit {
  readonly el: HTMLElement;
  private readonly titre: HTMLElement;
  private readonly texte: HTMLElement;
  private lignes: readonly string[] = [];
  private i = -1;
  private t = 0;
  private montre = false;

  constructor() {
    this.titre = h('small', { class: 'bandeau-titre' });
    this.texte = h('p', { class: 'bandeau-texte' });
    this.el = h('div', { class: 'bandeau-recit cache', role: 'status', 'aria-live': 'polite' }, this.titre, this.texte);
  }

  get actif(): boolean {
    return this.lignes.length > 0;
  }

  lancer(titre: string, lignes: readonly string[]): void {
    this.titre.textContent = titre;
    this.lignes = lignes;
    if (lignes.length > 0) this.phrase(0);
  }

  maj(dt: number, enJeu: boolean): void {
    if (this.lignes.length === 0) return;
    this.visible(enJeu);
    if (!enJeu) return;
    this.t += dt;
    if (this.t < dureePhrase(this.lignes[this.i]!)) return;
    if (this.i + 1 < this.lignes.length) this.phrase(this.i + 1);
    else this.arreter();
  }

  arreter(): void {
    this.lignes = [];
    this.i = -1;
    this.visible(false);
  }

  private phrase(i: number): void {
    this.i = i;
    this.t = 0;
    this.texte.textContent = this.lignes[i]!;
    this.texte.classList.remove('entre');
    void this.texte.offsetWidth;
    this.texte.classList.add('entre');
  }

  private visible(oui: boolean): void {
    if (oui === this.montre) return;
    this.montre = oui;
    this.el.classList.toggle('cache', !oui);
  }
}
