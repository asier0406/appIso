import React, { useEffect, useMemo, useState } from 'react';
import {
  filtrarPelicules,
  obtenirPelicula,
} from './pelicules.js';

/* ------------------------------------------------------------------ */
/* Peces compartides                                                   */
/* ------------------------------------------------------------------ */

function Cartell({ pelicula, gran = false }) {
  return (
    <div
      className={'cartell' + (gran ? ' cartell--gran' : '')}
      style={{ '--c1': pelicula.colors[0], '--c2': pelicula.colors[1] }}
      aria-hidden="true"
    >
      <span className="cartell__etiqueta">{pelicula.generes[0]}</span>
      <span className="cartell__titol">{pelicula.titol}</span>
      <span className="cartell__peu">
        {pelicula.any} · {pelicula.durada} min
      </span>
    </div>
  );
}

function BotoFavorit({ id, esFavorit, onToggle, tornar }) {
  return (
    <form
      className="forma-favorit"
      method="post"
      action={`/preferits/${id}`}
      onSubmit={(esdeveniment) => {
        esdeveniment.preventDefault();
        onToggle(id);
      }}
    >
      <input type="hidden" name="tornar" value={tornar} />
      <button
        type="submit"
        className={'favorit' + (esFavorit ? ' favorit--actiu' : '')}
        aria-pressed={esFavorit}
        aria-label={esFavorit ? 'Treure dels preferits' : 'Afegir als preferits'}
        title={esFavorit ? 'Treure dels preferits' : 'Afegir als preferits'}
      >
        <span aria-hidden="true">{esFavorit ? '♥' : '♡'}</span>
      </button>
    </form>
  );
}

