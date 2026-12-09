// Légende des guides de disposition : une couleur d'aplat et une consigne de peinture par nature de case.
// Les couleurs sont toutes différentes (le modèle d'image lit le plan par couleur) ; ce n'est pas une palette de jeu.
import type { Ambiance } from '../../../src/core/world/mapdef';

export type Rgb = [number, number, number];
export interface Entree {
  couleur: Rgb;
  /** Nom de la couleur dans le prompt. */
  nom: string;
  /** Ce qu'il faut peindre à cet endroit. */
  peindre: string;
}

const E = (couleur: Rgb, nom: string, peindre: string): Entree => ({ couleur, nom, peindre });

export const LEGENDE: Record<string, Entree> = {
  herbe: E([126, 180, 88], 'vert moyen', "prairie d'herbe courte, variée (nuances, petites touffes, trèfles), jamais un motif répété"),
  fleurs: E([196, 214, 96], 'vert-jaune', "petits massifs de fleurs sauvages posés dans l'herbe"),
  herbe_haute: E([70, 150, 70], 'vert soutenu', "hautes herbes denses et ondulantes où se cachent des créatures"),
  arbre: E([36, 86, 52], 'vert très foncé', "lisière de grands arbres serrés de l'essence du lieu ; on voit le dessus des feuillages et leur ombre portée"),
  buisson: E([92, 120, 40], 'vert olive', "buissons ronds et touffus, infranchissables"),
  chemin: E([204, 164, 104], 'ocre', "chemin de terre battue, bords irréguliers où l'herbe déborde"),
  pave: E([176, 170, 160], 'gris clair', "pavés irréguliers, ronds et clairs, joints d'herbe"),
  roche: E([120, 116, 110], 'gris moyen', "gros rochers et blocs de pierre, infranchissables"),
  eau: E([52, 140, 200], 'bleu franc', "eau claire (étang, ruisseau ou lac) aux bords de pierres et de roseaux"),
  pont: E([140, 90, 50], 'brun-rouge', "pont ou ponton de planches"),
  pont_bois: E([168, 112, 64], 'brun clair', "passerelle de planches et de cordes"),
  quai: E([110, 80, 55], 'brun foncé', "quai ou embarcadère de planches"),
  sable: E([232, 210, 150], 'sable clair', "sable fin, quelques coquillages ou galets"),
  dune: E([224, 176, 104], 'orange sable', "dunes ondulées, rides de vent"),
  gres: E([170, 96, 60], 'rouge brique', "falaises et blocs de grès rouge, infranchissables"),
  cactus: E([40, 130, 110], 'vert sarcelle', "cactus et plantes du désert, infranchissables"),
  corail: E([236, 110, 120], 'rose corail', "massifs de coraux, infranchissables"),
  sol_corail: E([250, 190, 170], 'rose pâle', "fond de récif peu profond, sable rose et petits coraux, praticable"),
  coque: E([128, 104, 84], 'brun gris', "pont et planches d'une épave, bois usé"),
  plancher: E([186, 134, 84], 'bois miel', "plancher de lattes de bois"),
  tapis: E([196, 64, 64], 'rouge', "grand tapis tissé aux motifs de l'archipel"),
  mur: E([84, 64, 56], 'brun très foncé', "murs (pierre, bois ou coque selon le lieu), vus de dessus et de face"),
  sol_grotte: E([150, 140, 128], 'gris beige', "sol de grotte, terre et cailloux"),
  paroi: E([70, 66, 74], 'gris anthracite', "parois rocheuses de la grotte, infranchissables"),
  gouffre: E([20, 20, 40], 'bleu nuit', "gouffre sans fond, vide noir"),
  cristal: E([120, 220, 230], 'cyan', "grands cristaux lumineux qui éclairent la grotte, infranchissables"),
  dalle: E([200, 180, 140], 'beige', "dallage ancien de pierre claire"),
  parvis: E([226, 196, 120], 'or pâle', "parvis de grandes dalles dorées d'un temple"),
  mur_temple: E([150, 110, 60], 'brun doré', "murs et colonnes de temple ensablé, infranchissables"),
  neige: E([244, 248, 255], 'blanc', "neige fraîche et poudreuse"),
  neige_tassee: E([210, 222, 236], 'gris bleuté clair', "neige tassée, chemin piétiné"),
  glace: E([150, 210, 240], 'bleu glace', "glace lisse et brillante, praticable (on glisse)"),
  congere: E([188, 204, 224], 'bleu gris', "congères et amas de neige, infranchissables"),
  mur_glace: E([90, 140, 190], 'bleu acier', "parois de glace, infranchissables"),
  sol_givre: E([176, 196, 216], 'gris givré', "sol de grotte couvert de givre"),
  cendre: E([150, 140, 160], 'gris mauve', "sol de cendre pâle"),
  dalle_pale: E([210, 200, 220], 'lilas pâle', "dallage pâle et fissuré"),
  brume_dense: E([110, 90, 130], 'violet', "brume violet-gris épaisse, infranchissable"),
  marbre: E([236, 232, 240], 'blanc nacré', "sol de marbre blanc veiné"),
  mur_palais: E([120, 110, 150], 'mauve foncé', "murs et colonnes du palais, infranchissables"),
  ruine: E([150, 150, 140], 'gris pierre', "ruines effondrées, colonnes brisées, infranchissables"),
  marches: E([160, 150, 120], 'kaki', "marches de pierre"),
};

export const CIEL: Entree = E([214, 232, 246], 'bleu très pâle', "ciel et mer de nuages sous l'île : nuages doux et lumineux, rien d'autre");
export const VIDE: Entree = E([0, 0, 0], 'noir', 'hors du lieu : laisser entièrement noir');
export const FALAISE: Entree = E([150, 120, 95], 'brun (sous l’île)', "la roche de l'île qui pend sous le bord, strates, racines et lierre qui pendent, qui se fond dans les nuages en bas");

/** Lumière et saison de chaque ambiance, pour le prompt. */
export const AMBIANCES: Record<Ambiance, string> = {
  jour: 'en plein jour, lumière dorée de fin de matinée',
  aube: "à l'aube, lumière rose et dorée, brume légère au ras du sol",
  nuit: 'la nuit, clair de lune bleuté, fenêtres et lanternes allumées',
  crepuscule: 'au crépuscule, ciel orangé et rose, longues ombres violettes',
  brume: 'dans une brume violet-gris qui noie tout, lumière diffuse et inquiétante',
  desert: 'sous un soleil de plomb, chaleur ambrée, ombres courtes',
  neige: "sous un ciel d'hiver clair, neige fraîche qui scintille",
  pale: 'dans la lumière pâle et lunaire du Royaume Pâle, cendres et brume',
  grotte: 'sous terre, dans la pénombre, éclairé par la lueur froide des cristaux et des torches',
  interieur: 'intérieur chaleureux, lumière du feu et des fenêtres',
};

/** Vrai si le lieu est une île à ciel ouvert (nuages autour, roche qui pend dessous). */
export const ile = (a: Ambiance) => a !== 'interieur' && a !== 'grotte';
