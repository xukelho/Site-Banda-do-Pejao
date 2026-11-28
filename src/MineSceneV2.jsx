import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, MathUtils, Vector3 } from "three";

function TunnelShell() {
  const geometry = useMemo(() => {
    const vertices = [], indices = [], across = 36, length = 44;
    for (let zi = 0; zi <= length; zi++) {
      const z = 8 - zi * 0.62;
      for (let xi = 0; xi <= across; xi++) {
        const u = (xi / across) * 2 - 1;
        const wobble = 1 + Math.sin(zi * 2.13 + xi * 1.8) * 0.012;
        const roof = 2.15 + 1.95 * (1 - Math.pow(Math.abs(u), 6));
        vertices.push(u * 3.15 * wobble, roof * wobble, z);
      }
    }
    for (let zi = 0; zi < length; zi++) for (let xi = 0; xi < across; xi++) {
      const a = zi * (across + 1) + xi, b = a + across + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const mesh = new BufferGeometry();
    mesh.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    return mesh;
  }, []);
  return <mesh geometry={geometry} receiveShadow><meshStandardMaterial color="#332a20" roughness={1} side={2} /></mesh>;
}

function TunnelFrames() {
  const frames = useMemo(() => Array.from({ length: 15 }, (_, frame) => {
    const z = 7 - frame * 1.8;
    const roof = (x) => 2.15 + 1.95 * (1 - Math.pow(Math.abs(x / 3.05), 6));
    const beams = Array.from({ length: 8 }, (_, i) => {
      const x0 = -3.05 + i * 0.7625, x1 = x0 + 0.7625, y0 = roof(x0), y1 = roof(x1);
      return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, length: Math.hypot(x1 - x0, y1 - y0) + 0.035, angle: Math.atan2(y1 - y0, x1 - x0) };
    });
    return { z, beams };
  }), []);
  return <group>
    {frames.map(({ z, beams }, frame) => <group key={frame}>
      {[-3.05, 3.05].map((x) => <mesh key={x} position={[x, 1.075, z]} castShadow><boxGeometry args={[0.16, 2.15, 0.14]} /><meshStandardMaterial color={frame % 2 ? "#493725" : "#57412b"} roughness={0.96} /></mesh>)}
      {beams.map((b, i) => <mesh key={i} position={[b.x, b.y, z]} rotation={[0, 0, b.angle]} castShadow><boxGeometry args={[b.length, 0.14, 0.14]} /><meshStandardMaterial color={frame % 2 ? "#493725" : "#57412b"} roughness={0.96} /></mesh>)}
    </group>)}
    {[-3.12, 3.12].map((x) => <mesh key={x} position={[x, 1.075, -7]} receiveShadow><boxGeometry args={[0.18, 2.15, 16]} /><meshStandardMaterial color="#29231b" roughness={1} /></mesh>)}
  </group>;
}

function MineFloor() {
  return <group>
    <mesh position={[0, -0.08, -6]} receiveShadow><boxGeometry args={[6.4, 0.2, 34]} /><meshStandardMaterial color="#211d18" roughness={1} /></mesh>
    {[-0.68, 0.68].map((x) => <mesh key={x} position={[x, 0.035, -6]}><boxGeometry args={[0.055, 0.045, 34]} /><meshStandardMaterial color="#514333" metalness={0.55} roughness={0.7} /></mesh>)}
    {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[0, 0.03, 6 - i * 2.25]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.055, 0.055, 1.75, 7]} /><meshStandardMaterial color="#493a29" roughness={0.96} /></mesh>)}
  </group>;
}

function Table() {
  const planks = [-0.52, -0.17, 0.18, 0.53];
  const scratches = [[-0.72,-0.55,.48,-.025],[-.24,-.33,.22,.018],[.31,-.48,.34,-.02],[.68,-.2,.26,.025],[-.46,.04,.31,.02],[.08,.28,.43,-.018],[.63,.52,.28,.024],[-.7,.5,.22,-.02],[-.05,-.02,.2,-.04],[.38,.13,.19,.035]];
  return <group position={[0, 0, -1.15]}>
    <group scale={[1.32, 1, 1.3]}>
      {planks.map((z, i) => <mesh key={i} position={[(i % 2 ? .018 : -.015), 1.16 + (i % 2) * .008, z]} rotation={[0, 0, i % 2 ? .004 : -.006]} castShadow receiveShadow><boxGeometry args={[2.55 - (i === 0 ? .08 : 0), .16, .32]} /><meshStandardMaterial color={["#493322","#38291e","#513a26","#403020"][i]} roughness={.99} /></mesh>)}
      {scratches.map(([x,z,len,angle], i) => <mesh key={"scratch"+i} position={[x,1.247,z]} rotation={[0,0,angle]}><boxGeometry args={[len,.006,i%3===0?.014:.008]} /><meshStandardMaterial color={i%2?"#241a13":"#766047"} roughness={1} /></mesh>)}
      {planks.flatMap((z,i) => [-1,1].map(side => <mesh key={"n"+i+side} position={[side*(1.12-(i===0?.04:0)),1.249,z]}><cylinderGeometry args={[.026,.026,.008,8]} /><meshStandardMaterial color="#211d18" metalness={.55} roughness={.82} /></mesh>))}
    </group>
    {[-1.38,1.38].flatMap(x => [-.62,.62].map(z => <mesh key={"leg"+x+z} position={[x,.55,z]} castShadow receiveShadow><boxGeometry args={[.19,1.1,.19]} /><meshStandardMaterial color="#38291d" roughness={.99} /></mesh>))}
    {[-1.1,1.1].map(x => <mesh key={x} position={[x,.83,0]}><boxGeometry args={[.14,.13,1.45]} /><meshStandardMaterial color="#302218" roughness={1} /></mesh>)}
  </group>;
}

