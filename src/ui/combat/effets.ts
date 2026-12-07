// Effets de coups dessinés par-dessus le combat : taillades, éclats de bouclier et bannière de Brèche.
import { rgba } from '../../render/util';
import { banniereBreche, taillade } from './impact';

interface Taillade {
  x: number;
  y: number;
  r: number;
  angle: number;
  couleur: string;
  age: number;
  double: boolean;
}

interface Eclat {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  age: number;
}

export class EffetsCombat {
  private tailles: Taillade[] = [];
  private eclats: Eclat[] = [];
  private banniere = -1;
  private nomBreche = '';

  vider(): void {
    this.tailles = [];
    this.eclats = [];
    this.banniere = -1;
  }

  /** Taillade sur une cible (centre `x`, `y`, taille `s`) ; double et dorée pour un coup qui compte. */
  frapper(x: number, y: number, s: number, couleur: string, fort: boolean): void {
    const angle = -0.6 + (Math.random() - 0.5) * 0.5;
    this.tailles.push({ x, y, r: s * 0.62, angle, couleur, age: 0, double: fort });
  }

  /** Bouclier qui vole en éclats, et grande bannière qui traverse l'écran. */
  breche(x: number, y: number, s: number, nom: string): void {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
      const v = 160 + Math.random() * 220;
      this.eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, rot: Math.random() * 6, age: 0 });
    }
    void s;
    this.banniere = 0;
    this.nomBreche = nom;
  }

  /** La bannière de Brèche est-elle à l'écran ? (tests) */
  get banniereVisible(): boolean {
    return banniereBreche(this.banniere) !== null;
  }

  dessiner(ctx: CanvasRenderingContext2D, dt: number): void {
    for (const t of this.tailles) {
      t.age += dt;
      const e = taillade(t.age);
      if (!e) continue;
      ctx.save();
      ctx.lineCap = 'round';
      const traits = t.double ? [t.angle, t.angle + 1.15] : [t.angle];
      for (const a of traits) {
        const dx = Math.cos(a) * t.r;
        const dy = Math.sin(a) * t.r;
        const x0 = t.x - dx;
        const y0 = t.y - dy;
        const x1 = x0 + 2 * dx * e.trace;
        const y1 = y0 + 2 * dy * e.trace;
        ctx.strokeStyle = rgba('#2b1a10', 0.35 * e.alpha);
        ctx.lineWidth = 24 * e.epaisseur;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + 3);
        ctx.lineTo(x1, y1 + 3);
        ctx.stroke();
        ctx.strokeStyle = rgba(t.couleur, 0.9 * e.alpha);
        ctx.lineWidth = 18 * e.epaisseur;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.strokeStyle = rgba('#ffffff', e.alpha);
        ctx.lineWidth = 7 * e.epaisseur;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }
    this.tailles = this.tailles.filter((t) => t.age < 0.3);

    for (const e of this.eclats) {
      e.age += dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vy += 520 * dt;
      e.rot += dt * 9;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - e.age / 0.8);
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);
      ctx.fillStyle = '#cfe9f5';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(6, 2);
      ctx.lineTo(-4, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    this.eclats = this.eclats.filter((e) => e.age < 0.8);

  }

  /** La bannière passe par-dessus tout, flash d'écran compris. */
  dessinerBanniere(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number, reduit: boolean): void {
    if (this.banniere >= 0) {
      this.banniere += dt;
      const b = reduit ? (this.banniere < 0.9 ? { x: 0, alpha: 1 } : null) : banniereBreche(this.banniere);
      if (b) this.peindreBanniere(ctx, w, h, b.x, b.alpha);
      else this.banniere = -1;
    }
  }

  private peindreBanniere(ctx: CanvasRenderingContext2D, w: number, h: number, x: number, alpha: number): void {
    const cy = h * 0.3;
    const haut = Math.max(64, Math.min(96, h * 0.1));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x * w, cy);
    // Bannière de lueur : une bande chaude aux bords fondus (aplats superposés, aucun dégradé alloué à l'image).
    const haut2 = haut / 2;
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = rgba('#ffd98a', 0.22);
      ctx.fillRect(-w, -haut2 - 12 + k * 3, w * 3, haut + 24 - k * 6);
    }
    ctx.fillStyle = rgba('#fff3d2', 0.92);
    ctx.fillRect(-w, -haut2 + 4, w * 3, haut - 8);
    ctx.fillStyle = rgba('#ffd98a', 0.9);
    ctx.fillRect(-w, -haut2 + 4, w * 3, 2);
    ctx.fillRect(-w, haut2 - 6, w * 3, 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `400 ${Math.round(haut * 0.5)}px 'Berkshire Swash', Georgia, serif`;
    ctx.fillStyle = '#2b1606';
    ctx.fillText('BRÈCHE !', w / 2, -haut * 0.1);
    ctx.font = `italic 400 ${Math.max(14, Math.round(haut * 0.22))}px 'Crimson Pro', Georgia, serif`;
    ctx.fillStyle = '#1e2f55';
    ctx.fillText(`${this.nomBreche} est sans défense`, w / 2, haut * 0.27);
    ctx.restore();
  }
}
