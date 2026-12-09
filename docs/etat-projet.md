# État du projet

Mis à jour : 2026-12-09.

> **Ce fichier reste court.** On y **remplace** ce qui change, on n'empile pas une ligne par tâche : le détail va dans le message de commit et dans la PR.

## Où en est le projet

- **Version 0.6.1**, cinq actes jouables de bout en bout (31 cartes), monde peint (sols, décors, personnages), interface « lumière du fanal », APK Android et piste interne Google Play.
- **Recette Pokemake appliquée (2026-12-09)** : `CLAUDE.md`, `docs/design/vision.md` v0, audit `docs/audit-recette-pokemake.md`. Fondu d'arrivée : l'écran reste noir jusqu'à ce que la carte soit peinte (au plus 1,2 s [D]). Budget de performance en CI [D] : image ≤ 400 Ko et ≤ 2048 px, jeu ≤ 40 Mo, code ≤ 700 Ko. Planche de validation : `npm run planche`.
- **En parallèle** : PR #8, appli iOS (autre fil).

## Prochaine étape

1. Kevin relit `docs/design/vision.md` et répond à ses questions.
2. Si Kevin dit oui au décor peint par carte : pilote sur Clairval (voir l'audit, « Ordre proposé »).

## Questions ouvertes (à Kevin)

Les 5 questions de `docs/design/vision.md` : décor par carte, constitution, suite du jeu, musique, créatures.

## Reportés (rendu)

- Cartes en grille : textures répétées, bords en escalier, grands vides (audit, écart n° 6).
- README en retard sur le contenu (13 cartes et 20 créatures annoncées ; 31 et 63 en réalité).

## Valeurs par défaut [D] en vigueur

- Attente maximale des images d'une carte : 1 200 ms (`ARRIVEE_MAX_MS`, `src/app/marche.ts`).
- Budgets : `scripts/check-budget.mjs`.
