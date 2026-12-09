# Kevlegende — Les Fanaux de la Brume

RPG d'aventure sur des îles flottantes, jouable dans le navigateur (mobile d'abord). Aël, apprenti voilier de Clairval, part rallumer les Fanaux qui retiennent la Mer de Brume, avec Mira la cartographe et Brann le forgeron.

**Jouer :** https://yankamkevin.github.io/kevlegende/ · version 0.6.1

## Contenu actuel

- **Acte I, « Le Fanal qui vacille »** : Clairval, le Bois Murmurant, le Col des Vents, la Grotte des Échos, la Colline du Fanal.
- **Acte II, « Le Port-Venteux »** : le port, la forge, les Récifs Coralliens, l'Épave, le Phare.
- 13 cartes à explorer, 8 quêtes (dont 5 secondaires), 20 créatures, 5 boss, 3 héros jouables avec techniques, équipement et objets.
- Combats au tour par tour selon la vitesse, avec la **Brèche** : frapper une faiblesse use le bouclier ennemi, qui finit Brisé (tour perdu, dégâts ×1,5).
- Actes III à V : « Les Sables d'Ambre », « Les Cimes de Givre » et « Le Royaume Pâle », jusqu'aux cinq Fanaux rallumés.

## Prise en main (grille top 10 mobile)

- **Accueil à un seul gros bouton** sous le pouce (le halo de la lampe, vers 75 % de la hauteur, 300 × 76 px) : « Suivre la lueur » lance la partie, ou reprend la dernière quand elle existe. Nouvelle partie et Charger passent alors en choix discrets.
- **On joue dès le premier toucher** : le titre de l'Acte I et son récit défilent en bandeau pendant qu'on marche, et se relisent dans le carnet (Quêtes).
- **Premier geste guidé** : une main fantôme désigne la branche de la croix qui mène à Odile, puis le bouton A ; le reste du HUD s'assombrit. Odile raconte la suite, et la main ne revient jamais (drapeau `intro_vue` de la sauvegarde). Les anciennes parties ne voient rien changer.
- **Fin de combat** : huit titres de victoire qui varient, une phrase qui nomme l'exploit (créatures, coups, Brèches), les gains, puis la prochaine récompense en dernier ; les lignes arrivent toutes les 300 ms (sans délai en mouvement réduit). La défaite dit qui tient encore debout et se relance en un toucher.
- **Lisibilité** : textes à 4,5:1 au moins (ambre et sarcelle foncés pour le texte), cibles de 44 px au moins, éléments marqués d'une initiale en plus de leur couleur, jetons ennemis carrés et héros ronds.

## Coups qui portent (0.4.0)

- **Taillade** : chaque coup trace un trait sur la cible. Il est doré et double sur une faiblesse ou un critique, rouge quand un héros est touché.
- **Arrêt sur coup** : l'image se fige un instant, 0,05 s pour un coup ordinaire, 0,09 s pour une faiblesse ou un critique, 0,16 s pour une Brèche.
- **Chiffres qui jaillissent** : plus gros, ils montent en arc d'un côté puis de l'autre, et restent toujours dans l'écran. « FAIBLE ! » s'affiche au-dessus, sans les cacher.
- **Brèche** : le bouclier vole en éclats, et une bannière dorée « BRÈCHE ! · *créature* est sans défense » traverse l'écran.
- **Vibrations** : chaque type de coup, la Brèche et la victoire ont leur propre vibration. Un nouveau réglage, Options › Vibrations, permet de les couper.
- En mouvement réduit, il n'y a pas d'arrêt sur coup, et la bannière reste en place au lieu de traverser l'écran. La logique est dans `src/ui/combat/impact.ts`, avec ses tests.

![Avant / après](docs/captures/coups-avant-apres.webp)

## La lumière du fanal (0.6.0)

L'interface s'écrit dans la peinture : Aël et son fanal occupent l'écran titre, la lampe vers 75 % de la hauteur. On touche son halo pour **« Suivre la lueur »** (nouvelle partie, ou reprise de la dernière, indiquée sous la flamme) ; « Nouvelle partie » et « Charger » s'écrivent dans la brume. En jeu, la consigne est écrite dans une tache de lumière, la croix est un anneau de lumière, le bouton A la lanterne (« agir ») et la pause une petite lanterne « Halte ». Menus et dialogues sont des feuilles de brume ; une petite flamme marque l'option visée. Polices Berkshire Swash et Crimson Pro (OFL, dans `src/ui/polices/`), dessins dans `src/ui/lueur/`. Au repos, seul l'écran titre bouge (le halo respire, la brume dérive), et rien en mouvement réduit.

## Le monde peint

L'exploration est peinte à la main, dans la même direction que les illustrations de combat, au niveau de Kanto. **Chaque carte a son décor composé** : une seule image peinte d'après le plan de la carte (`outils/monde/carte/`), sans grille visible ; maisons, décors, coffres et personnages sont posés par-dessus. Les éléments ci-dessous servent à ces éléments posés et de secours : 
- **Sols** : 34 textures peintes et raccordables (herbe, pavés, sable, neige, glace, marbre…), posées sans grille. Entre deux sols naturels, la lisière est organique et la motte d'herbe garde une ombre douce ; les sols bâtis (quais, planches, dalles) gardent un bord net.
- **Décors** : arbres par région, rochers, cristaux, coraux, cactus, maisons, fanaux, puits, statues… (plus de 80 éléments), avec leur version allumée ou ouverte quand l'histoire les change.
- **Personnages** : Aël, Mira, Brann et Nour marchent sur des planches 4 × 4 ; les 52 habitants et animaux se tournent vers le joueur dans 4 directions.
- **Îles** : la roche peinte de chaque région pend sous le bord des îles.

