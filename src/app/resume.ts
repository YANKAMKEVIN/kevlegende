// Résumé d'un emplacement de sauvegarde, affiché à l'écran titre et dans le menu.
import { hero } from '../data/heroes';
import { MONDE } from '../data/monde';
import type { Emplacement, Sauvegardes } from '../save/store';
import { formatTemps } from '../ui/dom';
import type { EmplacementResume } from '../ui/titre';

export function resumeEmplacement(saves: Sauvegardes, e: Emplacement): EmplacementResume {
  const l = saves.lire(e);
  const titre = e === 'auto' ? 'Sauvegarde automatique' : `Carnet ${e}`;
  if (!l.ok) return { id: e, titre, detail: 'vide' in l ? 'Vide' : `Abîmée : ${l.erreur}`, valide: false };
  const r = l.enveloppe.resume;
  const lieu = MONDE.cartes[r.carte]?.nom ?? r.carte;
  const equipe = r.equipe.map((id) => hero(id).nom).join(', ');
  return { id: e, titre, detail: `Acte ${r.acte} · ${lieu} · Niv. ${r.niveau} · ${equipe} · ${formatTemps(r.tempsJeu)}${l.secours ? ' (copie de secours)' : ''}`, valide: true };
}
