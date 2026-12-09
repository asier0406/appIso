import express from 'express';
import compression from 'compression';
import { renderToString } from 'react-dom/server';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { App } from '../shared/App.jsx';
import {
  PELICULES,
  filtrarPelicules,
  generesDisponibles,
  obtenirPelicula,
} from '../shared/pelicules.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARREL = path.resolve(__dirname, '..');
const CARPETA_PUBLICA = path.join(ARREL, 'public');
const PORT = Number(process.env.PORT || 3000);
const ES_PRODUCCIO = process.env.NODE_ENV === 'production';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(compression());
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

app.use(
  express.static(CARPETA_PUBLICA, {
    maxAge: ES_PRODUCCIO ? '1h' : 0,
    etag: true,
  })
);

/* ------------------------------------------------------------------ */
/* Utilitats de galetes i render                                       */
/* ------------------------------------------------------------------ */

function llegirCookies(req) {
  const raw = req.headers.cookie || '';
  const cookies = {};

  for (const part of raw.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;

    const clau = part.slice(0, index).trim();
    let valor = part.slice(index + 1).trim();

    try {
      valor = decodeURIComponent(valor);
    } catch {
      /* es manté el valor original si no es pot descodificar */
    }

    if (clau) cookies[clau] = valor;
  }

  return cookies;
}

const IDS_VALIDS = new Set(PELICULES.map((pelicula) => pelicula.id));

function llegirPreferits(req) {
  const cookies = llegirCookies(req);
  const ids = (cookies.preferits || '')
    .split(',')
    .map((id) => id.trim())
    .filter((id) => IDS_VALIDS.has(id));

  return [...new Set(ids)];
}

function desarPreferits(req, res, ids) {
  res.cookie('preferits', ids.join(','), {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure,
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 365,
  });
}

function escaparHTML(text = '') {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function normalitzarGenere(valor) {
  const generes = generesDisponibles();
  return typeof valor === 'string' && generes.includes(valor) ? valor : 'Tots';
}

function normalitzarCerca(valor) {
  return typeof valor === 'string' ? valor.slice(0, 80) : '';
}

function construirDades(req, ruta) {
  const cookies = llegirCookies(req);

  return {
    ruta,
    tema: cookies.tema === 'fosc' ? 'fosc' : 'clar',
    preferits: llegirPreferits(req),
    genere: normalitzarGenere(req.query.genere),
    cerca: normalitzarCerca(req.query.cerca),
    pelicules: PELICULES,
    generes: generesDisponibles(),
    horaServidorText: new Intl.DateTimeFormat('ca-ES', {
      dateStyle: 'long',
      timeStyle: 'medium',
      timeZone: 'Europe/Madrid',
    }).format(new Date()),
  };
}

function metadades(ruta) {
  if (ruta.tipus === 'detall') {
    const pelicula = obtenirPelicula(ruta.slug);
    if (pelicula) {
      return {
        titol: `${pelicula.titol} (${pelicula.any}) · CineÒrbita`,
        descripcio: pelicula.sinopsi,
      };
    }
  }

  if (ruta.tipus === 'preferits') {
    return {
      titol: 'Els meus preferits · CineÒrbita',
      descripcio:
        'La teva llista personal de pel·lícules desades a CineÒrbita, renderitzada al servidor.',
    };
  }

  if (ruta.tipus === 'noTrobat') {
    return {
      titol: 'Pàgina no trobada · CineÒrbita',
      descripcio: 'La pàgina que busques no forma part de la cartellera de CineÒrbita.',
    };
  }

  if (ruta.tipus === 'error') {
    return {
      titol: 'Error del servidor · CineÒrbita',
      descripcio: 'Hi ha hagut un error inesperat al servidor de CineÒrbita.',
    };
  }

  return {
    titol: 'CineÒrbita · Cartellera isomòrfica',
    descripcio:
      'Cartellera de cinema independent amb renderitzat al servidor i hidratació al navegador. Un projecte isomòrfic fet amb React, Express i esbuild.',
  };
}

function paginaHTML(dades, contingut, req) {
  const { titol, descripcio } = metadades(dades.ruta);
  const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;

  // Evitem que el JSON pugui tancar l'etiqueta <script>.
  const dadesJSON = JSON.stringify(dades)
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');

  return `<!doctype html>
<html lang="ca" data-tema="${dades.tema}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escaparHTML(titol)}</title>
    <meta name="description" content="${escaparHTML(descripcio)}" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" content="${dades.tema === 'fosc' ? '#0d0c14' : '#f6f1e7'}" />
    <link rel="canonical" href="${escaparHTML(url)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="CineÒrbita" />
    <meta property="og:title" content="${escaparHTML(titol)}" />
    <meta property="og:description" content="${escaparHTML(descripcio)}" />
    <meta property="og:url" content="${escaparHTML(url)}" />
    <meta property="og:locale" content="ca_ES" />

    <link rel="stylesheet" href="/estils.css" />
    <script>window.__DADES__ = ${dadesJSON};</script>
    <script type="module" src="/assets/app.js"></script>
  </head>
  <body>
    <div id="arrel">${contingut}</div>
    <noscript>
      <div class="avis-noscript">
        El contingut d'aquesta pàgina s'ha generat al servidor i és totalment
        navegable sense JavaScript. Per fer cerques en directe, canviar de tema o
        desar preferits cal activar-lo.
      </div>
    </noscript>
  </body>
</html>`;
}

function renderitzar(req, res, ruta, { status = 200 } = {}) {
  const dades = construirDades(req, ruta);
  const contingut = renderToString(<App {...dades} />);

  res
    .status(status)
    .set('Cache-Control', 'no-store')
    .type('html')
    .send(paginaHTML(dades, contingut, req));
}

/* ------------------------------------------------------------------ */
/* Pàgines                                                             */
/* ------------------------------------------------------------------ */

app.get('/', (req, res) => {
  renderitzar(req, res, { tipus: 'inici' });
});

app.get('/preferits', (req, res) => {
  renderitzar(req, res, { tipus: 'preferits' });
});

app.get('/pelicula/:slug', (req, res) => {
  const pelicula = obtenirPelicula(req.params.slug);

  if (!pelicula) {
    renderitzar(req, res, { tipus: 'noTrobat' }, { status: 404 });
    return;
  }

  renderitzar(req, res, { tipus: 'detall', slug: pelicula.slug });
});

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

app.get('/sitemap.xml', (req, res) => {
  const base = `${req.protocol}://${req.get('host')}`;
  const rutes = [
    '/',
    '/preferits',
    ...PELICULES.map((pelicula) => `/pelicula/${pelicula.slug}`),
  ];

  const urls = rutes
    .map(
      (ruta) =>
        `  <url><loc>${escaparHTML(base + ruta)}</loc><changefreq>weekly</changefreq></url>`
    )
    .join('\n');

  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
    );
});

