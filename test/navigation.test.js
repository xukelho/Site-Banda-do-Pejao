import { sectionPaths } from "../src/arquivo/sections.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readRoute, routeUrl } from "../src/navigation.js";
import { trackLayout } from "../src/historia/trackLayout.js";
import { frames } from "../src/mine/geometry.js";
import { createGallery } from "../src/musicos/gallery.js";

test("A navegação preserva os caminhos diretos na raiz e no GitHub Pages", () => {
  for (const base of ["/", "/Site-Banda-do-Pejao/"]) {
    for (const section of ["home", "musicians", "agenda", "carris", "album", ...Object.keys(sectionPaths)]) {
      const url = new URL(routeUrl(base, section, "1962-o-pejao"), "https://example.com");
      for (const pathname of [url.pathname, url.pathname + "index.html", url.pathname.slice(0, -1)]) {
        const route = readRoute({ pathname, hash: url.hash }, base);
        assert.equal(route.section, section);
        assert.equal(route.chapter, ["album", "carris"].includes(section) ? "1962-o-pejao" : "");
      }
    }
  }
});

test("Os capítulos ocupam o lado esquerdo da mesma galeria que os músicos", () => {
  const members = Array.from({length: 120}, (_, i) => ({name: "Músico " + i, instrument: "Tuba"}));
  const gallery = createGallery(members);
  for (const count of [1, 9, 25]) {
    const layout = trackLayout(gallery.frames, count);
    assert.deepEqual(layout.frames.slice(0, gallery.frames.length), gallery.frames);
    assert.ok(gallery.walls.every(wall => wall.position[0] > 0));
    assert.equal(layout.stops.length, count);
    for (const [i, [x,,z]] of layout.stops.entries()) {
      assert.ok(x < 0 && z < -6 && z > layout.frames.at(-1));
      assert.ok(layout.frames.every(beam => Math.abs(z - beam) > 1));
      if (i) assert.ok(z < layout.stops[i - 1][2]);
    }
  }
  assert.ok(frames.length < gallery.frames.length);
});
