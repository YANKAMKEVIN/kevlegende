// Couche statique d'une carte : sol peint une fois, falaises de l'île flottante, décor bas.
import type { CarteCompilee } from '../core/world/map';
import type { Ambiance } from '../core/world/mapdef';
import { PAL } from './palette';
import { TILES, type TileId } from '../core/world/tiles';
import { charge, existe, monde } from './peint/chargeur';
import { decoPeint, decosNecessaires, ombreSol, poser } from './peint/monde';
import { idDecor } from './peint/decor';
import { peindreSols, solsCouverts, texturesCarte, type GrilleSols } from './peint/sols';
import { peindreDecorBas, peindreTransitions, peindreTuile, solSous } from './tiles';
import { ctx2d, hash, mix, rgba, shade, toile } from './util';

export interface CoucheCarte {
  id: string;
  canvas: HTMLCanvasElement;
  /** Pixels par case dans la couche (peut différer de la taille affichée). */
  L: number;
  /** Cases d'eau (pour l'animation) et d'arbres (dessinés en hauteur). */
  eau: { x: number; y: number }[];
  arbres: { x: number; y: number; v: number }[];
  cristaux: { x: number; y: number }[];
  /** Images peintes qui existent mais n'étaient pas encore chargées : la couche se refait quand elles le sont. */
  attente: string[];
}

/** Sol de chaque case pour le rendu peint (null : vide sous l'île). */
function grilleSols(g: (x: number, y: number) => string, W: number, H: number, fond: string): GrilleSols {
  const out: (TileId | null)[][] = [];
  for (let y = 0; y < H; y++) {
    const l: (TileId | null)[] = [];
    for (let x = 0; x < W; x++) {
      const ch = g(x, y);
      l.push(ch === 'o' ? null : (TILES[solSous(ch, fond)]?.id ?? null));
    }
    out.push(l);
  }
  return out;
}

export const exterieur = (a: Ambiance) => a !== 'interieur' && a !== 'grotte';

/** Caractère du sol par défaut d'une carte (sous les arbres, buissons et décors). */
export function fondCarte(c: CarteCompilee): string {
  const a = c.def.ambiance;
  if (c.def.solDefaut === 'a') return 'a';
  if (a === 'grotte') return 'c';
  if (a === 'desert') return 's';
  if (a === 'neige') return 'n';
  if (a === 'pale') return c.def.solDefaut === '+' ? '+' : 'j';
  return '.';
}

/** Sol peint de chaque case d'une carte (null : vide sous l'île). */
export function solsCarte(c: CarteCompilee): GrilleSols {
  return grilleSols((x, y) => c.grille[y]?.[x] ?? 'o', c.largeur, c.hauteur, fondCarte(c));
}

/** Marge sous la carte pour laisser pendre les falaises de l'île. */
export const MARGE_BAS = 2;

