// Assemble le monde de Kevlegende : cartes, événements, boutiques, quêtes, objectifs.
import type { Monde } from '../core/monde';
import type { QuestDef } from '../core/types';
import { ACTE1_AVENTURE } from './events/acte1_aventure';
import { ACTE1_CLAIRVAL } from './events/acte1_clairval';
import { ACTE2 } from './events/acte2';
import { ACTE3_AMBRELUNE } from './events/acte3_ambrelune';
import { ACTE3_AVENTURE } from './events/acte3_aventure';
import { ACTE4_AVENTURE } from './events/acte4_aventure';
import { ACTE4_GIVREBOURG } from './events/acte4_givrebourg';
import { ACTE5_AVENTURE } from './events/acte5_aventure';
import { ACTE5_BORDEBRUME } from './events/acte5_bordebrume';
import { ACTE5_FINAL } from './events/acte5_final';
import { CARTES } from './maps';

const QUETES: QuestDef[] = [
  { id: 'q_fanal', nom: 'Le Fanal qui vacille', desc: 'Raviver la flamme du Fanal de Clairval au Cœur des Échos.', acte: 1, principale: true },
  { id: 'q_mira', nom: 'La cartographe disparue', desc: 'Retrouver Mira dans le Bois Murmurant pour obtenir la Clé des Échos.', acte: 1, principale: true },
  { id: 'q_herbes', nom: 'Herbes-Lune', desc: 'Rapporter trois Herbes-Lune du Bois Murmurant à Fenouil.', acte: 1, principale: false },
  { id: 'q_poules', nom: 'Les poules fugueuses', desc: 'Retrouver les trois poules de Bertille (village, bois, col).', acte: 1, principale: false },
  { id: 'q_pip', nom: 'Le fils du pêcheur', desc: 'Retrouver Pip, perdu dans la Grotte des Échos.', acte: 1, principale: false },
  { id: 'q_recifs', nom: 'Les Récifs Célestes', desc: 'Briser le blocus de Creux et rallumer le Phare des Récifs.', acte: 2, principale: true },
  { id: 'q_corail', nom: 'Corail céleste', desc: 'Rapporter trois branches de corail céleste à la forge de Brann.', acte: 2, principale: false },
  { id: 'q_pieces', nom: 'Les pièces du Fendeur', desc: "Trouver les trois pièces anciennes de l'Épave pour Anselme.", acte: 2, principale: false },
  { id: 'q_ambre', nom: 'Le Fanal des Sables', desc: "Traverser la Tempête Pâle et rallumer le Fanal au sommet de la Tour d'Ambre.", acte: 3, principale: true },
  { id: 'q_nour', nom: "L'astromancienne", desc: 'Retrouver Nour, la nièce du chef Amastan, aux Ruines de Sablon.', acte: 3, principale: true },
  { id: 'q_puits', nom: 'Les puits des dunes', desc: 'Dégager les trois vieux puits des Dunes Chantantes pour Tafat.', acte: 3, principale: false },
  { id: 'q_tablettes', nom: 'Les Tablettes du Soleil', desc: "Rapporter à Ilyes les trois tablettes d'argile cachées par les anciens.", acte: 3, principale: false },
  { id: 'q_cimes', nom: 'Le Fanal des Cimes', desc: 'Franchir le Col du Blizzard et rallumer le Fanal au sommet des Cimes de Givre.', acte: 4, principale: true },
  { id: 'q_braises', nom: "Les braises d'Aurèle", desc: 'Retrouver les trois braises cachées par la gardienne et les rapporter à Maître Aubin.', acte: 4, principale: true },
  { id: 'q_yaks', nom: 'Le troupeau dispersé', desc: 'Retrouver les trois yacks de Joris égarés sur les Pentes Blanches.', acte: 4, principale: false },
  { id: 'q_fleurs', nom: 'Fleurs-de-givre', desc: 'Rapporter trois fleurs-de-givre à Mère Agathe, l’herboriste.', acte: 4, principale: false },
  { id: 'q_wyverne', nom: 'La Wyverne blanche', desc: "Vaincre la Wyverne qui niche sur la corniche du Col du Blizzard, pour Hélène.", acte: 4, principale: false },
  { id: 'q_royaume', nom: 'Le Fanal Premier', desc: 'Descendre sous la Brume, affronter le Roi Pâle et rallumer le Fanal Premier.', acte: 5, principale: true },
  { id: 'q_souvenirs', nom: 'Les souvenirs de Lune', desc: 'Retrouver la couronne, la boîte à musique et le portrait de Lune pour ouvrir le palais.', acte: 5, principale: true },
  { id: 'q_dormeurs', nom: 'Les Veilleurs endormis', desc: 'Réveiller les trois Veilleurs endormis dans Aubefonde, pour Tristan.', acte: 5, principale: false },
  { id: 'q_pages', nom: 'Le journal du roi', desc: 'Retrouver les trois pages arrachées du journal du roi Morvane, pour Basile.', acte: 5, principale: false },
  { id: 'q_leviathan', nom: 'Le Léviathan de Brume', desc: "Vaincre le Léviathan de la grande mare du Rivage Pâle, pour Ambroise.", acte: 5, principale: false },
  { id: 'q_ver', nom: 'Le Ver Ancien', desc: 'Réveiller et vaincre le Ver Ancien, sous les ossements des dunes, pour Kahina.', acte: 3, principale: false },
];

