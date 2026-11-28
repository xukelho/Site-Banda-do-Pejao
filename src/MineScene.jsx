import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, MathUtils } from "three";

function TunnelLining() {
  const geometry = useMemo(() => {
    const vertices = [];
    const indices = [];
    const around = 32;
    const length = 44;
    for (let zi = 0; zi <= length; zi += 1) {
      const z = 8 - zi * 0.62;
      for (let ai = 0; ai <= around; ai += 1) {
        const angle = (ai / around) * Math.PI;
        const wobble = 1 + Math.sin(zi * 2.13 + ai * 1.8) * 0.018;
        vertices.push(Math.cos(angle) * 3.15 * wobble, 2.15 + Math.sin(angle) * 2.25 * wobble, z);
      }
    }
    for (let zi = 0; zi < length; zi += 1) {
      for (let ai = 0; ai < around; ai += 1) {
        const a = zi * (around + 1) + ai;
        const b = a + around + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const result = new BufferGeometry();
    result.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    result.setIndex(indices);
    result.computeVertexNormals();
    return result;
  }, []);

  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial color="#332a20" roughness={1} side={2} />
  </mesh>;
}

function TunnelSupports() {
  const supports = useMemo(() => Array.from({ length: 15 }, (_, index) => 7 - index * 1.8), []);
  return <group>
    {supports.map((z, index) => (
      <mesh key={index} position={[0, 2.14, z]} scale={[3.12, 2.22, 0.12]} castShadow>
        <torusGeometry args={[0.94, 0.045, 7, 40]} />
        <meshStandardMaterial color={index % 2 ? "#493725" : "#57412b"} roughness={0.96} />
      </mesh>
    ))}
    <mesh position={[-3.12, 1.05, -7]} scale={[0.18, 1.1, 16]} receiveShadow>
      <boxGeometry />
      <meshStandardMaterial color="#29231b" roughness={1} />
    </mesh>
    <mesh position={[3.12, 1.05, -7]} scale={[0.18, 1.1, 16]} receiveShadow>
      <boxGeometry />
      <meshStandardMaterial color="#29231b" roughness={1} />
    </mesh>
  </group>;
}

function Floor() {
  return <group>
    <mesh position={[0, -0.08, -6]} receiveShadow>
      <boxGeometry args={[6.4, 0.2, 34]} />
      <meshStandardMaterial color="#211d18" roughness={1} />
    </mesh>
    {[-0.68, 0.68].map((x) => (
      <mesh key={x} position={[x, 0.035, -6]} receiveShadow>
        <boxGeometry args={[0.055, 0.045, 34]} />
        <meshStandardMaterial color="#514333" metalness={0.55} roughness={0.7} />
      </mesh>
    ))}
    {Array.from({ length: 13 }, (_, i) => (
      <mesh key={i} position={[0, 0.03, 6 - i * 2.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 1.75, 7]} />
        <meshStandardMaterial color="#493a29" roughness={0.96} />
      </mesh>
    ))}
  </group>;
}

function Table() {
  const planks = [-0.52, -0.17, 0.18, 0.53];
  return <group position={[0, 0, -1.15]}>
    {planks.map((z, i) => (
      <mesh key={i} position={[0, 1.16, z]} castShadow receiveShadow>
        <boxGeometry args={[2.55, 0.16, 0.32]} />
        <meshStandardMaterial color={i % 2 ? "#543b28" : "#64472f"} roughness={0.94} />
      </mesh>
    ))}
    {[-1.05, 1.05].flatMap((x) => [-0.47, 0.47].map((z) => (
      <mesh key={x + ":" + z} position={[x, 0.55, z]} castShadow receiveShadow>
        <boxGeometry args={[0.17, 1.1, 0.17]} />
        <meshStandardMaterial color="#493422" roughness={0.95} />
      </mesh>
    )))}
    {[-0.84, 0.84].map((x) => (
      <mesh key={x} position={[x, 0.83, 0]} castShadow>
        <boxGeometry args={[0.12, 0.13, 1.1]} />
        <meshStandardMaterial color="#3b2b20" roughness={1} />
      </mesh>
    ))}
    {[-0.75, -0.35, 0.28, 0.72].map((x, i) => (
      <mesh key={i} position={[x, 1.245, -0.5 + (i % 2) * 0.15]} rotation={[0, 0, (i % 2 ? -1 : 1) * 0.025]}>
        <boxGeometry args={[0.38, 0.008, 0.018]} />
        <meshStandardMaterial color="#8a6742" roughness={1} />
      </mesh>
    ))}
  </group>;
}

function Gasometer({ lightRef, started }) {
  const flame = useRef();
  const glow = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const reveal = started ? MathUtils.smoothstep(t, 1.2, 5.2) : 0;
    if (lightRef.current) lightRef.current.intensity = reveal * (3.6 + Math.sin(t * 8) * 0.16);
    if (flame.current) flame.current.scale.set(0.9 + Math.sin(t * 8) * 0.09, 0.9 + Math.sin(t * 11) * 0.12, 0.9);
    if (glow.current) glow.current.material.emissiveIntensity = reveal * 3;
  });

  return <group position={[0, 1.26, -1.15]}>
    <mesh position={[0, 0.11, 0]} castShadow>
      <cylinderGeometry args={[0.3, 0.34, 0.13, 12]} />
      <meshStandardMaterial color="#6b563b" metalness={0.72} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.42, 0]} castShadow>
      <cylinderGeometry args={[0.19, 0.26, 0.52, 12, 1, true]} />
      <meshStandardMaterial color="#665437" metalness={0.7} roughness={0.32} side={2} />
    </mesh>
    <mesh ref={glow} position={[0, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.19, 0.22, 0.46, 12, 1, true]} />
      <meshStandardMaterial color="#493b25" emissive="#ffad42" emissiveIntensity={0} transparent opacity={0.36} roughness={0.2} side={2} />
    </mesh>
    <mesh position={[0, 0.71, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.21, 0.12, 12]} />
      <meshStandardMaterial color="#75603e" metalness={0.76} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.8, 0]} castShadow>
      <torusGeometry args={[0.16, 0.025, 6, 12]} />
      <meshStandardMaterial color="#806d49" metalness={0.8} roughness={0.25} />
    </mesh>
    <mesh ref={flame} position={[0, 0.57, 0]}>
      <sphereGeometry args={[0.055, 8, 8]} />
      <meshBasicMaterial color="#ffd58b" />
    </mesh>
    <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.24, 0.018, 6, 20, Math.PI]} />
      <meshStandardMaterial color="#806d49" metalness={0.8} roughness={0.3} />
    </mesh>
    <pointLight ref={lightRef} position={[0, 0.58, 0]} color="#ffb85f" intensity={0} distance={9} decay={1.7} castShadow shadow-mapSize={[512, 512]} />
  </group>;
}

