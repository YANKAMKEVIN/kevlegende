#!/usr/bin/env python3
"""Prépare les images brutes (outils/monde/brut/*.webp, sorties de Codex) pour le jeu (public/monde/).

- sol_*      : texture rendue parfaitement raccordable, 512 px.
- falaise_*  : détourée, raccord gauche-droite, 768 px de large.
- arbre_*, deco_*, prop_* : fond magenta détouré, recadrée au sujet, 512 px au plus (768 pour les bâtiments).
- perso_*    : planche 1×4 (habitants) ou 4×4 (héros) découpée, chaque pose détourée, pieds alignés,
               remise dans une grille régulière de cases 128 × 192.
Écrit aussi src/render/peint/catalogue.ts (liste des éléments présents).
Usage : python3 traiter.py [ID ...]   (sans argument : tout ce qui est plus récent que sa version jeu)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ICI = Path(__file__).resolve().parent
BRUT = ICI / 'brut'
SORTIE = ICI.parent.parent / 'public' / 'monde'
CATALOGUE = ICI.parent.parent / 'src' / 'render' / 'peint' / 'catalogue.ts'
HEROS = {'perso_ael', 'perso_mira', 'perso_brann', 'perso_nour'}
BATIS = {'prop_maison', 'prop_maison_bleue', 'prop_maison_ocre', 'prop_chalet', 'prop_moulin', 'prop_fanal',
         'prop_fanal_actif', 'prop_navire', 'prop_porte_grotte', 'prop_portail_pale', 'prop_grand_arbre'}
CASE_W, CASE_H = 128, 192
# Animaux : plus petits qu'un humain dans la même case.
ECHELLE = {'perso_chat': 0.42, 'perso_poule': 0.4, 'perso_loup': 0.62, 'perso_serpent': 0.75}


def alpha_magenta(rgb: np.ndarray) -> np.ndarray:
    """Alpha 0..1 : 0 sur le magenta pur, 1 sur le sujet, rampe douce entre les deux."""
    r, g, b = (rgb[..., i].astype(np.float32) for i in range(3))
    # « Magentitude » : rouge et bleu forts, vert faible.
    m = np.minimum(r, b) - g
    a = 1.0 - np.clip((m - 90.0) / 90.0, 0.0, 1.0)
    return a


def alpha_fond_uni(rgb: np.ndarray) -> np.ndarray:
    """Fond uni non magenta (blanc du pilote) : on ne retire que le fond relié aux bords."""
    coins = np.concatenate([rgb[:8, :8].reshape(-1, 3), rgb[-8:, -8:].reshape(-1, 3), rgb[:8, -8:].reshape(-1, 3), rgb[-8:, :8].reshape(-1, 3)])
    fond = np.median(coins, axis=0)
    d = np.sqrt(((rgb - fond) ** 2).sum(axis=2))
    proche = d < 40
    m = Image.fromarray(np.where(proche, 255, 0).astype(np.uint8)).copy()
    h, w = proche.shape
    for x, y in [(x, 0) for x in range(0, w, 4)] + [(x, h - 1) for x in range(0, w, 4)] + [(0, y) for y in range(0, h, 4)] + [(w - 1, y) for y in range(0, h, 4)]:
        if m.getpixel((x, y)) == 255:
            ImageDraw.floodfill(m, (x, y), 128)
    fondu = np.asarray(m) == 128
    a = np.where(fondu, np.clip((d - 12) / 28, 0, 1), 1.0)
    return a


def detourer(im: Image.Image) -> Image.Image:
    rgb = np.asarray(im.convert('RGB')).astype(np.float32)
    coins = [rgb[:6, :6], rgb[:6, -6:], rgb[-6:, :6], rgb[-6:, -6:]]
    magenta = any(c[..., 0].mean() > 180 and c[..., 2].mean() > 180 and c[..., 1].mean() < 90 for c in coins)
    a = alpha_magenta(rgb) if magenta else alpha_fond_uni(rgb)
    # Débordement magenta sur les lisières : on retire la teinte rose des pixels à demi transparents.
    bord = (a < 0.999)[..., None]
    g = rgb[..., 1:2]
    rgb = np.where(bord, np.concatenate([np.minimum(rgb[..., 0:1], g + 40), g, np.minimum(rgb[..., 2:3], g + 40)], axis=2), rgb)
    # Bord légèrement érodé pour supprimer le liseré.
    am = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))
    out = np.dstack([rgb.clip(0, 255).astype(np.uint8), np.asarray(am)])
    return Image.fromarray(out, 'RGBA')


def recadrer(im: Image.Image, marge: int = 4) -> Image.Image:
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if not bb:
        return im
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - marge), max(0, y0 - marge), min(im.width, x1 + marge), min(im.height, y1 + marge)))


def reduire(im: Image.Image, maxi: int) -> Image.Image:
    k = maxi / max(im.size)
    if k >= 1:
        return im
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def raccorder(im: Image.Image, frac: float = 0.14) -> Image.Image:
    """Rend une texture raccordable : près des bords, on fond avec la même image décalée d'une demi-largeur."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    h, w, _ = a.shape
    dec = np.roll(np.roll(a, h // 2, axis=0), w // 2, axis=1)
    yy, xx = np.mgrid[0:h, 0:w]
    dx = np.minimum(xx, w - 1 - xx) / (w * frac)
    dy = np.minimum(yy, h - 1 - yy) / (h * frac)
    t = np.clip(np.minimum(dx, dy), 0, 1)[..., None]
    t = t * t * (3 - 2 * t)
    return Image.fromarray((a * t + dec * (1 - t)).clip(0, 255).astype(np.uint8))


def raccorder_h(im: Image.Image, frac: float = 0.12) -> Image.Image:
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    dec = np.roll(a, w // 2, axis=1)
    xx = np.arange(w)[None, :, None]
    t = np.clip(np.minimum(xx, w - 1 - xx) / (w * frac), 0, 1)
    t = t * t * (3 - 2 * t)
    return Image.fromarray((a * t + dec * (1 - t)).clip(0, 255).astype(np.uint8), 'RGBA')


def poses(im: Image.Image, lignes: int, colonnes: int, echelle: float = 1.0) -> Image.Image:
    """Découpe une planche en cases égales, aligne chaque pose sur une grille régulière (pieds en bas, centrés)."""
    d = detourer(im)
    W, H = d.size
    cases = []
    for j in range(lignes):
        for i in range(colonnes):
            c = d.crop((round(i * W / colonnes), round(j * H / lignes), round((i + 1) * W / colonnes), round((j + 1) * H / lignes)))
            bb = c.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
            cases.append(c.crop(bb) if bb else c)
    haut = max(c.height for c in cases)
    larg = max(c.width for c in cases)
    k = min((CASE_H - 6) * echelle / haut, (CASE_W - 4) / larg)
    out = Image.new('RGBA', (CASE_W * colonnes, CASE_H * lignes), (0, 0, 0, 0))
    for n, c in enumerate(cases):
        c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
        j, i = divmod(n, colonnes)
        out.alpha_composite(c, (i * CASE_W + (CASE_W - c.width) // 2, j * CASE_H + CASE_H - 3 - c.height))
    return out


def traiter(id_: str) -> Image.Image:
    im = Image.open(BRUT / f'{id_}.webp')
    if id_.startswith('sol_'):
        return raccorder(im.convert('RGB')).resize((512, 512), Image.LANCZOS)
    if id_.startswith('falaise_'):
        d = detourer(im)
        return raccorder_h(reduire(d, 768))
    if id_.startswith('perso_'):
        return poses(im, 4, 4) if id_ in HEROS else poses(im, 1, 4, ECHELLE.get(id_, 1.0))
    return reduire(recadrer(detourer(im)), 768 if id_ in BATIS else 512)


def ecrire_catalogue() -> None:
    ids = sorted(p.stem for p in SORTIE.glob('*.webp'))
    corps = ''.join(f"  '{i}',\n" for i in ids)
    CATALOGUE.write_text(
        "// Éléments peints présents dans public/monde (écrit par outils/monde/traiter.py ; un test vérifie la liste).\n"
        f"export const MONDE: ReadonlySet<string> = new Set<string>([\n{corps}]);\n", encoding='utf-8')


def main(args: list[str]) -> None:
    SORTIE.mkdir(parents=True, exist_ok=True)
    ids = args or sorted(p.stem for p in BRUT.glob('*.webp')
                         if not (SORTIE / p.name).exists() or (SORTIE / p.name).stat().st_mtime < p.stat().st_mtime)
    for id_ in ids:
        out = traiter(id_)
        out.save(SORTIE / f'{id_}.webp', 'WEBP', quality=88, method=6)
        print(f'{id_}: {out.size[0]}×{out.size[1]}')
    ecrire_catalogue()


if __name__ == '__main__':
    main(sys.argv[1:])
