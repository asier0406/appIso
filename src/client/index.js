import { hydrateRoot } from 'react-dom/client';
import { App } from '../shared/App.jsx';

const dades = window.__DADES__;
const arrel = document.getElementById('arrel');

if (dades && arrel) {
  hydrateRoot(arrel, <App {...dades} />);
} else {
  console.error('[CineÒrbita] No s\'han trobat les dades inicials per hidratar.');
}
