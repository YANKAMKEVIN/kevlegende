// Coups qui portent : arrêt sur coup, taillade, chiffres qui jaillissent, grande bannière de Brèche,
// vibrations. Fonctions pures (testées) ; effets.ts et vue.ts les dessinent, lecture.ts les déclenche.
import { lireOptions } from '../../app/stockage';

/** Mouvement réduit demandé par le système : pas d'arrêt sur coup ni de bannière qui traverse. */
export function mouvementReduit(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Durée (s) de l'arrêt sur coup : l'image se fige un instant, plus longtemps pour un coup qui compte. */
export function arretCoup(o: { faible?: boolean; critique?: boolean; breche?: boolean }, reduit = false): number {
  if (reduit) return 0;
  if (o.breche) return 0.16;
  if (o.faible || o.critique) return 0.09;
  return 0.05;
}

/** Durée (s) d'une taillade. */
export const TAILLADE = 0.26;

/**
 * Taillade à l'âge `age` : le trait se dessine très vite (`trace`, 0 à 1), puis s'efface (`alpha`)
 * en s'amincissant (`epaisseur`, 0 à 1). `null` hors de la durée.
 */
export function taillade(age: number): { trace: number; alpha: number; epaisseur: number } | null {
  if (age < 0 || age >= TAILLADE) return null;
  const trace = Math.min(1, age / 0.07);
  const fin = Math.max(0, (age - 0.07) / (TAILLADE - 0.07));
  return { trace: 1 - (1 - trace) ** 3, alpha: 1 - fin ** 1.5, epaisseur: 1 - 0.7 * fin };
}

/**
 * Chiffre de dégâts à l'âge `age` : il jaillit (échelle qui dépasse ~1,4 puis se pose à 1), monte en arc
 * vers le côté `cote` et retombe un peu, puis s'efface après 0,9 s.
 */
export function popNombre(age: number, cote: 1 | -1): { echelle: number; dx: number; dy: number; alpha: number } {
  const a = Math.max(0, age);
  const k = Math.min(1, a / 0.16);
  const c1 = 5;
  const echelle = a >= 0.16 ? 1 : 0.4 + 0.6 * (1 + (c1 + 1) * (k - 1) ** 3 + c1 * (k - 1) ** 2);
  return {
    echelle,
    dx: cote * 34 * Math.min(1, a / 0.6),
    dy: -(150 * a - 130 * a * a),
    alpha: Math.max(0, 1 - Math.max(0, a - 0.9) / 0.4),
  };
}

/** Durée (s) de la bannière de Brèche. */
export const BANNIERE = 1.05;

/**
 * Bannière « BRÈCHE ! » à l'âge `age` : elle traverse l'écran en écharpe (glisse depuis la gauche, tient,
 * repart à droite). `x` est le décalage en largeurs d'écran (0 = centrée). `null` hors de la durée.
 */
export function banniereBreche(age: number): { x: number; alpha: number } | null {
  if (age < 0 || age >= BANNIERE) return null;
  if (age < 0.18) {
    const k = age / 0.18;
    return { x: -((1 - k) ** 3), alpha: k };
  }
  if (age < 0.8) return { x: 0.04 * ((age - 0.18) / 0.62), alpha: 1 };
  const k = (age - 0.8) / (BANNIERE - 0.8);
  return { x: 0.04 + k ** 2 * 1.1, alpha: 1 - k };
}

export type Vibration = 'coup' | 'faible' | 'critique' | 'breche' | 'blesse' | 'victoire';

/** Motifs de vibration (Android) ; plus le moment compte, plus il vibre. */
export function motifVibration(v: Vibration): number[] {
  switch (v) {
    case 'coup':
      return [10];
    case 'faible':
      return [18];
    case 'critique':
      return [22, 30, 22];
    case 'breche':
      return [40, 40, 90];
    case 'blesse':
      return [30];
    default:
      return [20, 60, 20, 60, 120];
  }
}

/** Vibre si le réglage Vibrations est actif (et si l'appareil a un vibreur). */
export function vibrer(v: Vibration): void {
  try {
    if (!lireOptions().vibrations) return;
    navigator.vibrate?.(motifVibration(v));
  } catch {
    /* sans vibreur */
  }
}