app.get('/api/health', (req, res) => {
  res.json({
    estat: 'ok',
    servei: 'cineorbita',
    entorn: ES_PRODUCCIO ? 'produccio' : 'desenvolupament',
    uptime: Math.round(process.uptime()),
    hora: new Date().toISOString(),
  });
});

app.get('/api/pelicules', (req, res) => {
  const genere = normalitzarGenere(req.query.genere);
  const cerca = normalitzarCerca(req.query.cerca);
  const resultats = filtrarPelicules(PELICULES, { genere, cerca });

  res.json({
    total: PELICULES.length,
    filtres: { genere, cerca },
    resultats,
  });
});

app.post('/api/preferits/:id', (req, res) => {
  const id = String(req.params.id);

  if (!IDS_VALIDS.has(id)) {
    res.status(404).json({ error: 'Pel·lícula no trobada' });
    return;
  }

  const preferits = llegirPreferits(req);
  const index = preferits.indexOf(id);

  if (index >= 0) {
    preferits.splice(index, 1);
  } else {
    preferits.push(id);
  }

  desarPreferits(req, res, preferits);

  res.json({
    preferits,
    favorit: preferits.includes(id),
  });
});

app.post('/api/tema', (req, res) => {
  const tema = req.body && req.body.tema === 'fosc' ? 'fosc' : 'clar';

  res.cookie('tema', tema, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure,
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 365,
  });

  res.json({ tema });
});

/* ------------------------------------------------------------------ */
/* Fallback sense JavaScript per als preferits                         */
/* ------------------------------------------------------------------ */

function rutaSegura(valor) {
  return typeof valor === 'string' && valor.startsWith('/') && !valor.startsWith('//')
    ? valor
    : '/';
}

app.post('/preferits/:id', (req, res) => {
  const id = String(req.params.id);

  if (!IDS_VALIDS.has(id)) {
    res.redirect('/');
    return;
  }

  const preferits = llegirPreferits(req);
  const index = preferits.indexOf(id);

  if (index >= 0) {
    preferits.splice(index, 1);
  } else {
    preferits.push(id);
  }

  desarPreferits(req, res, preferits);
  res.redirect(303, rutaSegura(req.body.tornar));
});

/* ------------------------------------------------------------------ */
/* 404 i errors                                                        */
/* ------------------------------------------------------------------ */

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({ error: 'Ruta no trobada' });
    return;
  }

  renderitzar(req, res, { tipus: 'noTrobat' }, { status: 404 });
});

app.use((error, req, res, next) => {
  console.error('[error]', error);

  if (res.headersSent) {
    next(error);
    return;
  }

  try {
    renderitzar(req, res, { tipus: 'error' }, { status: 500 });
  } catch {
    res.status(500).type('text').send('Error intern del servidor');
  }
});

/* ------------------------------------------------------------------ */
/* Encesa                                                              */
/* ------------------------------------------------------------------ */

const servidor = app.listen(PORT, () => {
  console.log(`[cineorbita] Servidor en marxa a http://localhost:${PORT}`);
  console.log(`[cineorbita] Entorn: ${ES_PRODUCCIO ? 'producció' : 'desenvolupament'}`);
});

for (const senyal of ['SIGINT', 'SIGTERM']) {
  process.on(senyal, () => {
    console.log(`\n[cineorbita] ${senyal} rebut. Tancant el servidor…`);
    servidor.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
