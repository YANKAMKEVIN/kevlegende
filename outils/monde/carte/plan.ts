// Plan d'une carte pour les guides de disposition (bibliothèque de guide.ts et prompt.ts).
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { compilerCarte, type CarteCompilee } from '../../../src/core/world/map';
import { TILES } from '../../../src/core/world/tiles';
import { CARTES } from '../../../src/data/maps';
import { MARGE_BAS } from '../../../src/render/maplayer';
import { cadreGuide } from '../../../src/render/peint/decor';
import { CIEL, FALAISE, ile, LEGENDE, VIDE, type Rgb } from './legende';

/** Natures de case de la carte, dans l'ordre où elles apparaissent (pour le prompt). */
export function natures(c: CarteCompilee): string[] {
  return [...new Set(c.grille.flat().map((ch) => TILES[ch]?.id ?? 'ciel'))].filter((n) => n !== 'ciel');
}

/** Vrai si une case de roche pend sous l'île à cet endroit (case vide sous la terre, sur MARGE_BAS rangées). */
export function falaiseEn(c: CarteCompilee, x: number, y: number): boolean {
  const nature = (yy: number) => TILES[c.grille[yy]?.[x] ?? 'o']?.id ?? 'ciel';
  if (nature(y) !== 'ciel') return false;
  for (let d = 1; d <= MARGE_BAS; d++) if (nature(y - d) !== 'ciel') return true;
  return false;
}

export async function ecrireGuide(id: string): Promise<string> {
  const def = CARTES[id];
  if (!def) throw new Error(`Carte inconnue : ${id}`);
  const c = compilerCarte(def);
  const k = cadreGuide(c.largeur, c.hauteur);
  const ouvert = ile(def.ambiance);
  const px = Buffer.alloc(k.W * k.H * 3);
  const poser = (x0: number, y0: number, w: number, h: number, col: Rgb) => {
    for (let y = Math.max(0, y0); y < Math.min(k.H, y0 + h); y++)
      for (let x = Math.max(0, x0); x < Math.min(k.W, x0 + w); x++) px.set(col, (y * k.W + x) * 3);
  };
  poser(0, 0, k.W, k.H, (ouvert ? CIEL : VIDE).couleur);
  for (let y = 0; y < c.hauteur + MARGE_BAS; y++)
    for (let x = 0; x < c.largeur; x++) {
      const nat = TILES[c.grille[y]?.[x] ?? 'o']?.id ?? 'ciel';
      const col = nat !== 'ciel' ? (LEGENDE[nat] ?? LEGENDE.herbe!).couleur : ouvert && falaiseEn(c, x, y) ? FALAISE.couleur : undefined;
      if (col) poser(k.x0 + x * k.px, k.y0 + y * k.px, k.px, k.px, col);
    }
  mkdirSync('outils/monde/carte/guides', { recursive: true });
  const sortie = `outils/monde/carte/guides/carte_${id}.png`;
  await sharp(px, { raw: { width: k.W, height: k.H, channels: 3 } }).png().toFile(sortie);
  console.log(`${sortie} : ${k.W} × ${k.H}, carte ${c.largeur} × ${c.hauteur} cases de ${k.px} px, origine (${k.x0}, ${k.y0})`);
  return sortie;
}

