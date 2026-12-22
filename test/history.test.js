import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

test("O álbum e os carris têm um documento por ano e incluem O Pejão", () => {
  const chapters = readdirSync("historia", { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name);
  assert.ok(chapters.includes("1962-o-pejao"));
  const years = new Set();
  for (const id of chapters) {
    assert.match(id, /^\d{4}-[a-z0-9-]+$/);
    const year = id.slice(0, 4);
    assert.ok(!years.has(year), id);
    years.add(year);
    const folder = join("historia", id);
    const pictures = readdirSync(folder).filter(name => /^imagem\.(jpg|webp|png)$/.test(name));
    assert.equal(pictures.length, 1, id);
    const chapter = JSON.parse(readFileSync(join(folder, "capitulo.json"), "utf8"));
    for (const field of ["titulo", "local", "legenda", "credito"]) {
      assert.match(chapter[field], /\S/, id + " " + field);
    }
    assert.equal(new URL(chapter.fonte).protocol, "https:", id);
    assert.ok(Array.isArray(chapter.texto) && chapter.texto.length, id);
    for (const paragraph of chapter.texto) assert.match(paragraph, /\S/, id);
  }
});
