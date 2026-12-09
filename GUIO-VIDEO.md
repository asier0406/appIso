# Guió del vídeo / screencast

Guió pensat per a un vídeo d'entre **4 i 6 minuts** que demostri el
funcionament del projecte isomòrfic i el desplegament. No cal llegir-lo
literalment: serveix de guia per no deixar-se cap prova important.

---

## Preparació (abans de gravar)

- [ ] Tenir el projecte a GitHub i desplegat a Railway (o al VPS).
- [ ] Arrencar-lo en local:

  ```powershell
  npm run build
  $env:NODE_ENV = 'production'
  $env:PORT = '3000'
  npm start
  ```

  ```bash
  # macOS / Linux
  npm run build
  NODE_ENV=production PORT=3000 npm start
  ```

- [ ] Obrir <http://localhost:3000> i <https://EL-TEU-DOMINI> en dues pestanyes.
- [ ] Obrir el projecte a l'editor (VS Code) amb aquests fitxers a mà:
  `src/shared/App.jsx`, `src/shared/pelicules.js`, `src/server/index.js`,
  `src/client/index.js`.
- [ ] Obrir una terminal a la carpeta del projecte.
- [ ] Tancar pestanyes i notificacions que no calguin.
- [ ] Gravar a 1080p, amb el zoom del navegador al 100 % i el text llegible.
- [ ] Comprovar que el micròfon sona bé i que no hi ha dades personals visibles.

> Consell: grava primer la part de codi i desplegament, i deixa la demostració
> interactiva per al final. Així, si has de repetir una part, no perds tota la
> feina.

---

## 0:00 – 0:25 · Presentació

**A la pantalla:** la cartellera en local, tema clar.

**Què dir:**

> «Hola, sóc [NOM] i us presento CineÒrbita, el meu projecte isomòrfic per a
> l'AEA3. És una cartellera de cinema feta amb React i Express on el mateix codi
> s'executa al servidor i al navegador. Al servidor es genera l'HTML i al
> navegador React hidrata aquest HTML per fer-lo interactiu.»

**Què ha de sortir:** la pàgina completa, amb les 8 pel·lícules, el cercador i
els filtres.

---

## 0:25 – 1:10 · Prova 1: el servidor ja pinta l'HTML

**Accions:**

1. Obre una pestanya nova i escriu `view-source:http://localhost:3000/`.
2. Ensenya que dins de `<div id="arrel">` ja hi ha les targetes.
3. Ensenya la línia `window.__DADES__ = {...}`.
4. Torna a la pàgina normal.
5. Obre DevTools (`F12`) → `Ctrl+Shift+P` → escriu **Disable JavaScript** →
   Enter → recarrega (`Ctrl+R`).

**Què dir:**

> «Mirem el codi font: l'HTML ja arriba pintat pel servidor, no és una pàgina
> buida. Aquí veiem les targetes i l'estat inicial amb `window.__DADES__`.
> Ara desactivo JavaScript i recarrego. La pàgina continua funcionant: puc
> navegar, filtrar per gènere i veure fitxes, perquè tot això ja ve del
> servidor.»

**Prova extra (molt recomanada):**

- Amb JavaScript desactivat, clica un gènere, per exemple **Documental**.
- Entra a la fitxa de **Rutes de sal**.
- Torna enrere i marca una pel·lícula amb el cor: el formulari fa un POST real,
  el servidor desa la galeta i redirigeix. La pàgina de preferits es pinta amb
  aquesta pel·lícula.

> «Fins i tot els preferits funcionen sense JavaScript gràcies al formulari
> POST amb millora progressiva.»

---

## 1:10 – 2:10 · Prova 2: la hidratació

**Accions:**

1. Torna a DevTools → `Ctrl+Shift+P` → **Enable JavaScript**.
2. Recarrega.
3. Ensenya la consola: apareix el missatge de CineÒrbita.
4. Ensenya com l'indicador del heroi passa a **«Hidratat al client»**.
5. Escriu al cercador, per exemple `faroner`: la graella es filtra a l'instant.

**Què dir:**

> «Ara torno a activar JavaScript i recarrego. A la consola veiem que la
> hidratació s'ha completat: React ha reconegut l'HTML del servidor i n'ha pres
> el control. L'indicador també canvia de "Renderitzat al servidor" a "Hidratat
> al client". La cerca funciona en directe perquè el mateix mòdul compartit
> s'executa ara al navegador.»

**Què ha de sortir:**

- Missatge de consola: `[CineÒrbita] Hidratació completada...`
- El text del badge canvia.
- En escriure `faroner`, queda només **L'últim faroner**.

---

## 2:10 – 3:00 · Interactivitat i persistència

**Accions (en aquest ordre):**

1. Neteja la cerca.
2. Marca dues pel·lícules amb el cor. Ensenya que el comptador **Preferits**
   puja immediatament.
