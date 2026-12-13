import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, renameSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readMusicians } from "../scripts/musicians.js";
import { createGallery, findMusicians } from "../src/musicos/gallery.js";
import { buildMine } from "../src/mine/geometry.js";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "pejao-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

test("O exemplo não entra na galeria. A pasta pode ser adicionada, renomeada ou removida", t => {
  const root = fixture(t);
  const json = JSON.stringify({ Nome: "José", Instrumento: "Oboé", Apresentacao: "Olá!" });
  writeFileSync(join(root, "apresentacao exemplo.json"), json);
  assert.deepEqual(readMusicians(root), []);
  const folder = join(root, "abc");
  mkdirSync(folder);
  writeFileSync(join(folder, "qualquer nome.JSON"), json);
  const expected = readMusicians(root);
  assert.equal(expected.length, 1);
  assert.equal(expected[0].name, "José");
  assert.equal(expected[0].bio, "Olá!");
  assert.equal(expected[0].photo, undefined);
  const renamed = join(root, "José");
  renameSync(folder, renamed);
  assert.deepEqual(readMusicians(root), expected);
  rmSync(renamed, { recursive: true });
  assert.equal(createGallery(readMusicians(root)).walls.length, 0);
});

test("Escolhe separadamente a última foto e a última apresentação válida", t => {
  const root = fixture(t);
  const folder = join(root, "Um músico");
  mkdirSync(folder);
  const write = (filename, contents, time) => {
    const file = join(folder, filename);
    writeFileSync(file, contents);
    utimesSync(file, time, time);
  };
  write("a.json", '{"Nome":"Primeiro","Instrumento":"Flauta"}', 1);
  write("b.json", '{"nome":"Segundo","instrumento":"Fagote","Apresentação":"Olá"}', 2);
  write("c.json", 'inválido', 3);
  write("a.jpg", "", 4);
  write("retrato.PNG", "", 5);
  const warnings = [];
  const list = readMusicians(root, msg => warnings.push(msg));
  assert.equal(list.length, 1);
  assert.equal(list[0].name, "Segundo");
  assert.equal(list[0].bio, "Olá");
  assert.deepEqual(list[0].photo, ["Um músico", "retrato.PNG"]);
  assert.ok(warnings.some(msg => msg.includes("c.json")));
});

test("Uma ficha incompleta não impede a pesquisa sem acentos nem a criação de novos naipes", t => {
  const root = fixture(t);
  for (const [folder, data] of Object.entries({
    A: { Nome: "Ana" },
    B: { Nome: "Fábio", Instrumento: "Trombone" },
    C: { Nome: "Ágata", Instrumento: "Órgão" },
  })) {
    mkdirSync(join(root, folder));
    writeFileSync(join(root, folder, "info.json"), JSON.stringify(data));
  }
  const { members } = createGallery(readMusicians(root, () => {}));
  assert.equal(members.length, 2);
  assert.equal(findMusicians(members, "orgao agata")[0].name, "Ágata");
  assert.equal(findMusicians(members, "fabio")[0].instrument, "Trombone");
});

test("A mina ganha um novo vão quando os quadros excedem a capacidade inicial", () => {
  const people = Array.from({ length: 81 }, (_, i) => ({ name: "Teste " + i, instrument: "Tuba" }));
  const { members, walls, frames } = createGallery(people);
  assert.deepEqual(walls.flatMap(w => w.members), members);
  assert.equal(walls.length, 11);
  const last = members.at(-1).position[2];
  assert.ok(last < frames.at(-2) && last > frames.at(-1));
  const { rock, floor, steel } = buildMine(frames);
  for (const geometry of [rock, floor, steel]) {
    geometry.computeBoundingBox();
    assert.ok(geometry.boundingBox.min.z < last);
  }
});
