import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace } from "three";
import { placeholderPortrait } from "./placeholders.js";
import { frameHeight, frameWidth, frameDepth } from "./gallery.js";

function paintPortrait(canvas, member, photo) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f4e5c7";
  ctx.fillRect(0, 0, 352, 448);
  ctx.strokeStyle = "#906737";
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 332, 428);
  ctx.textAlign = "center";
  if (photo) {
    const scale = Math.max(300 / photo.width, 290 / photo.height);
    const w = 300 / scale, h = 290 / scale;
    ctx.drawImage(photo, (photo.width-w)/2, (photo.height-h)/2, w, h, 26, 26, 300, 290);
  } else {
    const gradient = ctx.createRadialGradient(165, 130, 12, 176, 171, 211);
    gradient.addColorStop(0, "#435451");
    gradient.addColorStop(1, "#101c1b");
    ctx.fillStyle = gradient;
    ctx.fillRect(26, 26, 300, 290);
    ctx.strokeStyle = "#d5b67e";
    ctx.strokeRect(36, 36, 280, 270);
    for (const radius of [108, 115]) {
      ctx.beginPath();
      ctx.arc(176, 171, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#e1bc7d";
    ctx.font = "32px Georgia, serif";
    ctx.fillText("✦", 176, 110);
    ctx.fillText("✦", 176, 256);
    ctx.font = "92px Georgia, serif";
    ctx.fillStyle = "#ffe6b4";
    ctx.fillText(member.initials, 176, 202, 180);
  }
  ctx.fillStyle = "#301e0c";
  ctx.font = "bold 37px Georgia, serif";
  ctx.fillText(member.shortName, 176, 366, 304);
  ctx.fillStyle = "#674327";
  ctx.font = "27px Georgia, serif";
  ctx.fillText(member.instrument, 176, 408, 304);
}

function Portrait({ member, highlighted, onOpen, onHover }) {
  const invalidate = useThree(state => state.invalidate);
  const [hovered, setHovered] = useState(false);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 352;
    canvas.height = 448;
    paintPortrait(canvas, member);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [member]);

  useEffect(() => {
    const photo = new Image();
    photo.onload = () => {
      paintPortrait(texture.image, member, photo);
      texture.needsUpdate = true;
      invalidate();
    };
    if (member.photo) {
      photo.onerror = () => {
        photo.onerror = null;
        photo.src = placeholderPortrait(member);
      };
    }
    photo.src = member.photo || placeholderPortrait(member);
    return () => {
      photo.onload = photo.onerror = null;
      texture.dispose();
    };
  }, [member, texture, invalidate]);

  const active = hovered || highlighted;
  return (
    <group position={member.position} rotation={[0, -Math.PI / 2, 0]}
      onClick={event => {
        event.stopPropagation();
        if (event.delta < 6) onOpen(member);
      }}
      onPointerOver={event => {
        event.stopPropagation();
        setHovered(true);
        onHover(member);
      }}
      onPointerOut={() => { setHovered(false); onHover(null); }}
    >
      <mesh position={[0, 0, frameDepth / 2]}>
        <boxGeometry args={[frameWidth, frameHeight, frameDepth]} />
        <meshStandardMaterial color="#482814" />
      </mesh>
      <mesh position={[0, 0, frameDepth]}>
        <boxGeometry args={[frameWidth - .014, frameHeight - .014, .012]} />
        <meshStandardMaterial color="#c1995d" metalness={.3} emissive={active ? "#ffac40" : "#1c1005"} />
      </mesh>
      <mesh position={[0, 0, frameDepth + .007]}>
        <planeGeometry args={[frameWidth - .034, frameHeight - .034]} />
        <meshBasicMaterial map={texture} toneMapped={false} color={active ? "#ffffff" : "#f1dfca"} />
      </mesh>
    </group>
  );
}

function Wall({ wall, highlight, ...props }) {
  // Two suspension wires per column, behind both rows.
  return <>
    {wall.members.slice(0, 4).map(({position: [x,,z]}) => [-.12,.12].map(offset => (
      <mesh key={z + offset} position={[x, 2.26, z + offset]}>
        <cylinderGeometry args={[.004, .004, 2.06, 5]} />
        <meshStandardMaterial color="#554638" metalness={.5} />
      </mesh>
    )))}
    {wall.members.map(member => (
      <Portrait key={member.id} member={member} {...props} highlighted={highlight === member.id} />
    ))}
  </>;
}

export function PortraitWall({ walls, selected, ...props }) {
  const light = useRef();
  useFrame((_, delta) => {
    const blend = 1 - Math.exp(-4 * delta);
    const lamp = light.current;
    lamp.intensity += ((selected === null ? 0 : 2.4) - lamp.intensity) * blend;
    lamp.position.z += (walls[selected ?? 0].position[2] - lamp.position.z) * blend;
  });
  return <>
    <pointLight ref={light} position={[1, 2.05, walls[0].position[2]]} color="#fff0d9" distance={5} intensity={0} />
    {walls.map((wall, index) => (
      <Wall key={index} wall={wall} {...props} />
    ))}
  </>;
}
