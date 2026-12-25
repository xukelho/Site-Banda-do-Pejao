import test from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { calendarStop, frameCalendar, paperHeight, paperWidth, frameHistory, sampleTrip, startTrip } from "../src/mine/cameraMotion.js";
import { trackLayout } from "../src/historia/trackLayout.js";
import { frames } from "../src/mine/geometry.js";

const { stops } = trackLayout(frames, 9);
const entry = new Vector3();
const focus = new Vector3();
frameHistory(stops[0], 1.8, entry, focus);
const table = new Vector3(1.36, 2.63, 4.63);
const wall = new Vector3(.613, 1.79, -2.225);

test("A História começa na mesma posição em todos os ecrãs", () => {
  const mobile = new Vector3();
  frameHistory(stops[0], 1.15, mobile, new Vector3());
  assert.deepEqual(mobile, entry);
  assert.ok(entry.z > stops[0][2] && entry.z < -5);
});

test("A câmara parte e chega sem saltos, nos dois sentidos", () => {
  for (const origin of [table, wall]) {
    for (const [from, to] of [[origin, entry], [entry, origin]]) {
      const camera = new PerspectiveCamera();
      camera.position.copy(from);
      const target = new Vector3(0, 1.46, -1.15);
      const trip = startTrip(camera, target, to, 0, false);
      for (let frame = 0; frame <= 100; frame++) {
        const previous = camera.position.clone();
        sampleTrip(trip, camera, target, to, focus, frame / 100);
        assert.ok(camera.position.distanceTo(previous) < .23);
        if (frame === 1 || frame === 100) assert.ok(camera.position.distanceTo(previous) < .001);
        if (origin === table && camera.position.z >= -2.35 && camera.position.z <= .25) {
          assert.ok(camera.position.y > 2.25);
        }
      }
      assert.ok(camera.position.distanceTo(to) < 1e-8);
    }
  }
});

test("Uma inversão a meio parte do enquadramento visível", () => {
  const camera = new PerspectiveCamera();
  camera.position.copy(table);
  const target = new Vector3(0, 1.46, -1.15);
  const outward = startTrip(camera, target, entry, 0, false);
  const light = sampleTrip(outward, camera, target, entry, focus, .47);
  const current = camera.position.clone();
  const currentFocus = target.clone();
  const back = startTrip(camera, target, table, light, false);
  sampleTrip(back, camera, target, table, outward.target, 0);
  assert.deepEqual(camera.position, current);
  assert.deepEqual(target, currentFocus);
  assert.equal(back.light, light);
});

test("A Agenda fica à esquerda da mesa, antes da História e com a página toda à vista", () => {
  const [x,,z] = calendarStop;
  assert.ok(x < -1.68 && z > stops[0][2]);
  assert.ok(z > frames[5] && z < frames[4]);
  for (const aspect of [.4, .75, 1, 1.8, 2.6]) {
    const camera = new PerspectiveCamera(48, aspect);
    const center = new Vector3();
    camera.zoom = frameCalendar(aspect, camera.position, center, camera.fov);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    assert.deepEqual(center.toArray(), calendarStop);
    for (const sign of [-1, 1]) {
      const corner = new Vector3(sign * paperWidth / 2, paperHeight / 2, 0)
        .applyQuaternion(camera.quaternion).add(center).project(camera);
      assert.ok(Math.abs(corner.x) <= .88 && corner.y <= .85);
      assert.ok(Math.max(Math.abs(corner.x), corner.y) >= .83);
    }
  }
});

test("A passagem entre a Agenda e os Músicos vira a câmara pelo centro da mina", () => {
  const camera = new PerspectiveCamera();
  const target = new Vector3();
  frameCalendar(1.6, camera.position, target, 48);
  const trip = startTrip(camera, target, wall, 0, false);
  const portraits = new Vector3(2.063, 1.64, wall.z);
  for (let frame = 0; frame <= 50; frame++) {
    sampleTrip(trip, camera, target, wall, portraits, frame / 50);
    assert.ok(camera.position.distanceTo(target) > 1);
    if (frame === 25) assert.ok(target.z < camera.position.z - 1);
  }
});
