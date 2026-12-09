# Kevlegende — Les Fanaux de la Brume

RPG d'aventure original sur des îles flottantes. TypeScript + Vite, rendu canvas 2D et interface DOM, mobile d'abord (navigateur et appli Android Capacitor ; iOS en préparation).

Kevin est le **directeur du jeu** : il conçoit (souvent avec ChatGPT), Claude implémente. Toute décision de game design non documentée → la lui poser, ne pas l'inventer.

## À lire avant de travailler

- `docs/etat-projet.md` — **où en est le projet, prochaine étape, questions ouvertes.** À lire en début de session.
- `docs/design/vision.md` — constitution, boucle de jeu, DA, contrôles. **Source de vérité du design** (v0 : à valider par Kevin, voir ses « Questions »).
- `docs/recette-pokemake.md` — la méthode qui fait la qualité de Pokemake, et `docs/audit-recette-pokemake.md` — où en est Kevlegende par rapport à elle.
- `README.md` — ce que contient le jeu, côté joueur.
- Art : `outils/art/LISEZMOI.md` (illustrations) et `outils/monde/` (monde peint). L'ADN visuel est dans `outils/art/prompts/_ADN.txt` et `outils/monde/prompts/_ADN.txt`.

## Règles de travail

1. **Validation sur téléphone par lot** : les tâches liées s'enchaînent, puis une seule session sur le téléphone de Kevin (APK de la CI ou page GitHub Pages) et sa validation à la fin du lot. Exception : la **sauvegarde** (tout ce qui peut perdre une partie) est validée seule. Jamais trois systèmes à la fois.
2. Une tâche n'est finie que si : `npm run typecheck`, les tests liés passent (`npx vitest run tests/unit/<fichier>`), et, **avant chaque fusion**, la **CI GitHub est verte** (types, taille des modules, données, budget, tests unitaires avec couverture, bot, parcours Playwright, Android). Si c'est visible : une capture relue (`npm run planche` pour tout le monde, ou une capture ciblée) jointe à la PR.
3. **Chaque bug trouvé devient un test** qui l'empêche de revenir, dans le même commit que le correctif.
4. **Sur téléphone, on valide le fonctionnel** (ça marche, c'est lisible, c'est bien placé). Une remarque de rendu qui n'est pas l'objet du lot se note dans `docs/etat-projet.md` (« Reportés ») au lieu d'être corrigée tout de suite.
5. **Petites questions → valeur par défaut** : durées, positions, tailles, couleurs reçoivent une valeur par défaut marquée **[D]**, notée dans le commit et dans `docs/etat-projet.md`, et le travail continue. Seules les vraies décisions de game design bloquent et vont à Kevin.
6. **`docs/etat-projet.md` est mis à jour dans le même commit que chaque tâche terminée.** Il reste **court** : on remplace ce qui change, on n'empile pas une ligne par tâche.
7. Données (créatures, techniques, objets, cartes, événements, quêtes) = `src/data/`, jamais codées en dur dans la logique.
8. Logique de jeu (`src/core/`, `src/save/`, `src/bot/`) séparée de la présentation (`src/render/`, `src/ui/`) : testable sans écran.
9. **Une seule main artistique** : tout ce que voit le joueur est peint dans l'ADN de Kevlegende (illustrations, monde, personnages, interface « lumière du fanal »). Un ancien dessin du code ne doit jamais apparaître à l'écran (fondu d'arrivée tant que la carte n'est pas peinte, garde-fous de `tests/unit/monde.test.ts` et `arrivee.test.ts`).
10. **Les images de référence donnent la DA et la composition, jamais la vérité fonctionnelle** : si une image contredit `vision.md` ou une décision validée, l'écrit gagne.

## Décisions techniques

| Sujet | Valeur |
|---|---|
| Pile | TypeScript strict, Vite, canvas 2D + DOM, Vitest, Playwright, Capacitor (Android) |
| Écran de référence | téléphone en paysage (Pixel 7 : 915 × 412 CSS) ; portrait accepté |
| Grille | case de 34 à 64 px CSS selon l'écran (`Scene.T`), déplacement case par case |
| Modules | **400 lignes au plus** par fichier `src/**/*.ts|css` (`npm run check:size`) |
| Couverture | 85 % des lignes et fonctions, 75 % des branches sur `core`, `save`, `data`, `bot` |
| Budget mobile | image ≤ 400 Ko et ≤ 2048 px, WebP ; jeu construit ≤ 40 Mo, code ≤ 700 Ko (`npm run check:budget`, `--dist`) |
| Sauvegarde | enveloppe versionnée + somme FNV-1a + migrations (`src/save/schema.ts`) ; 3 carnets + auto, copie de secours chacun ; arrière-plan Android |
| Version | `package.json` = source unique ; code Android `MAJEUR×10000+MINEUR×100+CORRECTIF` |
| Package Android | voir `capacitor.config.json` |

## Commandes

```bash
npm run dev                 # jeu en local
npm run typecheck           # types
npx vitest run tests/unit/save.test.ts   # tests ciblés pendant une tâche
npm run test:cov            # tests unitaires + couverture
npm run test:bot            # le bot finit l'aventure
npm run build && npm run test:e2e        # parcours Playwright (mobile)
npm run check:size && npm run check:data && npm run check:budget
npm run build && npm run planche         # planche de validation : une capture de chaque lieu → build/planche/
npm run ci                  # tout, comme la CI
```

Navigateur de Playwright : `PW_CHROMIUM=<chemin>` si la version installée ne correspond pas.

## Gestion des sessions

- **Une session neuve par lot.** Elle repart de ce fichier, de `docs/etat-projet.md` et du plan du lot. Prompt de reprise type : « Reprise de Kevlegende. Lis CLAUDE.md et docs/etat-projet.md. Branche … Prochaine tâche : … Décisions de Kevin : … »
- **Avant de rendre la main** : `docs/etat-projet.md` à jour, tout commité et poussé, PR ouverte ou fusionnée (CI verte), puis proposer à Kevin le prompt de reprise.
- **Agents en parallèle** : chacun dans sa propre branche ou copie ; ne jamais arrêter les processus d'un autre (arrêter les siens par PID).
