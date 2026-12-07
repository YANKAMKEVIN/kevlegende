// Bords organiques entre deux sols peints : calcul pur, sans canvas (testé à part).
// On part d'un masque doux (cases du sol, agrandies avec lissage) et d'un bruit peint ;
// le seuil donne une lisière irrégulière, ni grille ni dégradé flou.

/** Rampe douce entre a et b (0 avant a, 1 après b). */
export function rampe(a: number, b: number, v: number): number {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * Alpha final d'un pixel de lisière.
 * @param doux couverture lissée du sol (0..1), 0,5 sur le bord exact d'une case
 * @param bruit valeur du bruit (0..1)
 * @param force amplitude des dentelures (0 = bord net le long de la case)
 */
export function alphaLisiere(doux: number, bruit: number, force = 0.62): number {
  return rampe(0.44, 0.56, doux + (bruit - 0.5) * force);
}

/** Bruit de valeur lissé, raccordable (périodique sur `periode`), déterministe. */
export function bruitValeur(x: number, y: number, periode: number, graine = 0): number {
  const n = (ix: number, iy: number) => {
    const px = ((ix % periode) + periode) % periode;
    const py = ((iy % periode) + periode) % periode;
    let h = Math.imul(px, 374761393) ^ Math.imul(py, 668265263) ^ Math.imul(graine, 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = rampe(0, 1, x - x0);
  const fy = rampe(0, 1, y - y0);
  const a = n(x0, y0) + (n(x0 + 1, y0) - n(x0, y0)) * fx;
  const b = n(x0, y0 + 1) + (n(x0 + 1, y0 + 1) - n(x0, y0 + 1)) * fx;
  return a + (b - a) * fy;
}

/** Bruit à deux octaves dans [0,1] : ondulations d'environ 0,4 case et petites dents d'environ 0,12 case. */
export function bruitLisiere(x: number, y: number, pxParCase: number, graine = 0): number {
  const u = x / pxParCase;
  const v = y / pxParCase;
  return bruitValeur(u * 1.6, v * 1.6, 4096, graine) * 0.6 + bruitValeur(u * 6, v * 6, 4096, graine + 7) * 0.3 + bruitValeur(u * 18, v * 18, 4096, graine + 3) * 0.1;
}

/** Applique la lisière sur un tampon RGBA (le canal alpha porte le masque doux). */
export function seuillerMasque(px: Uint8ClampedArray, w: number, h: number, pxParCase: number, graine = 0, force = 0.62): void {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4 + 3;
      const a = px[i]! / 255;
      if (a <= 0.02 || a >= 0.98) {
        px[i] = a >= 0.98 ? 255 : 0;
        continue;
      }
      px[i] = Math.round(alphaLisiere(a, bruitLisiere(x, y, pxParCase, graine), force) * 255);
    }
}
