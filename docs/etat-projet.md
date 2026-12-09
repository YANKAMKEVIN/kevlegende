# État du projet

Mis à jour : 2026-12-09.

> **Ce fichier reste court.** On y **remplace** ce qui change, on n'empile pas une ligne par tâche : le détail va dans le message de commit et dans la PR.

## Où en est le projet

- **Version 0.6.1**, cinq actes jouables de bout en bout (31 cartes), monde peint (sols, décors, personnages), interface « lumière du fanal », APK Android et piste interne Google Play.
- **Recette Pokemake appliquée (2026-12-09)** : `CLAUDE.md`, `docs/design/vision.md` v0, audit `docs/audit-recette-pokemake.md`. Fondu d'arrivée : l'écran reste noir jusqu'à ce que la carte soit peinte (au plus 1,2 s [D]). Budget de performance en CI [D] : image ≤ 400 Ko et ≤ 2048 px, jeu ≤ 40 Mo, code ≤ 700 Ko. Planche de validation : `npm run planche`.
- **Décor peint par carte (2026-12-09, accord de Kevin pour les 30 cartes)** : une image composée par carte remplace sol, falaises et arbres ; maisons, décors, coffres et personnages restent posés par-dessus. **Fait : les 31 cartes.** Chaîne : `outils/monde/carte/guide.ts` et `prompt.ts` (tirés des données) → `outils/monde/carte/lot.sh 2 <ids>` sur le Mac (Codex, 2 candidats) → choix sur superposition au guide → `poser.ts` (WebP dans le budget). Guide en portrait pour les cartes hautes. Bords fondus dans le ciel sur 1,5 case [D]. Avant / après : `docs/captures/acte1-decors-avant-apres.webp`, `docs/captures/actes2-3-decors-avant-apres.webp`, `docs/captures/actes4-5-decors-avant-apres.webp`. À valider par Kevin sur téléphone.
- **En parallèle** : PR #8, appli iOS (autre fil).

## Prochaine étape

1. Kevin relit `docs/design/vision.md` et répond à ses questions.
2. Kevin joue sur téléphone avec les 31 décors peints et dit ce qui gêne (lisibilité du chemin, cases mal alignées).

## Questions ouvertes (à Kevin)

Les 5 questions de `docs/design/vision.md` : décor par carte, constitution, suite du jeu, musique, créatures.

## Reportés (rendu)

- Les plans des cartes restent très rectangulaires (Ambrelune, Givrebourg, Palais Pâle) : la peinture les suit. Les rendre plus organiques, c'est retoucher les plans (game design, à Kevin).
- Clairval : le coffre de l'ouest (3, 20) est posé dans la lisière d'arbres ; les décors sont agrandis ×1,5 à ×2,5 à l'écran (source de 23 à 102 px par case selon la taille de la carte), un peu doux de près sur les grandes cartes. Mairie : un carré de plancher nu au milieu du tapis (case laissée par le plan).
- README en retard sur le contenu (13 cartes et 20 créatures annoncées ; 31 et 63 en réalité).

## Valeurs par défaut [D] en vigueur

- Attente maximale des images d'une carte : 1 200 ms (`ARRIVEE_MAX_MS`, `src/app/marche.ts`).
- Budgets : `scripts/check-budget.mjs`.
