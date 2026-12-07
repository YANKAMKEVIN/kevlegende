// Fiche Google Play versionnée : règles de la Play Console et fiche réelle du dépôt.
import { describe, expect, it } from 'vitest';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dimensions, longueur, verifierFiche, verifierImage } from '../../mobile/play-fiche.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;
const FICHE = join(ROOT, 'fastlane/metadata/android');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const [ma = 0, mi = 0, pa = 0] = String(pkg.version).split(/[.-]/).map(Number);
const versionCode = ma * 10000 + mi * 100 + pa; // même calcul que android/app/build.gradle

/** En-tête PNG minimal. @param {number} w @param {number} h @param {number} type 2 = RGB, 6 = RGBA */
function png(w: number, h: number, type = 6): Buffer {
  const b = Buffer.alloc(33);
  b.writeUInt32BE(0x89504e47, 0); b.write('\r\n\x1a\n', 4, 'latin1');
  b.writeUInt32BE(13, 8); b.write('IHDR', 12, 'ascii');
  b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); b[24] = 8; b[25] = type;
  return b;
}
/** En-tête JPEG minimal (APP0 puis SOF0). */
function jpeg(w: number, h: number): Buffer {
  const b = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 11, 8, 0, 0, 0, 0, 3, 0, 0, 0]);
  b.writeUInt16BE(h, 13); b.writeUInt16BE(w, 15);
  return b;
}
function copie(): string {
  const d = mkdtempSync(join(tmpdir(), 'fiche-'));
  cpSync(FICHE, d, { recursive: true });
  return d;
}

describe('fiche Google Play', () => {
  it('la fiche du dépôt passe les règles de la Play Console pour la version en cours', () => {
    const { erreurs } = verifierFiche(FICHE, versionCode);
    expect(erreurs).toEqual([]);
  });

  it('compte les caractères comme Google (texte rogné, un emoji = 1)', () => {
    expect(longueur('  Fanal ★ \n')).toBe(7);
    expect(longueur('🔥🔥')).toBe(2);
  });

  it('lit les dimensions des PNG et des JPEG', () => {
    expect(dimensions(png(512, 512))).toEqual({ format: 'png', w: 512, h: 512, alpha: true });
    expect(dimensions(png(1024, 500, 2))).toEqual({ format: 'png', w: 1024, h: 500, alpha: false });
    expect(dimensions(jpeg(1080, 1920))).toEqual({ format: 'jpeg', w: 1080, h: 1920, alpha: false });
    expect(dimensions(Buffer.from('GIF89a'))).toBeNull();
  });

  it('refuse les images hors format', () => {
    expect(verifierImage('icon', png(512, 512))).toBeNull();
    expect(verifierImage('icon', png(500, 500))).toMatch(/512/);
    expect(verifierImage('icon', jpeg(512, 512))).toMatch(/PNG/);
    expect(verifierImage('featureGraphic', jpeg(1024, 500))).toBeNull();
    expect(verifierImage('featureGraphic', png(1024, 500, 6))).toMatch(/transparence/);
    expect(verifierImage('screenshot', png(1080, 1920))).toBeNull();
    expect(verifierImage('screenshot', png(1080, 2400))).toMatch(/deux fois/); // capture brute d'un Pixel 7
    expect(verifierImage('screenshot', png(200, 400))).toMatch(/320/);
  });

  it('signale un titre trop long, une note de version mal nommée et une capture seule', () => {
    const d = copie();
    writeFileSync(join(d, 'fr-FR/title.txt'), 'Un titre beaucoup trop long pour Google Play');
    writeFileSync(join(d, 'fr-FR/changelogs/v1.txt'), 'note');
    // Une seule capture : on vide le dossier des vraies captures avant d'en poser une.
    rmSync(join(d, 'fr-FR/images/phoneScreenshots'), { recursive: true, force: true });
    mkdirSync(join(d, 'fr-FR/images/phoneScreenshots'));
    cpSync(join(d, 'fr-FR/images/icon.png'), join(d, 'fr-FR/images/phoneScreenshots/1.png'));
    const { erreurs } = verifierFiche(d);
    expect(erreurs.join('\n')).toMatch(/title\.txt : \d+ caractères pour 30/);
    expect(erreurs.join('\n')).toMatch(/v1\.txt : nommer/);
    expect(erreurs.join('\n')).toMatch(/2 captures/);
  });

  it('se rabat sur default.txt quand la note de la version manque', () => {
    const { erreurs, avertissements } = verifierFiche(FICHE, 999999);
    expect(erreurs).toEqual([]);
    expect(avertissements.join('\n')).toMatch(/default\.txt sera utilisé/);
  });
});
