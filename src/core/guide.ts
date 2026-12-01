// Premier geste guidé : au réveil, la main fantôme montre le chemin jusqu'à Odile, puis le
// bouton A pour lui parler. Le guidage s'arrête pour de bon quand Odile a parlé (drapeau
// « intro_vue », gardé dans la sauvegarde).
import type { Jeu } from './game';
import { DIR_VEC, type Dir } from './types';
import { devant, franchissable, obstacles, pnjVisibles } from './world/explore';
import { cle } from './world/map';

/** Carte et personnage du tutoriel. */
export const GUIDE_CARTE = 'maison_ael';
export const GUIDE_PNJ = 'odile';
/** Drapeau posé à la fin du tutoriel : le guidage ne revient jamais ensuite. */
export const GUIDE_FINI = 'intro_vue';

export type EtapeGuide = { cible: 'croix'; dir: Dir } | { cible: 'a' } | null;

/** Ce que la main doit désigner maintenant (ou rien). */
export function etapeGuide(j: Jeu): EtapeGuide {
  if (j.p.flags[GUIDE_FINI] || j.mode !== 'exploration' || j.attente || j.p.carte !== GUIDE_CARTE) return null;
  const pnj = pnjVisibles(j).find((n) => n.def.id === GUIDE_PNJ);
  if (!pnj) return null;
  const d = devant(j);
  if (d.x === pnj.x && d.y === pnj.y) return { cible: 'a' };
  const ecart = Math.abs(pnj.x - j.p.x) + Math.abs(pnj.y - j.p.y);
  if (ecart === 1) return { cible: 'croix', dir: versCase(j.p.x, j.p.y, pnj.x, pnj.y) };
  const dir = premierPas(j, pnj.x, pnj.y);
  return dir ? { cible: 'croix', dir } : null;
}

function versCase(x: number, y: number, tx: number, ty: number): Dir {
  if (tx !== x) return tx > x ? 'droite' : 'gauche';
  return ty > y ? 'bas' : 'haut';
}

/** À longueur égale, le chemin qui commence à l'horizontale (la main pointe une seule branche). */
const ORDRE: readonly Dir[] = ['droite', 'gauche', 'bas', 'haut'];

/** Premier pas du plus court chemin jusqu'à une case voisine de la cible (parcours en largeur). */
function premierPas(j: Jeu, tx: number, ty: number): Dir | null {
  const obs = obstacles(j);
  const depart = cle(j.p.x, j.p.y);
  const vu = new Map<string, Dir | null>([[depart, null]]);
  const file: [number, number][] = [[j.p.x, j.p.y]];
  for (let k = 0; k < file.length; k++) {
    const [x, y] = file[k]!;
    const premier = vu.get(cle(x, y)) ?? null;
    if (Math.abs(tx - x) + Math.abs(ty - y) === 1) return premier;
    for (const d of ORDRE) {
      const [dx, dy] = DIR_VEC[d];
      const nx = x + dx;
      const ny = y + dy;
      const c = cle(nx, ny);
      if (vu.has(c) || !franchissable(j, nx, ny, obs)) continue;
      vu.set(c, premier ?? d);
      file.push([nx, ny]);
    }
  }
  return null;
}