export function construireCouche(c: CarteCompilee, L: number): CoucheCarte {
  const W = c.largeur;
  const H = c.hauteur;
  const cv = toile(W * L, (H + MARGE_BAS) * L);
  const ctx = ctx2d(cv);
  const g = (x: number, y: number) => c.grille[y]?.[x] ?? 'o';
  const fond = fondCarte(c);
  const ext = exterieur(c.def.ambiance);
  const eau: CoucheCarte['eau'] = [];
  const arbres: CoucheCarte['arbres'] = [];
  const cristaux: CoucheCarte['cristaux'] = [];
  // 0. Décor peint composé pour toute la carte : il remplace sol, falaises, arbres et décor bas.
  const decor = existe(idDecor(c.def.id)) ? monde(idDecor(c.def.id)) : null;
  if (decor) {
    ctx.drawImage(decor, 0, 0, W * L, (H + MARGE_BAS) * L);
    fondreBords(ctx, W * L, (H + MARGE_BAS) * L, L * 1.5);
    // Les cristaux peints gardent leur halo dans l'obscurité (src/render/lumiere.ts).
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g(x, y) === '*') cristaux.push({ x, y });
    return { id: c.def.id, canvas: cv, L, eau, arbres, cristaux, attente: [] };
  }

  // 1. Falaises sous l'île (dessinées d'abord : le sol les recouvre en haut).
  const roc = ext ? monde(FALAISES[fond] ?? 'falaise_herbe') : null;
  if (ext) {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (g(x, y) === 'o' || g(x, y + 1) !== 'o') continue;
        if (roc) {
          falaisePeinte(ctx, roc, x, y, L);
          continue;
        }
        falaise(ctx, x, y, L, hash(x, y, 21), g(x - 1, y + 1) !== 'o' || g(x - 1, y) === 'o', g(x + 1, y) === 'o');
      }
  }
  // 2. Sol : peint s'il a toutes ses textures, sinon dessiné case par case.
  const sols = grilleSols(g, W, H, fond);
  const peint = solsCouverts(sols) && peindreSols(ctx, sols, W, H, L, hash(W, H, 3) * 1000);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ch = g(x, y);
      if (ch === 'o') continue;
      if (!peint) peindreTuile(ctx, ch, x, y, L, (dx, dy) => g(x + dx, y + dy), fond);
      if (ch === '~') eau.push({ x, y });
      if (ch === 'T') arbres.push({ x, y, v: hash(x, y, 9) });
      if (ch === '*') cristaux.push({ x, y });
    }
  if (!peint) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) peindreTransitions(ctx, g(x, y), x, y, L, (dx, dy) => g(x + dx, y + dy));
  // 3. Bords de l'île : liseré clair en haut, ombre sur les flancs.
  if (ext && !peint) {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (g(x, y) === 'o') continue;
        if (g(x, y - 1) === 'o') {
          ctx.fillStyle = rgba('#ffffff', 0.22);
          ctx.fillRect(x * L, y * L, L, L * 0.08);
        }
        if (g(x - 1, y) === 'o') {
          ctx.fillStyle = rgba(PAL.falaiseFonce, 0.35);
          ctx.fillRect(x * L, y * L, L * 0.08, L);
        }
        if (g(x + 1, y) === 'o') {
          ctx.fillStyle = rgba(PAL.falaiseFonce, 0.35);
          ctx.fillRect(x * L + L * 0.92, y * L, L * 0.08, L);
        }
        if (g(x, y + 1) === 'o') {
          ctx.fillStyle = fond === 's' ? shade(PAL.sable, -0.28) : fond === 'n' ? '#b9cbe0' : fond === 'j' || fond === '+' ? '#7d7896' : mix(PAL.herbeFonce, PAL.falaise, 0.3);
          ctx.fillRect(x * L, y * L + L * 0.9, L, L * 0.1);
        }
      }
  }
  // 4. Ombres des arbres puis décor bas.
  for (const a of arbres) {
    ctx.fillStyle = rgba('#1d3b2a', 0.28);
    ctx.beginPath();
    ctx.ellipse(a.x * L + L * 0.55, a.y * L + L * 0.8, L * 0.55, L * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ch = g(x, y);
      const d = decoPeint(ch);
      if (d) {
        ombreSol(ctx, (x + 0.5) * L, (y + 0.86) * L, L * 0.5, L * 0.16);
        poser(ctx, d, (x + 0.5) * L + (hash(x, y, 4) - 0.5) * L * 0.12, (y + 0.95) * L, L * (1.02 + hash(x, y, 5) * 0.12));
      } else {
        peindreDecorBas(ctx, ch, x, y, L, (dx, dy) => g(x + dx, y + dy));
      }
    }
  const chars = new Set(c.grille.flatMap((l) => [...l]));
  const attente = [...(existe(idDecor(c.def.id)) ? [idDecor(c.def.id)] : []), ...texturesCarte(sols), ...decosNecessaires(chars), ...(ext ? [FALAISES[fond] ?? 'falaise_herbe'] : [])].filter((id) => existe(id) && !charge(id));
  return { id: c.def.id, canvas: cv, L, eau, arbres, cristaux, attente };
}