Tant qu'une image n'est pas chargée, l'ancien dessin du code prend le relais, puis la carte se refait d'elle-même. Fabrication : `outils/monde/` (catalogue des 172 prompts, production Codex, traitement : détourage, raccord, alignement des poses), images du jeu dans `public/monde/`.

![Avant / après : le monde peint](docs/captures/monde-avant-apres.webp)

## Commandes

- **Mobile** : croix directionnelle à gauche, bouton **A** pour parler, ouvrir et valider, bouton ☰ pour le menu.
- **Clavier** : flèches, ZQSD ou WASD pour bouger, Entrée, Espace ou E pour agir, Échap ou M pour le menu, Retour arrière pour revenir.
- En combat : touchez un ennemi pour l'attaquer directement. **Auto** laisse la tactique jouer, **×1 / ×2 / ×3** accélère les animations.

## Sauvegarde

- Sauvegarde automatique à chaque changement de lieu, après les moments clés et quand l'onglet passe en arrière-plan.
- 3 carnets manuels, chacun avec une copie de secours.
- Format versionné avec somme de contrôle et migrations.
- Export et import par code texte pour changer d'appareil.

## L'appli Android

**Installer sur le téléphone :** ouvrir https://github.com/yankamkevin/kevlegende/releases/latest/download/kevlegende.apk depuis le téléphone, puis ouvrir le fichier téléchargé et autoriser l'installation.

- Plein écran (barres système masquées, un glissement depuis le bord les fait revenir), écran toujours allumé, portrait comme paysage.
- Bouton retour du téléphone : ouvre le carnet de route en exploration, puis revient en arrière et le referme ; en combat, revient aux commandes ; ferme la boutique ; ne saute jamais un dialogue ; sortie depuis l'écran titre. Passer à une autre appli sauvegarde la partie.
- Tout est embarqué (illustrations, polices Berkshire Swash et Crimson Pro, sons) : l'appli marche hors ligne.
- Icône et écran de démarrage tirés de l'affiche du titre (`npm run mobile:icones`).

| Fichier | Rôle |
|---|---|
| `capacitor.config.json`, `android/` | projet Android (Capacitor) ; `MainActivity.java` : plein écran et touche retour |
| `src/native/` | bouton retour et mise en arrière-plan dans l'appli |
| `mobile/` | icônes, contrôle du jeu construit (rien chargé depuis Internet), clé de signature |
| `e2e/android.mjs` | parcours complet sur un vrai Android (émulateur de la CI ou téléphone en USB) |
| `.github/workflows/android.yml` | construit l'APK, le joue sur émulateur, le publie à chaque fusion dans `main` ; envoie l'AAB en piste interne Google Play |
| `fastlane/`, `mobile/play-*` | fiche du Play Store versionnée et publication Google Play ([docs/google-play.md](docs/google-play.md)) |

Signature : avec les secrets `ANDROID_KEYSTORE_BASE64` et `ANDROID_KEYSTORE_PASSWORD` (créés par `bash mobile/creer-cle.sh`, la même clé pour tous les jeux), chaque nouvel APK s'installe par-dessus le précédent ; sans eux, l'APK est signé avec une clé de debug jetable.

```bash
npm run mobile:sync   # construit le jeu et le copie dans le projet Android
npm run mobile:apk    # APK de sortie (Android SDK requis)
npm run mobile:test   # parcours sur un téléphone branché en USB ou un émulateur
```

## Développement

Méthode de travail (pour Kevin et Claude) : [`CLAUDE.md`](CLAUDE.md), [`docs/etat-projet.md`](docs/etat-projet.md), la constitution [`docs/design/vision.md`](docs/design/vision.md) et la [recette Pokemake](docs/recette-pokemake.md) avec son [audit](docs/audit-recette-pokemake.md).

```bash
npm ci
npm run dev        # serveur local
npm run ci         # types, taille des modules, données, tests unitaires avec couverture
npm run test:bot   # le bot joue toute l'aventure sur 8 graines
npm run test:e2e   # parcours Playwright sur mobile (Pixel 7), dont la grille top 10
PORT=34567 npm run test:e2e   # même chose sur un autre port (machine partagée)
```

Architecture :

- `src/core` : moteur pur, sans DOM (exploration, scripts d'événements, combat, progression).
- `src/data` : le monde (cartes ASCII, événements, ennemis, objets, quêtes).
- `src/save` : sauvegarde versionnée.
- `src/bot` : joueur automatique utilisé par les tests et par le mode Auto.
- `src/render` : rendu canvas procédural des îles, personnages et décors.
- `src/ui` : interface DOM (dialogues, menus, boutique, combat).
- `src/audio` : musique et bruitages synthétisés (Web Audio).

Aucun module ne dépasse 400 lignes. La CI bloque sur les types, les données, les tests, le bot et les parcours e2e avant de publier sur GitHub Pages.

Les illustrations (titre, portraits, décors de combat, créatures) et tout le monde d'exploration (sols, décors, personnages) sont peints pour le jeu ; l'interface et les effets sont dessinés par le code.
