# La recette Pokemake

> Ce qui fait la qualité de Pokemake (dépôt `kanto-2026`), écrit pour être appliqué à n'importe quel jeu ou appli de Kevin.
> Version 1, 2026-12-09. Source : le dépôt `kanto-2026` (CLAUDE.md, `docs/design/`, `docs/tech/`, `tools/`, CI) comparé à KevLegende.
> Copie de référence : `recette-pokemake/recette-pokemake.md` dans les fichiers du projet « Kevin Creations ». Chaque dépôt en garde une copie dans `docs/`.

Pokemake n'est pas beau par hasard. Sa qualité vient de **quinze ingrédients** qui se renforcent les uns les autres. Le talent et le moteur comptent, mais ce qui se reproduit d'un projet à l'autre, c'est la **méthode**. Chaque ingrédient ci-dessous dit : ce que fait Pokemake, pourquoi ça compte, et comment le vérifier dans un autre dépôt.

---

## A. La conception avant le code

### 1. Une constitution écrite (`docs/design/vision.md`)

**Pokemake :** un document court (≈ 110 lignes) qui fixe le cadre, le principe directeur, **dix règles de constitution**, la direction artistique verrouillée, les contrôles mobiles, le monde et le plan en phases. Il est déclaré **source de vérité du design** dans `CLAUDE.md`.

**Pourquoi :** sans constitution, chaque session ajoute « une couche de polish » qui a du sens seule, mais rien ne tient l'ensemble. Avec elle, chaque choix se vérifie contre une règle.

**Vérifier :** le dépôt a-t-il un `vision.md` (ou équivalent) avec des règles numérotées, une DA décrite par des mots précis et un plan ? `CLAUDE.md` le désigne-t-il comme source de vérité ?

### 2. Un dossier par zone ou par jalon, préparé avant d'être codé

**Pokemake :** 50 dossiers (`dossier-07-route-1.md`, `dossier-joh-06-tour-radio.md`…) : intention, carte, PNJ, textes, combats, images de référence, questions ouvertes. Un index (`index-dossiers.md`) les relie. Kevin prépare le dossier du jalon suivant **pendant** le jalon en cours, pour que le code n'attende jamais une décision.

**Règle clé :** *les maquettes donnent la DA et la composition, jamais la vérité fonctionnelle* (règle 10 de `CLAUDE.md`). Si une image contredit l'écrit, l'écrit gagne.

**Vérifier :** existe-t-il un dossier écrit pour la prochaine zone avant qu'on la code ?

### 3. Un directeur et un exécutant, des rôles écrits

**Pokemake :** Kevin est **directeur du jeu** ; Claude implémente. Toute décision de game design non documentée remonte à Kevin. Les **petites questions** (durées, positions, tailles, couleurs) reçoivent une **valeur par défaut** marquée `[D]`, notée dans le commit et dans l'état du projet, et le travail continue.

**Pourquoi :** c'est ce qui permet d'aller vite sans inventer le jeu à la place de son auteur.

**Vérifier :** `CLAUDE.md` dit-il qui décide quoi ? Les valeurs par défaut sont-elles marquées et retrouvables ?

### 4. Un modèle de jeu clair et éprouvé

**Pokemake :** il s'appuie sur une boucle qui marche depuis 30 ans (exploration → rencontre → combat → progression → arène), puis la pousse loin. On ne réinvente pas tout à la fois.

