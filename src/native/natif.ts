/**
 * Appli Android (Capacitor) : bouton retour du téléphone et mise en arrière-plan.
 *
 * Dans le navigateur, rien ne change. Dans l'appli, le bouton retour suit backAction()
 * au lieu de fermer le jeu en pleine aventure, et passer derrière sauvegarde la partie.
 */
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import type { App } from '../app/app';
import { backAction } from './back';
import { VERSION } from './version';

/** Vrai dans l'appli Android. */
export const isNative = (): boolean => Capacitor.isNativePlatform();

const visible = (sel: string): boolean => {
  const el = document.querySelector<HTMLElement>(sel);
  return !!el && !el.classList.contains('cache') && el.offsetParent !== null;
};

/** Branche le bouton retour et la mise en arrière-plan (sans effet dans le navigateur). */
export function initNatif(app: App): void {
  if (!isNative()) return;
  document.documentElement.classList.add('natif');
  // Retour et arrière-plan : événements « kevretour » / « kevpause » / « kevreprise » envoyés au document
  // par MainActivity. Les écouteurs du plugin App peuvent être effacés par Capacitor au démarrage de la page.
  document.addEventListener('kevretour', () => {
    const titre = document.querySelector('.titre-actions');
    const a = backAction({
      ecran: app.ecran,
      sousMenuTitre: !!titre && ![...titre.querySelectorAll('button')].some((b) => b.textContent === 'Nouvelle partie'),
      transition: visible('.carton') || !!document.querySelector('.fondu.noir'),
      mode: app.j?.mode ?? null,
      attente: app.j?.attente?.type ?? null,
    });
    console.info(`KEVLEGENDE retour : ${a}`);
    if (a === 'menu' || a === 'b') app.ctl.bouton(a);
    else if (a === 'exit') void CapApp.exitApp();
  });
  // « pause » arrive dès que l'activité passe derrière (bouton accueil, appel).
  document.addEventListener('kevpause', () => {
    app.ctl.toutRelacher();
    app.autoSauver();
  });
  console.info(`KEVLEGENDE natif prêt v${VERSION}`);
}
