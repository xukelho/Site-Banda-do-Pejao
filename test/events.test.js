import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { readEvents } from "../scripts/events.js";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "agenda-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function add(name, fields, file = "evento.json") {
    const folder = join(root, name);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, file), JSON.stringify(fields));
  }
  return { root, add };
}

const concert = { Titulo: "Concerto", Data: "2028-02-29", Hora: "17:00" };

test("ignora o exemplo na raiz e ordena todos os eventos por data e hora", t => {
  const { root, add } = fixture(t);
  add(".", concert);
  assert.deepEqual(readEvents(root), []);
  add("2028-03-01-concerto", { ...concert, Data: "2028-03-01" });
  add("2028-02-29-concerto", concert);
  add("2028-02-29-ensaio", {
    Título: "Ensaio", Data: concert.Data, Hora: "09:30",
    Descrição: "Ensaio aberto", GoogleMaps: "https://maps.app.goo.gl/example",
  }, "ensaio.json");
  const events = readEvents(root);
  assert.deepEqual(events.map(event => event.date + " " + event.time),
    ["2028-02-29 09:30", "2028-02-29 17:00", "2028-03-01 17:00"]);
  assert.equal(events[0].description, "Ensaio aberto");
  assert.equal(events[0].map, "https://maps.app.goo.gl/example");
});

test("avisa e ignora as pastas inválidas sem perder os restantes eventos", t => {
  const { root, add } = fixture(t);
  add("2028-02-29-concerto", concert);
  add("2028-02-28-data-errada", concert);
  add("2027-02-29-inexistente", { ...concert, Data: "2027-02-29" });
  add("2028-02-29-hora", { ...concert, Hora: "24:00" });
  add("2028-02-29-titulo", { ...concert, Titulo: " " });
  add("2028-02-29-mapa", { ...concert, GoogleMaps: "javascript:alert(1)" });
  add("2028-02-29-duplo", concert);
  add("2028-02-29-duplo", concert, "outro.json");
  const warnings = [];
  const events = readEvents(root, warning => warnings.push(warning));
  assert.equal(events.length, 1);
  assert.equal(warnings.length, 6);
});