function Tube({ points, radius, material, segments = 32 }) {
  const curve = useMemo(() => new CatmullRomCurve3(points.map(([x,y,z]) => new Vector3(x,y,z))), [points]);
  return <mesh castShadow><tubeGeometry args={[curve,segments,radius,8,false]} />{material}</mesh>;
}

function MinerLamp({ lightRef, started }) {
  const flame = useRef(), glow = useRef(), startedAt = useRef(null);
  const handle = useMemo(() => [[-.29,1.16,-.02],[-.39,1.34,-.02],[-.4,1.68,-.02],[-.32,2.02,-.02],[-.16,2.2,-.02],[0,2.23,-.02],[.16,2.2,-.02],[.32,2.02,-.02],[.4,1.68,-.02],[.39,1.34,-.02],[.29,1.16,-.02]], []);
  const spout = useMemo(() => [[.31,1.03,-.02],[.49,1.02,-.02],[.62,1.1,-.02],[.86,1.1,-.02]], []);
  useFrame(({clock}) => {
    if (started && startedAt.current === null) startedAt.current = clock.elapsedTime;
    const t = clock.elapsedTime, elapsed = startedAt.current === null ? 0 : t - startedAt.current;
    const reveal = started ? MathUtils.smoothstep(elapsed,0,4.8) : 0;
    if (lightRef.current) lightRef.current.intensity = reveal * (82 + Math.sin(t*8)*1.4);
    if (flame.current) flame.current.scale.set(.92+Math.sin(t*8)*.08,.92+Math.sin(t*11)*.1,.92);
    if (glow.current) glow.current.material.emissiveIntensity = reveal*5;
  });
  return <group position={[0,1.26,-1.15]} rotation={[0,Math.PI/2,0]}>
    <group scale={[.5,.5,.5]}>
      <mesh position={[0,.34,-.02]} castShadow receiveShadow><cylinderGeometry args={[.32,.34,.64,32]} /><meshStandardMaterial color="#65645c" metalness={.66} roughness={.76} /></mesh>
      <mesh position={[0,.08,-.02]}><torusGeometry args={[.32,.035,8,32]} /><meshStandardMaterial color="#77756b" metalness={.72} roughness={.6} /></mesh>
      <mesh position={[0,.99,-.02]} castShadow receiveShadow><cylinderGeometry args={[.37,.39,.78,32]} /><meshStandardMaterial color="#78683e" metalness={.72} roughness={.57} /></mesh>
      <mesh position={[0,1.39,-.02]} scale={[.37,.19,.37]}><sphereGeometry args={[1,24,16]} /><meshStandardMaterial color="#887547" metalness={.73} roughness={.52} /></mesh>
      <mesh position={[0,.62,-.02]}><torusGeometry args={[.38,.035,8,32]} /><meshStandardMaterial color="#5b5137" metalness={.75} roughness={.55} /></mesh>
      <mesh position={[0,1.02,.27]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.57,.13,.48,40,1,true]} /><meshStandardMaterial color="#887542" metalness={.82} roughness={.48} side={2} /></mesh>
      <mesh ref={glow} position={[0,1.02,.275]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.53,.12,.44,40,1,true]} /><meshStandardMaterial color="#3b3121" emissive="#ffb13d" emissiveIntensity={0} transparent opacity={.62} roughness={.28} side={2} /></mesh>
      <mesh position={[0,1.02,.51]}><torusGeometry args={[.55,.035,8,40]} /><meshStandardMaterial color="#9a8549" metalness={.82} roughness={.48} /></mesh>
      <mesh position={[0,1.02,.38]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.12,.14,.47,20]} /><meshStandardMaterial color="#29251d" metalness={.68} roughness={.52} /></mesh>
      <mesh position={[0,1.02,.66]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.125,.028,8,24]} /><meshStandardMaterial color="#b19b61" metalness={.83} roughness={.39} /></mesh>
      <mesh ref={flame} position={[0,1.02,.72]}><sphereGeometry args={[.07,12,10]} /><meshBasicMaterial color="#fff0b3" /></mesh>
      <Tube points={handle} radius={.045} segments={48} material={<meshStandardMaterial color="#76683f" metalness={.78} roughness={.56} />} />
      {[-1,1].map(side => <mesh key={side} position={[side*.4,1.57,-.02]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.075,.075,.1,12]} /><meshStandardMaterial color="#9a8549" metalness={.8} roughness={.53} /></mesh>)}
      <mesh position={[0,1.67,-.02]}><cylinderGeometry args={[.07,.07,.32,12]} /><meshStandardMaterial color="#423a2b" metalness={.72} roughness={.58} /></mesh>
      <mesh position={[0,1.86,-.02]}><cylinderGeometry args={[.18,.16,.09,24]} /><meshStandardMaterial color="#51472f" metalness={.72} roughness={.62} /></mesh>
      {[0,1,2,3,4].map(i => <mesh key={i} position={[0,1.57+i*.045,-.02]}><torusGeometry args={[.075,.012,5,16]} /><meshStandardMaterial color="#8d7945" metalness={.8} roughness={.55} /></mesh>)}
      <Tube points={spout} radius={.035} segments={24} material={<meshStandardMaterial color="#8d7949" metalness={.8} roughness={.56} />} />
      {Array.from({length:18},(_,i) => {
        const angle=i*2.399, y=.78+((i*17)%55)/100, r=.374;
        return <mesh key={i} position={[Math.cos(angle)*r,y,Math.sin(angle)*r]} rotation={[0,-angle,0]} scale={[.07+(i%3)*.018,.035+(i%2)*.014,.012]}><sphereGeometry args={[1,8,6]} /><meshStandardMaterial color={i%2?"#30291b":"#55482e"} roughness={.98} /></mesh>;
      })}
    </group>
    <pointLight ref={lightRef} position={[0,.59,.36]} color="#ffc46b" intensity={0} distance={18} decay={1.55} castShadow shadow-mapSize={[1024,1024]} />
  </group>;
}

