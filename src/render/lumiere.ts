// Ambiance lumineuse de l'exploration : obscurité des grottes, chaleur des intérieurs, crépuscule, brume.
import type { Jeu } from '../core/game';
import { propsVisibles } from '../core/world/explore';
import { ancre } from '../core/world/map';
import type { CoucheCarte } from './maplayer';
import { PAL } from './palette';
import type { PosVisuelle } from './scene';
import { ctx2d, disque, rgba, toile } from './util';

export interface Vue {
  w: number;
  h: number;
  T: number;
  camX: number;
  camY: number;
}

/** Ambiance lumineuse : obscurité des grottes, chaleur des intérieurs, crépuscule, brume. */
export function peindreLumiere(ctx: CanvasRenderingContext2D, vue: Vue, nuitPrec: HTMLCanvasElement | null, j: Jeu, v: PosVisuelle, couche: CoucheCarte, t: number): HTMLCanvasElement | null {
let nuit = nuitPrec;
  const amb = j.carte().def.ambiance;
  const T = vue.T;
  const px = (v.x + 0.5) * T - vue.camX;
  const py = (v.y + 0.3) * T - vue.camY;
  if (amb === 'grotte') {
    if (!nuit || nuit.width !== Math.ceil(vue.w) || nuit.height !== Math.ceil(vue.h)) nuit = toile(vue.w, vue.h);
    const n = ctx2d(nuit);
    n.globalCompositeOperation = 'source-over';
    n.clearRect(0, 0, vue.w, vue.h);
    // La glace renvoie la lumière : grotte de givre bleutée et bien moins sombre.
    n.fillStyle = j.carte().def.solDefaut === 'a' ? 'rgba(14,30,62,0.5)' : 'rgba(6,7,18,0.82)';
    n.fillRect(0, 0, vue.w, vue.h);
    n.globalCompositeOperation = 'destination-out';
    const trou = (x: number, y: number, r: number) => {
      const g = n.createRadialGradient(x, y, r * 0.1, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      n.fillStyle = g;
      n.fillRect(x - r, y - r, r * 2, r * 2);
    };
    trou(px, py, T * (3.6 + 0.1 * Math.sin(t * 5)));
    for (const cr of couche.cristaux) trou((cr.x + 0.5) * T - vue.camX, (cr.y + 0.5) * T - vue.camY, T * 1.8);
    for (const pr of propsVisibles(j)) if (pr.type === 'autel' || pr.type === 'cristaux' || pr.type === 'lanterne') {
      const o = ancre(j.carte(), pr.ancre);
      trou((o.x + (pr.w ?? 1) / 2) * T - vue.camX, o.y * T - vue.camY, T * 3);
    }
    ctx.drawImage(nuit, 0, 0, vue.w, vue.h);
    const g = ctx.createRadialGradient(px, py, 0, px, py, T * 3);
    g.addColorStop(0, rgba('#ffd98a', 0.12));
    g.addColorStop(1, rgba('#ffd98a', 0));
    ctx.fillStyle = g;
    ctx.fillRect(px - T * 3, py - T * 3, T * 6, T * 6);
  } else if (amb === 'interieur') {
    const g = ctx.createRadialGradient(vue.w / 2, vue.h / 2, Math.min(vue.w, vue.h) * 0.3, vue.w / 2, vue.h / 2, Math.max(vue.w, vue.h) * 0.75);
    g.addColorStop(0, rgba('#ffcf8a', 0.06));
    g.addColorStop(1, rgba('#1a0f14', 0.55));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vue.w, vue.h);
  } else if (amb === 'crepuscule') {
    ctx.fillStyle = rgba('#f08a5a', 0.14);
    ctx.fillRect(0, 0, vue.w, vue.h);
    const g = ctx.createLinearGradient(0, 0, 0, vue.h);
    g.addColorStop(0, rgba('#3d3f7a', 0.25));
    g.addColorStop(1, rgba('#3d3f7a', 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vue.w, vue.h);
  } else if (amb === 'desert') {
    // Chaleur dorée et sable porté par le vent.
    const g = ctx.createLinearGradient(0, 0, 0, vue.h);
    g.addColorStop(0, rgba('#ffd27a', 0.12));
    g.addColorStop(1, rgba('#f08a3a', 0.08));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vue.w, vue.h);
    ctx.fillStyle = rgba('#f7e2b0', 0.55);
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 97 + t * (60 + (i % 5) * 18)) % (vue.w + 40)) - 20;
      const sy = ((i * 211) % vue.h) + Math.sin(t * 1.3 + i) * 12;
      ctx.fillRect(sx, sy, 2 + (i % 3), 1.2);
    }
  } else if (amb === 'neige') {
    // Lumière froide et flocons qui tombent en dérivant.
    ctx.fillStyle = rgba('#cfe2ff', 0.1);
    ctx.fillRect(0, 0, vue.w, vue.h);
    for (let i = 0; i < 70; i++) {
      const prof = 0.5 + (i % 4) * 0.25;
      const fy = ((i * 137 + t * 38 * prof) % (vue.h + 20)) - 10;
      const fx = ((i * 223 + Math.sin(t * 0.8 + i) * 22 + t * 12 * prof) % (vue.w + 20)) - 10;
      disque(ctx, fx, fy, 1 + prof * 1.4, rgba('#ffffff', 0.5 + prof * 0.3));
    }
  } else if (amb === 'pale') {
    // Lumière de lune voilée, brume qui dérive et lucioles pâles qui montent.
    ctx.fillStyle = rgba('#3b2f66', 0.16);
    ctx.fillRect(0, 0, vue.w, vue.h);
    for (let i = 0; i < 4; i++) {
      const bx = ((i * 331 + t * 14) % (vue.w + 500)) - 250;
      const by = (i * 197 + Math.sin(t * 0.3 + i) * 30) % vue.h;
      const g = ctx.createRadialGradient(bx, by, 10, bx, by, 240);
      g.addColorStop(0, rgba('#d8cff0', 0.2));
      g.addColorStop(1, rgba('#d8cff0', 0));
      ctx.fillStyle = g;
      ctx.fillRect(bx - 240, by - 240, 480, 480);
    }
    for (let i = 0; i < 26; i++) {
      const fy = vue.h - (((i * 151 + t * (14 + (i % 4) * 6)) % (vue.h + 30)) - 15);
      const fx = (i * 239 + Math.sin(t * 0.9 + i * 1.7) * 18) % vue.w;
      disque(ctx, fx, fy, 1.6 + (i % 3) * 0.6, rgba('#e6dcff', 0.35 + 0.35 * Math.sin(t * 2 + i) ** 2));
    }
  } else if (amb === 'brume' || amb === 'nuit') {
    ctx.fillStyle = rgba(amb === 'nuit' ? '#1c2547' : PAL.brume, 0.28);
    ctx.fillRect(0, 0, vue.w, vue.h);
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 263 + t * 18) % (vue.w + 400)) - 200;
      const by = (i * 173) % vue.h;
      const g = ctx.createRadialGradient(bx, by, 10, bx, by, 200);
      g.addColorStop(0, rgba('#c9bedb', 0.22));
      g.addColorStop(1, rgba('#c9bedb', 0));
      ctx.fillStyle = g;
      ctx.fillRect(bx - 200, by - 200, 400, 400);
    }
  }
  return nuit;
}
