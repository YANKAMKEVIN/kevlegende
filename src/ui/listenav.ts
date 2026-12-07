// Navigation clavier/manette dans une liste de boutons (haut/bas + A), en plus du tactile.
// L'option active porte la classe « focus » : c'est elle que le fanal éclaire. Au doigt aussi :
// poser le doigt sur une ligne y amène le fanal avant même que le toucher soit validé.
import type { Dir } from '../core/types';

export class ListeNav {
  i = 0;
  constructor(private readonly racine: HTMLElement, private readonly selecteur = 'button:not([disabled])') {
    racine.addEventListener('pointerdown', (e) => this.viser(e.target), { passive: true });
  }

  /** Amène le curseur sur l'option touchée (sans la valider ni faire défiler la liste). */
  private viser(cible: EventTarget | null): void {
    if (!(cible instanceof Element)) return;
    const it = this.items();
    const k = it.findIndex((e) => e.contains(cible));
    if (k < 0 || k === this.i) return;
    this.i = k;
    it.forEach((e, n) => e.classList.toggle('focus', n === k));
  }

  private items(): HTMLElement[] {
    return [...this.racine.querySelectorAll<HTMLElement>(this.selecteur)].filter((e) => e.offsetParent !== null || e.getClientRects().length > 0);
  }
  maj(): void {
    const it = this.items();
    if (it.length === 0) return;
    this.i = Math.max(0, Math.min(this.i, it.length - 1));
    it.forEach((e, k) => e.classList.toggle('focus', k === this.i));
    it[this.i]?.scrollIntoView?.({ block: 'nearest' });
  }
  dir(d: Dir): void {
    const it = this.items();
    if (it.length === 0) return;
    if (d === 'haut' || d === 'gauche') this.i = (this.i - 1 + it.length) % it.length;
    else this.i = (this.i + 1) % it.length;
    this.maj();
  }
  valider(): boolean {
    const it = this.items();
    const e = it[this.i];
    if (!e) return false;
    e.click();
    return true;
  }
}
