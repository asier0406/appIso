import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PELICULES,
  filtrarPelicules,
  generesDisponibles,
  obtenirPelicula,
  obtenirPeliculaPerId,
  normalitzar,
} from '../src/shared/pelicules.js';

test('la cartellera té pel·lícules amb tots els camps necessaris', () => {
  assert.ok(PELICULES.length >= 6);

  for (const pelicula of PELICULES) {
    assert.ok(pelicula.id);
    assert.ok(pelicula.slug);
    assert.ok(pelicula.titol);
    assert.ok(pelicula.director);
    assert.equal(typeof pelicula.any, 'number');
    assert.ok(Array.isArray(pelicula.generes) && pelicula.generes.length > 0);
    assert.ok(Array.isArray(pelicula.sessions) && pelicula.sessions.length > 0);
    assert.match(pelicula.slug, /^[a-z0-9-]+$/);
    assert.equal(pelicula.colors.length, 2);
  }
});

test('no hi ha identificadors ni slugs duplicats', () => {
  assert.equal(new Set(PELICULES.map((p) => p.id)).size, PELICULES.length);
  assert.equal(new Set(PELICULES.map((p) => p.slug)).size, PELICULES.length);
});

test('normalitza accents i majúscules', () => {
  assert.equal(normalitzar('L’ÚLTIM Faróner'), 'l’ultim faroner');
});

test('filtra correctament per gènere', () => {
  const documentals = filtrarPelicules(PELICULES, { genere: 'Documental' });
  assert.equal(documentals.length, 1);
  assert.equal(documentals[0].slug, 'rutes-de-sal');

  const tots = filtrarPelicules(PELICULES, { genere: 'Tots' });
  assert.equal(tots.length, PELICULES.length);
});

test('cerca per títol ignorant accents', () => {
  const resultats = filtrarPelicules(PELICULES, { cerca: 'ultim faroner' });
  assert.equal(resultats.length, 1);
  assert.equal(resultats[0].titol, "L'últim faroner");
});

test('cerca per director i per sinopsi', () => {
  assert.equal(filtrarPelicules(PELICULES, { cerca: 'Marta Ferrer' }).length, 1);
  assert.equal(filtrarPelicules(PELICULES, { cerca: 'salines' }).length, 1);
});

test('combina gènere i cerca', () => {
  assert.equal(
    filtrarPelicules(PELICULES, { genere: 'Drama', cerca: 'faroner' }).length,
    1
  );
  assert.equal(
    filtrarPelicules(PELICULES, { genere: 'Comèdia', cerca: 'faroner' }).length,
    0
  );
});

test('retorna una llista buida si no hi ha coincidències', () => {
  assert.deepEqual(filtrarPelicules(PELICULES, { cerca: 'zzzz-no-existeix' }), []);
});

test('la llista de gèneres comença per Tots i no té duplicats', () => {
  const generes = generesDisponibles();
  assert.equal(generes[0], 'Tots');
  assert.equal(new Set(generes).size, generes.length);
  assert.ok(generes.includes('Documental'));
  assert.ok(generes.includes('Ciència-ficció'));
});

test('es pot obtenir una pel·lícula per slug i per id', () => {
  assert.equal(obtenirPelicula('barcelona-2049').titol, 'Barcelona 2049');
  assert.equal(obtenirPeliculaPerId('6').titol, 'Els guardians del bosc');
  assert.equal(obtenirPelicula('no-existeix'), null);
  assert.equal(obtenirPeliculaPerId('999'), null);
});
