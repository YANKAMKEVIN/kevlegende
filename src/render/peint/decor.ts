// Décor peint composé pour une carte entière (recette Pokemake, ingrédient 6) : une image par carte,
// peinte d'après le guide de disposition (outils/monde/carte), la grille ne servant plus qu'à la logique.
// L'image couvre la carte plus MARGE_BAS rangées (roche qui pend sous l'île) ; elle remplace le sol,
// les falaises et les arbres. Maisons, décors actifs, coffres et personnages restent des éléments à part.

/** Format de l'image produite par l'outil d'image, et donc du guide. */
export const GUIDE_W = 1536;
export const GUIDE_H = 1024;

export interface CadreGuide {
  W: number;
  H: number;
  /** Pixels par case dans le guide. */
  px: number;
  /** Coin haut-gauche de la carte dans le guide. */
  x0: number;
  y0: number;
}

/** Où tombe une carte de `largeur` × `hauteur` cases (plus `margeBas` rangées) dans le guide : centrée, cases entières. */
export function cadreGuide(largeur: number, hauteur: number, margeBas = 2): CadreGuide {
  const lignes = hauteur + margeBas;
  const px = Math.floor(Math.min(GUIDE_W / largeur, GUIDE_H / lignes));
  return { W: GUIDE_W, H: GUIDE_H, px, x0: Math.floor((GUIDE_W - largeur * px) / 2), y0: Math.floor((GUIDE_H - lignes * px) / 2) };
}

/** Identifiant de l'image de décor d'une carte dans public/monde. */
export const idDecor = (carte: string) => `carte_${carte}`;
