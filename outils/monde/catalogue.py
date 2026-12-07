#!/usr/bin/env python3
"""Catalogue des éléments peints du monde de Kevlegende.

Écrit prompts/<ID>.txt et liste.txt (une ligne par élément : ID puis ses références -i).
Usage : python3 catalogue.py   (depuis outils/monde)
"""
import re
from pathlib import Path

ICI = Path(__file__).resolve().parent
MAGENTA = ("sur un fond uni magenta pur (#FF00FF) qui remplit tout le reste de l'image, sans dégradé, "
           "sans ombre au sol, rien autour. Aucune touche de magenta dans le sujet lui-même.")
TEX = ("Texture carrée parfaitement raccordable sur ses quatre bords (tileable, seamless), vue strictement "
       "de dessus, à plat comme sur un plan, densité régulière sur toute l'image, aucun motif qui se répète "
       "de façon visible, aucun objet isolé, aucune ombre portée, aucun bord ni cadre : ")
OBJ = ("Un seul élément de décor, entier, centré, vu de dessus de trois quarts comme dans un RPG 2D HD peint "
       "(on voit son dessus et sa face sud, jamais ses côtés), ")
BATI = ("Un seul bâtiment entier, centré, vu de dessus de trois quarts comme dans un RPG 2D HD peint : "
        "le toit, vu du dessus, occupe la moitié haute de l'image ; la façade sud, vue de face, occupe la moitié basse ; "
        "on ne voit aucun mur latéral. Façade sans porte d'entrée (le jeu ajoute la porte) mais avec fenêtres. ")
PNJ = ("Planche de 4 poses du même personnage, côte à côte sur une seule ligne, en 4 cases égales : "
       "1 de face (il regarde vers le bas), 2 tourné vers la gauche, 3 tourné vers la droite, 4 de dos. "
       "Debout et immobile, proportions chibi d'environ 2,5 têtes, entier des cheveux aux pieds, même taille et même "
       "hauteur de pieds dans chaque case, vu légèrement de dessus comme dans un RPG 2D HD peint, même échelle et même "
       "finition que les personnages de la seconde référence. Aucune grille ni séparation dessinée, ")
HEROS = ("Planche de sprites de marche, grille de 4 lignes × 4 colonnes en cases égales, le personnage entier centré "
         "dans chaque case, pieds à la même hauteur : ligne 1 de face (vers le bas), ligne 2 vers la gauche, "
         "ligne 3 vers la droite, ligne 4 de dos ; dans chaque ligne, 4 poses d'un cycle de marche. Proportions chibi "
         "d'environ 2,5 têtes, vu légèrement de dessus comme dans un RPG 2D HD peint, même échelle et même finition "
         "que les personnages de la seconde référence. Aucune grille ni séparation dessinée, ")

ELEMENTS: list[tuple[str, str, list[str]]] = []


def ajoute(id_: str, texte: str, refs: list[str] | None = None) -> None:
    ELEMENTS.append((id_, texte, refs or []))


