import test from "node:test";
import assert from "node:assert/strict";
import { findMusicians, gallery, members, walls } from "../src/gallery.js";

test("Os 76 músicos estão distribuídos pelos 14 instrumentos", () => {
  const counts = Object.fromEntries(gallery.map(entry => [entry.name, entry.musicians.length]));
  assert.deepEqual(counts, {
    Flauta: 7, Clarinete: 15, "Clarinete Baixo": 1, Oboé: 2, Fagote: 3,
    "Saxofone Alto": 6, "Saxofone Tenor": 4, "Saxofone Barítono": 1,
    Trompete: 10, Trompa: 5, Trombone: 7, Bombardino: 2, Tuba: 5, Percussão: 8,
  });
  const names = members.map(member => member.name);
  assert.deepEqual(walls.flatMap(w => w.members), members);
  assert.equal(names.length, 76);
  assert.equal(new Set(names).size, 76);
});

test("A pesquisa sem acentos distingue nomes e instrumentos entre as duas colunas", () => {
  const search = query => findMusicians(query).map(({ name, index }) => [name, gallery[index].name]);
  assert.deepEqual(search("Fabio"), [["Fábio", "Trombone"]]);
  assert.deepEqual(search("  FAISCA Rafael "), [
    ["Rafael Fernandes Faísca", "Clarinete"],
    ["Rafael da Rocha Faísca", "Fagote"],
  ]);
  assert.deepEqual(search("Joao Vitor"), [["João Vítor Sousa Rodrigues", "Trompete"]]);
  assert.deepEqual(search("Duro"), [
    ["Miguel Silva Pinto Duro", "Flauta"],
    ["João Silva Pinto Duro", "Percussão"],
  ]);
});
