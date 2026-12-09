# Kevlegende face à la recette Pokemake — audit du 2026-12-09

> Grille : `docs/recette-pokemake.md`. Preuves : le dépôt à `4a18b10` (0.6.1) et la planche des 31 lieux (`npm run build && npm run planche`, copie dans les fichiers du projet : `recette-pokemake/kevlegende-planche-31-lieux.webp`).
> ✅ en place · 🟡 partiel · ❌ absent. « Comblé » = fait dans la PR de cet audit.

## Bilan en une phrase

L'**ingénierie** de Kevlegende est déjà au niveau de Pokemake, et même plus propre (aucun fichier-dieu, couverture imposée, bot et Android en CI). Ce qui manque, c'est **la conception écrite** et surtout **le décor** : les cartes sont des sols peints posés en grille, avec de grands aplats vides et des bords en escalier, là où chaque carte de Pokemake est une image composée.

## Grille

| # | Ingrédient | Note | Constat | Action |
|---|---|---|---|---|
| 1 | Constitution | ❌ → 🟡 | Seuls le README et deux fiches Google Play. | **Comblé en brouillon** : `docs/design/vision.md` v0 écrit ce que le jeu est déjà (boucle, Brèche, 10 règles, DA, grille d'évaluation). **À valider par Kevin.** |
| 2 | Dossiers de zone | ❌ | Aucun dossier par île ou par acte ; le contenu est directement dans `src/data`. | Kevin : écrire le dossier de la prochaine zone avant de la coder (modèle : `dossier-07-route-1.md` de Pokemake). Dépend de la question 3 de `vision.md`. |
| 3 | Rôles et `[D]` | ❌ → ✅ | Pas de `CLAUDE.md` : chaque session repartait du README. | **Comblé** : `CLAUDE.md` (directeur / exécutant, règles, `[D]`, commandes, décisions techniques). |
| 4 | Modèle de jeu | 🟡 | La boucle et la Brèche existent et marchent, mais n'étaient écrites nulle part. | **Comblé en brouillon** dans `vision.md`. Question ouverte : recrute-t-on des créatures ? |
| 5 | DA verrouillée | 🟡 | Très bon ADN dans les prompts (`_ADN.txt`), mais ni cahier de l'art ni grille pour refuser une image. | **Comblé en brouillon** : DA et grille d'évaluation en 8 questions dans `vision.md`. |
| 6 | **Décor composé** | ❌ → 🟡 | Planche des 31 lieux : textures qui se répètent (sable, neige, herbe), îles en rectangles et bords en escalier (Port-Venteux, Givrebourg, Ambrelune, Palais Pâle), grands vides (Port-Venteux, Ruines, Fanal des Sables), intérieurs « parquet + tapis » flottant dans le noir. | **Kevin a dit oui (2026-12-09).** Pilote fait sur Clairval : décor composé, avant / après `docs/captures/clairval-decor-avant-apres.webp`. Reste 30 cartes après validation sur téléphone. |
| 7 | Système d'UI | ✅ | Identité « lumière du fanal », variables CSS, contrastes mesurés sur l'image, cibles de 44 px, mouvement réduit, tests e2e de la grille top 10. | Rien. Les jetons pourraient être listés dans `vision.md` plus tard. |
| 8 | Une seule main | 🟡 → ✅ | Chaque élément du monde avait sa version peinte (garde-fou existant), mais à l'arrivée sur une carte, l'ancien dessin du code apparaissait tant que les images chargeaient. | **Comblé** : l'écran reste noir jusqu'à ce que les images de la carte et de l'équipe soient prêtes (1,2 s au plus [D]), au démarrage comme à chaque porte. Test `arrivee.test.ts`. |
| 9 | Données / logique | ✅ | `src/core` pur, `src/data` à part, 400 lignes max par module, couverture 85 %. | Rien. Mieux que Pokemake (qui doit découper `battle.gd`). |
| 10 | Tests | 🟡 | 26 fichiers, ≈ 170 tests (Pokemake : ≈ 5 600). Couverture forte sur le moteur, faible sur le rendu. | Règle « un bug = un test » ajoutée à `CLAUDE.md`. Le volume suivra les dossiers de zone. |
| 11 | CI bloquante | ✅ | Types, taille, données, couverture, bot, Playwright, Android sur émulateur ; publication seulement si vert. | Budget de performance ajouté (voir 14). |
| 12 | Parcours complet | 🟡 | Le bot finit l'aventure sur 8 graines en CI ✅. Pas de départ direct dans une zone pour tester sans rejouer. | Le crochet du bot sait maintenant jouer une tranche d'étapes (`bot(fin, debut)`) ; un vrai « départ par zone » reste à faire. |
| 13 | Sauvegarde | ✅ | Versionnée, somme de contrôle, migrations testées, 3 carnets + auto avec copie de secours, export par code, sauvegarde en arrière-plan Android. | Rien. Règle « la sauvegarde se valide seule » ajoutée à `CLAUDE.md`. |
| 14 | Perf mobile | 🟡 → ✅ | Images en WebP, jeu de 21 Mo, mais aucun contrôle : une image de 5 Mo serait passée. | **Comblé** : `npm run check:budget` en CI (image ≤ 400 Ko, ≤ 2048 px, WebP ; jeu ≤ 40 Mo, code ≤ 700 Ko) [D]. Mesure des images par seconde sur téléphone : à faire. |
| 15 | Boucle de travail | 🟡 → ✅ | Versions et APK propres, mais ni état du projet, ni captures systématiques. | **Comblé** : `docs/etat-projet.md`, `npm run planche` (une capture par lieu, planche WebP). |

## Hors grille, remarqué en passant

- **Musique synthétisée par le code** (Web Audio) : c'est la plus grande différence avec Pokemake après le décor. Question 4 de `vision.md`.
- **README en retard** : il annonce 13 cartes et 20 créatures ; il y a 31 cartes et 63 créatures dans les données.
- La planche montre le bandeau du récit de l'Acte I jusqu'à l'Acte IV : c'est le bot qui joue plus vite que le bandeau, pas un défaut du jeu.

## Ordre proposé

1. Kevin relit `vision.md` et répond aux 5 questions (surtout la 1, le décor).
2. Pilote « décor peint par carte » sur **Clairval** : guide de disposition tiré de la grille, image peinte composée, grille gardée pour la logique, avant / après sur la planche.
3. Si le pilote est validé sur téléphone : les 30 autres cartes, acte par acte (un lot = un acte, une validation).
4. En parallèle de la conception : départ direct par zone pour le bot et les tests.