/** Roche peinte sous le bord de l'île selon le sol de la carte. */
export const FALAISES: Readonly<Record<string, string>> = { '.': 'falaise_herbe', s: 'falaise_sable', y: 'falaise_sable', n: 'falaise_neige', a: 'falaise_neige', j: 'falaise_pale', '+': 'falaise_pale' };

/** Fond les bords du décor peint (ses nuages) dans le ciel du jeu, sur `m` pixels [D 1,5 case]. */
function fondreBords(ctx: CanvasRenderingContext2D, w: number, h: number, m: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const bande = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };
  bande(0, 0, m, 0, 0, 0, m, h);
  bande(w, 0, w - m, 0, w - m, 0, m, h);
  bande(0, 0, 0, m, 0, 0, w, m);
  bande(0, h, 0, h - m, 0, h - m, w, m);
  ctx.restore();
}

/** Une case de falaise : tranche de la bande raccordable, haute de 1,8 case, alignée sur la carte. */
function falaisePeinte(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, L: number): void {
  const haut = L * 1.8;
  const k = img.naturalHeight / haut;
  const larg = (img.naturalWidth / k) | 0;
  const sx = ((x * L) % larg) * k;
  const sw = Math.min(L * k, img.naturalWidth - sx);
  ctx.drawImage(img, sx, 0, sw, img.naturalHeight, x * L, (y + 1) * L - L * 0.15, sw / k, haut);
  if (sw < L * k) ctx.drawImage(img, 0, 0, L * k - sw, img.naturalHeight, x * L + sw / k, (y + 1) * L - L * 0.15, L - sw / k, haut);
}

function falaise(ctx: CanvasRenderingContext2D, x: number, y: number, L: number, h: number, bordG: boolean, bordD: boolean): void {
  const px = x * L;
  const top = (y + 1) * L - L * 0.1;
  const prof = L * (0.9 + h * 0.8);
  const gr = ctx.createLinearGradient(0, top, 0, top + prof);
  gr.addColorStop(0, PAL.falaise);
  gr.addColorStop(0.6, PAL.falaiseFonce);
  gr.addColorStop(1, rgba(PAL.falaiseFonce, 0));
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.moveTo(px - (bordG ? 0 : L * 0.02), top);
  ctx.lineTo(px + L + (bordD ? 0 : L * 0.02), top);
  ctx.lineTo(px + L * (bordD ? 0.8 : 1), top + prof * (0.75 + h * 0.2));
  ctx.lineTo(px + L * (0.45 + h * 0.2), top + prof);
  ctx.lineTo(px + L * (bordG ? 0.2 : 0), top + prof * (0.7 + (1 - h) * 0.25));
  ctx.closePath();
  ctx.fill();
  // Strates.
  ctx.strokeStyle = rgba(shade(PAL.falaise, 0.25), 0.5);
  ctx.lineWidth = Math.max(1, L * 0.03);
  for (let i = 1; i <= 2; i++) {
    const sy = top + prof * 0.22 * i;
    ctx.beginPath();
    ctx.moveTo(px + L * 0.05, sy + (h - 0.5) * L * 0.08);
    ctx.lineTo(px + L * 0.95, sy - (h - 0.5) * L * 0.08);
    ctx.stroke();
  }
  // Racines pendantes.
  if (h > 0.55) {
    ctx.strokeStyle = rgba(PAL.herbeFonce, 0.8);
    ctx.lineWidth = Math.max(1, L * 0.035);
    ctx.beginPath();
    const rx = px + L * (0.2 + h * 0.6);
    ctx.moveTo(rx, top);
    ctx.quadraticCurveTo(rx + L * 0.1, top + L * 0.35, rx - L * 0.05, top + L * (0.4 + h * 0.4));
    ctx.stroke();
  }
}
