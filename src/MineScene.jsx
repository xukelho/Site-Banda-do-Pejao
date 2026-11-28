import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, MathUtils, Vector3 } from "three";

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
    <group scale={[1.32, 1, 1.3]}>
      {planks.map((z, i) => (
        <mesh key={i} position={[(i % 2 ? 0.018 : -0.015), 1.16 + (i % 2) * 0.008, z]} rotation={[0, 0, (i % 2 ? 0.004 : -0.006)]} castShadow receiveShadow>
          <boxGeometry args={[2.55 - (i === 0 ? 0.08 : 0), 0.16, 0.32]} />
          <meshStandardMaterial color={["#493322", "#38291e", "#513a26", "#403020"][i]} roughness={0.99} />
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
    </group>
    {[-1.38, 1.38].flatMap((x) => [-0.62, 0.62].map((z, i) => (
      <mesh key={"leg-" + x + "-" + z} position={[x + (i ? 0.012 : -0.01), 0.55, z]} rotation={[0.012 * i, 0, 0.01 * (x < 0 ? 1 : -1)]} castShadow receiveShadow>
        <boxGeometry args={[0.19, 1.1, 0.19]} />
        <meshStandardMaterial color="#38291d" roughness={0.99} />
      </mesh>
    )))}
    {[-1.1, 1.1].map((x) => (
      <mesh key={"brace-" + x} position={[x, 0.83, 0]} castShadow>
        <boxGeometry args={[0.14, 0.13, 1.45]} />
        <meshStandardMaterial color="#302218" roughness={1} />
      </mesh>
    ))}
  </group>;
}

function Tube({ points, radius, material, segments = 32 }) {
  const curve = useMemo(() => new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), [points]);
  const geometry = useMemo(() => curve, [curve]);
  return <mesh castShadow>
    <tubeGeometry args={[geometry, segments, radius, 8, false]} />
    {material}
  </mesh>;
}

function MinerLamp({ lightRef, started }) {
  const flame = useRef();
  const glow = useRef();
  const startedAt = useRef(null);
  const handlePoints = useMemo(() => [
    [-0.29, 1.16, -0.02], [-0.39, 1.34, -0.02], [-0.4, 1.68, -0.02],
    [-0.32, 2.02, -0.02], [-0.16, 2.2, -0.02], [0, 2.23, -0.02],
    [0.16, 2.2, -0.02], [0.32, 2.02, -0.02], [0.4, 1.68, -0.02],
    [0.39, 1.34, -0.02], [0.29, 1.16, -0.02],
  ], []);
  const spoutPoints = useMemo(() => [[0.31, 1.03, -0.02], [0.49, 1.02, -0.02], [0.62, 1.1, -0.02], [0.86, 1.1, -0.02]], []);
  useFrame((state) => {
    if (started && startedAt.current === null) startedAt.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime;
    const elapsed = startedAt.current === null ? 0 : t - startedAt.current;
    const reveal = started ? MathUtils.smoothstep(elapsed, 0, 4.8) : 0;
    if (lightRef.current) lightRef.current.intensity = reveal * (82 + Math.sin(t * 8) * 1.4);
    if (flame.current) flame.current.scale.set(0.92 + Math.sin(t * 8) * 0.08, 0.92 + Math.sin(t * 11) * 0.1, 0.92);
    if (glow.current) glow.current.material.emissiveIntensity = reveal * 5;
  });

  return <group position={[0, 1.26, -1.15]} rotation={[0, Math.PI / 4, 0]}>
    {/* Galvanized cylindrical fuel reservoir */}
    <mesh position={[0, 0.34, -0.02]} castShadow receiveShadow>
      <cylinderGeometry args={[0.32, 0.34, 0.64, 32]} />
      <meshStandardMaterial color="#65645c" metalness={0.66} roughness={0.76} />
    </mesh>
    <mesh position={[0, 0.08, -0.02]} castShadow>
      <torusGeometry args={[0.32, 0.035, 8, 32]} />
      <meshStandardMaterial color="#77756b" metalness={0.72} roughness={0.6} />
    </mesh>
    {/* Tarnished brass pressure vessel */}
    <mesh position={[0, 0.99, -0.02]} castShadow receiveShadow>
      <cylinderGeometry args={[0.37, 0.39, 0.78, 32, 1, false]} />
      <meshStandardMaterial color="#78683e" metalness={0.72} roughness={0.57} />
    </mesh>
    <mesh position={[0, 1.39, -0.02]} scale={[0.37, 0.19, 0.37]} castShadow>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color="#887547" metalness={0.73} roughness={0.52} />
    </mesh>
    <mesh position={[0, 0.62, -0.02]} castShadow>
      <torusGeometry args={[0.38, 0.035, 8, 32]} />
      <meshStandardMaterial color="#5b5137" metalness={0.75} roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.77, -0.02]}>
      <torusGeometry args={[0.382, 0.012, 6, 32]} />
      <meshStandardMaterial color="#a18a50" metalness={0.78} roughness={0.48} />
    </mesh>

    {/* Wide forward reflector and dark burner nozzle */}
    <mesh position={[0, 1.02, 0.27]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.57, 0.13, 0.48, 40, 1, true]} />
      <meshStandardMaterial color="#887542" metalness={0.82} roughness={0.48} side={2} />
    </mesh>
    <mesh ref={glow} position={[0, 1.02, 0.275]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.53, 0.12, 0.44, 40, 1, true]} />
      <meshStandardMaterial color="#3b3121" emissive="#ffb13d" emissiveIntensity={0} transparent opacity={0.62} roughness={0.28} side={2} />
    </mesh>
    <mesh position={[0, 1.02, 0.51]}>
      <torusGeometry args={[0.55, 0.035, 8, 40]} />
      <meshStandardMaterial color="#9a8549" metalness={0.82} roughness={0.48} />
    </mesh>
    <mesh position={[0, 1.02, 0.38]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.14, 0.47, 20]} />
      <meshStandardMaterial color="#29251d" metalness={0.68} roughness={0.52} />
    </mesh>
    <mesh position={[0, 1.02, 0.66]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.125, 0.028, 8, 24]} />
      <meshStandardMaterial color="#b19b61" metalness={0.83} roughness={0.39} />
    </mesh>
    <mesh ref={flame} position={[0, 1.02, 0.72]}>
      <sphereGeometry args={[0.07, 12, 10]} />
      <meshBasicMaterial color="#fff0b3" />
    </mesh>

    {/* Tall carrying bail, hinge pins, screw adjuster and side fuel valve */}
    <Tube points={handlePoints} radius={0.045} material={<meshStandardMaterial color="#76683f" metalness={0.78} roughness={0.56} />} segments={48} />
    {[-1, 1].map((side) => (
      <mesh key={"hinge-" + side} position={[side * 0.4, 1.57, -0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.1, 12]} />
        <meshStandardMaterial color="#9a8549" metalness={0.8} roughness={0.53} />
      </mesh>
    ))}
    <mesh position={[0, 1.67, -0.02]}>
      <cylinderGeometry args={[0.07, 0.07, 0.32, 12]} />
      <meshStandardMaterial color="#423a2b" metalness={0.72} roughness={0.58} />
    </mesh>
    <mesh position={[0, 1.86, -0.02]} castShadow>
      <cylinderGeometry args={[0.18, 0.16, 0.09, 24]} />
      <meshStandardMaterial color="#51472f" metalness={0.72} roughness={0.62} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={"thread-" + i} position={[0, 1.57 + i * 0.045, -0.02]}>
        <torusGeometry args={[0.075, 0.012, 5, 16]} />
        <meshStandardMaterial color="#8d7945" metalness={0.8} roughness={0.55} />
      </mesh>
    ))}
    <Tube points={spoutPoints} radius={0.035} material={<meshStandardMaterial color="#8d7949" metalness={0.8} roughness={0.56} />} segments={24} />

    {/* Scattered dark tarnish on the brass cylinder */}
    {Array.from({ length: 18 }, (_, i) => {
      const angle = i * 2.399;
      const y = 0.78 + ((i * 17) % 55) / 100;
      const radius = 0.374;
      return <mesh key={"patina-" + i} position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]} rotation={[0, -angle, 0]} scale={[0.07 + (i % 3) * 0.018, 0.035 + (i % 2) * 0.014, 0.012]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color={i % 2 ? "#30291b" : "#55482e"} roughness={0.98} />
      </mesh>;
    })}
    <pointLight ref={lightRef} position={[0, 1.18, 0.48]} color="#ffc46b" intensity={0} distance={18} decay={1.55} castShadow shadow-mapSize={[1024, 1024]} />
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
    <MinerLamp lightRef={lightRef} started={started} />
    <CameraMove started={started} />
  </>;
}