# --- Sols raccordables -------------------------------------------------------
SOLS = {
    'sol_herbe_haute': "hautes herbes sauvages denses, brins hauts et souples d'un vert profond à vert-jaune, plus sombres et plus touffues qu'un gazon, quelques épis",
    'sol_eau': "eau claire et calme d'un étang vue de dessus, turquoise à sarcelle, petites rides douces et reflets du ciel, sans écume ni vague",
    'sol_gouffre': "vide d'un gouffre souterrain vu de dessus, bleu-violet très sombre presque noir, volutes de brume violette à peine visibles",
    'sol_sable': "sable fin doré de plage, très finement ondulé, quelques minuscules coquillages et grains clairs rares",
    'sol_corail': "sol de récif émergé : sable rosé mêlé de petits coraux plats orangés, de galets lisses et de petites flaques",
    'sol_dune': "sable ambré du désert sculpté de longues ondulations parallèles du vent, en diagonale",
    'sol_grotte': "sol de grotte en terre brune et pierre grise, gravillons, petites flaques d'humidité rares",
    'sol_neige_tassee': "neige tassée d'un sentier de montagne, traces de pas estompées, ombres bleutées",
    'sol_cendre': "cendre fine gris-lilas d'une terre endormie, poussière douce, petits brins d'herbe argentée et pétales pâles rares",
    'sol_neige': "neige fraîche poudreuse, très légères ondulations, petits scintillements, ombres bleu clair",
    'sol_givre': "roche de grotte couverte de givre cristallin bleu pâle, fines aiguilles de glace",
    'sol_quai': "quai de port en grands blocs de pierre de taille gris-beige appareillés en rangées horizontales, joints sombres, taches de sel",
    'sol_planches': "planches de bois de ponton disposées verticalement côte à côte, bois miel patiné, clous, joints sombres",
    'sol_plancher': "parquet intérieur de lattes de chêne miel disposées horizontalement, chaud et ciré",
    'sol_coque': "pont d'un vieux navire, lattes de bois grisé et usé disposées verticalement, clous de fer",
    'sol_dalle': "grandes dalles carrées de grès ocre usées par le temps, sable doré dans les joints",
    'sol_parvis': "parvis de temple en dalles de pierre claire sable, quelques incrustations géométriques d'ambre",
    'sol_glace': "lac gelé, glace lisse bleu-turquoise translucide, fissures blanches et bulles prises dans la glace",
    'sol_dalle_pale': "dalles de pierre pâle lilas, fendues, mousse argentée dans les joints",
    'sol_marbre': "marbre blanc-lilas veiné d'or pâle, grands carreaux d'un palais",
    'sol_tapis': "tapis tissé rouge corail à motif régulier de losanges ambre et crème",
    'sol_marches': "escalier de pierre crème vu de dessus, marches horizontales régulières, nez de marche éclairés",
    'sol_mur': "mur intérieur en planches de bois sombre et poutres, vu de face",
    'sol_paroi': "paroi rocheuse de grotte brun-gris, strates et fissures, vue de dessus",
    'sol_mur_temple': "mur de grès ocre sculpté de motifs solaires usés",
    'sol_mur_glace': "mur de glace bleue épaisse et translucide, reflets blancs",
    'sol_mur_palais': "mur de palais en pierre pâle lilas, moulures d'or terni",
    'sol_brume': "brume épaisse et tourbillonnante gris-violet, volutes",
}
for k, v in SOLS.items():
    ajoute(k, TEX + v + '.')

# --- Arbres et obstacles naturels ---------------------------------------------
NATURE = {
    'arbre_feuillu': "un arbre feuillu rond et généreux (chêne), feuillage vert dense aux reflets dorés",
    'arbre_feuillu2': "un arbre feuillu rond et dense au feuillage vert tendre, tronc court",
    'arbre_sapin': "un grand sapin vert sombre, conique et touffu",
    'arbre_automne': "un arbre feuillu rond au feuillage d'automne roux et doré",
    'arbre_brume': "un arbre tordu touché par la Brume, feuillage violet-gris clairsemé, branches noueuses",
    'arbre_palmier': "un palmier d'oasis aux grandes palmes vertes, tronc annelé légèrement courbé",
    'arbre_givre': "un sapin couvert de neige et de givre, vert sombre sous le blanc",
    'arbre_pale': "un arbre mort aux branches argentées et quelques feuilles pâles lumineuses",
    'deco_buisson': "un buisson rond et touffu vert avec quelques baies rouges",
    'deco_rocher': "un gros rocher gris-beige arrondi, un peu de mousse sur le dessus",
    'deco_cristal': "un amas de cristaux bleu-turquoise lumineux qui sortent de la roche",
    'deco_corail': "un massif de corail rose-orangé ramifié posé sur la roche",
    'deco_gres': "un rocher de grès ocre stratifié, sculpté par le vent",
    'deco_cactus': "un cactus vert à plusieurs bras avec une fleur rose",
    'deco_congere': "une congère de neige arrondie, ombres bleutées",
    'deco_ruine': "un pan de mur en ruine de pierre pâle lilas, mousse argentée",
}
for k, v in NATURE.items():
    ajoute(k, OBJ + v + ', ' + MAGENTA)

