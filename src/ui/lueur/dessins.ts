// Dessins de « La lumière du fanal » : lanterne d'Aël (bouton A), petite lanterne « Halte »,
// flamme (curseur des menus), flèches de l'anneau de lumière, main du premier geste. Ce sont des
// SVG vectoriels sans dégradé ni référence interne, encodés en base64 dans des URI `data:` : aucun
// fichier, aucun appel réseau, et le contrôle d'autonomie de l'appli (mobile/check-dist.mjs) passe.

/** Palette de la planche D (brume, nuit, lueur, nuage) et ses nuances. */
export const TEINTES = {
  brume: '#EFE6EE',
  brumeClaire: '#F8F2F4',
  nuit: '#1E2F55',
  nuitDouce: '#3D4A6E',
  lueur: '#FFD98A',
  lueurClaire: '#FFF3D2',
  nuage: '#F6BE96',
  braise: '#B4590E',
  bronze: '#3A2A14',
} as const;

const T = TEINTES;

const svg = (l: number, h: number, corps: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${h}">${corps}</svg>`;

/** La lanterne d'Aël : armature de bronze, verre chaud, flamme. */
const LANTERNE = svg(
  48,
  70,
  `<path d="M15 10Q24-2 33 10" fill="none" stroke="${T.bronze}" stroke-width="3"/>` +
    `<rect x="10" y="10" width="28" height="6" rx="2" fill="${T.bronze}"/>` +
    `<path d="M12 16H36L34 52H14Z" fill="#FFE7A6" stroke="${T.bronze}" stroke-width="3"/>` +
    `<path d="M14 16L34 52M34 16L14 52" stroke="${T.bronze}" stroke-width="1.5" opacity=".45"/>` +
    `<path d="M24 24C18 34 19 44 24 46C29 44 30 34 24 24Z" fill="#F28A1E"/>` +
    `<path d="M24 33C21 39 22 43 24 44C26 43 27 39 24 33Z" fill="${T.lueurClaire}"/>` +
    `<rect x="9" y="52" width="30" height="6" rx="2" fill="${T.bronze}"/>`,
);

/** Petite lanterne de la Halte (pause), à l'encre de nuit. */
const LANTERNE_HALTE = svg(
  26,
  34,
  `<path d="M8 6Q13 0 18 6" fill="none" stroke="${T.nuit}" stroke-width="2"/>` +
    `<rect x="5" y="7" width="16" height="4" rx="1" fill="${T.nuit}"/>` +
    `<path d="M6 11H20L19 28H7Z" fill="#FFE3A0" stroke="${T.nuit}" stroke-width="2"/>` +
    `<path d="M13 14C10 19 11 24 13 25C15 24 16 19 13 14Z" fill="#F29A2E"/>` +
    `<rect x="5" y="28" width="16" height="4" rx="1" fill="${T.nuit}"/>`,
);

/** Flamme : la marque de l'option active dans tous les menus. */
const FLAMME = svg(14, 20, `<path d="M7 1C2 7 1.5 13 7 19C12.5 13 12 7 7 1Z" fill="#F29A2E"/><path d="M7 8C4.5 11 4.5 15 7 17C9.5 15 9.5 11 7 8Z" fill="${T.lueurClaire}"/>`);

/** Flèche de l'anneau de lumière (pointe vers le haut), au repos et quand on la tient. */
const fleche = (fond: string, trait: string): string => svg(20, 14, `<path d="M10 1.5L18.5 12.5H1.5Z" fill="${fond}" stroke="${trait}" stroke-width="1.4" stroke-linejoin="round"/>`);

/** Main du premier geste (index pointé vers le haut), écrite à la lueur. */
const MAIN = svg(
  64,
  64,
  `<path d="M24 30V12a5 5 0 0110 0v14l12.6 3.2A6 6 0 0151 35.6L49 50a8 8 0 01-8 7H30.5a8 8 0 01-6.4-3.2L13.6 39.7a4.4 4.4 0 016.8-5.5L24 38z" fill="${T.lueurClaire}" stroke="${T.nuit}" stroke-width="2.5" stroke-linejoin="round"/>`,
);

/** Feston de brume : quatre bosses de nuage posées sur le bord haut des feuilles (à plat, sans dégradé). */
const FESTON = svg(200, 26, `<path d="M0 26C0 14 12 7 26 9C36 1 58 0 68 10C80 3 98 5 106 13C118 1 146 2 152 12C166 6 194 9 200 26Z" fill="#FBF4F6" fill-opacity=".97"/>`);

export const DESSINS = {
  lanterne: LANTERNE,
  halte: LANTERNE_HALTE,
  flamme: FLAMME,
  fleche: fleche(T.lueurClaire, '#7A4A12'),
  'fleche-vive': fleche(T.lueur, T.braise),
  main: MAIN,
  feston: FESTON,
} as const satisfies Record<string, string>;

export type NomDessin = keyof typeof DESSINS;

/** Valeur CSS `url("data:image/svg+xml;base64,…")` d'un dessin. */
export const uriDessin = (s: string): string => `url("data:image/svg+xml;base64,${btoa(s)}")`;
