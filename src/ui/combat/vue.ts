// Dessin du combat : décor, ennemis à gauche, héros à droite, coups, chiffres flottants, Brèche.
import type { BattleState, Combattant } from '../../core/battle/types';
import type { Element } from '../../core/types';
import { ENEMIES } from '../../data/enemies';
import { art, fondCombat } from '../../render/assets';
import { spriteEnnemi } from '../../render/enemies';
import { PAL } from '../../render/palette';
import { APP_HEROS, spritePerso } from '../../render/sprites';
import { ellipse, rgba } from '../../render/util';
import { EffetsCombat } from './effets';
import { mouvementReduit, popNombre } from './impact';

export const COULEUR_ELEMENT: Record<Element, string> = {
  neutre: '#fff6e5',
  feu: '#ff8a3d',
  eau: '#5fc4e8',
  vent: '#9be29a',
  terre: '#d9a45a',
  lumiere: '#ffe58a',
  ombre: '#b78cff',
};

/** Initiale de chaque élément, posée sur sa pastille : la couleur ne porte jamais seule l'information. */
export const SIGLE_ELEMENT: Record<Element, string> = { neutre: 'N', feu: 'F', eau: 'E', vent: 'V', terre: 'T', lumiere: 'L', ombre: 'O' };

export interface EtatVisuel {
  pv: number;
  bouclier: number;
  brise: boolean;
  ko: number;
  flash: number;
  elan: number;
  secoue: number;
}

interface Popup {
  uid: string;
  texte: string;
  couleur: string;
  t: number;
  grand: boolean;
  cote: 1 | -1;
}

interface Particule {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  couleur: string;
}

export class VueCombat {
  aff = new Map<string, EtatVisuel>();
  private popups: Popup[] = [];
  private parts: Particule[] = [];
  private pos = new Map<string, { x: number; y: number; s: number }>();
  acteur: string | null = null;
  ciblesPossibles: string[] = [];
  cibleSurvol: string | null = null;
  secousse = 0;
  flashEcran = 0;
  t = 0;
  /** Arrêt sur coup restant (s) : l'animation se fige presque. */
  arret = 0;
  readonly effets = new EffetsCombat();
  private reduit = mouvementReduit();
  private nPopups = 0;

  initialiser(b: BattleState): void {
    this.aff.clear();
    this.popups = [];
    this.parts = [];
    this.effets.vider();
    this.arret = 0;
    for (const c of b.combattants) this.aff.set(c.uid, { pv: c.pv, bouclier: c.bouclier, brise: c.brise > 0, ko: c.pv <= 0 ? 1 : 0, flash: 0, elan: 0, secoue: 0 });
  }

  e(uid: string): EtatVisuel {
    let v = this.aff.get(uid);
    if (!v) {
      v = { pv: 0, bouclier: 0, brise: false, ko: 0, flash: 0, elan: 0, secoue: 0 };
      this.aff.set(uid, v);
    }
    return v;
  }

  popup(uid: string, texte: string, couleur: string, grand = false): void {
    this.popups.push({ uid, texte, couleur, t: 0, grand, cote: this.nPopups++ % 2 ? 1 : -1 });
  }

  /** Taillade sur la cible touchée. */
  frapper(uid: string, couleur: string, fort: boolean): void {
    const p = this.pos.get(uid);
    if (p) this.effets.frapper(p.x, p.y - p.s * 0.45, p.s, couleur, fort);
  }

  /** Brèche : le bouclier vole en éclats et la bannière traverse l'écran. */
  breche(uid: string, nom: string): void {
    const p = this.pos.get(uid);
    if (p) this.effets.breche(p.x, p.y - p.s * 0.45, p.s, nom);
  }

