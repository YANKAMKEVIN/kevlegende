// Mots de fin de combat : titres de victoire qui varient, phrase qui nomme l'exploit, prochaine
// récompense, et raison d'une défaite. Module pur : l'interface fournit le bilan chiffré.
import { NIVEAU_MAX, xpPourNiveau } from './progression';

/** Huit titres de victoire : ils changent d'un combat à l'autre. */
export const TITRES_VICTOIRE = [
  'Victoire !',
  'Belle passe d’armes !',
  'La Brume recule !',
  'Sans trembler !',
  'Coup de maître !',
  'Le Fanal veille !',
  'Quelle équipe !',
  'Terrain gagné !',
] as const;

/** Titre réservé aux boss vaincus. */
export const TITRE_BOSS = 'Adversaire terrassé !';
export const TITRE_DEFAITE = 'Le groupe est à terre…';

export interface BilanCombat {
  /** Créatures vaincues. */
  ennemis: number;
  /** Actions jouées par les héros. */
  coups: number;
  /** Boucliers ennemis brisés (Brèches). */
  breches: number;
  /** Coups sur une faiblesse. */
  faiblesses: number;
  boss: boolean;
  /** PV restants / PV max de tout le groupe. */
  pv: number;
  pvMax: number;
  /** Héros tombés pendant le combat. */
  ko: number;
}

const pl = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`;

/** Titre de victoire : varié, mais stable pour un même combat (graine). */
export function titreVictoire(b: BilanCombat, graine: number): string {
  if (b.boss) return TITRE_BOSS;
  return TITRES_VICTOIRE[Math.abs(Math.trunc(graine) + b.coups + b.breches) % TITRES_VICTOIRE.length]!;
}

/** Une phrase qui dit ce que le joueur vient de réussir. */
export function phraseExploit(b: BilanCombat): string {
  const base = `${pl(b.ennemis, 'créature vaincue', 'créatures vaincues')} en ${pl(b.coups, 'coup', 'coups')}`;
  if (b.breches > 0) return `${base}, ${pl(b.breches, 'Brèche ouverte', 'Brèches ouvertes')}.`;
  if (b.pvMax > 0 && b.pv >= b.pvMax && b.ko === 0) return `${base}, sans une égratignure.`;
  if (b.faiblesses > 0) return `${base}, ${pl(b.faiblesses, 'faiblesse touchée', 'faiblesses touchées')}.`;
  if (b.ko > 0 || (b.pvMax > 0 && b.pv / b.pvMax < 0.25)) return `${base}, de justesse !`;
  return `${base}.`;
}

export interface HerosXp {
  nom: string;
  niveau: number;
  xp: number;
}

/** Ce qui attend le joueur : le héros le plus proche de son prochain niveau. */
export function prochaineRecompense(equipe: readonly HerosXp[]): string {
  let meilleur: { nom: string; reste: number; niveau: number } | null = null;
  for (const h of equipe) {
    if (h.niveau >= NIVEAU_MAX) continue;
    const reste = Math.max(1, xpPourNiveau(h.niveau + 1) - h.xp);
    if (!meilleur || reste < meilleur.reste) meilleur = { nom: h.nom, reste, niveau: h.niveau + 1 };
  }
  if (!meilleur) return 'Toute l’équipe a atteint le niveau maximal.';
  return `${meilleur.nom} : encore ${meilleur.reste} XP avant le niveau ${meilleur.niveau}.`;
}

/** Pourquoi le combat est perdu, en une ligne : qui tient encore debout. */
export function raisonDefaite(restants: readonly { nom: string; faiblesseConnue: boolean }[]): string {
  const compte = new Map<string, number>();
  for (const r of restants) compte.set(r.nom, (compte.get(r.nom) ?? 0) + 1);
  const noms = [...compte].map(([nom, n]) => (n > 1 ? `${nom} ×${n}` : nom));
  const qui = noms.length <= 1 ? (noms[0] ?? 'L’ennemi') : `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`;
  const verbe = restants.length > 1 ? 'tiennent' : 'tient';
  const conseil = restants.some((r) => r.faiblesseConnue) ? 'Frappez la faiblesse repérée pour ouvrir une Brèche.' : `Essayez d’autres éléments pour trouver ${restants.length > 1 ? 'leurs faiblesses' : 'sa faiblesse'} et ouvrir une Brèche.`;
  return `${qui} ${verbe} encore debout. ${conseil}`;
}
