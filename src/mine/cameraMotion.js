import { MathUtils } from "three";

// Both the board and its camera use the same local axes and page dimensions.
export const calendarStop = [-2.045, 2.08, -2.2];
export const calendarAngle = 1.48;
export const paperWidth = 1.26;
export const paperHeight = paperWidth * 620 / 560;

export function frameCalendar(aspect, position, target, fov) {
  const distance = 1.8;
  target.fromArray(calendarStop);
  position.set(Math.sin(calendarAngle), 0, Math.cos(calendarAngle)).multiplyScalar(distance).add(target);
  const height = 2 * distance * Math.tan(MathUtils.degToRad(fov / 2));
  return height * Math.min(.87 * aspect / paperWidth, .84 / paperHeight);
}

// Keep the full drawing buffer. Offset its optical centre into the free
// space beside the text (above the text in portrait orientation).
export function frameDisplay(display, width, height, position, target, fov) {
  target.set(display.side * 1.73, display.y, display.z);
  position.set(-display.side * .77, display.y + .46, display.z + .42);
  const lens = 2 * position.distanceTo(target) * Math.tan(MathUtils.degToRad(fov / 2));
  return lens * .85 * Math.min(width / height / display.width, 1 / display.height);
}

// Travel along the centre of the rails. Screen size changes the framing,
// never the position of the camera relative to the exhibit.
export const frameDistance = 3.55;

export function frameHistory(stop, aspect, position, target) {
  position.set(0, 1.52, stop[2] + frameDistance);
  target.set(aspect < 1.25 ? -.75 : 0, 1.21, position.z - 5);
  return .81 * Math.min(1.09, aspect / 1.7);
}

export function startTrip(camera, target, destination, light, betweenChapters) {
  const distance = camera.position.distanceTo(destination);
  const duration = betweenChapters
    ? MathUtils.clamp(.65 + distance * .04, .85, 1.65)
    : MathUtils.clamp(1.15 + distance * .05, 1.4, 2.35);
  return {
    position: camera.position.clone(), target: target.clone(),
    zoom: camera.zoom, offsetX: camera.view?.offsetX ?? 0, offset: camera.view?.offsetY ?? 0, light,
    exhibit: camera.userData.exhibit, illumination: camera.userData.illumination,
    elapsed: 0, duration,
  };
}

// Sample from the actual pose at the click, not the last chapter's endpoint.
// Starting with zero velocity also avoids a lurch after a long idle frame.
export function sampleTrip(trip, camera, target, destination, focus, progress) {
  const t = MathUtils.smootherstep(progress, 0, 1);
  camera.position.lerpVectors(trip.position, destination, t);
  target.lerpVectors(trip.target, focus, t);
  // Turn via the rails when crossing between opposite walls. Interpolating
  // the two sight lines directly would point the lens almost straight down.
  const fromX = trip.target.x - trip.position.x;
  const toX = focus.x - destination.x;
  if (fromX * toX < 0 && Math.abs(trip.position.z - trip.target.z) < 2 && Math.abs(destination.z - focus.z) < 2) {
    target.z -= Math.min(Math.abs(fromX), Math.abs(toX)) * 4 * t * (1 - t);
  }
  // A gradual arch over the lamp replaces the abrupt height clamp at the table.
  if (Math.max(trip.position.z, destination.z) > 0) {
    const z = camera.position.z;
    const crossing = MathUtils.smoothstep(z, -5, -2) * (1 - MathUtils.smoothstep(z, .2, 3));
    const lift = .55 * crossing * 4 * t * (1 - t);
    camera.position.y += lift;
    target.y += lift * .55;
  }
  return t;
}
