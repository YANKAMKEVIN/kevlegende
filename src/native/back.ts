// Bouton retour du téléphone : ce qu'il fait selon ce qui est à l'écran.
import type { Mode } from '../core/monde';

/** 'menu' et 'b' sont rejoués comme les boutons du jeu ; 'exit' ferme l'appli. */
export type BackAction = 'menu' | 'b' | 'exit' | 'none';

export interface BackContext {
  ecran: 'titre' | 'jeu';
  /** Sous-menu de l'écran titre (choix d'un carnet) ouvert. */
  sousMenuTitre: boolean;
  /** Fondu ou carton de chapitre en cours. */
  transition: boolean;
  mode: Mode | null;
  attente: string | null;
}

export function backAction(c: BackContext): BackAction {
  if (c.transition) return 'none';
  if (c.ecran === 'titre') return c.sousMenuTitre ? 'b' : 'exit';
  // En exploration : ouvre le menu, et dans le menu revient en arrière puis le ferme.
  if (c.mode === 'exploration') return 'menu';
  // En combat : revient à la liste des commandes ; en boutique : la ferme.
  if (c.mode === 'combat' || c.attente === 'boutique') return 'b';
  // Dialogue, défaite, fin : le retour ne saute pas le texte.
  return 'none';
}
