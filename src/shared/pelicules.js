/**
 * Dades de la cartellera.
 *
 * Aquest fitxer és compartit literalment pel servidor (SSR) i pel navegador
 * (hidratació). És una de les peces clau del caràcter isomòrfic del projecte:
 * la mateixa font de dades i la mateixa lògica de filtratge s'executen als dos
 * costats.
 */

export const PELICULES = [
  {
    id: '1',
    slug: 'la-ciutat-dels-miralls',
    titol: 'La ciutat dels miralls',
    titolOriginal: 'La ciudad de los espejos',
    any: 2024,
    director: 'Marta Ferrer',
    durada: 118,
    generes: ['Drama', 'Ciència-ficció'],
    classificacio: '16',
    nota: 8.4,
    colors: ['#2b2d6e', '#8e6bd6'],
    sinopsi:
      "En una Barcelona on els records es poden comprar i vendre, una restauradora descobreix que la seva pròpia memòria ha estat editada. Una reflexió sobre la identitat, el dol i el dret a oblidar.",
    sessions: [
      { hora: '16:30', sala: 'Sala 1', format: 'VO' },
      { hora: '19:00', sala: 'Sala 3', format: 'VOSE' },
      { hora: '21:30', sala: 'Sala 1', format: 'VO' },
    ],
  },
  {
    id: '2',
    slug: 'estiu-a-cadaques',
    titol: 'Estiu a Cadaqués',
    titolOriginal: "Estiu a Cadaqués",
    any: 2023,
    director: 'Pol Vidal',
    durada: 104,
    generes: ['Comèdia', 'Romàntic'],
    classificacio: '12',
    nota: 7.6,
    colors: ['#f6a15c', '#e8546a'],
    sinopsi:
      "Dos desconeguts comparteixen un apartament per error durant l'agost. Entre cales, sopars de fi de festa i malentesos, descobriran que l'estiu ho canvia absolutament tot.",
    sessions: [
      { hora: '17:00', sala: 'Sala 2', format: 'VE' },
      { hora: '19:45', sala: 'Sala 2', format: 'VE' },
      { hora: '22:00', sala: 'Sala 4', format: 'VE' },
    ],
  },
  {
    id: '3',
    slug: 'l-ultim-faroner',
    titol: "L'últim faroner",
    titolOriginal: 'El último farero',
    any: 2022,
    director: 'Núria Camps',
    durada: 127,
    generes: ['Drama'],
    classificacio: '12',
    nota: 8.1,
    colors: ['#16445e', '#4fa3a5'],
    sinopsi:
      "El darrer faroner de la Costa Brava s'enfronta a l'automatització del seu far i a la fi d'una manera de viure. Una història de resistència, mar i silenci.",
    sessions: [
      { hora: '16:00', sala: 'Sala 3', format: 'VO' },
      { hora: '20:15', sala: 'Sala 3', format: 'VO' },
    ],
  },
  {
    id: '4',
    slug: 'rutes-de-sal',
    titol: 'Rutes de sal',
    titolOriginal: 'Rutas de sal',
    any: 2025,
    director: 'Arnau Serra',
    durada: 92,
    generes: ['Documental'],
    classificacio: 'Tots',
    nota: 7.9,
    colors: ['#d7c8a1', '#8f7a4e'],
    sinopsi:
      "Un viatge per les salines mediterrànies que connecta oficis antics, paisatges fràgils i les veus que els mantenen vius. Un documental sobre el temps lent.",
    sessions: [
      { hora: '18:00', sala: 'Sala 4', format: 'VOSE' },
      { hora: '21:00', sala: 'Sala 4', format: 'VOSE' },
    ],
  },
  {
    id: '5',
    slug: 'nit-de-llamps',
    titol: 'Nit de llamps',
    titolOriginal: 'Noche de relámpagos',
    any: 2024,
    director: 'Jordi Roca',
    durada: 111,
    generes: ['Thriller'],
    classificacio: '16',
    nota: 7.2,
    colors: ['#1b1b24', '#5a6070'],
    sinopsi:
      "Una tempesta deixa una comarca sencera sense connexió. Quan apareix un cotxe abandonat amb les portes obertes, la nit es converteix en una cursa contra el que ningú no vol recordar.",
    sessions: [
      { hora: '17:45', sala: 'Sala 1', format: 'VE' },
      { hora: '20:30', sala: 'Sala 3', format: 'VE' },
      { hora: '22:30', sala: 'Sala 1', format: 'VE' },
    ],
  },
  {
    id: '6',
    slug: 'els-guardians-del-bosc',
    titol: 'Els guardians del bosc',
    titolOriginal: 'The Guardians of the Forest',
    any: 2023,
    director: 'Laia Pons',
    durada: 95,
    generes: ['Animació', 'Família'],
    classificacio: 'Tots',
    nota: 8.0,
    colors: ['#2f6b41', '#9bcf6b'],
    sinopsi:
      "Quan la llum del bosc s'apaga, tres germans animals han de travessar territoris prohibits per tornar-la a encendre. Una aventura sobre el coratge compartit.",
    sessions: [
      { hora: '16:15', sala: 'Sala 2', format: 'VE' },
      { hora: '18:30', sala: 'Sala 2', format: 'VE' },
    ],
  },
  {
    id: '7',
    slug: 'barcelona-2049',
    titol: 'Barcelona 2049',
    titolOriginal: 'Barcelona 2049',
    any: 2025,
    director: 'Marc Soler',
    durada: 132,
    generes: ['Ciència-ficció', 'Acció'],
    classificacio: '16',
    nota: 7.8,
    colors: ['#0f3b57', '#2fb6c9'],
    sinopsi:
      "Una detectiu de dades investiga un assassinat que no consta en cap registre. A la ciutat on tot està connectat, l'absència és la pista més perillosa.",
    sessions: [
      { hora: '16:45', sala: 'Sala 1', format: 'VO' },
      { hora: '19:30', sala: 'Sala 3', format: 'VO' },
      { hora: '22:15', sala: 'Sala 1', format: 'VO' },
    ],
  },
  {
    id: '8',
    slug: 'cafe-a-mitjanit',
    titol: 'Cafè a mitjanit',
    titolOriginal: 'Café a medianoche',
    any: 2021,
    director: 'Anna Bosch',
    durada: 99,
    generes: ['Drama', 'Romàntic'],
    classificacio: '12',
    nota: 7.4,
    colors: ['#4a2c2a', '#c08552'],
    sinopsi:
      "Dos vells amics es retroben cada any al mateix bar, la mateixa nit. Aquesta vegada, però, un d'ells ha decidit explicar finalment la veritat.",
    sessions: [
      { hora: '18:15', sala: 'Sala 4', format: 'VOSE' },
      { hora: '20:45', sala: 'Sala 4', format: 'VOSE' },
    ],
  },
];

