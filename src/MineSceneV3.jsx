import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Vector3 } from "three";
import { calendarStop, frameCalendar, frameDisplay, frameHistory, sampleTrip, startTrip } from "./mine/cameraMotion.js";
import { Workshop } from "./objects/Parts";
import Displays from "./arquivo/Displays.jsx";
import { TableProps } from "./TableProps";

function CameraMove({started, focusPoint, stop, touring, software, travel}) {
  const agenda = stop === calendarStop;
  const display = stop?.side ? stop : null;
  const history = stop && !agenda && !display;
  const previous = useRef(undefined);
  const trip = useRef(null);
  const { gl, invalidate } = useThree();
  const viewport = useRef(null);
  // The drawing buffer stays at full size. The controls only crop the visible
  // window, so zoom and the optical centre can move instead of jumping.
  useLayoutEffect(() => {
    const canvas = gl.domElement.closest(".mine-canvas");
    const scene = canvas.parentElement;
    const main = scene.closest("main");
    if (display && previous.current !== stop) main.style.setProperty("--visit", 0);
    const menu = main.querySelector(".topbar");
    const frame = (history ? scene.closest(".ride-window")
      : display ? main.querySelector(".exhibit-view") : scene) ?? scene;
    function measure() {
      const bar = agenda ? menu?.offsetHeight ?? 0 : 0;
      const top = display ? menu?.offsetHeight ?? 0 : history ? -scene.offsetTop : bar - canvas.offsetTop;
      viewport.current = { width: frame.clientWidth, height: frame.clientHeight - bar, top, main };
      invalidate();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    if (menu) observer.observe(menu);
    measure();
    return () => observer.disconnect();
  }, [gl, invalidate, stop, focusPoint, touring, agenda, history, display, started]);
  const startedAt = useRef(null);
  const target = useMemo(() => new Vector3(0, 1.46, -1.15), []);
  const destination = useMemo(() => new Vector3(), []);
  const focus = useMemo(() => new Vector3(), []);
  useFrame(({camera, clock, size}, delta) => {
    const { width, height, top, main } = viewport.current;
    // A direct link can mount the camera before its panel has been laid out.
    // ResizeObserver invalidates the frame once both rectangles have a size.
    if (width <= 0 || height <= 0 || size.width <= 0 || size.height <= 0) return;
    const aspect = size.width / height;
    const offset = (size.height - height) / 2 - top;
    if (started && startedAt.current === null) startedAt.current = clock.elapsedTime;
    const elapsed = started ? clock.elapsedTime - startedAt.current : 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = reduced ? 1 : MathUtils.smoothstep(elapsed, 0, 4.8);
    const drift = software || reduced ? 0 : MathUtils.smoothstep(elapsed, 4.8, 6.4) * .06;
    let zoom = 1;
    let offsetX = 0;
    if (display) {
      zoom = frameDisplay(display, width, height, destination, focus, camera.fov);
      offsetX = (size.width - width) / 2;
    } else if (agenda) {
      zoom = frameCalendar(aspect, destination, focus, camera.fov);
    } else if (history) {
      zoom = frameHistory(stop, aspect, destination, focus);
    } else if (!focusPoint) {
      destination.set(
        MathUtils.lerp(0, 1.36, progress) + Math.sin(elapsed * .34) * drift,
        MathUtils.lerp(2.15, 2.63, progress) + Math.sin(elapsed * .48) * drift * .4,
        MathUtils.lerp(8.5, 4.63, progress) + Math.sin(elapsed * .27) * drift
      );
      const pan = MathUtils.smoothstep(camera.aspect, .7, 1.55) * progress;
      focus.set(-1.32 * pan + Math.sin(elapsed * .3) * drift * .2, 1.46 + Math.sin(elapsed * .37) * drift * .12, -1.15);
    } else {
      const [x, y, z] = focusPoint;
      // Keep the lens above the helmet and aim at the face of the frame.
      const distance = 1.45;
      zoom = distance / Math.max(1.40, 2.27 / aspect);
      destination.set(x - .057 - distance, y + .15, z);
      focus.set(x - .057, y, z);
    }
    zoom *= height / size.height;
    const direct = previous.current === undefined;
    const changed = previous.current !== stop;
    if (changed) {
      trip.current = direct || reduced ? null
        : startTrip(camera, target, destination, travel.current, previous.current && previous.current !== calendarStop && !previous.current.side && history);
      previous.current = stop;
    }
    const motion = trip.current;
    let nextZoom, nextOffset;
    let arrival = 1;
    let departure = 0;
    if (motion && !reduced) {
      // A stalled frame must not skip the entire path over the table.
      if (!changed) motion.elapsed += Math.min(delta, motion.duration * (software ? .15 : .065));
      const t = sampleTrip(motion, camera, target, destination, focus, motion.elapsed / motion.duration);
      arrival = MathUtils.smoothstep(t, .5, 1);
      departure = (motion.illumination ?? 0) * (1 - MathUtils.smoothstep(t, 0, .5));
      offsetX = MathUtils.lerp(motion.offsetX, offsetX, t);
      nextZoom = MathUtils.lerp(motion.zoom, zoom, t);
      nextOffset = MathUtils.lerp(motion.offset, offset, t);
      travel.current = MathUtils.lerp(motion.light, history ? 1 : 0, t);
      if (t === 1) trip.current = null;
    } else {
      trip.current = null;
      const speed = !focusPoint && elapsed < 5 ? 1.35 : 4;
      const blend = reduced || stop ? 1 : 1 - Math.exp(-speed * delta);
      camera.position.lerp(destination, blend);
      target.lerp(focus, blend);
      nextZoom = blend === 1 ? zoom : MathUtils.lerp(camera.zoom, zoom, blend);
      nextOffset = MathUtils.lerp(camera.view?.offsetY ?? 0, offset, blend);
      travel.current = history ? 1 : 0;
    }
    if (motion || changed || reduced) {
      main.style.setProperty("--travel", travel.current);
      main.style.setProperty("--visit", display ? arrival : 0);
      main.toggleAttribute("data-arrived", travel.current === 1);
    }
    camera.userData.exhibit = departure ? motion.exhibit : display;
    camera.userData.illumination = departure || (display ? arrival : 0);
    camera.zoom = nextZoom;
    camera.setViewOffset(size.width, size.height, offsetX, nextOffset, size.width, size.height);
    camera.lookAt(target);
    const moving = camera.position.distanceToSquared(destination) > .00001 ||
      target.distanceToSquared(focus) > .00001 || Math.abs(camera.zoom - zoom) > .0001;
    const animate = touring && !reduced && (!software || elapsed < 4.8);
    if (animate || trip.current || ((touring || stop) && moving)) invalidate();
  }, -1);
  return null;
}

export function MineScene({started, focusPoint, stop, touring, software, travel}) {
  return <>
    <Workshop>
      <Displays />
      <group position={[0,0,-1.15]}>
        <TableProps started={started}/>
      </group>
    </Workshop>
    <CameraMove started={started} focusPoint={focusPoint} stop={stop} touring={touring} software={software} travel={travel}/>
  </>;
}
