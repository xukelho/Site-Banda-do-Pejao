import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, CanvasTexture, RepeatWrapping, CatmullRomCurve3, Float32BufferAttribute, MathUtils, Vector3 } from "three";

import { supportZ, supportDepth, gallery } from "./gallery.js";
import { PortraitWall } from "./PortraitWall.jsx";

function TunnelShell() {
  const geometry = useMemo(() => {
    const vertices = [], indices = [], across = 36, length = 44;
    for (let zi = 0; zi <= length; zi++) {
      const z = 8 - zi * 0.62;
      for (let xi = 0; xi <= across; xi++) {
        const u = (xi / across) * 2 - 1, wobble = 1 + Math.sin(zi * 2.13 + xi * 1.8) * 0.012;
        vertices.push(u * 3.15 * wobble, (2.15 + 1.95 * (1 - Math.pow(Math.abs(u), 6))) * wobble, z);
      }
    }
    for (let zi = 0; zi < length; zi++) for (let xi = 0; xi < across; xi++) {
      const a = zi * (across + 1) + xi, b = a + across + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const mesh = new BufferGeometry();
    mesh.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    mesh.setIndex(indices); mesh.computeVertexNormals();
    return mesh;
  }, []);
  return <mesh geometry={geometry} receiveShadow><meshStandardMaterial color="#332a20" roughness={1} side={2} /></mesh>;
}

function timberGrain() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#eee";
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    ctx.fillStyle = y % 64 < 2 ? "#555" : y % 64 === 2 ? "#fff" : "rgba(0,0,0,.12)";
    ctx.fillRect(0, y, 512, 1);
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * 512;
      ctx.fillStyle = Math.random() < .5 ? "rgba(0,0,0,.1)" : "rgba(255,255,255,.25)";
      ctx.fillRect(x, y + Math.sin(x / 47 + y / 30) * 2, Math.random() * 80, 1);
    }
  }
  const map = new CanvasTexture(canvas);
  map.wrapS = RepeatWrapping;
  map.repeat.x = 8;
  map.anisotropy = 4;
  return map;
}

function TunnelFrames() {
  const wood = useMemo(timberGrain, []);
  useEffect(() => () => wood.dispose(), [wood]);
  const frames = useMemo(() => Array.from({length: 15}, (_, frame) => {
    const z = supportZ(frame), roof = x => 2.15 + 1.95 * (1 - Math.pow(Math.abs(x / 3.05), 6));
    const beams = Array.from({length: 8}, (_, i) => {
      const x0 = -3.05 + i * .7625, x1 = x0 + .7625, y0 = roof(x0), y1 = roof(x1);
      return {x:(x0+x1)/2,y:(y0+y1)/2,length:Math.hypot(x1-x0,y1-y0)+.035,angle:Math.atan2(y1-y0,x1-x0)};
    });
    return {z,beams};
  }),[]);
  return <group>
    {frames.map(({z,beams},n) => <group key={n}>
      {[-3.05,3.05].map(x => <mesh key={x} position={[x,1.075,z]} castShadow><boxGeometry args={[.16,2.15,supportDepth]} /><meshStandardMaterial color={n%2?"#493725":"#57412b"} roughness={.96} /></mesh>)}
      {beams.map((b,i) => <mesh key={i} position={[b.x,b.y,z]} rotation={[0,0,b.angle]} castShadow><boxGeometry args={[b.length,.14,supportDepth]} /><meshStandardMaterial color={n%2?"#493725":"#57412b"} roughness={.96} /></mesh>)}
    </group>)}
    {[-3.12,3.12].map(x => <mesh key={x} position={[x,1.075,-7]} receiveShadow><boxGeometry args={[.18,2.15,16]} /><meshStandardMaterial map={wood} color="#29231b" roughness={1} /></mesh>)}
  </group>;
}

function Floor() {
  return <group>
    <mesh position={[0,-.08,-6]} receiveShadow><boxGeometry args={[6.4,.2,34]} /><meshStandardMaterial color="#211d18" roughness={1} /></mesh>
    {[-.68,.68].map(x => <mesh key={x} position={[x,.035,-6]}><boxGeometry args={[.055,.045,34]} /><meshStandardMaterial color="#514333" metalness={.55} roughness={.7} /></mesh>)}
    {Array.from({length:13},(_,i) => <mesh key={i} position={[0,.03,6-i*2.25]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.055,.055,1.75,7]} /><meshStandardMaterial color="#493a29" roughness={.96} /></mesh>)}
  </group>;
}

function Table() {
  const planks=[-.52,-.17,.18,.53];
  return <group position={[0,0,-1.15]}>
    <group scale={[1.32,1,1.3]}>
      {planks.map((z,i) => <mesh key={i} position={[0,1.16+(i%2)*.008,z]} castShadow receiveShadow><boxGeometry args={[2.55,.16,.32]} /><meshStandardMaterial color={["#493322","#38291e","#513a26","#403020"][i]} roughness={.99} /></mesh>)}
      {[[-.72,-.55,.48],[-.24,-.33,.22],[.31,-.48,.34],[.68,-.2,.26],[-.46,.04,.31],[.08,.28,.43],[.63,.52,.28],[-.7,.5,.22]].map(([x,z,len],i) => <mesh key={i} position={[x,1.247,z]} rotation={[0,0,(i%2?1:-1)*.025]}><boxGeometry args={[len,.006,.01]} /><meshStandardMaterial color={i%2?"#241a13":"#766047"} roughness={1} /></mesh>)}
    </group>
    {[-1.38,1.38].flatMap(x => [-.62,.62].map(z => <mesh key={x+":"+z} position={[x,.55,z]} castShadow receiveShadow><boxGeometry args={[.19,1.1,.19]} /><meshStandardMaterial color="#38291d" roughness={.99} /></mesh>))}
    {[-1.1,1.1].map(x => <mesh key={x} position={[x,.83,0]}><boxGeometry args={[.14,.13,1.45]} /><meshStandardMaterial color="#302218" roughness={1} /></mesh>)}
  </group>;
}

