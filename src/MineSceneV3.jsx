import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, MathUtils, Vector3 } from "three";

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
    if(lightRef.current) lightRef.current.intensity=reveal*(32+Math.sin(t*8)*1.4);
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
    <pointLight ref={lightRef} position={[0,.44,.27]} color="#ffc46b" intensity={0} distance={18} decay={1.55} castShadow shadow-autoUpdate={false} shadow-needsUpdate={true} shadow-normalBias={.012} shadow-mapSize={[512,512]} />
  </group>;
}

function CameraMove({started}) {
  const startedAt=useRef(null);
  useFrame(({camera,clock},delta)=>{
    if(started&&startedAt.current===null) startedAt.current=clock.elapsedTime;
    const elapsed=startedAt.current===null?0:clock.elapsedTime-startedAt.current;
    const progress=started?MathUtils.smoothstep(elapsed,0,4.8):0;
    const idle=started?MathUtils.smoothstep(elapsed,4.8,6.4):0,drift=idle*.06;
    camera.position.x=MathUtils.damp(camera.position.x,MathUtils.lerp(0,1.36,progress)+Math.sin(elapsed*.34)*drift,1.35,delta);
    camera.position.y=MathUtils.damp(camera.position.y,MathUtils.lerp(2.15,2.63,progress)+Math.sin(elapsed*.48)*drift*.4,1.35,delta);
    camera.position.z=MathUtils.damp(camera.position.z,MathUtils.lerp(8.5,4.63,progress)+Math.sin(elapsed*.27)*drift,1.35,delta);
    const offset = MathUtils.smoothstep(camera.aspect,.7,1.55)*progress;
    camera.lookAt(-1.32*offset+Math.sin(elapsed*.3)*drift*.2,1.46+Math.sin(elapsed*.37)*drift*.12,-1.15);
  });
  return null;
}

export function MineScene({started}) {
  const lightRef=useRef();
  return <>
    <Table />
    <MinerLamp lightRef={lightRef} started={started} />
    <CameraMove started={started} />
  </>;
}
