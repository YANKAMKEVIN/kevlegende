// Matières peintes du sol : quelle texture pour quelle tuile, et dans quel ordre on les pose.
import type { TileId } from '../../core/world/tiles';

export interface Matiere {
  /** Texture raccordable dans public/monde (sans extension). */
  tex: string;
  /** Rang de pose : une matière de rang plus haut recouvre les plus basses à leur lisière. */
  rang: number;
  /** Lisière organique (sols naturels) ou bord net de case (sols bâtis : pavés, planches…). */
  doux: boolean;
  /** Largeur couverte par une répétition de la texture, en cases. */
  cases: number;
}

const M = (tex: string, rang: number, doux: boolean, cases = 4): Matiere => ({ tex, rang, doux, cases });

export const MATIERES: Partial<Record<TileId, Matiere>> = {
  eau: M('sol_eau', 0, true, 5),
  gouffre: M('sol_gouffre', 0, true),
  sable: M('sol_sable', 1, true),
  sol_corail: M('sol_corail', 1, true),
  chemin: M('sol_terre', 2, true),
  dune: M('sol_dune', 2, true, 6),
  sol_grotte: M('sol_grotte', 2, true),
  neige_tassee: M('sol_neige_tassee', 2, true),
  cendre: M('sol_cendre', 2, true),
  herbe: M('sol_herbe', 3, true),
  fleurs: M('sol_herbe', 3, true),
  neige: M('sol_neige', 3, true),
  sol_givre: M('sol_givre', 3, true),
  herbe_haute: M('sol_herbe_haute', 4, true, 3),
  pave: M('sol_paves', 2.5, true, 2.6),
  quai: M('sol_quai', 5, false, 3),
  pont: M('sol_planches', 5, false, 2),
  pont_bois: M('sol_planches', 5, false, 2),
  plancher: M('sol_plancher', 5, false, 3),
  coque: M('sol_coque', 5, false, 3),
  dalle: M('sol_dalle', 5, false, 3),
  parvis: M('sol_parvis', 5, false, 3),
  glace: M('sol_glace', 3.5, true, 4),
  dalle_pale: M('sol_dalle_pale', 5, false, 3),
  marbre: M('sol_marbre', 5, false, 3),
  tapis: M('sol_tapis', 5, false, 2),
  marches: M('sol_marches', 5, false, 1),
  mur: M('sol_mur', 6, false, 3),
  paroi: M('sol_paroi', 6, false, 3),
  mur_temple: M('sol_mur_temple', 6, false, 3),
  mur_glace: M('sol_mur_glace', 6, false, 3),
  mur_palais: M('sol_mur_palais', 6, false, 3),
  brume_dense: M('sol_brume', 6, true, 4),
};

/** Matière d'une tuile de sol, si elle a une version peinte. */
export const matiere = (id: TileId): Matiere | undefined => MATIERES[id];

/** Textures nécessaires pour une liste de tuiles de sol. */
export function texturesPour(ids: Iterable<TileId>): Set<string> {
  const out = new Set<string>();
  for (const id of ids) {
    const m = MATIERES[id];
    if (m) out.add(m.tex);
  }
  return out;
}

/**
 * Masque d'une matière molle : ses cases, plus toutes celles d'un rang supérieur
 * (posées par-dessus ensuite), pour qu'aucun trou n'apparaisse sous une lisière.
 */
export function couvre(m: Matiere, autre: Matiere | undefined): boolean {
  if (!autre) return false;
  return autre === m || autre.tex === m.tex || autre.rang > m.rang;
}