function Tube({points,radius,material,segments=32}) {
  const curve=useMemo(()=>new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z))),[points]);
  return <mesh castShadow><tubeGeometry args={[curve,segments,radius,8,false]} />{material}</mesh>;
}

function MinerLamp({lightRef,started}) {
  const flame=useRef(),glow=useRef(),startedAt=useRef(null);
  const handle=useMemo(()=>[[-.29,1.16,-.02],[-.39,1.34,-.02],[-.4,1.68,-.02],[-.32,2.02,-.02],[-.16,2.2,-.02],[0,2.23,-.02],[.16,2.2,-.02],[.32,2.02,-.02],[.4,1.68,-.02],[.39,1.34,-.02],[.29,1.16,-.02]],[]);
  const spout=useMemo(()=>[[.31,1.03,-.02],[.49,1.02,-.02],[.62,1.1,-.02],[.86,1.1,-.02]],[]);
  useFrame(({clock})=>{
    if(started&&startedAt.current===null) startedAt.current=clock.elapsedTime;
    const t=clock.elapsedTime,elapsed=startedAt.current===null?0:t-startedAt.current;
    const reveal=started?MathUtils.smoothstep(elapsed,0,4.8):0;
    if(lightRef.current) lightRef.current.intensity=reveal*(82+Math.sin(t*8)*1.4);
    if(flame.current) flame.current.scale.set(.92+Math.sin(t*8)*.08,.92+Math.sin(t*11)*.1,.92);
    if(glow.current) glow.current.material.emissiveIntensity=reveal*5;
  });
  return <group position={[-1.05,1.26,-1.66]} rotation={[0,0,0]}>
    <group scale={[.375,.375,.375]}>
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
      <mesh position={[0,1.67,-.02]}><cylinderGeometry args={[.07,.07,.32,12]} /><meshStandardMaterial color="#423a2b" metalness={.72} roughness={.58} /></mesh>
      <mesh position={[0,1.86,-.02]}><cylinderGeometry args={[.18,.16,.09,24]} /><meshStandardMaterial color="#51472f" metalness={.72} roughness={.62} /></mesh>
      <Tube points={spout} radius={.035} segments={24} material={<meshStandardMaterial color="#8d7949" metalness={.8} roughness={.56} />} />
    </group>
    <pointLight ref={lightRef} position={[0,.44,.27]} color="#ffc46b" intensity={0} distance={18} decay={1.55} castShadow shadow-mapSize={[1024,1024]} />
  </group>;
}

function CameraMove({started, selected}) {
  const startedAt = useRef(null);
  const target = useMemo(() => new Vector3(0, 1.12, -1.15), []);
  const destination = useMemo(() => new Vector3(), []);
  const focus = useMemo(() => new Vector3(), []);
  useFrame(({camera, clock, size}, delta) => {
    if (started && startedAt.current === null) startedAt.current = clock.elapsedTime;
    const elapsed = started ? clock.elapsedTime - startedAt.current : 0;
    const progress = MathUtils.smoothstep(elapsed, 0, 4.8);
    const drift = MathUtils.smoothstep(elapsed, 4.8, 6.4) * .06;
    let zoom = 1;
    if (selected === null) {
      destination.set(
        MathUtils.lerp(0, 1.8, progress) + Math.sin(elapsed * .34) * drift,
        MathUtils.lerp(2.15, 3.35, progress) + Math.sin(elapsed * .48) * drift * .4,
        MathUtils.lerp(8.5, 4.2, progress) + Math.sin(elapsed * .27) * drift
      );
      focus.set(Math.sin(elapsed * .3) * drift * .2, 1.12 + Math.sin(elapsed * .37) * drift * .12, -1.15);
    } else {
      const [x, y, z] = gallery[selected].position;
      const aspect = size.width / size.height;
      // Stay to the right of the helmet even in portrait orientation.
      const distance = 1.46;
      zoom = distance / Math.max(1.7, 1.03 / aspect, size.height < 500 ? 2.25 : 0);
      destination.set(x - distance, 1.63, z + Math.min(.48, aspect * .3));
      focus.set(x, y - .055, z);
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = selected === null && elapsed < 5 ? 1.35 : 4;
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

export function MineScene({started, selected, onSelect}) {
  const lightRef=useRef();
  return <>
    <color attach="background" args={["#070604"]} />
    <fog attach="fog" args={["#100d09",7,22]} />
    <ambientLight intensity={.045} />
    <TunnelShell /><TunnelFrames /><Floor /><Table />
    <MinerLamp lightRef={lightRef} started={started} />
    <PortraitWall selected={selected} onSelect={onSelect} />
    <CameraMove started={started} selected={selected} />
  </>;
}
