# Kevlegende — Vision et constitution (v0, à valider par Kevin)

> **Statut : brouillon du 2026-12-09.** Ce document ne décide rien de neuf : il **écrit ce que le jeu est déjà** (code, données, README, ADN des prompts d'art), pour qu'il devienne la source de vérité du design comme `vision.md` l'est pour Pokemake. Ce qui n'est pas tranché est dans « Questions pour Kevin », en bas. Une fois relu, Kevin retire « v0 » et chaque session s'y réfère.

## Cadre

- **Genre :** RPG d'aventure narratif, combats au tour par tour, exploration case par case.
- **Plateforme :** mobile d'abord (Android, puis iOS), jouable aussi dans le navigateur. Une partie se joue d'une main ou deux pouces, en sessions courtes.
- **Monde :** l'archipel d'Aérys, des îles flottantes au-dessus d'une mer de nuages sans fond. De grandes flammes, les **Fanaux**, les tiennent dans le ciel. La **Brume** les éteint.
- **Héros :** Aël, apprenti voilier de Clairval ; Mira la cartographe ; Brann le forgeron ; Nour (Acte III).
- **Histoire :** cinq actes, un Fanal par acte, jusqu'aux cinq Fanaux rallumés (I « Le Fanal qui vacille », II « Le Port-Venteux », III « Les Sables d'Ambre », IV « Les Cimes de Givre », V « Le Royaume Pâle »).

## Principe directeur (proposé)

**« Suivre la lueur. »** Le joueur avance toujours vers une lumière : la consigne s'écrit dans une tache de lumière, l'interface est une lanterne, chaque acte se termine par un Fanal qui se rallume. Tout ce qui s'ajoute au jeu doit servir ce mouvement, de l'ombre vers la lumière.

## La boucle de jeu

1. **Explorer** une île (case par case), parler aux habitants, ouvrir les coffres.
2. **Combattre** la Brume et ses créatures, au tour par tour selon la vitesse.
3. **Progresser** : niveaux, techniques, équipement, objets, or et boutique.
4. **Rallumer** le Fanal de l'acte après un boss, puis appareiller vers l'île suivante.

**Système signature : la Brèche.** Frapper une faiblesse use le bouclier ennemi ; à zéro, l'ennemi est **Brisé** (il perd son tour, il prend ×1,5). Sept éléments : neutre, feu, eau, vent, terre, lumière, ombre. Les coups qui portent (taillade, arrêt sur coup, chiffres qui jaillissent, bannière « BRÈCHE ! », vibrations) sont là pour que la Brèche se *sente*.

**Rythme d'un acte (constat) :** un village-port d'arrivée → deux ou trois lieux d'aventure → un donjon (grotte, épave, tombeau…) → le Fanal et son gardien.

## Constitution (proposée, 10 règles)

1. **Mobile d'abord** : tout se joue au pouce, cibles de 44 px au moins, rien d'important dans les coins hors de portée.
2. **On joue dès le premier toucher** : pas de long texte avant de bouger ; le récit passe en bandeau.
3. **Une seule main artistique** : tout ce qui se voit est peint dans l'ADN ci-dessous ; jamais deux styles à l'écran.
4. **La Brèche est le cœur des combats** : chaque créature a au moins une faiblesse lisible, chaque héros a de quoi briser.
5. **Lisible pour tous** : texte à 4,5:1 au moins, éléments marqués d'une initiale en plus de leur couleur, mouvement réduit respecté partout.
6. **Le joueur n'est jamais perdu** : une consigne visible en permanence (« La lueur te mène »), un carnet de quêtes.
7. **On ne perd jamais une partie** : sauvegarde automatique à chaque lieu, à chaque moment clé et en arrière-plan ; copie de secours.
8. **Bienveillance** : visages expressifs et bienveillants, défaite qui dit qui tient encore et se relance en un toucher.
9. **Hors ligne** : tout est embarqué, rien n'est chargé depuis Internet.
10. **Données à part** : le contenu (cartes, créatures, événements, quêtes) vit dans `src/data`, la logique est testable sans écran.

## Direction artistique (verrouillée par les prompts d'art, à confirmer)

**ADN (texte exact de `outils/art/prompts/_ADN.txt`) :** illustration de jeu vidéo peinte à la main, style livre de contes moderne, textures de gouache et d'aquarelle, contours doux mais lisibles, lumière dorée chaude, atmosphère d'aventure et d'émerveillement. Palette : bleu ciel, sarcelle profond, ambre chaud, corail, crème ; la Brume ennemie est d'un violet-gris sombre. Personnages aux proportions légèrement stylisées (têtes un peu grandes, silhouettes claires). Aucun texte, logo ni cadre dans les images.

**Monde (`outils/monde/prompts/_ADN.txt`) :** vue de dessus de trois quarts, projection oblique frontale, verticales strictement verticales ; lumière en haut à gauche ; ombres teintées bleu-violet, jamais grises ; pinceau net, légère granularité de gouache, aucun trait noir.

**Interface « lumière du fanal » (0.6.0) :** l'interface s'écrit dans la peinture : halo de lampe, feuilles de brume, petite flamme pour l'option visée ; polices Berkshire Swash (titres) et Crimson Pro (texte) ; au repos, seul l'écran titre bouge.

### Grille d'évaluation d'une image ou d'un écran (proposée)

Une capture passe si elle répond **oui** aux huit questions :

1. On reconnaît Kevlegende sans le logo (palette, gouache, lumière dorée).
2. Aucun trait noir, aucune ombre grise, aucun élément au style différent.
3. **Aucune grille visible** : pas de bord en escalier, pas de motif qui se répète à l'œil.
4. Pas de zone vide de plus d'un tiers de l'écran sans intention (ciel, mer de nuages composés).
5. Le personnage se lit d'un coup d'œil sur le décor (silhouette, contraste).
6. Le chemin à suivre se devine sans lire la consigne.
7. La lumière vient du même côté que sur les autres écrans.
8. L'interface ne cache rien d'important et respecte ses cibles et contrastes.

## Contrôles

- **Mobile :** croix directionnelle à gauche (anneau de lumière), bouton **A** à droite (la lanterne, « agir »), « Halte » pour le menu ; en combat, on touche un ennemi pour l'attaquer ; **Auto** et **×1 / ×2 / ×3**.
- **Clavier :** flèches, ZQSD ou WASD ; Entrée, Espace ou E pour agir ; Échap ou M pour le menu.
- **Retour Android :** carnet en exploration, retour en arrière dans les menus, jamais de dialogue sauté.

## Questions pour Kevin

1. **Décor des cartes** : passer de sols peints posés en grille à **un décor peint composé par carte**, comme Pokemake ? (voir l'audit, écart n° 6 : c'est l'écart visuel le plus grand.)
2. **Principe directeur et constitution** ci-dessus : à garder, à corriger ?
3. **La suite du jeu** : le jeu va-t-il plus loin que les cinq actes (post-game, nouveaux actes, nouvelles îles) ? C'est ce qui décide du prochain dossier de zone.
4. **Musique** : rester sur la musique synthétisée par le code, ou passer à de vraies pistes (composées ou sous licence) ?
5. **Créatures** : recrute-t-on des créatures (comme dans Pokemake) ou reste-t-on sur une équipe de quatre héros ? Le README parle de « 20 créatures » ennemies ; il y en a 63 dans les données.
