// Point d'entrée du navigateur.
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/nunito/500.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import './ui/styles.css';
import { App } from './app/app';
import { exposerCrochet } from './app/crochet';
import { initNatif } from './native/natif';

const racine = document.getElementById('app');
if (!racine) throw new Error('#app introuvable');
const app = new App(racine);
exposerCrochet(app);
initNatif(app);
app.demarrer();
