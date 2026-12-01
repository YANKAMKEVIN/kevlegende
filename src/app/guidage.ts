// Relie le guide du premier geste (moteur) à la main fantôme du HUD. Le chemin n'est recalculé
// que lorsque la position, l'orientation ou l'état du jeu changent, jamais à chaque image.
import { etapeGuide } from '../core/guide';
import type { Jeu } from '../core/game';
import type { Hud } from '../ui/hud';

export class Guidage {
  private x = -1;
  private y = -1;
  private dir = '';
  private carte = '';
  private mode = '';
  private attente: unknown = undefined;
  private fini = false;

  maj(j: Jeu, hud: Hud, bloque: boolean): void {
    const p = j.p;
    const fini = !!p.flags['intro_vue'] || bloque;
    if (p.x === this.x && p.y === this.y && p.dir === this.dir && p.carte === this.carte && j.mode === this.mode && j.attente === this.attente && fini === this.fini) return;
    this.x = p.x;
    this.y = p.y;
    this.dir = p.dir;
    this.carte = p.carte;
    this.mode = j.mode;
    this.attente = j.attente;
    this.fini = fini;
    hud.guider(bloque ? null : etapeGuide(j));
  }
}
