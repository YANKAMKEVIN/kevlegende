// Pont entre la scène et les éléments peints : arbres, décors, coffres et personnages.
// Chaque fonction renvoie null tant que l'image n'est pas prête : la scène garde alors son dessin d'origine.
import type { Dir } from '../../core/types';
import type { Apparence, PropType } from '../../core/world/mapdef';
import { APP } from '../../data/maps/apparences';
import { existe, monde } from './chargeur';

export interface Decoupe {
  img: HTMLImageElement;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

const entiere = (img: HTMLImageElement): Decoupe => ({ img, sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight });

/** Arbre peint : essence de la carte, avec une seconde variante pour les feuillus. */
export function arbrePeint(essence: string, variante: number): Decoupe | null {
  const id = essence === 'feuillu' && variante > 0.5 && existe('arbre_feuillu2') ? 'arbre_feuillu2' : `arbre_${essence}`;
  const img = monde(id);
  return img ? entiere(img) : null;
}

/** Décor peint ; `actif` choisit la variante allumée / ouverte quand elle existe. */
export function propPeint(type: PropType | 'coffre' | 'porte_bois', actif: boolean): Decoupe | null {
  const id = actif && existe(`prop_${type}_actif`) ? `prop_${type}_actif` : `prop_${type}`;
  const img = monde(id);
  return img ? entiere(img) : null;
}

/** Obstacles naturels posés dans la couche du sol (buissons, rochers, cristaux…). */
const DECOS: Readonly<Record<string, string>> = { b: 'deco_buisson', '#': 'deco_rocher', '*': 'deco_cristal', r: 'deco_corail', g: 'deco_gres', q: 'deco_cactus', u: 'deco_congere', '&': 'deco_ruine' };
export function decoPeint(ch: string): Decoupe | null {
  const id = DECOS[ch];
  const img = id ? monde(id) : null;
  return img ? entiere(img) : null;
}
export const decosNecessaires = (chars: Iterable<string>) => [...new Set([...chars].map((c) => DECOS[c]).filter((x): x is string => !!x))];

// --- Personnages ---------------------------------------------------------------
const NOMS = new Map<Apparence, string>(Object.entries(APP).map(([k, a]) => [a as Apparence, k]));
const HEROS = new Set(['ael', 'mira', 'brann', 'nour']);
const ORDRE: Record<Dir, number> = { bas: 0, gauche: 1, droite: 2, haut: 3 };
/** Taille d'une pose dans les planches (voir outils/monde/traiter.py). */
export const POSE_W = 128;
export const POSE_H = 192;

/** Nom de planche d'un personnage : héros par son id, habitant par sa clé d'apparence. */
export function nomPerso(a: Apparence, heros?: string): string | undefined {
  return heros ?? NOMS.get(a);
}

/**
 * Pose du cycle de marche peint (0 à 3) : un cycle complet couvre deux cases,
 * chaque case montre deux poses (pied d'appui puis enjambée). Immobile : pose 0.
 */
export function poseMarche(pas: number, marche: number): number {
  if (marche <= 0) return 0;
  return (pas % 2) * 2 + (marche < 0.5 ? 0 : 1);
}

/** Case de la planche à afficher : héros sur 4 × 4 (pose 0 à 3), habitants immobiles sur 1 × 4. */
export function casePose(nom: string, dir: Dir, pose: number): { col: number; ligne: number } {
  if (HEROS.has(nom)) return { col: ((pose % 4) + 4) % 4, ligne: ORDRE[dir] };
  return { col: ORDRE[dir], ligne: 0 };
}

export function persoPeint(a: Apparence, dir: Dir, pose: number, heros?: string): Decoupe | null {
  const nom = nomPerso(a, heros);
  if (!nom) return null;
  const img = monde(`perso_${nom}`);
  if (!img) return null;
  const { col, ligne } = casePose(nom, dir, pose);
  return { img, sx: col * POSE_W, sy: ligne * POSE_H, sw: POSE_W, sh: POSE_H };
}

/** Dessine une découpe centrée sur `cx`, pieds sur `yBas`, à la largeur donnée (hauteur selon l'image). */
export function poser(ctx: CanvasRenderingContext2D, d: Decoupe, cx: number, yBas: number, largeur: number): void {
  const h = (largeur * d.sh) / d.sw;
  ctx.drawImage(d.img, d.sx, d.sy, d.sw, d.sh, cx - largeur / 2, yBas - h, largeur, h);
}

/** Ombre douce au sol sous un élément peint (les images n'ont pas d'ombre portée). */
export function ombreSol(ctx: CanvasRenderingContext2D, cx: number, y: number, rx: number, ry: number, force = 0.24): void {
  const g = ctx.createRadialGradient(cx, y, 0, cx, y, rx);
  g.addColorStop(0, `rgba(36,28,60,${force})`);
  g.addColorStop(1, 'rgba(36,28,60,0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.translate(cx, y);
  ctx.scale(1, ry / rx);
  ctx.translate(-cx, -y);
  ctx.fillRect(cx - rx, y - rx, rx * 2, rx * 2);
  ctx.restore();
}
