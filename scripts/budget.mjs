// Budgets de performance mobile [D] du 2026-12-09 (recette Pokemake, ingrédient 14), partagés par
// scripts/check-budget.mjs et outils/monde/carte/poser.ts.
export const BUDGET = {
  /** Poids maximal d'une image (octets). */
  image: 400 * 1024,
  /** Plus grand côté d'une image (pixels). */
  cote: 2048,
  /** Formats d'image admis dans le jeu : WebP (et SVG pour les icônes). Le PNG reste pour les icônes Android. */
  formats: ['.webp', '.svg'],
  /** Poids total du jeu construit (octets). */
  dist: 40 * 1024 * 1024,
  /** Poids du code JavaScript construit (octets, non compressé). */
  js: 700 * 1024,
};
