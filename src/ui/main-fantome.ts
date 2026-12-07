// Main fantôme du premier geste : un index qui pointe, dessiné en SVG. Elle ne capte aucun
// toucher (pointer-events: none) : toucher « à travers » la main actionne ce qu'elle désigne.

/** Main (index pointé vers le haut) dans une boîte de 64 × 64. */
export const MAIN_CHEMIN =
  'M24 30V12a5 5 0 0110 0v14l12.6 3.2A6 6 0 0151 35.6L49 50a8 8 0 01-8 7H30.5a8 8 0 01-6.4-3.2L13.6 39.7a4.4 4.4 0 016.8-5.5L24 38z';

const NS = 'http://www.w3.org/2000/svg';

export function mainFantome(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'main-guide';
  el.dataset['testid'] = 'main-guide';
  el.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', MAIN_CHEMIN);
  svg.append(path);
  el.append(svg);
  return el;
}
