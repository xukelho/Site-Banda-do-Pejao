import test from "node:test";
import assert from "node:assert/strict";
import { gallery, frameWidth, frameHeight, supportDepth, supportZ } from "../src/gallery.js";

test("Os quadros começam à direita da mesa e seguem para o fundo da parede", () => {
  const [x, , z] = gallery[0].position;
  assert.ok(x > 1.68 && Math.abs(z + 1.15) <= .9);
  for (const [index, {position}] of gallery.entries()) {
    assert.equal(position[0], 3.03);
    assert.ok(position[2] - frameWidth / 2 >= -15);
    assert.ok(position[1] + frameHeight / 2 <= 2.15);
    assert.ok(position[1] - frameHeight / 2 > 0);
    if (index > 0) assert.ok(position[2] < gallery[index - 1].position[2]);
  }
});

test("As molduras ficam a pelo menos 10 cm das escoras e entre si", () => {
  const clearance = .1 - 1e-8;
  for (const [index, {position: [, y, z]}] of gallery.entries()) {
    for (let beam = 0; beam < 15; beam++) {
      const gap = Math.abs(z - supportZ(beam)) - (frameWidth + supportDepth) / 2;
      assert.ok(gap >= clearance, `Quadro ${index}, escora ${beam}`);
    }
    for (const {position: [, otherY, otherZ]} of gallery.slice(0, index)) {
      assert.ok(Math.abs(z - otherZ) >= frameWidth + clearance ||
        Math.abs(y - otherY) >= frameHeight + clearance);
    }
  }
});
