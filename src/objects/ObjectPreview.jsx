import { useState, useLayoutEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { ContactShadows } from "@react-three/drei/core/ContactShadows";
import { Workshop } from "./Parts";
import { Table } from "./Table";
import { Gasometer } from "./Gasometer";
import { Helmet } from "./Helmet";
import { Pickaxe } from "./Pickaxe";
import { Papers, Compass } from "./Prints";
import { Coal } from "./Coal";
import { TableProps } from "../TableProps";

const models = [
  ["Mesa",Table, .65, .363, [2.4,1.85,4.2]],
  ["Picareta",Pickaxe,.09,.75,[1.2,3.8,3.4]],
  ["Capacete",Helmet,.17,1.39,[3,1.74,4]],
  ["Gasómetro",Gasometer,.406,1.14,[3.2,1.24,4.3]],
  ["Partitura",Papers,.012,1.14,[.55,4.9,1.89]],
  ["Bússola",Compass,.026,2.96,[1.45,4.38,2.4]],
  ["Carvão",Coal,.105,2.1,[2.8,2.1,4.3]],
  ["Conjunto",TableProps,1.0,.32,[1.6,2.5,4.35]],
];

function Subject({index}){
  const [label,Model,y,scale,view]=models[index];
  const {camera,size,invalidate}=useThree();
  const horizontal=[0,1,7].includes(index);
  const fit=Math.min(1,size.width/size.height*(horizontal ? .91 : 1.28));
  useLayoutEffect(()=>{
    camera.position.set(...view).setLength(3.2);
    camera.lookAt(0,0,0);
    invalidate();
  },[camera,invalidate,view]);
  return <>
    <group name={label} scale={fit*scale}>
      <group position={[0,-y,0]}><Model studio/></group>
    </group>
    <ContactShadows position={[0,-y*fit*scale-.002,0]} frames={1} scale={3.5} resolution={512} opacity={.88} far={.55} blur={2}/>
    <OrbitControls makeDefault enablePan={false} minDistance={.45} maxDistance={6} enableDamping={false}/>
  </>;
}

export function ObjectPreview(){
  const [{index,id},select]=useState({index:0,id:0});
  return <main className="experience preview showroom">
    <Canvas shadows frameloop="demand" dpr={[1,1.5]} camera={{fov:26,near:.01,far:25}}>
      <Workshop studio>
        <hemisphereLight args={["#fff6df","#5b4739",.58]}/>
        <directionalLight position={[-2,4,3]} intensity={2.2} color="#ffebce" castShadow
          shadow-camera-left={-1} shadow-camera-right={1} shadow-camera-top={1} shadow-camera-bottom={-1}
          shadow-mapSize={[1024,1024]} shadow-normalBias={.002} shadow-bias={-.0002}/>
        <directionalLight position={[3,2,-3]} intensity={3.4} color="#c6dcff"/>
        <Subject key={id} index={index}/>
      </Workshop>
    </Canvas>
    <header><span>MINAS DO PEJÃO　 /　 {String(index+1).padStart(2,"0")}</span>
      <h1>{models[index][0]}</h1>
      <p>Arrasta para rodar · Usa a roda ou dois dedos para aproximar</p>
    </header>
    <nav aria-label="Modelos">{models.map(([name],i)=><button key={i} aria-pressed={i===index}
      onClick={()=>select({index:i,id:id+1})}>{name}</button>)}</nav>
  </main>;
}