3. Recarrega la pàgina: els cors segueixen actius i el comptador es manté.
4. Ves a **Preferits**: el servidor renderitza la llista des de la galeta.
5. Treu una pel·lícula i torna a la cartellera.
6. Canvia el tema a **Fosc**. Recarrega: el tema es manté i no hi ha
   parpelleig.
7. Obre les eines de dispositiu (`Ctrl+Shift+M`) i ensenya la versió mòbil.

**Què dir:**

> «Els preferits es desen en una galeta HttpOnly i el servidor els llegeix a
> cada visita, per això sobreviuen a la recàrrega. El tema també es desa en una
> galeta i s'aplica abans de pintar, evitant el flaix blanc. El disseny és
> responsive i també funciona en mòbil.»

---

## 3:00 – 3:40 · Fitxa de detall i API

**Accions:**

1. Entra a **La ciutat dels miralls**.
2. Ensenya sinopsi, fitxa, nota i horaris.
3. Obre una pestanya amb
   `http://localhost:3000/api/pelicules?genere=Documental`.
4. Obre `http://localhost:3000/api/health`.

**Què dir:**

> «La fitxa també es genera al servidor, amb el títol i l'Open Graph
> personalitzats per al SEO. A més, la mateixa capa de dades alimenta una API
> JSON: aquí veiem el filtre per gènere i l'endpoint de salut que utilitza
> Railway.»

---

## 3:40 – 4:30 · Arquitectura del codi

**A la pantalla:** l'editor amb els fitxers oberts.

**Què dir i ensenyar:**

1. `src/shared/App.jsx`:
   > «Tots els components són compartits. No hi ha dues versions de la
   > interfície.»
2. `src/shared/pelicules.js`, funció `filtrarPelicules`:
   > «La mateixa funció de filtratge s'executa al servidor i al navegador.»
3. `src/server/index.js`, línia `renderToString(<App ... />)`:
   > «El servidor converteix React en HTML i hi incrusta l'estat inicial.»
4. `src/client/index.js`, línia `hydrateRoot(...)`:
   > «El client no torna a crear el DOM: hidrata l'HTML que ja existeix.»
5. `scripts/build.mjs`:
   > «Un sol build genera el bundle del navegador i el del servidor a partir del
   > mateix codi compartit.»

---

## 4:30 – 5:10 · Desplegament

**Accions:**

1. Obre el repositori de GitHub i ensenya el `Dockerfile` i `railway.json`.
2. Obre la URL pública de Railway.
3. Repeteix una acció ràpida (per exemple, canviar el tema o filtrar) per
   demostrar que la versió desplegada és la mateixa.
4. Obre `https://EL-TEU-DOMINI/api/health`.

**Què dir:**

> «El projecte està desplegat a Railway amb el Dockerfile inclòs. Railway
> injecta el port, el healthcheck apunta a `/api/health` i el domini té HTTPS.
> La versió pública es comporta exactament igual que la local perquè és la
> mateixa imatge.»

---

## 5:10 – 5:30 · Tancament

**Què dir:**

> «En resum: CineÒrbita demostra una aplicació isomòrfica real, amb SSR,
> hidratació, codi compartit, millora progressiva i desplegament en producció.
> El codi font és al repositori [URL] i l'aplicació funciona a [URL]. Gràcies
> per mirar-lo.»

---

## Checklist del que ha de quedar demostrat

- [ ] La pàgina es veu completa amb JavaScript desactivat.
- [ ] El codi font conté l'HTML dins de `#arrel` i `window.__DADES__`.
- [ ] La consola confirma la hidratació.
- [ ] El badge canvia de «servidor» a «client».
- [ ] La cerca filtra en directe.
- [ ] Els preferits persisteixen després de recarregar.
- [ ] El tema persisteix i no parpelleja.
- [ ] La fitxa de detall i l'API JSON funcionen.
- [ ] S'expliquen `renderToString` i `hydrateRoot`.
- [ ] Es mostra la URL pública de Railway i `/api/health`.
- [ ] Es mostra el repositori de GitHub.

---

## Si alguna cosa falla durant la gravació

- **El port 3000 està ocupat:** arrenca amb `PORT=3001` (PowerShell:
  `$env:PORT = '3001'`).
- **La consola no mostra el missatge:** comprova que el filtre de nivell no
  amaga `Info`; el log és informatiu, no un error.
- **No es veu el canvi de tema:** comprova que les galetes estiguin permeses i
  recarrega.
- **La versió de Railway no respon:** revisa els logs del servei i el
  healthcheck `/api/health`; el primer desplegament pot trigar un parell de
  minuts.
- **Vols saltar-te el screencast:** l'enunciat permet enviar directament
  l'enllaç públic del projecte, però el vídeo demostra molt millor el caràcter
  isomòrfic.
