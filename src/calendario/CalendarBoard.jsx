import { useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { Matrix4, SRGBColorSpace } from "three";
import { LocalTextureLoader } from "../mine/LocalTextureLoader.js";
import { calendarAngle, calendarStop, paperHeight, paperWidth } from "../mine/cameraMotion.js";
import oak from "../mine/oak.webp";

// Project the HTML page through the same lens as the backing, including the
// view offset used while the camera travels. The dates remain native buttons.
export default function CalendarBoard({ paper, onOpen }) {
  const board = useRef();
  const wood = useLoader(LocalTextureLoader, oak);
  wood.colorSpace = SRGBColorSpace;
  const screen = useMemo(() => new Matrix4(), []);
  const page = useMemo(() => new Matrix4().set(
    paperWidth / 560, 0, 0, -paperWidth / 2,
    0, -paperHeight / 620, 0, paperHeight / 2,
    0, 0, 1, 0,
    0, 0, 0, 1
  ), []);
  useFrame(({ camera, size }) => {
    const element = paper.current;
    if (!element) return;
    camera.updateMatrixWorld();
    board.current.updateWorldMatrix(true, false);
    const x = size.width / 2, y = size.height / 2;
    screen.set(x,0,0,x, 0,-y,0,y, 0,0,0,0, 0,0,0,1)
      .multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse)
      .multiply(board.current.matrixWorld).multiply(page);
    const m = screen.elements;
    m[10] = 1; // Preserve an invertible CSS transform for hit testing.
    const visible = m[15] + m[3] * 280 + m[7] * 310 > 0;
    element.toggleAttribute("data-projected", visible);
    if (visible) {
      // At rest the page is parallel to the screen. A flat transform lets
      // browsers rasterize the type at the final size, even on small displays.
      const flat = Math.abs(m[3]) + Math.abs(m[7]) < 1e-10;
      element.style.transform = flat
        ? `matrix(${m[0]/m[15]},0,0,${m[5]/m[15]},${m[12]/m[15]},${m[13]/m[15]})`
        : "matrix3d(" + m.join(",") + ")";
      const brightness = .32 + 1.3 / camera.position.distanceTo(board.current.position);
      element.style.filter = brightness >= 1 ? "" : `brightness(${brightness})`;
    }
  });
  return (
    <group ref={board} position={calendarStop} rotation={[0,calendarAngle,0]} onClick={onOpen}>
      <mesh position={[0,0,-.055]} castShadow receiveShadow>
        <boxGeometry args={[paperWidth + .14, paperHeight + .16, .09]} />
        <meshStandardMaterial map={wood} color="#b98453" />
      </mesh>
      {[-1,1].map(side => <group key={side} position={[side * (paperWidth / 2 + .034),0,0]}>
        {[-1,1].map(end => <mesh key={end} position={[0,end * (paperHeight / 2 + .04),-.01]}>
          <sphereGeometry args={[.016,12,8]} />
          <meshStandardMaterial color="#d7a262" metalness={.6} roughness={.32} />
        </mesh>)}
      </group>)}
    </group>
  );
}
