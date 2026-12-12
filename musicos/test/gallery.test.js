import { Box3, Triangle, Vector3 } from "three";
import { buildMine, frames, supportDepth } from "../../src/mine/geometry.js";
import test from "node:test";
import assert from "node:assert/strict";
import { gallery, frameWidth, frameHeight } from "../src/gallery.js";

test("Os quadros começam à direita da mesa e seguem para o fundo da parede", () => {
  const [x, , z] = gallery[0].position;
  assert.ok(x > 1.68 && Math.abs(z + 1.15) <= .9);
  for (const [index, {position}] of gallery.entries()) {
    assert.ok(position[0] < 2.18);
    assert.ok(position[2] - frameWidth / 2 >= frames.at(-1));
    assert.ok(position[1] + frameHeight / 2 <= 2.15);
    assert.ok(position[1] - frameHeight / 2 > 0);
    if (index > 0) assert.ok(position[2] < gallery[index - 1].position[2]);
  }
});

test("As molduras ficam a pelo menos 10 cm das escoras e entre si", () => {
  const clearance = .1 - 1e-8;
  for (const [index, {position: [, y, z]}] of gallery.entries()) {
    for (let beam = 0; beam < frames.length; beam++) {
      const gap = Math.abs(z - frames[beam]) - (frameWidth + supportDepth) / 2;
      assert.ok(gap >= clearance, `Quadro ${index}, escora ${beam}`);
    }
    for (const {position: [, otherY, otherZ]} of gallery.slice(0, index)) {
      assert.ok(Math.abs(z - otherZ) >= frameWidth + clearance ||
        Math.abs(y - otherY) >= frameHeight + clearance);
    }
  }
});

test("Os quadros não intersectam a rocha, as madeiras ou os cabos da mina", () => {
  const { rock, wood, iron } = buildMine();
  const triangle = new Triangle();
  const bounds = gallery.map(({position: [x,y,z]}) => new Box3().setFromCenterAndSize(
    new Vector3(x - .05, y, z), new Vector3(.1, frameHeight, frameWidth)
  ));
  for (const mesh of [rock, wood, iron]) {
    const {position} = mesh.attributes;
    const count = mesh.index?.count ?? position.count;
    for (let i = 0; i < count; i += 3) {
      triangle.setFromAttributeAndIndices(position, ...[i, i+1, i+2].map(j => mesh.index?.getX(j) ?? j));
      if (Math.max(triangle.a.x, triangle.b.x, triangle.c.x) < 2) continue;
      for (const [index, box] of bounds.entries()) {
        if (box.intersectsTriangle(triangle)) assert.fail(gallery[index].name);
      }
    }
  }
});