# --- Décors (props) -------------------------------------------------------------
PROPS = {
    'maison': BATI + "Maison de village de Clairval à deux étages, murs crème à colombages de bois miel, toit de tuiles sarcelle, cheminée de pierre, jardinières fleuries, ",
    'maison_bleue': BATI + "Maison de pêcheur du port, murs de pierre blanchie, volets et toit d'ardoises bleu profond, filets et lanterne, ",
    'maison_ocre': BATI + "Maison du désert en pisé ocre aux angles arrondis, toit plat avec parapet, voiles de tissu corail tendues, ",
    'chalet': BATI + "Chalet de montagne en rondins sombres, grand toit enneigé, fenêtres chaudement éclairées, ",
    'moulin': BATI + "Moulin à vent de village en pierre crème au toit de bardeaux sarcelle, sans ses ailes (le jeu les ajoute), ",
    'tente': OBJ + "une tente de caravane en toile rayée corail et crème, tendue sur des piquets",
    'fanal': OBJ + "un grand Fanal éteint : haute tour-lanterne de pierre et de bronze sur un socle à marches, cage de verre vide et froide au sommet",
    'fanal_actif': OBJ + "un grand Fanal allumé : haute tour-lanterne de pierre et de bronze sur un socle à marches, une grande flamme ambre et dorée brille dans la cage de verre au sommet",
    'puits': OBJ + "un puits de village en pierre avec un petit toit de tuiles et un seau",
    'puits_actif': OBJ + "un puits de village en pierre avec un petit toit de tuiles, rempli d'une eau claire scintillante",
    'panneau': OBJ + "un panneau indicateur en bois planté dans le sol, planche vierge sans aucune inscription",
    'barriere': OBJ + "un tronçon de barrière en bois rustique, trois piquets et deux traverses",
    'rocher': OBJ + "un gros rocher gris arrondi",
    'caisse': OBJ + "une caisse de bois cerclée de fer",
    'lit': OBJ + "un lit en bois simple avec une couverture bleue et un oreiller crème, vu de dessus",
    'table': OBJ + "une petite table de bois avec un bol et une tasse",
    'etagere': OBJ + "une étagère de bois chargée de livres, de pots et de bocaux, vue de face",
    'cheminee': OBJ + "une cheminée de pierre avec un feu qui crépite, vue de face",
    'comptoir': OBJ + "un long comptoir de boutique en bois avec une balance et des bocaux",
    'tonneau': OBJ + "un tonneau de bois cerclé de fer",
    'barque': OBJ + "une petite barque en bois vue de dessus, avec ses rames",
    'statue': OBJ + "une statue de pierre d'un gardien ancien tenant une lanterne, sur un socle",
    'autel': OBJ + "un autel de pierre ancien gravé de motifs de flammes, éteint",
    'autel_actif': OBJ + "un autel de pierre ancien gravé de motifs de flammes, les gravures brillent d'une lumière ambre",
    'levier': OBJ + "un levier de bronze relevé vers le haut sur un socle de pierre",
    'levier_actif': OBJ + "un levier de bronze abaissé vers le bas sur un socle de pierre",
    'grille': OBJ + "une grille de fer forgé fermée entre deux piliers de pierre",
    'lanterne': OBJ + "une lanterne de fer sur un poteau de bois, flamme ambre allumée",
    'grand_arbre': OBJ + "un très grand chêne ancien et majestueux au tronc large, feuillage vert doré",
    'etal': OBJ + "un étal de marché en bois avec un auvent de toile rayée sarcelle et crème, fruits et poissons",
    'enclume': OBJ + "une enclume de forgeron sur un billot de bois, marteau posé",
    'navire': OBJ + "un navire volant en bois amarré, coque ventrue, mât et voiles carguées couleur crème, vu de trois quarts de dessus",
    'porte_grotte': OBJ + "l'entrée d'une grotte creusée dans une paroi rocheuse, ouverture sombre, encadrée de pierres moussues",
    'cristaux': OBJ + "un amas de grands cristaux turquoise lumineux",
    'herbe_lune': OBJ + "une touffe d'herbe de lune, fines tiges argentées aux petites fleurs bleu pâle lumineuses",
    'mat': OBJ + "un mât de bateau en bois avec cordages, planté dans le sol",
    'filet': OBJ + "un filet de pêche tendu sur deux piquets, flotteurs de liège",
    'souche': OBJ + "une vieille souche d'arbre moussue avec des champignons",
    'obelisque': OBJ + "un obélisque de grès ocre gravé de symboles solaires",
    'jarre': OBJ + "une grande jarre de terre cuite peinte de motifs ocre et sarcelle",
    'miroir': OBJ + "un grand miroir solaire de bronze poli sur un pied pivotant, tourné vers le ciel, terne",
    'miroir_actif': OBJ + "un grand miroir solaire de bronze poli sur un pied pivotant, qui renvoie un éclat de lumière dorée",
    'colonne': OBJ + "une colonne de pierre ancienne, haute et cannelée, un peu ébréchée",
    'ossements': OBJ + "des ossements blanchis d'une grande créature à demi enfouis dans le sable",
    'tourbillon': OBJ + "une colonne de vent et de sable qui tourbillonne, haute et menaçante",
    'sarcophage': OBJ + "un sarcophage de pierre ocre au couvercle sculpté",
    'bonhomme': OBJ + "un bonhomme de neige souriant avec une écharpe rouge",
    'brasero': OBJ + "un brasero de fer forgé sur trépied, éteint, rempli de charbons froids",
    'brasero_actif': OBJ + "un brasero de fer forgé sur trépied, avec un feu vif ambre et orangé",
    'statue_glace': OBJ + "une statue de glace translucide d'un chevalier, bleu pâle",
    'yak': OBJ + "un yak des montagnes au long pelage brun-roux, debout de profil, paisible",
    'traineau': OBJ + "un traîneau de bois chargé de paquets et de fourrures",
    'bloc_glace': OBJ + "un long bloc de glace bleue épaisse et infranchissable",
    'blizzard': OBJ + "un mur de blizzard tourbillonnant de neige et de vent glacé",
    'coeur_glace': OBJ + "un grand cœur de glace bleu-violet emprisonnant une lueur, sur un socle de givre",
    'coeur_glace_actif': OBJ + "un socle de givre où un cœur de glace fondu libère une lumière chaude et dorée",
    'dormeur': OBJ + "un habitant endormi d'un sommeil enchanté, assis en boule contre une pierre, couvert d'un voile de brume pâle",
    'dormeur_actif': OBJ + "une pierre vide entourée de petites fleurs pâles qui viennent d'éclore",
    'portail_pale': OBJ + "un grand portail de pierre pâle lilas fermé par un voile de brume, arche ornée",
    'cloche': OBJ + "une grande cloche de bronze sombre suspendue dans un beffroi de bois, voilée de brume",
    'cloche_actif': OBJ + "une grande cloche de bronze lumineuse suspendue dans un beffroi de bois, sans brume",
    'trone': OBJ + "un trône de pierre pâle et d'argent, haut dossier, voilé de brume",
    'trone_actif': OBJ + "un trône de pierre pâle et d'argent, haut dossier, baigné d'une douce lumière dorée",
    'arbre_lune': OBJ + "un arbre de lune aux branches argentées et aux feuilles pâles, éteint",
    'arbre_lune_actif': OBJ + "un arbre de lune aux branches argentées couvert de fleurs lumineuses bleu pâle",
    'coffre': OBJ + "un coffre au trésor en bois cerclé de bronze, fermé",
    'coffre_actif': OBJ + "un coffre au trésor en bois cerclé de bronze, ouvert et vide",
    'porte_bois': OBJ + "une porte d'entrée de maison en bois cintrée avec son encadrement de pierre, vue de face, seule",
}
for k, v in PROPS.items():
    ajoute('prop_' + k, v + ', ' + MAGENTA)

