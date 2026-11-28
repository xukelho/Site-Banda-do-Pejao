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
  const scratches = [
    [-0.72, -0.55, 0.48, -0.025], [-0.24, -0.33, 0.22, 0.018],
    [0.31, -0.48, 0.34, -0.02], [0.68, -0.2, 0.26, 0.025],
    [-0.46, 0.04, 0.31, 0.02], [0.08, 0.28, 0.43, -0.018],
    [0.63, 0.52, 0.28, 0.024], [-0.7, 0.5, 0.22, -0.02],
    [-0.05, -0.02, 0.2, -0.04], [0.38, 0.13, 0.19, 0.035],
  ];
  return <group position={[0, 0, -1.15]}>
    {planks.map((z, i) => (
      <mesh key={i} position={[(i % 2 ? 0.018 : -0.015), 1.16 + (i % 2) * 0.008, z]} rotation={[0, 0, (i % 2 ? 0.004 : -0.006)]} castShadow receiveShadow>
        <boxGeometry args={[2.55 - (i === 0 ? 0.08 : 0), 0.16, 0.32]} />
        <meshStandardMaterial color={["#493322", "#38291e", "#513a26", "#403020"][i]} roughness={0.99} />
      </mesh>
    ))}
    {[-1.05, 1.05].flatMap((x) => [-0.47, 0.47].map((z, i) => (
      <mesh key={x + ":" + z} position={[x + (i ? 0.015 : -0.01), 0.55, z]} rotation={[0.012 * i, 0, 0.01 * (x < 0 ? 1 : -1)]} castShadow receiveShadow>
        <boxGeometry args={[0.17, 1.1, 0.17]} />
        <meshStandardMaterial color="#38291d" roughness={0.99} />
      </mesh>
    )))}
    {[-0.84, 0.84].map((x) => (
      <mesh key={x} position={[x, 0.83, 0]} castShadow>
        <boxGeometry args={[0.12, 0.13, 1.1]} />
        <meshStandardMaterial color="#302218" roughness={1} />
      </mesh>
    ))}
    {scratches.map(([x, z, length, angle], i) => (
      <mesh key={"scratch-" + i} position={[x, 1.247, z]} rotation={[0, 0, angle]}>
        <boxGeometry args={[length, 0.006, i % 3 === 0 ? 0.014 : 0.008]} />
        <meshStandardMaterial color={i % 2 ? "#241a13" : "#766047"} roughness={1} />
      </mesh>
    ))}
    {planks.flatMap((z, i) => [-1, 1].map((side) => (
      <mesh key={"nail-" + i + "-" + side} position={[side * (1.12 - (i === 0 ? 0.04 : 0)), 1.249, z]}>
        <cylinderGeometry args={[0.026, 0.026, 0.008, 8]} />
        <meshStandardMaterial color="#211d18" metalness={0.55} roughness={0.82} />
      </mesh>
    )))}
    {[-0.84, 0.82].map((x, i) => (
      <mesh key={"wear-" + i} position={[x, 1.25, -0.39 + i * 0.36]} rotation={[0, 0, 0.025 * (i ? -1 : 1)]}>
        <boxGeometry args={[0.42, 0.006, 0.03]} />
        <meshStandardMaterial color="#806341" roughness={1} />
      </mesh>
    ))}
  </group>;
}

function Gasometer({ lightRef, started }) {
  const flame = useRef();
  const glow = useRef();
  const startedAt = useRef(null);
  useFrame((state) => {
    if (started && startedAt.current === null) startedAt.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime;
    const sinceStart = startedAt.current === null ? 0 : t - startedAt.current;
    const reveal = started ? MathUtils.smoothstep(sinceStart, 0, 4.8) : 0;
    if (lightRef.current) lightRef.current.intensity = reveal * (34 + Math.sin(t * 8) * 0.7);
    if (flame.current) flame.current.scale.set(0.9 + Math.sin(t * 8) * 0.09, 0.9 + Math.sin(t * 11) * 0.12, 0.9);
    if (glow.current) glow.current.material.emissiveIntensity = reveal * 4;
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
    <mesh ref={glow} position={[0, 0.43, 0]}>
      <cylinderGeometry args={[0.19, 0.22, 0.46, 12, 1, true]} />
      <meshStandardMaterial color="#493b25" emissive="#ffad42" emissiveIntensity={0} transparent opacity={0.34} roughness={0.2} side={2} />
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
    <pointLight ref={lightRef} position={[0, 0.58, 0]} color="#ffb85f" intensity={0} distance={17} decay={1.8} castShadow shadow-mapSize={[1024, 1024]} />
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
  const startedAt = useRef(null);
  useFrame(({ camera, clock }, delta) => {
    if (started && startedAt.current === null) startedAt.current = clock.elapsedTime;
    const elapsed = startedAt.current === null ? 0 : clock.elapsedTime - startedAt.current;
    const progress = started ? MathUtils.smoothstep(elapsed, 0, 4.8) : 0;
    const idle = started ? MathUtils.smoothstep(elapsed, 4.8, 6.4) : 0;
    const drift = idle * 0.075;
    const targetX = MathUtils.lerp(0, 2.55, progress) + Math.sin(elapsed * 0.34) * drift;
    const targetY = MathUtils.lerp(2.15, 3.0, progress) + Math.sin(elapsed * 0.48) * drift * 0.4;
    const targetZ = MathUtils.lerp(8.5, 1.35, progress) + Math.sin(elapsed * 0.27) * drift;
    camera.position.x = MathUtils.damp(camera.position.x, targetX, 1.35, delta);
    camera.position.y = MathUtils.damp(camera.position.y, targetY, 1.35, delta);
    camera.position.z = MathUtils.damp(camera.position.z, targetZ, 1.35, delta);
    camera.lookAt(Math.sin(elapsed * 0.3) * drift * 0.2, 1.12 + Math.sin(elapsed * 0.37) * drift * 0.12, -1.15);
  });
  return null;
}

export function MineScene({ started }) {
  const lightRef = useRef();
  return <>
    <color attach="background" args={["#070604"]} />
    <fog attach="fog" args={["#100d09", 7, 22]} />
    <ambientLight intensity={0.045} />
    <TunnelLining />
    <TunnelSupports />
    <Floor />
    <CaveDetails />
    <Table />
    <Gasometer lightRef={lightRef} started={started} />
    <CameraMove started={started} />
  </>;
}
