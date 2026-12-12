import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { CanvasTexture, ImageLoader, SRGBColorSpace } from "three";
import { gallery, frameHeight, frameWidth } from "./gallery.js";
import portraits from "./assets/musicos.png";

function portraitTexture(sheet, entry) {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 780;
  const ctx = canvas.getContext("2d");
  const [left, top, right, bottom] = entry.bounds;
  ctx.fillStyle = "#ece0c6";
  ctx.fillRect(0, 0, 600, 780);
  ctx.strokeStyle = "#947345";
  ctx.lineWidth = 2;
  ctx.strokeRect(21, 21, 558, 738);
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(sheet, left, top, right - left, bottom - top, 38, 40, 524, 524);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#432913";
  ctx.textAlign = "center";
  ctx.font = "italic 54px Georgia, serif";
  ctx.fillText(entry.name, 300, 667, 500);
  ctx.fillStyle = "#937040";
  ctx.fillRect(166, 593, 110, 2);
  ctx.fillRect(324, 593, 110, 2);
  ctx.fillText("✦", 300, 609);
  ctx.font = "26px Georgia, serif";
  const count = entry.musicians.length;
  ctx.fillText(count === 1 ? "1 músico" : count + " músicos", 300, 718);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function Portrait({ entry, index, sheet, onSelect }) {
  const texture = useMemo(() => portraitTexture(sheet, entry), [sheet, entry]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={entry.position} rotation={[0, -Math.PI / 2, 0]}
      onClick={event => {
        event.stopPropagation();
        if (event.delta < 6) onSelect(index);
      }}
      onPointerOver={e => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = ""; }}
    >
      {[-.24, .24].map(offset => (
        <mesh key={offset} position={[offset, 1.18, .025]}>
          <cylinderGeometry args={[.006, .006, 1.52, 6]} />
          <meshStandardMaterial color="#554638" metalness={.5} />
        </mesh>
      ))}
      <mesh position={[0, 0, .032]}>
        <boxGeometry args={[frameWidth, frameHeight, .064]} />
        <meshStandardMaterial color="#58301a" />
      </mesh>
      <mesh position={[0, 0, .067]}>
        <boxGeometry args={[frameWidth - .022, frameHeight - .022, .018]} />
        <meshStandardMaterial color="#c59b57" metalness={.44} roughness={.48} />
      </mesh>
      <mesh position={[0, 0, .078]}>
        <boxGeometry args={[frameWidth - .042, frameHeight - .042, .022]} />
        <meshStandardMaterial color="#361d12" />
      </mesh>
      <mesh position={[0, 0, .09]}>
        <boxGeometry args={[frameWidth - .085, frameHeight - .085, .018]} />
        <meshStandardMaterial color="#d5aa62" metalness={.35} />
      </mesh>
      <mesh position={[0, 0, .1]}>
        <planeGeometry args={[frameWidth - .11, frameHeight - .11]} />
        <meshStandardMaterial map={texture} />
      </mesh>
    </group>
  );
}

export function PortraitWall({ selected, onSelect }) {
  const sheet = useLoader(ImageLoader, portraits);
  const light = useRef();
  useFrame((_, delta) => {
    const blend = 1 - Math.exp(-4 * delta);
    const lamp = light.current;
    lamp.intensity += ((selected === null ? 0 : 2.4) - lamp.intensity) * blend;
    lamp.position.z += (gallery[selected ?? 0].position[2] - lamp.position.z) * blend;
  });
  return <>
    <pointLight ref={light} position={[1, 2.05, gallery[0].position[2]]} color="#fff0d9" distance={5} intensity={0} />
    {gallery.map((entry, index) => (
      <Portrait key={entry.name} {...{entry, index, sheet, onSelect}} />
    ))}
  </>;
}