function CaveDetails() {
  const stones = useMemo(() => Array.from({ length: 46 }, (_, index) => {
    const side = index % 2 ? 1 : -1;
    const depth = 5 - ((index * 37) % 290) / 10;
    const height = 0.25 + ((index * 19) % 24) / 10;
    return { position: [side * (2.65 + ((index * 13) % 5) / 10), height, depth], scale: [0.12 + (index % 4) * 0.055, 0.12 + (index % 3) * 0.07, 0.16 + (index % 5) * 0.06], rotation: [index * 0.7, index * 1.1, index * 0.3] };
  }), []);
  return <group>
    {stones.map((stone, index) => (
      <mesh key={index} position={stone.position} scale={stone.scale} rotation={stone.rotation} castShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={index % 3 ? "#40362b" : "#514335"} roughness={1} />
      </mesh>
    ))}
  </group>;
}

function CameraMove({ started }) {
  useFrame(({ camera, clock }, delta) => {
    const elapsed = clock.elapsedTime;
    const progress = started ? MathUtils.smoothstep(elapsed, 1.2, 5.2) : 0;
    const idle = started ? MathUtils.smoothstep(elapsed, 5.2, 7) : 0;
    const distance = MathUtils.lerp(8.5, 4.05, progress);
    const drift = idle * 0.08;
    camera.position.x = MathUtils.damp(camera.position.x, Math.sin(elapsed * 0.34) * drift, 2, delta);
    camera.position.y = MathUtils.damp(camera.position.y, 2.15 + Math.sin(elapsed * 0.48) * drift * 0.5, 2, delta);
    camera.position.z = MathUtils.damp(camera.position.z, distance + Math.sin(elapsed * 0.27) * drift, 2, delta);
    camera.lookAt(Math.sin(elapsed * 0.3) * drift * 0.25, 1.42 + Math.sin(elapsed * 0.37) * drift * 0.2, -1.15);
  });
  return null;
}

export function MineScene({ started }) {
  const lightRef = useRef();
  return <>
    <color attach="background" args={["#070604"]} />
    <fog attach="fog" args={["#100d09", 8, 29]} />
    <ambientLight intensity={0.025} />
    <TunnelLining />
    <TunnelSupports />
    <Floor />
    <CaveDetails />
    <Table />
    <Gasometer lightRef={lightRef} started={started} />
    <CameraMove started={started} />
  </>;
}
