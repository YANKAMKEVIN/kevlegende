# Kevlegende — Les Fanaux de la Brume

RPG d'aventure sur des îles flottantes, jouable dans le navigateur (mobile d'abord). Aël, apprenti voilier de Clairval, part rallumer les Fanaux qui retiennent la Mer de Brume, avec Mira la cartographe et Brann le forgeron.

**Jouer :** https://yankamkevin.github.io/kevlegende/

## Contenu actuel

- **Acte I, « Le Fanal qui vacille »** : Clairval, le Bois Murmurant, le Col des Vents, la Grotte des Échos, la Colline du Fanal.
- **Acte II, « Le Port-Venteux »** : le port, la forge, les Récifs Coralliens, l'Épave, le Phare.
- 13 cartes peintes à la main, 8 quêtes (dont 5 secondaires), 20 créatures, 5 boss, 3 héros jouables avec techniques, équipement et objets.
- Combats au tour par tour selon la vitesse, avec la **Brèche** : frapper une faiblesse use le bouclier ennemi, qui finit Brisé (tour perdu, dégâts ×1,5).
- Environ 2 heures de jeu. L'Acte III, « Les Sables d'Ambre », est la prochaine étape.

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
- Tout est embarqué (illustrations, polices Fredoka et Nunito, sons) : l'appli marche hors ligne.
- Icône et écran de démarrage tirés de l'affiche du titre (`npm run mobile:icones`).

| Fichier | Rôle |
|---|---|
| `capacitor.config.json`, `android/` | projet Android (Capacitor) ; `MainActivity.java` : plein écran et touche retour |
| `src/native/` | bouton retour et mise en arrière-plan dans l'appli |
| `mobile/` | icônes, contrôle du jeu construit (rien chargé depuis Internet), clé de signature |
| `e2e/android.mjs` | parcours complet sur un vrai Android (émulateur de la CI ou téléphone en USB) |
| `.github/workflows/android.yml` | construit l'APK, le joue sur émulateur, le publie à chaque fusion dans `main` |

Signature : avec les secrets `ANDROID_KEYSTORE_BASE64` et `ANDROID_KEYSTORE_PASSWORD` (créés par `bash mobile/creer-cle.sh`, la même clé pour tous les jeux), chaque nouvel APK s'installe par-dessus le précédent ; sans eux, l'APK est signé avec une clé de debug jetable.

```bash
npm run mobile:sync   # construit le jeu et le copie dans le projet Android
npm run mobile:apk    # APK de sortie (Android SDK requis)
npm run mobile:test   # parcours sur un téléphone branché en USB ou un émulateur
```

## Appli iOS

Le même jeu existe en appli iPhone et iPad (Capacitor), construite et lancée sur un simulateur iPhone à chaque PR (`.github/workflows/ios.yml`, `e2e/ios.mjs`).

- **Usages d'iOS** : plein écran sans barre d'état, indicateur d'accueil discret (un premier glisser du bas ne quitte pas la partie par mégarde), interface hors de l'encoche et de la barre d'accueil (`env(safe-area-inset-*)`), pas de rebond de la page. Le **glisser depuis le bord gauche** fait ce que fait le bouton retour d'Android ; l'appli ne se ferme jamais d'elle-même (règle de l'App Store). En arrière-plan, la partie se met en pause.
- **Icône et démarrage** : `npm run mobile:icones-ios` (même source que l'icône Android).
- **Version** : `npm run mobile:ios` reprend la version de `package.json` (et le numéro de build, comme le versionCode d'Android).

```bash
npm run mobile:ios      # jeu construit -> ios/ (Mac avec Xcode pour la suite)
open ios/App/App.xcodeproj
```

**Ce qu'il reste à faire de ton côté (Kevin)** : sans compte Apple Developer (99 $ par an), l'appli n'est pas signée ; elle tourne sur le simulateur mais ne s'installe ni sur un vrai iPhone, ni sur TestFlight, ni sur l'App Store. Avec le compte, il faudra créer l'identifiant `dev.kevin.kevlegende` dans App Store Connect et ajouter aux secrets du dépôt le certificat de distribution et une clé d'API App Store Connect ; la CI pourra alors publier sur TestFlight.

## Développement

```bash
npm ci
npm run dev        # serveur local
npm run ci         # types, taille des modules, données, tests unitaires avec couverture
npm run test:bot   # le bot joue toute l'aventure sur 8 graines
npm run test:e2e   # parcours Playwright sur mobile (Pixel 7)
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

Les illustrations (titre, portraits, décors de combat, créatures) sont peintes pour le jeu ; le reste est dessiné par le code.