# --- Personnages ----------------------------------------------------------------
PLANCHE = 'outils/monde/pilote/planche_clairval.webp'
HEROS_DESC = {
    'ael': "Aël, garçon de 12 ans aux cheveux châtains en bataille, tunique sarcelle, écharpe ambre, petite lanterne à la ceinture",
    'mira': "Mira, jeune cartographe à la peau brune et longue tresse noire, tenue prune, rouleaux de cartes en bandoulière, accents turquoise",
    'brann': "Brann, jeune forgeron costaud aux cheveux roux en crête, tablier de cuir brun, accents orange",
    'nour': "Nour, jeune nomade du désert à la peau brune et aux longs cheveux noirs, tenue bleu nuit à accents dorés",
}
for k, v in HEROS_DESC.items():
    ajoute('perso_' + k, HEROS + f"du personnage : {v}, même visage et mêmes couleurs que la première référence, " + MAGENTA,
           [f'public/art/portrait_{k}.webp', PLANCHE])

PNJ_SANS_PORTRAIT = {
    'capitaine': "un vieux capitaine de port aux cheveux gris, manteau bleu marine à boutons dorés, casquette",
    'poule': "une poule blanche à crête rouge (animal à quatre poses)",
    'chat': "un chat roux au poitrail blanc (animal à quatre poses)",
    'loup': "un loup gris-bleu au pelage épais et au regard doux (animal à quatre poses)",
    'ombre': "une silhouette d'ombre encapuchonnée violet sombre aux yeux lilas lumineux, flottante",
    'serpent': "un esprit-serpent sarcelle aux reflets dorés, dressé et bienveillant",
}
# Personnages présents sur les cartes (clés de src/data/maps/apparences.ts) qui ont un portrait peint.
_APP = (ICI.parent.parent / 'src' / 'data' / 'maps' / 'apparences.ts').read_text(encoding='utf-8')
_CLES = set(re.findall(r'^\s+([a-z_]+):', _APP, re.M))
PORTRAITS = sorted(k for k in _CLES if (ICI.parent.parent / 'public' / 'art' / f'portrait_{k}.webp').exists())
for k in PORTRAITS:
    if k in HEROS_DESC:
        continue
    ajoute('perso_' + k, PNJ + "du personnage de la première référence (même visage, même coiffure, mêmes vêtements et mêmes couleurs), " + MAGENTA,
           [f'public/art/portrait_{k}.webp', PLANCHE])
