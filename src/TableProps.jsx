import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

export function LampCornerPlacement() {
  const { scene } = useThree();
  const lamp = useRef(null);
  useFrame(() => {
    if (!lamp.current) {
      scene.traverse((object) => {
        if (object.isPointLight && object.parent) lamp.current = object.parent;
      });
    }
    if (lamp.current) lamp.current.position.set(-1.05, 1.26, -1.66);
  });
  return null;
}

function Helmet() {
  return <group position={[0.98, 1.265, -1.62]} rotation={[0, -0.28, 0]}>
    <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.38, 0.38, 0.065, 32]} />
      <meshStandardMaterial color="#806536" metalness={0.52} roughness={0.72} />
    </mesh>
    <mesh position={[0, 0.13, 0]} scale={[1, 0.76, 0.92]} castShadow>
      <sphereGeometry args={[0.32, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#a18243" metalness={0.5} roughness={0.67} side={2} />
    </mesh>
    <mesh position={[0, 0.16, 0]} rotation={[0, 0, 0.14]}>
      <boxGeometry args={[0.055, 0.22, 0.48]} />
      <meshStandardMaterial color="#68532f" metalness={0.62} roughness={0.62} />
    </mesh>
    <mesh position={[0, 0.18, 0.29]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.105, 0.14, 0.14, 20]} />
      <meshStandardMaterial color="#817044" metalness={0.72} roughness={0.48} />
    </mesh>
    <mesh position={[0, 0.18, 0.37]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.075, 0.075, 0.025, 20]} />
      <meshStandardMaterial color="#dfbd70" emissive="#9d7c37" emissiveIntensity={0.28} metalness={0.5} roughness={0.35} />
    </mesh>
    {[-0.21, 0.18].map((x, i) => (
      <mesh key={i} position={[x, 0.09, 0]} rotation={[0, 0, (i ? -1 : 1) * 0.26]}>
        <boxGeometry args={[0.025, 0.025, 0.5]} />
        <meshStandardMaterial color="#38291e" roughness={0.96} />
      </mesh>
    ))}
  </group>;
}

function Pickaxe() {
  return <group position={[0.12, 1.285, -0.84]} rotation={[0, -0.24, -0.015]}>
    <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.042, 0.055, 1.18, 12]} />
      <meshStandardMaterial color="#573a25" roughness={0.94} />
    </mesh>
    <mesh position={[0, 0.075, 0.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.065, 0.075, 0.82, 12]} />
      <meshStandardMaterial color="#5d5a50" metalness={0.82} roughness={0.43} />
    </mesh>
    <mesh position={[-0.43, 0.075, 0.5]} rotation={[0, 0, -Math.PI / 2]} castShadow>
      <coneGeometry args={[0.065, 0.22, 8]} />
      <meshStandardMaterial color="#6c685b" metalness={0.82} roughness={0.43} />
    </mesh>
    <mesh position={[0.42, 0.075, 0.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <coneGeometry args={[0.07, 0.18, 8]} />
      <meshStandardMaterial color="#6c685b" metalness={0.82} roughness={0.43} />
    </mesh>
  </group>;
}

function Papers() {
  return <group position={[-0.55, 1.275, -0.91]} rotation={[0, 0.12, 0]}>
    <mesh position={[0, 0, 0]} rotation={[0, 0, -0.045]} receiveShadow>
      <boxGeometry args={[0.62, 0.018, 0.46]} />
      <meshStandardMaterial color="#bca77c" roughness={0.98} />
    </mesh>
    <mesh position={[0.035, 0.016, 0.015]} rotation={[0, 0, 0.025]} receiveShadow>
      <boxGeometry args={[0.55, 0.014, 0.4]} />
      <meshStandardMaterial color="#d0bd93" roughness={0.98} />
    </mesh>
    <mesh position={[-0.19, 0.027, 0.04]} rotation={[0, 0, -0.06]} receiveShadow>
      <boxGeometry args={[0.29, 0.012, 0.37]} />
      <meshStandardMaterial color="#c4ad7c" roughness={0.98} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[0.04, 0.026, -0.1 + i * 0.055]} rotation={[0, 0, 0.025]}>
        <boxGeometry args={[0.31 + (i % 2) * 0.08, 0.002, 0.006]} />
        <meshStandardMaterial color="#786444" roughness={1} />
      </mesh>
    ))}
    <mesh position={[0.19, 0.032, 0.12]} rotation={[0, 0, -0.72]}>
      <boxGeometry args={[0.01, 0.002, 0.14]} />
      <meshStandardMaterial color="#6d6045" roughness={1} />
    </mesh>
  </group>;
}

function Compass() {
  return <group position={[0.13, 1.31, -1.12]} rotation={[0, 0.1, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.14, 0.14, 0.045, 24]} />
      <meshStandardMaterial color="#68542f" metalness={0.78} roughness={0.47} />
    </mesh>
    <mesh position={[0, 0.026, 0]}>
      <cylinderGeometry args={[0.105, 0.105, 0.008, 24]} />
      <meshStandardMaterial color="#c8b37c" metalness={0.45} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.034, 0]} rotation={[0, 0, -0.45]}>
      <boxGeometry args={[0.012, 0.004, 0.15]} />
      <meshStandardMaterial color="#5d3023" metalness={0.45} roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.038, 0]}>
      <sphereGeometry args={[0.018, 10, 8]} />
      <meshStandardMaterial color="#32291d" metalness={0.78} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.044, 0]}>
      <torusGeometry args={[0.107, 0.009, 6, 24]} />
      <meshStandardMaterial color="#817046" metalness={0.74} roughness={0.42} />
    </mesh>
  </group>;
}

function CoalSample() {
  return <group position={[1.25, 1.29, -0.68]} rotation={[0.3, 0.7, 0.15]}>
    <mesh scale={[0.18, 0.13, 0.16]} castShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#191817" metalness={0.22} roughness={0.88} />
    </mesh>
    <mesh position={[0.13, 0.02, 0.04]} scale={[0.08, 0.075, 0.07]} castShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#292622" metalness={0.25} roughness={0.88} />
    </mesh>
  </group>;
}

export function TableProps() {
  return <group>
    <Helmet />
    <Pickaxe />
    <Papers />
    <Compass />
    <CoalSample />
  </group>;
}
