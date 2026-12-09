# État du projet

Mis à jour : 2026-12-09.

> **Ce fichier reste court.** On y **remplace** ce qui change, on n'empile pas une ligne par tâche : le détail va dans le message de commit et dans la PR.

## Où en est le projet

- **Version 0.6.1**, cinq actes jouables de bout en bout (31 cartes), monde peint (sols, décors, personnages), interface « lumière du fanal », APK Android et piste interne Google Play.
- **Recette Pokemake appliquée (2026-12-09)** : `CLAUDE.md`, `docs/design/vision.md` v0, audit `docs/audit-recette-pokemake.md`. Fondu d'arrivée : l'écran reste noir jusqu'à ce que la carte soit peinte (au plus 1,2 s [D]). Budget de performance en CI [D] : image ≤ 400 Ko et ≤ 2048 px, jeu ≤ 40 Mo, code ≤ 700 Ko. Planche de validation : `npm run planche`.
- **Décor peint par carte, pilote Clairval (2026-12-09, choix de Kevin)** : une image composée remplace sol, falaises et arbres (`public/monde/carte_clairval.webp`, candidat v3 sur trois, Codex) ; maisons, décors, coffres et personnages restent posés par-dessus. Chaîne : `outils/monde/carte/guide.ts` (plan en aplats) → `outils/monde/generer.sh carte_<id> -i carte/guides/carte_<id>.png` → `outils/monde/carte/poser.ts`. Bords fondus dans le ciel sur 1,5 case [D]. Avant / après : `docs/captures/clairval-decor-avant-apres.webp`. **À valider par Kevin sur téléphone.**
- **En parallèle** : PR #8, appli iOS (autre fil).

## Prochaine étape

1. Kevin relit `docs/design/vision.md` et répond à ses questions.
2. Kevin valide le pilote de Clairval sur téléphone ; ensuite, les 30 autres cartes acte par acte (un lot = un acte), puis les intérieurs.

## Questions ouvertes (à Kevin)

Les 5 questions de `docs/design/vision.md` : décor par carte, constitution, suite du jeu, musique, créatures.

## Reportés (rendu)

- Cartes en grille (toutes sauf Clairval) : textures répétées, bords en escalier, grands vides (audit, écart n° 6).
- Clairval : le coffre de l'ouest (3, 20) est posé dans la lisière d'arbres ; l'image est agrandie ×1,5 à ×2 à l'écran (source à 32 px par case), un peu douce de près.
- README en retard sur le contenu (13 cartes et 20 créatures annoncées ; 31 et 63 en réalité).

## Valeurs par défaut [D] en vigueur

- Attente maximale des images d'une carte : 1 200 ms (`ARRIVEE_MAX_MS`, `src/app/marche.ts`).
- Budgets : `scripts/check-budget.mjs`.
