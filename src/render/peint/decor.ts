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

/** Où tombe une carte de `largeur` × `hauteur` cases (plus `margeBas` rangées) dans le guide : centrée, cases entières.
 * Le guide est en paysage (1536 × 1024) ou en portrait (1024 × 1536), selon ce qui donne les plus grandes cases. */
export function cadreGuide(largeur: number, hauteur: number, margeBas = 2): CadreGuide {
  const lignes = hauteur + margeBas;
  const cadre = (W: number, H: number): CadreGuide => {
    const px = Math.floor(Math.min(W / largeur, H / lignes));
    return { W, H, px, x0: Math.floor((W - largeur * px) / 2), y0: Math.floor((H - lignes * px) / 2) };
  };
  const paysage = cadre(GUIDE_W, GUIDE_H);
  const portrait = cadre(GUIDE_H, GUIDE_W);
  return portrait.px > paysage.px ? portrait : paysage;
}

/** Identifiant de l'image de décor d'une carte dans public/monde. */
export const idDecor = (carte: string) => `carte_${carte}`;
