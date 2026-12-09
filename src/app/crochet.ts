// Crochet de test (Playwright) : lecture de l'état et raccourcis pour les parcours automatisés.
import { Bot } from '../bot/bot';
import { AVENTURE } from '../bot/walkthrough';
import { lancerEvenement } from '../core/story/runner';
import type { BackAction } from '../native/back';
import { actionRetour } from '../native/natif';
import type { App } from './app';

export interface Crochet {
  etat: () => { ecran: string; mode: string | null; attente: string | null; carte: string | null; x: number; y: number; acte: number; niveau: number; flags: string[] };
  app: App;
  /** Joue la suite de l'aventure avec le bot (directement dans le moteur), puis rend la main à l'interface. */
  /** Lance un événement scripté (comme si le joueur parlait à quelqu'un). */
  evenement: (id: string) => void;
  /** Étapes `depuis` (incluse) à `etapes` (exclue) de l'aventure ; par défaut, tout depuis le début. */
  bot: (etapes?: number, depuis?: number) => { etapes: number; combats: number; fini: boolean };
  /** Nombre d'étapes de l'aventure du bot. */
  etapesBot: number;
  /** Ce que ferait le bouton retour du téléphone ici (l'appli Android suit la même décision). */
  retour: () => BackAction;
}

declare global {
  interface Window {
    __kevlegende?: Crochet;
  }
}

export function exposerCrochet(app: App): void {
  window.__kevlegende = {
    app,
    etat: () => {
      const j = app.j;
      return {
        ecran: app.ecran,
        mode: j?.mode ?? null,
        attente: j?.attente?.type ?? null,
        carte: j?.p.carte ?? null,
        x: j?.p.x ?? -1,
        y: j?.p.y ?? -1,
        acte: j?.p.acte ?? 0,
        niveau: j ? Math.max(...j.p.equipe.map((h) => h.niveau)) : 0,
        flags: j ? Object.keys(j.p.flags).filter((k) => j.p.flags[k]) : [],
      };
    },
    evenement: (id) => lancerEvenement(app.jeu(), id),
    retour: () => actionRetour(app),
    etapesBot: AVENTURE.length,
    bot: (etapes = AVENTURE.length, depuis = 0) => {
      const j = app.jeu();
      const journal = new Bot(j).jouer(AVENTURE.slice(depuis, etapes));
      return { etapes: journal.etapes, combats: journal.combats, fini: journal.fini };
    },
  };
}
