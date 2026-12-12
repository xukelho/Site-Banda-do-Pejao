import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Vector3 } from "three";
import { Workshop } from "./objects/Parts";
import { TableProps } from "./TableProps";

function CameraMove({started, focusPoint}) {
  const startedAt = useRef(null);
  const target = useMemo(() => new Vector3(0, 1.46, -1.15), []);
  const destination = useMemo(() => new Vector3(), []);
  const focus = useMemo(() => new Vector3(), []);
  useFrame(({camera, clock, size}, delta) => {
    if (started && startedAt.current === null) startedAt.current = clock.elapsedTime;
    const elapsed = started ? clock.elapsedTime - startedAt.current : 0;
    const progress = MathUtils.smoothstep(elapsed, 0, 4.8);
    const drift = MathUtils.smoothstep(elapsed, 4.8, 6.4) * .06;
    let zoom = 1;
    if (!focusPoint) {
      destination.set(
        MathUtils.lerp(0, 1.36, progress) + Math.sin(elapsed * .34) * drift,
        MathUtils.lerp(2.15, 2.63, progress) + Math.sin(elapsed * .48) * drift * .4,
        MathUtils.lerp(8.5, 4.63, progress) + Math.sin(elapsed * .27) * drift
      );
      const offset = MathUtils.smoothstep(camera.aspect, .7, 1.55) * progress;
      focus.set(-1.32 * offset + Math.sin(elapsed * .3) * drift * .2, 1.46 + Math.sin(elapsed * .37) * drift * .12, -1.15);
    } else {
      const [x, y, z] = focusPoint;
      const aspect = size.width / size.height;
      // Keep the lens above the helmet and aim at the face of the frame.
      const distance = 1.05;
      zoom = distance / Math.max(1.7, 1.03 / aspect, size.height < 500 ? 2.25 : 0);
      destination.set(x - .1 - distance, 1.77, z + Math.min(.23, aspect * .15));
      focus.set(x - .1, y - .045, z);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = !focusPoint && elapsed < 5 ? 1.35 : 4;
    const blend = reduced ? 1 : 1 - Math.exp(-speed * delta);
    camera.position.lerp(destination, blend);
    target.lerp(focus, blend);
    if (Math.abs(camera.zoom - zoom) > .0001) {
      camera.zoom = MathUtils.lerp(camera.zoom, zoom, blend);
      camera.updateProjectionMatrix();
    }
    camera.lookAt(target);
  });
  return null;
}

export function MineScene({started, focusPoint}) {
  return <>
    <Workshop>
      <group position={[0,0,-1.15]}>
        <TableProps started={started}/>
      </group>
    </Workshop>
    <CameraMove started={started} focusPoint={focusPoint}/>
  </>;
}
