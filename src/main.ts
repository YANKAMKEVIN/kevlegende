// Point d'entrée du navigateur.
import './ui/styles.css';
import { App } from './app/app';
import { exposerCrochet } from './app/crochet';
import { initNatif } from './native/natif';
import { installerHabillage } from './ui/lueur/habillage';

const racine = document.getElementById('app');
if (!racine) throw new Error('#app introuvable');
installerHabillage();
const app = new App(racine);
exposerCrochet(app);
initNatif(app);
app.demarrer();
