// Sprites en pixels de l'habillage 16 bits : chaque dessin est une grille de caractères, peinte
// en SVG net (un rectangle par suite de pixels, `crispEdges`), sans dégradé ni référence interne.

export interface Sprite {
  /** Une chaîne par rangée ; « . » est transparent, chaque autre lettre renvoie à `couleurs`. */
  readonly lignes: readonly string[];
  readonly couleurs: Readonly<Record<string, string>>;
}

/** Palette de la planche (pêche, bleu, or, nuit) et ses ombres. */
export const TEINTES = {
  nuit: '#1D2440',
  nuitProfonde: '#0E1226',
  nuitClaire: '#2A3563',
  bleu: '#5B7FB5',
  peche: '#F4B48A',
  pecheOmbre: '#C4835A',
  or: '#F6D36B',
  orOmbre: '#B98A2F',
  ecume: '#FFF1DC',
} as const;

const T = TEINTES;

/** Le fanal : petite lanterne de bateau, flamme allumée. C'est le curseur de tous les menus. */
const FANAL: Sprite = {
  lignes: [
    '....KKK....',
    '...K...K...',
    '..KKKKKKK..',
    '.KGGGGGGGK.',
    '.KKDDDDDKK.',
    '.KBNNONNBK.',
    '.KBNOONNBK.',
    '.KBNOFONBK.',
    '.KBOFFFOBK.',
    '.KBNOOONBK.',
    '.KKDDDDDKK.',
    '.KGGGGGGGK.',
    '.KKKKKKKKK.',
  ],
  couleurs: { K: T.nuitProfonde, G: T.or, D: T.orOmbre, B: T.bleu, N: '#27305A', O: T.peche, F: T.ecume },
};

/** Seconde image de la flamme (sa pointe passe de l'autre côté), posée par-dessus le fanal une fois sur deux. */
const FLAMME: Sprite = {
  lignes: ['...........', '...........', '...........', '...........', '...........', '...NNNON...', '...NNOON...', '...........', '...........', '...........', '...........', '...........', '...........'],
  couleurs: { N: '#27305A', O: T.peche },
};

/** Croix directionnelle : une vraie croix de manette, 13 × 13. */
const croix = (bord: string): Sprite => ({
  lignes: [
    '....KKKKK....',
    '....KHHHK....',
    '....KNNNK....',
    '....KNNNK....',
    'KKKKKNNNKKKKK',
    'KHNNNNNNNNNHK',
    'KHNNNNCNNNNNK',
    'KNNNNNNNNNNNK',
    'KKKKKNNNKKKKK',
    '....KNNNK....',
    '....KNNNK....',
    '....KSSSK....',
    '....KKKKK....',
  ],
  couleurs: { K: bord, H: '#3A4A7E', N: T.nuit, S: T.nuitProfonde, C: T.bleu },
});

/** Flèche (pointe vers le haut) des branches de la croix. */
const fleche = (teinte: string): Sprite => ({
  lignes: ['...XX...', '..XXXX..', '.XXXXXX.', 'XXXXXXXX'],
  couleurs: { X: teinte },
});

/** Chevron « la suite » des dialogues. */
const CHEVRON: Sprite = {
  lignes: ['XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  couleurs: { X: T.or },
};

/** Pièce d'or du HUD et de la bourse. */
const PIECE: Sprite = {
  lignes: ['.KKKK.', 'KGGGGK', 'KGHGDK', 'KGHGDK', 'KGGDDK', '.KKKK.'],
  couleurs: { K: T.nuitProfonde, G: T.or, H: T.ecume, D: T.orOmbre },
};

/** Main gantée du premier geste guidé (index pointé vers le haut), 16 × 16. */
const MAIN: Sprite = {
  lignes: [
    '......KK........',
    '.....KWWK.......',
    '.....KWWK.......',
    '.....KWWK.......',
    '.....KWWK.......',
    '.....KWWKKK.....',
    '.....KWWKWWKK...',
    '.KK..KWWKWWKWK..',
    'KWWK.KWWWWWWWWK.',
    'KWWWKKWWWWWWWWK.',
    '.KWWWWWWWWWWWSK.',
    '..KWWWWWWWWWWSK.',
    '..KWWWWWWWWWSK..',
    '...KWWWWWWWSSK..',
    '....KSSSSSSSK...',
    '....KKKKKKKKK...',
  ],
  couleurs: { K: T.nuitProfonde, W: T.ecume, S: T.peche },
};

export const SPRITES = {
  fanal: FANAL,
  flamme: FLAMME,
  croix: croix(T.nuitProfonde),
  'croix-or': croix(T.or),
  fleche: fleche(T.peche),
  'fleche-or': fleche(T.or),
  chevron: CHEVRON,
  piece: PIECE,
  main: MAIN,
} as const satisfies Record<string, Sprite>;

export type NomSprite = keyof typeof SPRITES;

export const taille = (s: Sprite): { l: number; h: number } => ({ l: s.lignes[0]?.length ?? 0, h: s.lignes.length });

/** SVG du sprite : un tracé par couleur, fait de rectangles d'un pixel de haut, sur la grille entière. */
export function svgSprite(s: Sprite): string {
  const { l, h } = taille(s);
  const traces = new Map<string, string>();
  s.lignes.forEach((ligne, y) => {
    let x = 0;
    while (x < ligne.length) {
      const c = ligne[x]!;
      let fin = x + 1;
      while (fin < ligne.length && ligne[fin] === c) fin++;
      if (c !== '.') {
        if (!(c in s.couleurs)) throw new Error(`sprite : couleur « ${c} » inconnue`);
        traces.set(c, `${traces.get(c) ?? ''}M${x} ${y}h${fin - x}v1h-${fin - x}z`);
      }
      x = fin;
    }
  });
  const chemins = [...traces].map(([c, d]) => `<path fill="${s.couleurs[c]}" d="${d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${h}" shape-rendering="crispEdges">${chemins}</svg>`;
}

/** Valeur CSS `url("data:…")` du sprite. */
export const uriSprite = (s: Sprite): string => `url("data:image/svg+xml,${encodeURIComponent(svgSprite(s))}")`;