export const MONDE: Monde = {
  cartes: CARTES,
  evenements: { ...ACTE1_CLAIRVAL, ...ACTE1_AVENTURE, ...ACTE2, ...ACTE3_AMBRELUNE, ...ACTE3_AVENTURE, ...ACTE4_GIVREBOURG, ...ACTE4_AVENTURE, ...ACTE5_BORDEBRUME, ...ACTE5_AVENTURE, ...ACTE5_FINAL },
  boutiques: {
    clairval: { nom: "L'Échoppe de Tilda", articles: ['herbe_douce', 'sel_ecume', 'gouttes_ciel', 'bombe_braise', 'fiole_givre', 'sabre_voile', 'arc_saule', 'veste_cuir'] },
    port_provisions: { nom: 'Provisions de Corentin', articles: ['herbe_douce', 'tonique', 'gouttes_ciel', 'sel_ecume', 'plume_aube', 'bombe_braise', 'fiole_givre', 'galet_tonnerre'] },
    port_armes: { nom: "L'Armurerie d'Ysolde", articles: ['lame_alize', 'arc_lune', 'masse_ancre', 'manteau_brume', 'cotte_legere', 'bague_vigueur', 'plume_vent', 'talisman_lueur'] },
    recifs: { nom: 'Le Bric-à-brac de Lou', articles: ['herbe_douce', 'tonique', 'gouttes_ciel', 'plume_aube', 'galet_tonnerre', 'elixir_vents'] },
    ambrelune_provisions: { nom: "L'Étal de Sadia", articles: ['tonique', 'datte_miel', 'gouttes_ciel', 'eau_oasis', 'sel_ecume', 'plume_aube', 'perle_pluie', 'galet_tonnerre', 'elixir_vents'] },
    ambrelune_armes: { nom: "L'Atelier de Yanis", articles: ['cimeterre_ambre', 'arc_soleil', 'marteau_dune', 'sceptre_aube', 'burnous_sable', 'cotte_legere', 'plume_vent', 'talisman_lueur'] },
    zahra: { nom: 'Les Trésors de Zahra', articles: ['collier_scarabee', 'boucle_corsaire', 'bague_vigueur', 'perle_pluie', 'elixir_soleil', 'plume_aube'] },
    givrebourg_provisions: { nom: "L'Épicerie de Gaspard", articles: ['tonique', 'datte_miel', 'soupe_chaude', 'eau_oasis', 'the_epices', 'plume_aube', 'braise_vive', 'elixir_soleil', 'sel_ecume'] },
    givrebourg_armes: { nom: "La Forge d'Inès", articles: ['epee_aurore', 'arc_boreal', 'marteau_braise', 'baton_polaire', 'manteau_fourrure', 'armure_givre', 'gants_laine', 'collier_scarabee'] },
    col: { nom: "Le Camp d'Hélène", articles: ['soupe_chaude', 'the_epices', 'plume_aube', 'braise_vive', 'elixir_aurore'] },
    bordebrume_provisions: { nom: "L'Échoppe de Corin", articles: ['soupe_chaude', 'lait_lune', 'the_epices', 'rosee_etoile', 'plume_aube', 'eclat_lumiere', 'braise_vive', 'elixir_aurore', 'larme_fanal'] },
    bordebrume_armes: { nom: "L'Arsenal d'Ysé", articles: ['arc_lunaire', 'sceptre_lune', 'cape_veilleur', 'medaillon_veilleur', 'gants_laine', 'armure_givre', 'epee_aurore', 'marteau_braise'] },
    camp_veilleur: { nom: 'Le Camp de Tristan', articles: ['lait_lune', 'rosee_etoile', 'plume_aube', 'eclat_lumiere', 'larme_fanal'] },
    canyon: { nom: 'Le Camp de Kahina', articles: ['tonique', 'datte_miel', 'eau_oasis', 'plume_aube', 'perle_pluie', 'elixir_soleil'] },
  },
  quetes: Object.fromEntries(QUETES.map((q) => [q.id, q])),
  objectifs: [
    { si: ['acte5_fini'], texte: "Les cinq Fanaux brillent. Le Léviathan et les dernières quêtes des Veilleurs t'attendent encore !" },
    { si: ['roi_apaise'], texte: 'Approcher la lanterne du Fanal Premier, derrière le trône.' },
    { si: ['senechal_vaincu'], texte: 'Monter jusqu’à la salle du trône et affronter le Roi Pâle.' },
    { si: ['portail_ouvert'], texte: 'Traverser le Palais Pâle jusqu’au grand escalier.' },
    { si: ['souvenir1', 'souvenir2', 'souvenir3'], texte: 'Ouvrir le portail du palais, au nord du Rivage Pâle, avec les trois souvenirs.' },
    { si: ['selene_vue'], texte: 'Retrouver les souvenirs de Lune : Rivage Pâle, Aubefonde (est), Jardins de Lune (ouest).' },
    { si: ['acte5'], texte: 'Parler à Séléné, la Grande Veilleuse de Bordebrume.' },
    { si: ['acte4_fini'], texte: "Parler à Aurèle, au sommet des Cimes : le Royaume Pâle vous attend." },
    { si: ['aurele_libre'], texte: 'Rallumer le Fanal des Cimes avec les trois braises.' },
    { si: ['reflet_vaincu'], texte: 'Libérer la gardienne prisonnière du cœur de glace.' },
    { si: ['braises_reunies'], texte: 'Traverser le Col du Blizzard, au nord des Pentes Blanches, jusqu’au Fanal des Cimes.' },
    { si: ['braise1', 'braise2', 'braise3'], texte: 'Rapporter les trois braises à Maître Aubin, à Givrebourg.' },
    { si: ['aubin_vu'], texte: "Retrouver les braises d'Aurèle : plateau des Pentes (nord-ouest), île du Lac Gelé (ouest), Grotte de Givre (est)." },
    { si: ['acte4'], texte: 'Parler à Maître Aubin, le bourgmestre de Givrebourg.' },
    { si: ['acte3_fini'], texte: "Parler à Azrou, au sommet de la Tour d'Ambre : les Cimes de Givre vous attendent." },
    { si: ['mirage_vaincu'], texte: "Rallumer le Fanal des Sables, au sommet de la Tour d'Ambre." },
    { si: ['astrolabe_obtenu'], texte: "Traverser la Tempête Pâle, à l'est des dunes, puis le Canyon des Mirages jusqu'à la Tour d'Ambre." },
    { si: ['colosse_vaincu'], texte: "Prendre l'Astrolabe du Soleil sur l'autel de la Chambre du Soleil." },
    { si: ['temple_ouvert'], texte: 'Descendre dans le Tombeau du Soleil et lever la grille de la Chambre du Soleil.' },
    { si: ['nour_rejointe'], texte: 'Tourner les trois miroirs de bronze des ruines vers le soleil, avec Nour.' },
    { si: ['amastan_vu'], texte: 'Retrouver Nour aux Ruines de Sablon, au nord-ouest des Dunes Chantantes.' },
    { si: ['acte3'], texte: "Parler au chef Amastan, devant la grande tente d'Ambrelune." },
    { si: ['acte2_fini'], texte: 'Parler à Nell, au pied du Phare : les Sables d’Ambre vous attendent.' },
    { si: ['kraken_vaincu'], texte: 'Parler à Nell, au pied du Phare.' },
    { si: ['creux_vaincu'], texte: 'Franchir la chaîne de la Passe et rejoindre le Phare des Récifs, à l’est.' },
    { si: ['brann_rejoint'], texte: "Explorer les Récifs Célestes et prendre d'assaut l'Épave du Fendeur, au nord-est." },
    { si: ['maelle_vue'], texte: 'Trouver Brann dans sa forge, à l’ouest du port.' },
    { si: ['acte2'], texte: 'Parler à Maëlle, la capitaine du port.' },
    { si: ['fanal1_allume'], texte: 'Parler à Odile au pied du Fanal.' },
    { si: ['eclat_obtenu'], texte: "Rapporter la flamme au Fanal, sur la colline à l'est de Clairval." },
    { si: ['serpent_vaincu'], texte: "Recueillir la flamme sur l'autel du Cœur des Échos." },
    { si: ['grille_ouverte'], texte: 'Descendre au Cœur des Échos, au fond de la grotte.' },
    { si: ['grotte_ouverte'], texte: 'Gravir le Col du Vent, au nord, et explorer la Grotte des Échos.' },
    { si: ['mira_rejoint'], texte: 'Retourner voir le maire Fendril avec Mira.' },
    { si: ['quete_mira'], texte: "Retrouver Mira dans le Bois Murmurant, à l'ouest du village." },
    { si: ['intro_vue'], texte: 'Parler au maire Fendril, à la mairie au nord du village.' },
    { si: [], texte: 'Parler à grand-mère Odile, de l’autre côté de la pièce.' },
  ],
  depart: { carte: 'maison_ael', ancre: '@', evenement: 'intro' },
};