for k, v in PNJ_SANS_PORTRAIT.items():
    ajoute('perso_' + k, PNJ + f"de {v}, " + MAGENTA, [PLANCHE])

# --- Falaises des îles ----------------------------------------------------------
FALAISES = {
    'falaise_herbe': "roche brun-ocre stratifiée, racines et lierre qui pendent du bord herbeux",
    'falaise_sable': "grès ocre et ambre stratifié, sable qui s'écoule",
    'falaise_neige': "roche gris-bleu stratifiée, glaçons et neige accrochés",
    'falaise_pale': "roche pâle lilas stratifiée, mousse argentée et brume",
}
for k, v in FALAISES.items():
    ajoute(k, "Image horizontale 2:1, parfaitement raccordable sur ses bords gauche et droit : la face rocheuse sous le bord "
              f"d'une île flottante, vue de face : {v}. Le bord supérieur est droit et net ; vers le bas la roche se resserre "
              "en pointes irrégulières et se termine dans le vide, " + MAGENTA)

if __name__ == '__main__':
    (ICI / 'prompts').mkdir(exist_ok=True)
    lignes = []
    for id_, texte, refs in ELEMENTS:
        (ICI / 'prompts' / f'{id_}.txt').write_text(texte + '\n', encoding='utf-8')
        lignes.append(' '.join([id_] + [f'-i {r}' for r in refs]))
    (ICI / 'liste.txt').write_text('\n'.join(lignes) + '\n', encoding='utf-8')
    print(len(ELEMENTS), 'éléments')