  eclat(uid: string, el: Element, n = 18): void {
    const p = this.pos.get(uid);
    if (!p) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 60 + Math.random() * 160;
      this.parts.push({ x: p.x, y: p.y - p.s * 0.45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, couleur: COULEUR_ELEMENT[el] });
    }
  }

  /** Combattant sous un point de l'écran (pour viser au doigt). */
  sous(x: number, y: number): string | null {
    let best: string | null = null;
    let d = Infinity;
    for (const [uid, p] of this.pos) {
      const dd = Math.hypot(x - p.x, y - (p.y - p.s * 0.45));
      if (dd < p.s * 0.6 && dd < d) {
        d = dd;
        best = uid;
      }
    }
    return best;
  }

  dessiner(ctx: CanvasRenderingContext2D, b: BattleState, carte: string, w: number, h: number, dtReel: number): void {
    let dt = dtReel;
    if (this.arret > 0) {
      this.arret = Math.max(0, this.arret - dtReel);
      dt = dtReel * 0.04;
    }
    this.t += dt;
    let sx = 0;
    if (this.secousse > 0) {
      this.secousse = Math.max(0, this.secousse - dt);
      sx = Math.sin(this.t * 80) * 8 * this.secousse;
    }
    ctx.save();
    ctx.translate(sx, 0);
    this.fond(ctx, carte, w, h);
    const portrait = h > w * 1.1;
    const sol = h * (portrait ? 0.5 : 0.62);
    const ennemis = b.combattants.filter((c) => c.camp === 'ennemis');
    const heros = b.combattants.filter((c) => c.camp === 'heros');
    const base = portrait ? Math.min(w * 0.26, h * 0.2) : Math.min(w * 0.2, h * 0.3);
    // Placement : ennemis en arc à gauche, héros en colonne décalée à droite.
    ennemis.forEach((c, i) => {
      const def = ENEMIES[c.ref];
      const s = base * (c.boss ? 1.75 : 1) * (def?.forme === 'serpent' && c.boss ? 1.1 : 1);
      const n = ennemis.length;
      const x = w * (n === 1 ? 0.3 : portrait ? 0.13 + (i / Math.max(1, n - 1)) * 0.26 : 0.14 + (i / Math.max(1, n - 1)) * 0.3);
      const y = sol + (i % 2) * h * (portrait ? 0.09 : 0.06) - (n === 1 ? 0 : h * 0.03);
      this.pos.set(c.uid, { x, y, s });
    });
    // Colonne des héros : plus serrée à quatre pour rester dans l'écran.
    const nh = heros.length;
    const pasX = nh > 3 ? 0.085 : 0.1;
    heros.forEach((c, i) => {
      const s = base * (portrait ? 0.78 : 0.85) * (nh > 3 ? 0.88 : 1);
      const x0 = portrait ? (nh > 3 ? 0.64 : 0.7) : nh > 3 ? 0.62 : 0.66;
      const pasY = (portrait ? 0.05 : 0.08) * (nh > 3 ? 0.8 : 1);
      this.pos.set(c.uid, { x: w * (x0 + i * pasX), y: sol - h * 0.06 + i * h * pasY, s });
    });
    const ordre = [...b.combattants].sort((a, c) => this.pos.get(a.uid)!.y - this.pos.get(c.uid)!.y);
    for (const c of ordre) this.combattant(ctx, c);
    // Particules.
    for (const p of this.parts) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 300 * dt;
      ctx.globalAlpha = Math.max(0, 1 - p.t / 0.7);
      ctx.fillStyle = p.couleur;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 + (1 - p.t) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    this.parts = this.parts.filter((p) => p.t < 0.7);
    // Chiffres flottants : les nombres jaillissent en arc, les mots montent droit.
    for (const p of this.popups) {
      p.t += dt;
      const pos = this.pos.get(p.uid);
      if (!pos) continue;
      const nombre = /^[+]?\d/.test(p.texte);
      const pn = popNombre(p.t, p.cote);
      const x = Math.max(36, Math.min(w - 36, pos.x + (nombre ? pn.dx : 0)));
      const y = pos.y - pos.s * (nombre ? 0.7 : 1.3) + (nombre ? pn.dy : -p.t * 40);
      ctx.globalAlpha = pn.alpha;
      ctx.font = `700 ${Math.round((p.grand ? 42 : nombre ? 32 : 24) * pn.echelle)}px 'Pixelify Sans', monospace`;
      ctx.textAlign = 'center';
      ctx.lineJoin = 'miter';
      ctx.miterLimit = 2;
      ctx.lineWidth = p.grand ? 7 : 6;
      ctx.strokeStyle = '#0e1226';
      ctx.strokeText(p.texte, x, y);
      ctx.fillStyle = p.couleur;
      ctx.fillText(p.texte, x, y);
    }
    ctx.globalAlpha = 1;
    this.popups = this.popups.filter((p) => p.t < 1.3);
    ctx.restore();
    this.effets.dessiner(ctx, dt);
    if (this.flashEcran > 0) {
      this.flashEcran = Math.max(0, this.flashEcran - dt * 2.5);
      ctx.fillStyle = rgba('#ffffff', this.flashEcran * 0.6);
      ctx.fillRect(0, 0, w, h);
    }
    this.effets.dessinerBanniere(ctx, w, h, dt, this.reduit);
  }

  private fond(ctx: CanvasRenderingContext2D, carte: string, w: number, h: number): void {
    const img = art(fondCombat(carte));
    if (img) {
      const r = Math.max(w / img.width, h / img.height);
      const iw = img.width * r;
      const ih = img.height * r;
      ctx.drawImage(img, (w - iw) / 2, (h - ih) * 0.7, iw, ih);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      const [haut, milieu, bas, sol] = teintesFond(carte);
      g.addColorStop(0, haut);
      g.addColorStop(0.6, milieu);
      g.addColorStop(1, bas);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = sol;
      ctx.beginPath();
      const ys = h * (h > w * 1.1 ? 0.5 : 0.62);
      ctx.ellipse(w / 2, ys + h * 0.18, w * 0.8, h * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Voile sombre léger pour la lisibilité de l'interface.
    const v = ctx.createLinearGradient(0, h * 0.55, 0, h);
    v.addColorStop(0, rgba('#1a1424', 0));
    v.addColorStop(1, rgba('#1a1424', 0.45));
    ctx.fillStyle = v;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);
  }

  private combattant(ctx: CanvasRenderingContext2D, c: Combattant): void {
    const p = this.pos.get(c.uid)!;
    const v = this.e(c.uid);
    v.flash = Math.max(0, v.flash - 0.04);
    v.elan = Math.max(0, v.elan - 0.035);
    v.secoue = Math.max(0, v.secoue - 0.05);
    if (v.ko >= 1 && c.camp === 'ennemis') return;
    const dir = c.camp === 'ennemis' ? 1 : -1;
    const elan = Math.sin(v.elan * Math.PI) * p.s * 0.35 * dir;
    const tremble = Math.sin(this.t * 90) * v.secoue * 6;
    const x = p.x + elan + tremble;
    const respire = Math.sin(this.t * 2.4 + p.x) * p.s * 0.015;
    ctx.save();
    ctx.globalAlpha = c.camp === 'ennemis' ? 1 - v.ko : 1;
    // Repère de cible / d'acteur.
    if (this.ciblesPossibles.includes(c.uid)) {
      const pulse = 0.5 + 0.5 * Math.sin(this.t * 6);
      ellipse(ctx, x, p.y, p.s * 0.45, p.s * 0.12, rgba(c.uid === this.cibleSurvol ? '#ffe58a' : '#ffffff', 0.25 + 0.3 * pulse));
      ctx.fillStyle = c.uid === this.cibleSurvol ? '#ffe58a' : '#fff6e5';
      const ay = p.y - p.s * 1.05 - pulse * 6;
      ctx.beginPath();
      ctx.moveTo(x - 10, ay - 14);
      ctx.lineTo(x + 10, ay - 14);
      ctx.lineTo(x, ay);
      ctx.fill();
    }
    if (c.uid === this.acteur) ellipse(ctx, x, p.y, p.s * 0.4, p.s * 0.11, rgba('#8fe3ff', 0.45));
    if (c.camp === 'ennemis') {
      const def = ENEMIES[c.ref];
      const img = art(`ennemi_${c.ref}`);
      const s = p.s;
      ellipse(ctx, x, p.y, s * 0.38, s * 0.08, rgba('#000000', 0.3));
      const src = img ?? (def ? spriteEnnemi(def.forme, def.teinte, 256) : null);
      if (src) ctx.drawImage(src, x - s / 2, p.y - s * 0.95 + respire, s, s);
      if (v.flash > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = v.flash;
        if (src) ctx.drawImage(src, x - s / 2, p.y - s * 0.95 + respire, s, s);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
      if (v.brise) this.etoiles(ctx, x, p.y - s, s);
      this.barreEnnemi(ctx, c, v, x, p.y + 8, s);
    } else {
      const ko = c.pv <= 0 && v.pv <= 0;
      const img = art(`portrait_${c.ref}`);
      const app = APP_HEROS[c.ref];
      const s = p.s * 0.95;
      ellipse(ctx, x, p.y, s * 0.42, s * 0.1, rgba('#000000', 0.3));
      if (img) {
        // Médaillon peint : le héros fait face aux ennemis, cadré dans la matière des fenêtres.
        const y0 = p.y - s * 1.02 + (ko ? s * 0.25 : respire);
        ctx.save();
        if (ko) ctx.filter = 'grayscale(1) brightness(0.7)';
        // Cadre en pixels : contour nuit à coins crantés, filet pêche (or quand c'est son tour).
        const [gx, gy] = [Math.round(x - s / 2), Math.round(y0)];
        ctx.fillStyle = '#0e1226';
        ctx.fillRect(gx - 2, gy - 4, s + 4, s + 8);
        ctx.fillRect(gx - 4, gy - 2, s + 8, s + 4);
        ctx.fillStyle = c.uid === this.acteur ? '#f6d36b' : '#f4b48a';
        ctx.fillRect(gx, gy, s, s);
        ctx.beginPath();
        ctx.rect(gx + 3, gy + 3, s - 6, s - 6);
        ctx.clip();
        ctx.drawImage(img, gx + 3, gy + 3, s - 6, s - 6);
        if (v.flash > 0) {
          ctx.fillStyle = rgba('#ff6a6a', v.flash * 0.45);
          ctx.fillRect(x - s / 2, y0, s, s);
        }
        ctx.restore();
      } else if (app) {
        const sp = spritePerso(app, 'gauche', v.elan > 0 ? 1 : 0, 128);
        const k = p.s / 64;
        ctx.translate(x, p.y);
        if (ko) {
          ctx.rotate(-Math.PI / 2);
          ctx.globalAlpha = 0.7;
        }
        ctx.drawImage(sp, -32 * k, -96 * k + (ko ? 0 : respire), 64 * k, 96 * k);
      }
    }
    ctx.restore();
  }

  private etoiles(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
    for (let i = 0; i < 3; i++) {
      const a = this.t * 3 + (i * Math.PI * 2) / 3;
      const ex = x + Math.cos(a) * s * 0.3;
      const ey = y + Math.sin(a) * s * 0.08;
      ctx.fillStyle = '#ffe58a';
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? 4 : 10;
        const aa = (k * Math.PI) / 5;
        ctx.lineTo(ex + Math.cos(aa) * r, ey + Math.sin(aa) * r);
      }
      ctx.fill();
    }
  }

  private barreEnnemi(ctx: CanvasRenderingContext2D, c: Combattant, v: EtatVisuel, x: number, y: number, s: number): void {
    const w = Math.max(54, Math.min(s * 0.6, 76));
    // Plaque nuit à coins crantés (deux rectangles en croix), barre de vie en aplat.
    const [px, py] = [Math.round(x - w / 2), Math.round(y)];
    ctx.fillStyle = 'rgba(14,18,38,0.88)';
    ctx.fillRect(px - 4, py - 6, w + 8, 32);
    ctx.fillRect(px - 6, py - 4, w + 12, 28);
    ctx.fillStyle = '#2a3563';
    ctx.fillRect(px, py, w, 6);
    ctx.fillStyle = v.pv / c.stats.pvMax < 0.3 ? '#ff9d8a' : '#f6d36b';
    ctx.fillRect(px, py, Math.round((w * Math.max(0, v.pv)) / c.stats.pvMax), 6);
    // Bouclier (Brèche) et faiblesses découvertes.
    ctx.font = "700 13px 'Pixelify Sans', monospace";
    ctx.textAlign = 'left';
    ctx.fillStyle = v.brise ? '#f6d36b' : '#fff1dc';
    ctx.fillText(v.brise ? 'BRISÉ' : `◆ ${v.bouclier}`, x - w / 2, y + 20);
    let fx = x + w / 2;
    for (const el of [...c.faiblesses].reverse()) {
      const connue = c.revelees.includes(el);
      ctx.fillStyle = connue ? COULEUR_ELEMENT[el] : 'rgba(255,255,255,0.25)';
      ctx.fillRect(Math.round(fx - 13), py + 9, 13, 13);
      ctx.fillStyle = connue ? '#0e1226' : '#ffffff';
      ctx.font = "700 11px 'Pixelify Sans', monospace";
      ctx.textAlign = 'center';
      ctx.fillText(connue ? SIGLE_ELEMENT[el] : '?', Math.round(fx - 6.5), py + 19);
      fx -= 15;
    }
  }
}

