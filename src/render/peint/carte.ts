// Images peintes dont une carte a besoin pour s'afficher entière, sans aucun dessin de secours.
// Sert au fondu d'arrivée : l'écran reste noir tant qu'elles ne sont pas prêtes (une seule main à l'écran).
import type { CarteCompilee } from '../../core/world/map';
import type { Essence } from '../nature';
import { exterieur, FALAISES, fondCarte, solsCarte } from '../maplayer';
import { chargerMonde, existe } from './chargeur';
import { decosNecessaires, nomPerso } from './monde';
import { texturesCarte } from './sols';

/** Essence des arbres de chaque carte (feuillu par défaut). */
export const ESSENCES: Readonly<Record<string, Essence>> = { col: 'sapin', colline: 'automne', epave: 'brume', phare: 'automne', ambrelune: 'palmier', dunes: 'palmier', ruines: 'palmier', canyon: 'palmier', fanal_sables: 'palmier', givrebourg: 'givre', pentes: 'givre', lac_givre: 'givre', col_blizzard: 'givre', fanal_cimes: 'givre', bordebrume: 'brume', rivage_pale: 'pale', aubefonde: 'pale', jardins_lune: 'pale', palais_pale: 'pale', fanal_premier: 'pale' };

/** Identifiants (sans extension) des images peintes qu'affiche la carte, héros de l'équipe compris. */
export function imagesCarte(c: CarteCompilee, heros: readonly string[] = []): string[] {
  const ids = new Set<string>(texturesCarte(solsCarte(c)));
  const chars = new Set(c.grille.flatMap((l) => [...l]));
  for (const id of decosNecessaires(chars)) ids.add(id);
  if (exterieur(c.def.ambiance)) ids.add(FALAISES[fondCarte(c)] ?? 'falaise_herbe');
  if (chars.has('T')) {
    const ess = ESSENCES[c.def.id] ?? 'feuillu';
    ids.add(`arbre_${ess}`);
    if (ess === 'feuillu') ids.add('arbre_feuillu2');
  }
  for (const p of c.def.props ?? []) {
    ids.add(`prop_${p.type}`);
    ids.add(`prop_${p.type}_actif`);
  }
  if (c.def.props?.length) ids.add('prop_porte_bois');
  if (c.def.coffres?.length) {
    ids.add('prop_coffre');
    ids.add('prop_coffre_actif');
  }
  for (const n of c.def.pnj ?? []) {
    const nom = nomPerso(n.apparence);
    if (nom) ids.add(`perso_${nom}`);
  }
  for (const h of heros) ids.add(`perso_${h}`);
  return [...ids].filter(existe).sort();
}

/** Attend que ces images soient chargées, au plus `maxMs` (une image absente ou en erreur ne bloque pas). */
export async function attendreImages(ids: Iterable<string>, maxMs: number): Promise<boolean> {
  let fini = false;
  const tout = Promise.all([...ids].map(chargerMonde)).then(() => (fini = true));
  await Promise.race([tout, new Promise((ok) => setTimeout(ok, maxMs))]);
  return fini;
}