function CaveDetails() {
  const stones = useMemo(() => Array.from({length:46},(_,i) => {
    const side=i%2?1:-1, depth=5-((i*37)%290)/10, height=.25+((i*19)%24)/10;
    return {position:[side*(2.65+((i*13)%5)/10),height,depth],scale:[.12+(i%4)*.055,.12+(i%3)*.07,.16+(i%5)*.06],rotation:[i*.7,i*1.1,i*.3]};
  }),[]);
  return <group>{stones.map((s,i) => <mesh key={i} position={s.position} scale={s.scale} rotation={s.rotation} castShadow><dodecahedronGeometry args={[1,0]} /><meshStandardMaterial color={i%3?"#40362b":"#514335"} roughness={1} /></mesh>)}</group>;
}

function CameraMove({started}) {
  const startedAt=useRef(null);
  useFrame(({camera,clock},delta) => {
    if(started&&startedAt.current===null) startedAt.current=clock.elapsedTime;
    const elapsed=startedAt.current===null?0:clock.elapsedTime-startedAt.current;
    const progress=started?MathUtils.smoothstep(elapsed,0,4.8):0;
    const idle=started?MathUtils.smoothstep(elapsed,4.8,6.4):0, drift=idle*.075;
    camera.position.x=MathUtils.damp(camera.position.x,MathUtils.lerp(0,2.95,progress)+Math.sin(elapsed*.34)*drift,1.35,delta);
    camera.position.y=MathUtils.damp(camera.position.y,MathUtils.lerp(2.15,3.5,progress)+Math.sin(elapsed*.48)*drift*.4,1.35,delta);
    camera.position.z=MathUtils.damp(camera.position.z,MathUtils.lerp(8.5,2.65,progress)+Math.sin(elapsed*.27)*drift,1.35,delta);
    camera.lookAt(Math.sin(elapsed*.3)*drift*.2,1.12+Math.sin(elapsed*.37)*drift*.12,-1.15);
  });
  return null;
}

export function MineScene({started}) {
  const lightRef=useRef();
  return <>
    <color attach="background" args={["#070604"]} />
    <fog attach="fog" args={["#100d09",7,22]} />
    <ambientLight intensity={.045} />
    <TunnelShell /><TunnelFrames /><MineFloor /><CaveDetails /><Table />
    <MinerLamp lightRef={lightRef} started={started} />
    <CameraMove started={started} />
  </>;
}