/** Treu accents i diacrítics per fer cerques tolerants. */
export function normalitzar(text = '') {
  return String(text)
    .toLocaleLowerCase('ca')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Filtre compartit entre servidor i client.
 * El servidor l'utilitza per pintar l'HTML inicial i el client per filtrar
 * en directe mentre s'escriu, sense cap petició extra.
 */
export function filtrarPelicules(pelicules, { genere = 'Tots', cerca = '' } = {}) {
  const consulta = normalitzar(cerca.trim());

  return pelicules.filter((pelicula) => {
    const coincideixGenere =
      !genere || genere === 'Tots' || pelicula.generes.includes(genere);

    if (!coincideixGenere) return false;
    if (!consulta) return true;

    const camp = normalitzar(
      [
        pelicula.titol,
        pelicula.titolOriginal,
        pelicula.director,
        pelicula.sinopsi,
        pelicula.generes.join(' '),
      ].join(' ')
    );

    return camp.includes(consulta);
  });
}

export function generesDisponibles(pelicules = PELICULES) {
  const generes = [...new Set(pelicules.flatMap((p) => p.generes))].sort((a, b) =>
    a.localeCompare(b, 'ca')
  );
  return ['Tots', ...generes];
}

export function obtenirPelicula(slug) {
  return PELICULES.find((p) => p.slug === slug) || null;
}

export function obtenirPeliculaPerId(id) {
  return PELICULES.find((p) => p.id === String(id)) || null;
}
