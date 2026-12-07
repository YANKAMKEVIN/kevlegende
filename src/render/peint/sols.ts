// Sol peint d'une carte : chaque matière est une texture raccordable posée sans grille,
// avec des lisières organiques entre sols naturels et des bords nets pour les sols bâtis.
import type { TileId } from '../../core/world/tiles';
import { ctx2d, rgba, toile } from '../util';
import { monde, prets } from './chargeur';
import { seuillerMasque } from './fondu';
import { couvre, matiere, texturesPour, type Matiere } from './matieres';

/** Grille des sols : null pour le vide (ciel sous l'île) ou une tuile sans version peinte. */
export type GrilleSols = readonly (readonly (TileId | null)[])[];

/** Vrai si chaque case non vide a une matière peinte (sinon la carte garde son rendu d'origine). */
export function solsCouverts(g: GrilleSols): boolean {
  return g.every((l) => l.every((id) => id === null || !!matiere(id)));
}

export function texturesCarte(g: GrilleSols): Set<string> {
  const ids = new Set<TileId>();
  for (const l of g) for (const id of l) if (id) ids.add(id);
  return texturesPour(ids);
}

function motif(ctx: CanvasRenderingContext2D, m: Matiere, L: number): CanvasPattern | null {
  const img = monde(m.tex);
  if (!img) return null;
  const p = ctx.createPattern(img, 'repeat');
  if (!p) return null;
  const k = (m.cases * L) / img.naturalWidth;
  if (typeof DOMMatrix !== 'undefined') p.setTransform(new DOMMatrix().scale(k, k));
  return p;
}

/** Peint tous les sols ; renvoie faux si une texture manque encore (rien n'est dessiné). */
export function peindreSols(ctx: CanvasRenderingContext2D, g: GrilleSols, W: number, H: number, L: number, graine: number): boolean {
  const mats = new Map<string, Matiere>();
  for (const l of g) for (const id of l) {
    const m = id ? matiere(id) : undefined;
    if (m) mats.set(m.tex + m.rang, m);
  }
  if (!prets(texturesCarte(g))) return false;
  const ordre = [...mats.values()].sort((a, b) => a.rang - b.rang);
  const mat = (x: number, y: number) => {
    const id = g[y]?.[x];
    return id ? matiere(id) : undefined;
  };
  // Résolution du masque : la moitié de la couche suffit, l'agrandissement final lisse les dents.
  const m2 = Math.max(8, Math.round(L / 2));
  const petit = toile(W, H);
  const pc = ctx2d(petit);
  const moyen = toile(W * m2, H * m2);
  const mc = ctx2d(moyen);
  const calque = toile(W * L, H * L);
  const cc = ctx2d(calque);
  const ombre = toile(1, 1);
  const oc = ctx2d(ombre);
  for (const [i, m] of ordre.entries()) {
    const p = motif(cc, m, L);
    if (!p) return false;
    cc.globalCompositeOperation = 'source-over';
    cc.clearRect(0, 0, calque.width, calque.height);
    if (m.doux) {
      pc.clearRect(0, 0, W, H);
      pc.fillStyle = '#fff';
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (couvre(m, mat(x, y))) pc.fillRect(x, y, 1, 1);
      mc.clearRect(0, 0, moyen.width, moyen.height);
      mc.imageSmoothingEnabled = true;
      mc.drawImage(petit, 0, 0, moyen.width, moyen.height);
      const d = mc.getImageData(0, 0, moyen.width, moyen.height);
      seuillerMasque(d.data, moyen.width, moyen.height, m2, graine + i * 13);
      mc.putImageData(d, 0, 0);
      cc.imageSmoothingEnabled = true;
      cc.drawImage(moyen, 0, 0, calque.width, calque.height);
    } else {
      cc.fillStyle = '#fff';
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mat(x, y) === m) cc.fillRect(x * L, y * L, L, L);
    }
    cc.globalCompositeOperation = 'source-in';
    cc.fillStyle = p;
    cc.fillRect(0, 0, calque.width, calque.height);
    if (!m.doux) bordsBatis(cc, m, mat, W, H, L);
    else if (i > 0) {
      // Bord en relief : une ombre douce sous la lisière, comme une motte d'herbe posée sur le chemin.
      ombre.width = calque.width;
      ombre.height = calque.height;
      oc.globalCompositeOperation = 'source-over';
      oc.drawImage(calque, 0, 0);
      oc.globalCompositeOperation = 'source-in';
      oc.fillStyle = 'rgba(46,34,52,0.32)';
      oc.fillRect(0, 0, ombre.width, ombre.height);
      ctx.drawImage(ombre, L * 0.02, L * 0.06);
    }
    ctx.drawImage(calque, 0, 0);
  }
  // L'île s'arrête net au-dessus du vide.
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y]?.[x]) ctx.rect(x * L, y * L, L, L);
  ctx.fill();
  ctx.restore();
  return true;
}

/** Sols bâtis : une ombre de contact là où ils touchent un autre sol, comme une marche posée. */
function bordsBatis(cc: CanvasRenderingContext2D, m: Matiere, mat: (x: number, y: number) => Matiere | undefined, W: number, H: number, L: number): void {
  cc.globalCompositeOperation = 'source-atop';
  const e = Math.max(2, L * 0.07);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (mat(x, y) !== m) continue;
      const autre = (dx: number, dy: number) => mat(x + dx, y + dy)?.tex !== m.tex;
      if (autre(0, -1)) {
        cc.fillStyle = rgba('#fff6dc', 0.22);
        cc.fillRect(x * L, y * L, L, e * 0.6);
      }
      if (autre(0, 1)) {
        cc.fillStyle = rgba('#2a2038', 0.28);
        cc.fillRect(x * L, (y + 1) * L - e, L, e);
      }
      cc.fillStyle = rgba('#2a2038', 0.16);
      if (autre(-1, 0)) cc.fillRect(x * L, y * L, e * 0.7, L);
      if (autre(1, 0)) cc.fillRect((x + 1) * L - e * 0.7, y * L, e * 0.7, L);
    }
}