**Pour un jeu original :** écrire la **boucle de jeu en une phrase**, le **système signature** (un seul, poussé à fond) et ce qui se répète d'une zone à l'autre (le « rythme d'arène »). L'originalité se met dans le monde et le système signature, pas dans chaque mécanique.

**Vérifier :** peut-on lire, dans un document, la boucle, le système signature et le rythme d'une zone ?

---

## B. Une seule main artistique

### 5. Une DA verrouillée, écrite et testable

**Pokemake :** « 2D HD atmosphérique » : décors HD peints, personnages et créatures **peints simplifiés dans la même main**, y compris en combat et dans les menus, lumière dynamique. Un **cahier de l'art** (`cahier-art-monde-v0.1.md`) donne les références, une **grille d'évaluation**, l'ADN visuel invariant, les contraintes techniques et le pipeline.

**Vérifier :** la DA tient-elle en une phrase et une grille de critères ? Un élément peut-il être refusé parce qu'il sort de l'ADN ?

### 6. Le décor est composé, pas posé en grille

**Pokemake :** chaque carte a **son décor peint** (une image composée pour ce lieu : relief, lumière, matières qui se raccordent), et la grille de 96 px ne sert qu'à la logique (collisions, déplacements). L'œil ne voit jamais la grille. Règle de pipeline : **un asset = une image dédiée**.

**Le piège :** des tuiles peintes, même belles, posées sur une grille, donnent des bords en escalier, des motifs qui se répètent et de grands aplats vides. Ça reste un jeu « en tuiles ».

**Vérifier :** sur une capture d'exploration, voit-on des bords en escalier, un motif répété, une zone vide de plus d'un tiers de l'écran ?

### 7. L'interface a son propre système, non pixel art

**Pokemake :** une **bible UI/UX** (exploration presque plein écran, dialogues, notifications, « interdits officiels » contre la pollution visuelle, retours haptiques) et un **thème à jetons** (couleurs, typographie, formes, tailles tactiles, animations) dans une skill (`ui-theme-2026`) que tout écran respecte.

**Vérifier :** existe-t-il une liste d'interdits et des jetons (pas de couleur ni de taille écrite en dur dans un écran) ?

### 8. Jamais deux styles à l'écran

**Pokemake :** les visuels provisoires existent, mais ils sont remplacés zone par zone ; les remarques de rendu vont dans une liste « Reportés » au lieu d'être corrigées dans l'urgence.

**Vérifier :** un joueur peut-il voir, même une fraction de seconde, un ancien dessin à côté d'un élément peint ?

---

## C. L'ingénierie qui permet d'aller loin

### 9. Données séparées, logique testable sans écran

**Pokemake :** créatures, attaques, objets, rencontres, dialogues, cinématiques sont des **fichiers de données** (`data/`), jamais codés en dur dans la logique ; la logique de jeu est **séparée de la présentation** et testable sans scène.

**Leçon apprise :** Pokemake a laissé grossir des « fichiers-dieu » (`battle.gd` ≈ 2 800 lignes, `boot.gd` découpé de 3 400 à 2 100). Il faut un **garde-fou de taille** dès le départ.

**Vérifier :** un test peut-il jouer un combat ou un événement sans dessiner ? Un garde-fou bloque-t-il les fichiers trop longs ?

### 10. Beaucoup de tests, et un test par bug

**Pokemake :** ≈ 900 fichiers de test (GUT) et ≈ 5 600 tests. **Chaque bug trouvé sur téléphone devient un test** qui l'empêche de revenir (`test_gate_orientation.gd`, `test_egg_secrecy.gd`…), et chaque classe de défaut reçoit un **audit outillé** (`tools/audit_*`) qui passe sur tout le monde d'un coup.

**Rythme :** tests ciblés pendant la tâche (`--changed`), **suite complète obligatoire avant chaque fusion**.

**Vérifier :** combien de tests ? Les derniers correctifs ont-ils chacun leur test ?

### 11. Une CI qui bloque

**Pokemake :** la CI GitHub rejoue toute la suite (en 14 lots parallèles) et un bot de parcours ; une PR ne fusionne que verte.

**Vérifier :** la branche principale est-elle protégée par la CI ? Le bot et les parcours sont-ils dans la CI ?

### 12. Un parcours complet automatisé

**Pokemake :** un bot traverse le jeu (`johto-bot.yml`, `tools/sim/`), avec des départs de débogage par zone (`debug_start`) pour tester une zone sans rejouer le début.

**Vérifier :** un bot finit-il le jeu en CI ? Peut-on démarrer directement dans n'importe quelle zone ?

### 13. Une sauvegarde versionnée et robuste, validée seule

**Pokemake :** format versionné (v11 aujourd'hui), **une migration testée par version**, sauvegarde à la mise en arrière-plan Android, et la règle : **tout ce qui peut perdre des données est validé seul**, jamais avec deux autres systèmes.

**Vérifier :** version, somme de contrôle, migrations testées, copie de secours, sauvegarde en arrière-plan, test de corruption.

### 14. La performance mobile pensée dès le départ

**Pokemake :** résolution de référence fixe, budget mémoire, images compressées avec garde-fou (`test_texture_import.gd` : toute nouvelle image peinte doit être compressée), mesures sur l'appareil (`tools/profile_s24.sh`, `measure_*`). La RC est passée de 959 Mo à 425 Mo sans perte visible.

**Vérifier :** un contrôle automatique bloque-t-il une image trop lourde ou un paquet qui gonfle ?

---

## D. La boucle de travail

### 15. Validation sur l'appareil, mémoire écrite, rythme tenu

- **Validation par sous-jalon sur le vrai téléphone** (S24), une seule session à la fin du sous-jalon ; sur téléphone on valide le **fonctionnel** (ça marche, c'est lisible, c'est bien placé), le rendu final vient à la phase DA.
- **Capture relue avant fusion** pour tout ce qui se voit (outils de capture par fonctionnalité, planches avant / après).
- **Mémoire écrite** : `CLAUDE.md` (règles, décisions techniques, commandes), `docs/tech/etat-projet.md` **court**, mis à jour **dans le même commit** que chaque tâche, plans de jalon `jalon-XX.md` avec critères d'acceptation, archive cherchée avec `grep`.
- **Une session neuve par sous-jalon**, qui repart de ces fichiers (prompt de reprise type).
- **2 à 3 jalons en code au maximum**, la conception 4 à 6 jalons en avance, **une seule intégration à la fois** (`strategie-acceleration.md`).
- **Version unique** (une seule source, code Android dérivé), **RC signées** avec empreinte et notes de version.
- **Outils et savoir-faire du projet** : skills (`.claude/skills/`) et agents spécialisés (`.claude/agents/`), pour que chaque session parte avec les bonnes conventions.

---

## Grille d'audit (à copier dans chaque dépôt)

Notation : ✅ en place · 🟡 partiel · ❌ absent.

| # | Ingrédient | Preuve attendue dans le dépôt |
|---|---|---|
| 1 | Constitution | `docs/design/vision.md` avec règles numérotées, désigné source de vérité |
| 2 | Dossiers de zone | un dossier écrit par zone / jalon, un index |
| 3 | Rôles et `[D]` | `CLAUDE.md` : qui décide ; valeurs par défaut marquées |
| 4 | Modèle de jeu | boucle, système signature, rythme d'une zone, écrits |
| 5 | DA verrouillée | cahier de l'art, grille d'évaluation, ADN invariant |
| 6 | Décor composé | capture d'exploration sans grille visible |
| 7 | Système d'UI | bible UI/UX, jetons, interdits |
| 8 | Une seule main | aucun ancien dessin visible à l'écran |
| 9 | Données / logique | données à part, logique testable sans écran, garde-fou de taille |
| 10 | Tests | volume, un test par bug, audits outillés |
| 11 | CI bloquante | PR fusionnée seulement verte |
| 12 | Parcours complet | bot en CI, départs par zone |
| 13 | Sauvegarde | versionnée, migrations testées, secours, arrière-plan |
| 14 | Perf mobile | budget d'images et de paquet contrôlé automatiquement |
| 15 | Boucle de travail | `CLAUDE.md`, état du projet court, plans de jalon, validation sur téléphone, captures |
