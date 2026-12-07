# Réponses aux questionnaires Google Play (Kevlegende)

Play Console › Kevlegende › *Policy and programs › App content* (« Contenu de l'appli »).
Réponses établies d'après le code : le jeu ne fait **aucune connexion réseau** (aucun `fetch`,
aucune régie publicitaire, aucune mesure d'audience) et la sauvegarde reste sur le téléphone
(`localStorage`, export par code texte à l'initiative du joueur). À revoir si cela change.

## Privacy policy (Règles de confidentialité)
URL : `https://yankamkevin.github.io/kevlegende/confidentialite.html`
(source : `public/confidentialite.html`, publiée par GitHub Pages à chaque fusion sur `main`).

Adresse de contact publique (fiche Play, classification, page ci-dessus) :
`kevin-creations-contact@googlegroups.com`, un groupe Google qui renvoie les messages
vers la boîte de Kevin. Elle sert à tous les jeux Kevin Creations.

## App access (Accès à l'appli)
**All functionality is available without special access** : pas de compte, pas de connexion.

## Ads (Annonces)
**No, my app does not contain ads.**

## Content rating (Classification du contenu)
- Adresse e-mail : `kevin-creations-contact@googlegroups.com`.
- Catégorie : **Game** (jeu).
- Violence : **oui**, violence fantastique non réaliste (combats au tour par tour contre des
  créatures imaginaires, aucun sang, aucune mutilation, aucune violence envers des humains réalistes).
- Peur / horreur : non (ambiance de conte, quelques boss).
- Sexualité, nudité : non. Langage grossier : non. Drogues, alcool, tabac : non.
- Jeux d'argent (simulés ou réels) : non.
- Interaction entre utilisateurs, partage de contenu, position : non.
- Achats numériques : non.
- Résultat attendu : PEGI 7 environ (violence fantastique légère).

## Target audience (Public cible)
Tranches : **13-15, 16-17 et 18 ans et plus**.
« Votre appli peut-elle intéresser les enfants ? » : **non** (pas de personnage ni de
publicité visant les enfants). Ouvrir aux moins de 13 ans engagerait le programme Familles
(exigences supplémentaires) : à décider plus tard.

## Data safety (Sécurité des données)
- *Does your app collect or share any of the required user data types?* **No**.
- Toutes les questions suivantes disparaissent avec ce « non ».
- La suppression de données n'a pas lieu d'être : rien n'est collecté (désinstaller l'appli
  efface la sauvegarde).

## Government apps, Financial features, Health, News
Non, non, non, non.

## Fiche du Store (Main store listing)
Textes et images versionnés dans `fastlane/metadata/android/fr-FR/`, envoyés par la CI
(`Fiche Google Play`). Catégorie à choisir dans *Store settings* : **Jeux › Jeu de rôle**.
Coordonnées : l'adresse e-mail de contact publique.
Langue par défaut de la fiche : **français (fr-FR)**, la seule langue de la fiche.
Captures téléphone (1080 × 1920) : `fastlane/metadata/android/fr-FR/images/phoneScreenshots/`,
prises dans le vrai jeu par `npm run build && npm run play:captures` (titre, deux décors, combat).

## État dans la Play Console (7 décembre 2026)
Toutes les déclarations sont faites. Classification obtenue : PEGI 7 (Europe), ESRB 10+,
USK 12 (Allemagne), IARC 7+ ailleurs. Le jeu affiche un lien vers la page de confidentialité
dans *Carnet de route › Options*, comme Google l'exige.
