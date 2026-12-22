import { LocalTextureLoader } from "../mine/LocalTextureLoader.js";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace } from "three";
import { frameDistance } from "../mine/cameraMotion.js";
import { chapters } from "./chapters.js";

const closure = chapters.findIndex(c => c.year === "1995");

function datePlate(year) {
  const panel = document.createElement("canvas");
  panel.width = 480;
  panel.height = 144;
  const ctx = panel.getContext("2d");
  const metal = ctx.createLinearGradient(0,0,480,144);
  metal.addColorStop(0, "#664326");
  metal.addColorStop(.43, "#d5a469");
  metal.addColorStop(1, "#895e36");
  ctx.fillStyle = metal;
  ctx.fillRect(0,0,480,144);
  ctx.strokeStyle = ctx.fillStyle = "#301e12";
  ctx.lineWidth = 3;
  ctx.strokeRect(8,8,464,128);
  ctx.textAlign = "center";
  ctx.font = "bold 112px Georgia, serif";
  ctx.fillText(year,240,111);
  for (const x of [36,444]) {
    ctx.beginPath();
    ctx.arc(x,72,8,0,2*Math.PI);
    ctx.fill();
  }
  const map = new CanvasTexture(panel);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function Exhibit({ item, position, active, onOpen }) {
  const photo = useLoader(LocalTextureLoader, item.image);
  photo.colorSpace = SRGBColorSpace;
  const plate = useMemo(() => datePlate(item.year), [item.year]);
  useEffect(() => () => plate.dispose(), [plate]);
  const ratio = photo.image.width / photo.image.height;
  const width = Math.min(1.65, 1.65 * ratio);
  const height = width / ratio;
  return (
    <group position={position} rotation={[0,.9,0]}
      onClick={e => { if (active && e.delta < 6) { e.stopPropagation(); onOpen(item); } }}>
      <mesh>
        <boxGeometry args={[width+.24,height+.24,.09]} />
        <meshStandardMaterial color="#542f17" />
      </mesh>
      <mesh position={[0,0,.052]}>
        <planeGeometry args={[width+.14,height+.14]} />
        <meshBasicMaterial color="#efd9ae" toneMapped={false}/>
      </mesh>
      <mesh position={[0,0,.057]}>
        <planeGeometry args={[width,height]} />
        <meshBasicMaterial map={photo} toneMapped={false} color={active ? "#fff9eb" : "#877158"}/>
      </mesh>
      <mesh position={[0,-height/2-.32,.06]}>
        <boxGeometry args={[.9,.27,.045]} />
        <meshBasicMaterial map={plate} toneMapped={false}/>
      </mesh>
      <mesh position={[0,0,-.085]}>
        <boxGeometry args={[.09,3,.07]} />
        <meshStandardMaterial color="#41362d" />
      </mesh>
    </group>
  );
}

export default function Tracks({ travel, stops, index, setPicture }) {
  const lamp = useRef();
  useFrame(({camera}) => {
    // Briefly dim the lamp as we pass the closure of the mines.
    const dark = closure < 0 ? 0 : Math.max(0, 1 - Math.abs(camera.position.z - frameDistance - stops[closure][2] - 2.5) / 2);
    lamp.current.position.z = camera.position.z - 1.7;
    lamp.current.intensity = 36 * travel.current * (1 - .95 * dark);
  });
  return (
    <>
      <pointLight ref={lamp} position={[-.5,2.4,0]} color="#ffbb74" distance={8} intensity={0} />
      {chapters.map((item, i) => <Exhibit key={item.id} item={item} position={stops[i]}
        active={i === index} onOpen={setPicture} />)}
    </>
  );
}