function TargetaPelicula({ pelicula, esFavorit, onToggle, tornar }) {
  return (
    <article className="targeta">
      <a
        className="targeta__enllac-cartell"
        href={`/pelicula/${pelicula.slug}`}
        aria-label={`Veure la fitxa de ${pelicula.titol}`}
      >
        <Cartell pelicula={pelicula} />
      </a>

      <div className="targeta__cos">
        <div className="targeta__capcalera">
          <h3 className="targeta__titol">
            <a href={`/pelicula/${pelicula.slug}`}>{pelicula.titol}</a>
          </h3>
          <BotoFavorit
            id={pelicula.id}
            esFavorit={esFavorit}
            onToggle={onToggle}
            tornar={tornar}
          />
        </div>

        <p className="targeta__meta">
          {pelicula.director} · {pelicula.durada} min ·{' '}
          <span className="targeta__classificacio">+{pelicula.classificacio}</span>
        </p>

        <p className="targeta__sinopsi">{pelicula.sinopsi}</p>

        <div className="targeta__peu">
          <span className="nota" title={`Nota ${pelicula.nota} sobre 10`}>
            <span aria-hidden="true">★</span> {pelicula.nota.toFixed(1).replace('.', ',')}
          </span>
          <span className="targeta__genere">{pelicula.generes.join(' · ')}</span>
        </div>

        <ul className="sessions" aria-label="Sessions disponibles">
          {pelicula.sessions.slice(0, 3).map((sessio) => (
            <li key={`${pelicula.id}-${sessio.hora}-${sessio.sala}`}>
              <span className="sessions__hora">{sessio.hora}</span>
              <span className="sessions__sala">
                {sessio.sala} · {sessio.format}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function MissatgeBuit({ titol, text, accio }) {
  return (
    <div className="buit">
      <span className="buit__icona" aria-hidden="true">
        ✦
      </span>
      <h2>{titol}</h2>
      <p>{text}</p>
      <a className="boto" href={accio.href}>
        {accio.text}
      </a>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pàgines                                                             */
/* ------------------------------------------------------------------ */

function Inici({
  pelicules,
  generes,
  genere,
  cerca,
  setCerca,
  preferits,
  alternarFavorit,
  tornar,
  hidratat,
}) {
  const visibles = useMemo(
    () => filtrarPelicules(pelicules, { genere, cerca }),
    [pelicules, genere, cerca]
  );

  return (
    <>
      <section className="heroi">
        <p className="heroi__kicker">Cartellera · Temporada 2026</p>
        <h1>
          El cinema que <em>es pensa</em> dues vegades.
        </h1>
        <p className="heroi__text">
          CineÒrbita programa cinema independent en versió original i veu
          catalana. Aquesta pàgina es renderitza al servidor i s&apos;hidrata al
          navegador: el mateix codi React funciona als dos costats.
        </p>

        <div className="heroi__dades">
          <span>
            <strong>{pelicules.length}</strong> pel·lícules
          </span>
          <span>
            <strong>{generes.length - 1}</strong> gèneres
          </span>
          <span className="pastilla-estat" data-estat={hidratat ? 'client' : 'servidor'}>
            <span className="pastilla-estat__punt" aria-hidden="true" />
            {hidratat ? 'Hidratat al client' : 'Renderitzat al servidor'}
          </span>
        </div>
      </section>

      <section className="cartellera" aria-labelledby="titol-cartellera">
        <div className="cartellera__capcalera">
          <h2 id="titol-cartellera">En cartell</h2>
          <p className="cartellera__recompte" aria-live="polite">
            {visibles.length} de {pelicules.length} pel·lícules
            {genere !== 'Tots' ? ` · gènere: ${genere}` : ''}
          </p>
        </div>

        <div className="controls">
          <label className="cerca">
            <span className="cerca__icona" aria-hidden="true">
              ⌕
            </span>
            <span className="sr-only">Cercar a la cartellera</span>
            <input
              type="search"
              value={cerca}
              onChange={(esdeveniment) => setCerca(esdeveniment.target.value)}
              placeholder="Cerca per títol, director o sinopsi…"
              autoComplete="off"
            />
            {cerca ? (
              <button
                type="button"
                className="cerca__neteja"
                onClick={() => setCerca('')}
                aria-label="Netejar la cerca"
              >
                ×
              </button>
            ) : null}
          </label>

          <div className="xips" aria-label="Filtrar per gènere">
            {generes.map((genereDisponible) => {
              const actiu = genereDisponible === genere;
              const href =
                genereDisponible === 'Tots'
                  ? '/'
                  : `/?genere=${encodeURIComponent(genereDisponible)}`;

              return (
                <a
                  key={genereDisponible}
                  className={'xip' + (actiu ? ' xip--actiu' : '')}
                  href={href}
                  aria-current={actiu ? 'true' : undefined}
                >
                  {genereDisponible}
                </a>
              );
            })}
          </div>
        </div>

        {visibles.length > 0 ? (
          <div className="graella">
            {visibles.map((pelicula) => (
              <TargetaPelicula
                key={pelicula.id}
                pelicula={pelicula}
                esFavorit={preferits.includes(pelicula.id)}
                onToggle={alternarFavorit}
                tornar={tornar}
              />
            ))}
          </div>
        ) : (
          <MissatgeBuit
            titol="Cap resultat"
            text={`No hem trobat cap pel·lícula per a «${cerca}»${
              genere !== 'Tots' ? ` al gènere ${genere}` : ''
            }.`}
            accio={{ href: '/', text: 'Veure tota la cartellera' }}
          />
        )}
      </section>
    </>
  );
}

function Preferits({ pelicules, preferits, alternarFavorit, tornar }) {
  const favorites = pelicules.filter((pelicula) => preferits.includes(pelicula.id));

  return (
    <section className="pagina" aria-labelledby="titol-preferits">
      <p className="engonal">
        <a href="/">← Tornar a la cartellera</a>
      </p>
      <div className="pagina__capcalera">
        <h1 id="titol-preferits">Els meus preferits</h1>
        <p>
          {favorites.length === 0
            ? 'Encara no has desat cap pel·lícula.'
            : `Tens ${favorites.length} pel·lícules desades en aquest navegador.`}
        </p>
      </div>

      {favorites.length > 0 ? (
        <div className="graella">
          {favorites.map((pelicula) => (
            <TargetaPelicula
              key={pelicula.id}
              pelicula={pelicula}
              esFavorit
              onToggle={alternarFavorit}
              tornar={tornar}
            />
          ))}
        </div>
      ) : (
        <MissatgeBuit
          titol="La teva llista és buida"
          text="Marca pel·lícules amb el cor per tenir-les sempre a mà. La selecció es desa en una galeta i el servidor la renderitza a cada visita."
          accio={{ href: '/', text: 'Explorar la cartellera' }}
        />
      )}
    </section>
  );
}

function Detall({ slug, preferits, alternarFavorit, tornar }) {
  const pelicula = obtenirPelicula(slug);

  if (!pelicula) {
    return <NoTrobat />;
  }

  const esFavorit = preferits.includes(pelicula.id);
  const nota = pelicula.nota.toFixed(1).replace('.', ',');

  return (
    <section className="detall" aria-labelledby="titol-pelicula">
      <p className="engonal">
        <a href="/">← Tornar a la cartellera</a>
      </p>

      <div className="detall__graella">
        <div className="detall__cartell">
          <Cartell pelicula={pelicula} gran />
        </div>

        <div className="detall__info">
          <p className="heroi__kicker">{pelicula.generes.join(' · ')}</p>
          <h1 id="titol-pelicula">{pelicula.titol}</h1>
          <p className="detall__original">{pelicula.titolOriginal}</p>

          <div className="detall__barra">
            <span className="nota nota--gran">
              <span aria-hidden="true">★</span> {nota}
            </span>
            <span className="detall__separador" aria-hidden="true" />
            <span>{pelicula.any}</span>
            <span>{pelicula.durada} min</span>
            <span className="targeta__classificacio">+{pelicula.classificacio}</span>
          </div>

          <p className="detall__sinopsi">{pelicula.sinopsi}</p>

          <dl className="fitxa">
            <div>
              <dt>Direcció</dt>
              <dd>{pelicula.director}</dd>
            </div>
            <div>
              <dt>Any</dt>
              <dd>{pelicula.any}</dd>
            </div>
            <div>
              <dt>Durada</dt>
              <dd>{pelicula.durada} minuts</dd>
            </div>
            <div>
              <dt>Gèneres</dt>
              <dd>{pelicula.generes.join(', ')}</dd>
            </div>
          </dl>

          <div className="detall__accions">
            <BotoFavorit
              id={pelicula.id}
              esFavorit={esFavorit}
              onToggle={alternarFavorit}
              tornar={tornar}
            />
            <span className="detall__ajuda">
              {esFavorit
                ? 'Aquesta pel·lícula és a la teva llista.'
                : 'Desa-la a la teva llista de preferits.'}
            </span>
          </div>
        </div>
      </div>

      <div className="detall__sessions">
        <h2>Horaris d&apos;aquesta setmana</h2>
        <ul className="sessions sessions--grans">
          {pelicula.sessions.map((sessio) => (
            <li key={`${sessio.hora}-${sessio.sala}`}>
              <span className="sessions__hora">{sessio.hora}</span>
              <span className="sessions__sala">
                {sessio.sala} · {sessio.format}
              </span>
            </li>
          ))}
        </ul>
        <p className="detall__nota">
          Les entrades es poden comprar a taquilla fins a 15 minuts abans de cada
          sessió.
        </p>
      </div>
    </section>
  );
}

function NoTrobat() {
  return (
    <section className="pagina pagina--centrada" aria-labelledby="titol-404">
      <p className="error__codi">404</p>
      <h1 id="titol-404">Aquesta sala no existeix</h1>
      <p>
        La pàgina que busques no forma part de la cartellera. Potser la sessió ja
        ha acabat o l&apos;enllaç és incorrecte.
      </p>
      <a className="boto" href="/">
        Tornar a la cartellera
      </a>
    </section>
  );
}

function ErrorGeneric() {
  return (
    <section className="pagina pagina--centrada" aria-labelledby="titol-error">
      <p className="error__codi">500</p>
      <h1 id="titol-error">S&apos;ha apagat el projector</h1>
      <p>
        Hi ha hagut un error inesperat al servidor. Torna-ho a provar d&apos;aquí
        a un moment.
      </p>
      <a className="boto" href="/">
        Tornar a la cartellera
      </a>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Marc general                                                        */
/* ------------------------------------------------------------------ */

function Capcalera({ ruta, preferits, tema, alternarTema }) {
  const esInici = ruta.tipus === 'inici';
  const esPreferits = ruta.tipus === 'preferits';

  return (
    <header className="capcalera">
      <div className="contenidor capcalera__interior">
        <a className="marca" href="/" aria-label="CineÒrbita, inici">
          <span className="marca__icona" aria-hidden="true">
            <span className="marca__orbita" />
          </span>
          <span className="marca__text">
            Cine<strong>Òrbita</strong>
          </span>
        </a>

        <nav className="navegacio" aria-label="Navegació principal">
          <a
            href="/"
            className={'navegacio__enllac' + (esInici ? ' navegacio__enllac--actiu' : '')}
            aria-current={esInici ? 'page' : undefined}
          >
            Cartellera
          </a>
          <a
            href="/preferits"
            className={
              'navegacio__enllac' + (esPreferits ? ' navegacio__enllac--actiu' : '')
            }
            aria-current={esPreferits ? 'page' : undefined}
          >
            Preferits
            <span className="navegacio__comptador" aria-label={`${preferits.length} desades`}>
              {preferits.length}
            </span>
          </a>
        </nav>

        <button
          type="button"
          className="tema"
          onClick={alternarTema}
          aria-label={tema === 'fosc' ? 'Canviar al tema clar' : 'Canviar al tema fosc'}
          title={tema === 'fosc' ? 'Tema clar' : 'Tema fosc'}
        >
          <span aria-hidden="true">{tema === 'fosc' ? '☀' : '☾'}</span>
          <span className="tema__text">{tema === 'fosc' ? 'Clar' : 'Fosc'}</span>
        </button>
      </div>
    </header>
  );
}

function Peu({ horaServidorText, hidratat }) {
  return (
    <footer className="peu">
      <div className="contenidor peu__interior">
        <div>
          <p className="peu__marca">CineÒrbita</p>
          <p>
            Projecte isomòrfic de l&apos;AEA3 · Desenvolupament web modern.
          </p>
        </div>
        <div>
          <p className="peu__titol">Tecnologia</p>
          <p>React {React.version} · Express · esbuild</p>
          <p>
            <a href="/api/pelicules">API pública de la cartellera</a>
          </p>
        </div>
        <div>
          <p className="peu__titol">Estat del render</p>
          <p>{hidratat ? 'Hidratació completada al navegador' : 'HTML generat al servidor'}</p>
          <p className="peu__hora">Servidor: {horaServidorText}</p>
        </div>
      </div>
    </footer>
  );
}

export function App({
  ruta = { tipus: 'inici' },
  tema: temaInicial = 'clar',
  preferits: preferitsInicials = [],
  genere = 'Tots',
  cerca: cercaInicial = '',
  pelicules = [],
  generes = ['Tots'],
  horaServidorText = '',
}) {
  const [preferits, setPreferits] = useState(preferitsInicials);
  const [tema, setTema] = useState(temaInicial);
  const [cerca, setCerca] = useState(cercaInicial);
  const [hidratat, setHidratat] = useState(false);

  // Marca de hidratació: al servidor val false i al client passa a true
  // just després d'adjuntar React a l'HTML ja existent.
  useEffect(() => {
    setHidratat(true);
    console.info(
      '%c[CineÒrbita] Hidratació completada: React ha pres el control de l\'HTML del servidor.',
      'color:#5a3ff0;font-weight:bold'
    );
  }, []);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
  }, [tema]);

  const tornar =
    ruta.tipus === 'detall'
      ? `/pelicula/${ruta.slug}`
      : ruta.tipus === 'preferits'
        ? '/preferits'
        : '/';

  async function alternarFavorit(id) {
    const jaEraFavorit = preferits.includes(id);

    // Actualització optimista: el canvi es veu a l'instant.
    setPreferits((actuals) =>
      jaEraFavorit ? actuals.filter((favorit) => favorit !== id) : [...actuals, id]
    );

    try {
      const resposta = await fetch(`/api/preferits/${id}`, { method: 'POST' });
      if (!resposta.ok) throw new Error('No s\'ha pogut desar el preferit');
      const dades = await resposta.json();
      setPreferits(dades.preferits);
    } catch (error) {
      // Si falla la xarxa, es reverteix el canvi.
      setPreferits((actuals) =>
        jaEraFavorit
          ? [...new Set([...actuals, id])]
          : actuals.filter((favorit) => favorit !== id)
      );
      console.error(error);
    }
  }

  async function alternarTema() {
    const nouTema = tema === 'fosc' ? 'clar' : 'fosc';
    setTema(nouTema);
    try {
      await fetch('/api/tema', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tema: nouTema }),
      });
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="aplicacio">
      <Capcalera
        ruta={ruta}
        preferits={preferits}
        tema={tema}
        alternarTema={alternarTema}
      />

      <main className="contenidor principal" id="contingut">
        {ruta.tipus === 'inici' ? (
          <Inici
            pelicules={pelicules}
            generes={generes}
            genere={genere}
            cerca={cerca}
            setCerca={setCerca}
            preferits={preferits}
            alternarFavorit={alternarFavorit}
            tornar={tornar}
            hidratat={hidratat}
          />
        ) : null}

        {ruta.tipus === 'preferits' ? (
          <Preferits
            pelicules={pelicules}
            preferits={preferits}
            alternarFavorit={alternarFavorit}
            tornar={tornar}
          />
        ) : null}

        {ruta.tipus === 'detall' ? (
          <Detall
            slug={ruta.slug}
            preferits={preferits}
            alternarFavorit={alternarFavorit}
            tornar={tornar}
          />
        ) : null}

        {ruta.tipus === 'noTrobat' ? <NoTrobat /> : null}
        {ruta.tipus === 'error' ? <ErrorGeneric /> : null}
      </main>

      <Peu horaServidorText={horaServidorText} hidratat={hidratat} />
    </div>
  );
}
