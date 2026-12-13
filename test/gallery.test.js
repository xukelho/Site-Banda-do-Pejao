import { Box3, Triangle, Vector3 } from "three";
import { buildMine, supportDepth } from "../src/mine/geometry.js";
import test from "node:test";
import assert from "node:assert/strict";
import { createGallery, frameDepth, frameWidth, frameHeight } from "../src/musicos/gallery.js";

import { readMusicians } from "../scripts/musicians.js";

const { walls, members, frames } = createGallery(readMusicians("musicos"));

test("Os quadros começam à direita da mesa e seguem para o fundo da parede", () => {
  if (!walls.length) return;
  const [x, , z] = walls[0].members.reduce((near, member) =>
    member.position[2] > near.position[2] ? member : near).position;
  assert.ok(x > 1.68 && Math.abs(z + 1.15) <= 1.1);
  for (const [index, {position}] of members.entries()) {
    assert.ok(position[0] < 2.18);
    assert.ok(position[2] - frameWidth / 2 >= frames.at(-1));
    assert.ok(position[1] + frameHeight / 2 <= 2.15);
    assert.ok(position[1] - frameHeight / 2 > 0);
    const wall = walls[members[index].wall];
    assert.ok(wall.members.length <= 8);
    assert.ok(new Set(wall.members.map(m => m.position[1])).size <= 2);
    assert.ok(wall.members.filter(m => m.position[1] === position[1]).length <= 4);
    assert.ok(Math.abs(position[2] - wall.position[2]) < 1);
    if (members[index].wall > 0) assert.ok(position[2] < walls[members[index].wall - 1].position[2]);
  }
});

test("As molduras ficam a pelo menos 10 cm das escoras e entre si", () => {
  const clearance = .1 - 1e-8;
  for (const [index, {position: [, y, z]}] of members.entries()) {
    for (let beam = 0; beam < frames.length; beam++) {
      const gap = Math.abs(z - frames[beam]) - (frameWidth + supportDepth) / 2;
      assert.ok(gap >= clearance, `Quadro ${index}, escora ${beam}`);
    }
    for (const {position: [, otherY, otherZ]} of members.slice(0, index)) {
      assert.ok(Math.abs(z - otherZ) >= frameWidth + clearance ||
        Math.abs(y - otherY) >= frameHeight + clearance);
    }
  }
});

test("Os quadros não intersectam a rocha, as madeiras ou os cabos da mina", () => {
  const { rock, wood, iron } = buildMine(frames);
  const triangle = new Triangle();
  const bounds = members.map(({position: [x,y,z]}) => new Box3().setFromCenterAndSize(
    new Vector3(x - frameDepth / 2, y, z), new Vector3(frameDepth + .014, frameHeight, frameWidth)
  ));
  for (const mesh of [rock, wood, iron]) {
    const {position} = mesh.attributes;
    const count = mesh.index?.count ?? position.count;
    for (let i = 0; i < count; i += 3) {
      triangle.setFromAttributeAndIndices(position, ...[i, i+1, i+2].map(j => mesh.index?.getX(j) ?? j));
      if (Math.max(triangle.a.x, triangle.b.x, triangle.c.x) < 2) continue;
      for (const [index, box] of bounds.entries()) {
        if (box.intersectsTriangle(triangle)) assert.fail(members[index].name);
      }
    }
  }
});

test("O tampo da mesa não tapa a base dos quadros do primeiro vão", () => {
  if (!walls.length) return;
  const [x,y] = walls[0].position;
  const frameFace = x - frameDepth - .007;
  const cameraDistance = 1.45;
  const cameraHeight = y + .15;
  for (const member of walls[0].members) {
    const bottom = member.position[1] - frameHeight / 2;
    const rayHeight = bottom + (cameraHeight - bottom) * (frameFace - 1.7) / cameraDistance;
    assert.ok(rayHeight > 1.27);
  }
});
