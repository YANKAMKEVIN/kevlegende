// Éléments peints du monde (public/monde) : sols, décors, personnages. Chargés à la demande ;
// tant qu'un élément manque, le rendu procédural d'origine prend le relais.
import { MONDE } from './catalogue';

const images = new Map<string, HTMLImageElement | null>();
const enCours = new Map<string, Promise<HTMLImageElement | null>>();
let version = 0;

/** Augmente à chaque image chargée : la couche de carte se reconstruit quand elle change. */
export const versionMonde = () => version;

export const urlMonde = (id: string) => `./monde/${id}.webp`;

export function chargerMonde(id: string): Promise<HTMLImageElement | null> {
  const deja = enCours.get(id);
  if (deja) return deja;
  if (!MONDE.has(id) || typeof Image === 'undefined') {
    images.set(id, null);
    return Promise.resolve(null);
  }
  const p = new Promise<HTMLImageElement | null>((ok) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      images.set(id, img);
      version++;
      ok(img);
    };
    img.onerror = () => {
      images.set(id, null);
      ok(null);
    };
    img.src = urlMonde(id);
  });
  enCours.set(id, p);
  return p;
}

/** Image prête, ou null (et le chargement est lancé). */
export function monde(id: string): HTMLImageElement | null {
  if (!images.has(id)) void chargerMonde(id);
  return images.get(id) ?? null;
}

/** Vrai si toutes ces images sont prêtes (en lance le chargement sinon). */
export function prets(ids: Iterable<string>): boolean {
  let ok = true;
  for (const id of ids) if (!monde(id)) ok = false;
  return ok;
}

/** Vrai si l'image est chargée (sans lancer de chargement). */
export const charge = (id: string) => !!images.get(id);

/** Vrai si l'élément existe dans le jeu (même s'il n'est pas encore chargé). */
export const existe = (id: string) => MONDE.has(id);

/** Précharge tout le monde peint en tâche de fond : sols et falaises d'abord, puis décors et personnages. */
export async function prechargerMonde(): Promise<void> {
  const rang = (id: string) => (id.startsWith('sol_') || id.startsWith('falaise_') ? 0 : id.startsWith('perso_') ? 1 : 2);
  const file = [...MONDE].sort((a, b) => rang(a) - rang(b));
  const lot = 4;
  for (let i = 0; i < file.length; i += lot) await Promise.all(file.slice(i, i + lot).map(chargerMonde));
}
