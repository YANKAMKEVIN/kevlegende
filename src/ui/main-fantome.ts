// Main fantôme du premier geste : une main gantée en pixels qui pointe (sprite « main » de
// src/ui/pixel/sprites.ts). Elle ne capte aucun toucher (pointer-events: none) : toucher « à
// travers » la main actionne ce qu'elle désigne.

export function mainFantome(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'main-guide';
  el.dataset['testid'] = 'main-guide';
  el.setAttribute('aria-hidden', 'true');
  const dessin = document.createElement('span');
  dessin.className = 'main-dessin';
  el.append(dessin);
  return el;
}
