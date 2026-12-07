// Pose les sprites en pixels dans des variables CSS (`--spr-fanal`, `--spr-croix`…) : les feuilles
// de style les utilisent en `background-image`, sans aucun fichier ni appel réseau.
import { SPRITES, uriSprite, type NomSprite } from './sprites';

export function installerHabillage(racine: HTMLElement = document.documentElement): void {
  for (const nom of Object.keys(SPRITES) as NomSprite[]) racine.style.setProperty(`--spr-${nom}`, uriSprite(SPRITES[nom]));
}
