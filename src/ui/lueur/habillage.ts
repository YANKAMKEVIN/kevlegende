// Pose les dessins de la lueur dans des variables CSS (`--des-lanterne`, `--des-flamme`…) : les
// feuilles de style les utilisent en `background-image`, sans aucun fichier ni appel réseau.
import { DESSINS, uriDessin, type NomDessin } from './dessins';

export function installerHabillage(racine: HTMLElement = document.documentElement): void {
  for (const nom of Object.keys(DESSINS) as NomDessin[]) racine.style.setProperty(`--des-${nom}`, uriDessin(DESSINS[nom]));
}
