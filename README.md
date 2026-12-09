# CineÒrbita · projecte isomòrfic (AEA3)

> Aplicació de cartellera de cinema feta amb **React + Express** on el mateix
> codi s'executa al **servidor** i al **navegador**: renderitzat al servidor
> (SSR), hidratació al client i millora progressiva.

![Cartellera de CineÒrbita en tema clar](docs/captura-cartellera.png)

## Índex

- [Què és CineÒrbita?](#què-és-cineòrbita)
- [Per què és isomòrfic?](#per-què-és-isomòrfic)
- [Funcionalitats](#funcionalitats)
- [Tecnologies](#tecnologies)
- [Estructura del projecte](#estructura-del-projecte)
- [Execució en local](#execució-en-local)
- [Desplegament](#desplegament)
- [Rutes i API](#rutes-i-api)
- [Com demostrar que és isomòrfic](#com-demostrar-que-és-isomòrfic)
- [Decisions tècniques](#decisions-tècniques)
- [Limitacions i properes passes](#limitacions-i-properes-passes)
- [Lliurament](#lliurament)

---

## Què és CineÒrbita?

CineÒrbita és una cartellera de cinema independent amb vuit pel·lícules, filtres
per gènere, cerca instantània, fitxes de detall, horaris de sessió, llista de
preferits i tema clar/fosc.

El més important no és el producte, sinó **com està construït**: la pàgina
s'arriba a veure completa encara que el navegador no executi JavaScript, perquè
el servidor ja envia l'HTML pintat. Quan el JavaScript es carrega, React no
torna a pintar res: **s'enganxa** a l'HTML existent i el converteix en una
interfície viva.

Això és una **aplicació isomòrfica**: el mateix codi (components, dades i
lògica) funciona als dos entorns.

---

## Per què és isomòrfic?

### 1. Codi compartit de veritat

Tot el que és comú viu a `src/shared/`:

- `App.jsx`: tots els components React (capçalera, targetes, detall, preferits…).
- `pelicules.js`: les dades i funcions pures com `filtrarPelicules()` o
  `generesDisponibles()`.

Aquests fitxers **no es dupliquen**. El script de build els empaqueta una vegada
per al navegador i una altra per al servidor:

```js
// scripts/build.mjs (resum)
await build({ entryPoints: ['src/client/index.js'], outfile: 'public/assets/app.js', ... });
await build({ entryPoints: ['src/server/index.js'], outfile: 'dist/server.js', ... });
```

### 2. El servidor pinta l'HTML

```js
// src/server/index.js (resum)
const contingut = renderToString(<App {...dades} />);

res.send(`<!doctype html>
  <html lang="ca" data-tema="${dades.tema}">
    ...
    <div id="arrel">${contingut}</div>
    <script>window.__DADES__ = ${dadesJSON};</script>
    <script type="module" src="/assets/app.js"></script>
  </html>`);
```

El servidor no envia una pàgina buida: envia el mateix DOM que veurà l'usuari,
amb el tema, els preferits i el filtre ja aplicats. També hi adjunta l'estat
inicial (`window.__DADES__`) perquè el client no hagi de tornar a demanar les
dades.

### 3. El client hidrata, no reconstrueix

```js
// src/client/index.js
const dades = window.__DADES__;
hydrateRoot(document.getElementById('arrel'), <App {...dades} />);
```

`hydrateRoot` és la clau: React reconeix l'HTML del servidor i només hi afegeix
els esdeveniments i l'estat. Si es fes servir `createRoot`, es destruiria
l'HTML i es perdria el benefici del SSR.

### 4. El mateix filtre als dos costats

```js
// src/shared/pelicules.js
export function filtrarPelicules(pelicules, { genere = 'Tots', cerca = '' } = {}) {
  // ...
}
```

El servidor l'utilitza per decidir què pinta a `/?genere=Documental`. El client
l'utilitza per filtrar mentre s'escriu al cercador, sense cap petició. Com que
és exactament la mateixa funció, el resultat inicial coincideix i la hidratació
no falla.

### 5. Millora progressiva

Els formularis de preferits tenen un `action` real:

```jsx
<form method="post" action={`/preferits/${id}`} onSubmit={...}>
```

Amb JavaScript s'intercepta l'enviament i es fa una crida `fetch`. Sense
JavaScript, el navegador fa un POST normal, el servidor desa la galeta i
redirigeix. **La funcionalitat principal no depèn del client.**

> Diagrama del flux:
>
> ```
> Petició HTTP
>    └─► Express ─► React renderToString ─► HTML + __DADES__
>                                              │
>                                     navegador rep HTML
>                                              │
>                                     hydrateRoot(<App/>)
>                                              │
>                                     interfície interactiva
> ```

---

## Funcionalitats

- **Cartellera renderitzada al servidor** amb 8 pel·lícules i les seves sessions.
- **Cerca instantània** per títol, director, sinopsi o gènere, tolerant a accents.
- **Filtres per gènere** mitjançant URL (`/?genere=Documental`), funcionen sense JS.
- **Pàgina de detall** amb sinopsi, fitxa tècnica, nota i horaris.
- **Preferits persistents** en una galeta `HttpOnly`, renderitzats pel servidor a
  `/preferits` i amb alternativa POST sense JavaScript.
- **Tema clar/fosc** desat en galeta, aplicat abans de pintar per evitar el
  parpelleig (FOUC).
- **Indicador de render** visible: passa de «Renderitzat al servidor» a
  «Hidratat al client» i ho confirma a la consola.
- **API pública** de la cartellera i endpoint de salut.
- **SEO**: títol, descripció, canonical, Open Graph i `sitemap.xml` generats al
  servidor per a cada ruta.
- **Disseny responsive** i respecte per `prefers-reduced-motion`.
- **Accessibilitat**: navegació per teclat, `aria-pressed`, `aria-current`,
  etiquetes descriptives i text alternatiu.

![Detall d'una pel·lícula en tema fosc](docs/captura-detall.png)

---

## Tecnologies

| Capa | Tecnologia | Motiu |
| --- | --- | --- |
| UI | React 18 | Components reutilitzables i hidratació real |
| Servidor | Express 4 | Rutes, API, galetes i fitxers estàtics |
| SSR | `react-dom/server` | `renderToString` per generar HTML |
| Client | `react-dom/client` | `hydrateRoot` per hidratar l'HTML |
| Build | esbuild | Empaquetat ràpid del client i del servidor |
| Estils | CSS modern | Variables, grid, `color-mix`, temes |
| Desplegament | Docker + Railway | Entorn reproduïble i domini públic |
| Tests | `node:test` | Proves de la lògica compartida |

No hi ha base de dades: el catàleg és estàtic i els preferits viuen en una
galeta. Això fa que l'aplicació sigui **stateless** i es pugui escalar o
redeployar sense perdre res.

---

## Estructura del projecte

```
AEA3/
├── src/
│   ├── shared/               # Codi compartit servidor + client
│   │   ├── App.jsx           # Components React
│   │   └── pelicules.js      # Dades i lògica pura
│   ├── server/
│   │   └── index.js          # Express, SSR, API i galetes
│   └── client/
│       └── index.js          # Punt d'entrada de la hidratació
├── public/
│   ├── estils.css            # Full d'estils (tema clar/fosc)
│   ├── favicon.svg
│   ├── robots.txt
│   └── assets/app.js         # Generat per esbuild (no versionat)
├── scripts/
│   ├── build.mjs             # Build de producció
│   └── dev.mjs               # Build en mode vigilància
├── test/
│   └── logica.test.js        # Proves de la lògica compartida
├── docs/                     # Captures per a la documentació
├── Dockerfile
├── docker-compose.yml
├── railway.json
└── package.json
```

---

## Execució en local

### Requisits

- Node.js 20 o superior.
- npm 10 o superior.

### Desenvolupament

```bash
npm install
npm run dev
```

Obre <http://localhost:3000>. El servidor es reinicia sol quan canvies el codi
del servidor, i el bundle del client es reconstrueix en segon pla.

### Producció local

```bash
npm ci
npm run build
NODE_ENV=production npm start
```

### Tests

```bash
npm test
```

Proven la normalització de textos, els filtres, les cerques, els gèneres i la
integritat de les dades.

---

## Desplegament

### Opció A: Railway (recomanada)

1. Puja el projecte a GitHub:

   ```bash
   git init
   git add .
   git commit -m "Projecte isomòrfic CineÒrbita"
   git branch -M main
   git remote add origin https://github.com/EL-TEU-USUARI/cineorbita.git
   git push -u origin main
   ```

2. Entra a [railway.app](https://railway.app) i crea un projecte nou amb
   **Deploy from GitHub repo**.
3. Tria el repositori. Railway detecta el `Dockerfile` gràcies a `railway.json`.
4. No cal configurar cap variable: Railway injecta `PORT` automàticament.
5. A **Settings → Networking**, genera un domini públic.
6. Comprova que respon `https://EL-TEU-DOMINI/api/health`.

Alternativa amb la CLI:

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

El fitxer `railway.json` ja defineix el healthcheck a `/api/health` i la
política de reinici.

### Opció B: VPS amb Docker

```bash
git clone https://github.com/EL-TEU-USUARI/cineorbita.git
cd cineorbita
docker compose up -d --build
```

L'aplicació queda a `http://IP-DEL-SERVIDOR:3000`. Per servir-la amb domini i
HTTPS, posa Nginx al davant:

```nginx
server {
    listen 80;
    server_name cineorbita.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Amb `certbot --nginx` pots activar HTTPS. El servidor ja té `trust proxy`
activat, de manera que les galetes es marquen com a `Secure` quan la petició
arriba per HTTPS.

### Opció C: qualsevol plataforma amb Docker

El `Dockerfile` és multipropòsit: funciona a Render, Fly.io, Koyeb, un VPS o
qualsevol servei que accepti imatges de contenidor. Només cal exposar el port
que injecti la plataforma mitjançant `PORT`.

---

## Rutes i API

| Mètode | Ruta | Descripció |
| --- | --- | --- |
| GET | `/` | Cartellera (SSR, filtres per `?genere=` i `?cerca=`) |
| GET | `/preferits` | Llista de preferits llegida de la galeta |
| GET | `/pelicula/:slug` | Fitxa de la pel·lícula (404 si no existeix) |
| GET | `/api/health` | Estat del servei per als healthchecks |
| GET | `/api/pelicules?genere=&cerca=` | Cartellera en JSON |
| POST | `/api/preferits/:id` | Alterna un preferit i retorna la llista |
| POST | `/api/tema` | Desa el tema (`{"tema":"fosc"}`) |
| POST | `/preferits/:id` | Alternativa sense JavaScript (redirecció 303) |
| GET | `/sitemap.xml` | Sitemap generat al servidor |

Exemples:

```bash
curl -s http://localhost:3000/api/health
curl -s "http://localhost:3000/api/pelicules?genere=Documental"
curl -s -X POST http://localhost:3000/api/preferits/3 -c galetes.txt
curl -s http://localhost:3000/preferits -b galetes.txt
```

---

## Com demostrar que és isomòrfic

Aquestes són les proves que també es poden veure al vídeo
([`GUIO-VIDEO.md`](GUIO-VIDEO.md)):

1. **Veure el codi font**: obre `view-source:http://localhost:3000/`. Dins de
   `<div id="arrel">` ja hi ha totes les targetes, i hi apareix
   `window.__DADES__` amb l'estat inicial.
2. **Desactivar JavaScript** (DevTools → `Ctrl+Shift+P` → *Disable JavaScript*,
   recarrega). La pàgina continua navegable: filtres per gènere, fitxes de
   detall i fins i tot preferits mitjançant el formulari POST.
3. **Reactivar JavaScript**. L'indicador passa a «Hidratat al client», la
   consola mostra el missatge de hidratació i la cerca i el cor funcionen a
   l'instant, sense recarregar.
4. **Inspeccionar la xarxa**: el primer document ja conté el contingut; el
   bundle només aporta la interactivitat.

---

## Decisions tècniques

- **SSR explícit en lloc d'un framework opiniatiu.** Amb `renderToString` i
  `hydrateRoot` es veu exactament què fa el servidor i què fa el client, que és
  l'objectiu d'aquesta AEA.
- **Un sol build amb esbuild.** Menys dependències que un entorn amb bundler i
  servidor de desenvolupament separats, i el mateix codi compartit per als dos
  entorns.
- **Galetes en lloc de base de dades.** El catàleg és estàtic; els preferits i
  el tema són preferències del navegador. Així el desplegament és stateless i
  no necessita volums persistents.
- **Galetes `HttpOnly` + `SameSite=Lax` + `Secure` sota HTTPS.** El client no
  llegeix mai el valor directament: sempre passa per l'API.
- **Escapat del JSON inicial.** Es substitueix `<` per `\u003c` per evitar que
  les dades puguin tancar l'etiqueta `<script>`.
- **SEO des del servidor.** Cada ruta genera el seu `<title>`, descripció,
  canonical i Open Graph; no depèn de JavaScript.
- **Cap framework CSS.** Variables CSS i grid per mantenir el pes baix i els
  temes senzills.

---

## Limitacions i properes passes

- El catàleg és estàtic: la següent passa natural seria un CMS o una base de
  dades (PostgreSQL a Railway) amb càrrega a la mateixa capa de dades.
- Els preferits viuen al navegador. Amb usuaris registrats es mourrien a la
  base de dades i s'associarien al compte.
- Es podrien afegir sessions en directe, compra d'entrades i un panell
  d'administració.
- Es podria afegir una suite E2E amb Playwright i desplegament automàtic amb
  GitHub Actions.

---

## Lliurament

- **Repositori:** `https://github.com/EL-TEU-USUARI/cineorbita` *(substituir)*
- **Aplicació en producció:** `https://EL-TEU-DOMINI` *(substituir)*
- **Vídeo / screencast:** [`GUIO-VIDEO.md`](GUIO-VIDEO.md) *(afegir l'enllaç)*
- **Autor/a:** *(el teu nom)*
- **Assignatura:** Desenvolupament web modern · AEA3

---

Projecte acadèmic fet íntegrament en català. Les dades de les pel·lícules són
fictícies i s'utilitzen només com a demostració.