/** Couleurs du décor de repli (sans illustration) : ciel haut, milieu, bas et sol. */
function teintesFond(carte: string): readonly [string, string, string, string] {
  if (carte === 'grotte_givre') return ['#1c2e4a', '#3f6a96', '#7fb0d6', '#8ea7c6'];
  if (carte.startsWith('grotte') || carte === 'tombeau') return ['#141629', '#2a2e4a', '#3a3f5e', PAL.grotteSol];
  if (carte === 'epave') return ['#3e3560', '#8f80ad', '#5b4b7a', '#6f5640'];
  if (['ambrelune', 'dunes', 'ruines', 'canyon', 'fanal_sables'].includes(carte)) return ['#5fa8d6', '#f2d49a', '#f5b968', '#e9c27e'];
  if (['givrebourg', 'pentes', 'lac_givre', 'col_blizzard', 'fanal_cimes'].includes(carte)) return ['#86b4dc', '#cfe2f3', '#f1f5fb', '#e6eef7'];
  if (['rivage_pale', 'aubefonde', 'jardins_lune', 'palais_pale', 'fanal_premier'].includes(carte)) return ['#2e2748', '#5b4f7e', '#a99cc4', '#9d99ad'];
  if (carte === 'bordebrume') return ['#3d3f7a', '#c9708a', '#f5b66b', '#6f8a5a'];
  return ['#79c0e2', '#cfe9f5', '#f6e7c8', PAL.herbe];
}
