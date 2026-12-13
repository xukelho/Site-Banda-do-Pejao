import { useMemo, useEffect } from "react";
import { useLoader } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture, RepeatWrapping, SRGBColorSpace, TextureLoader } from "three";
import { buildMine, fixtures } from "./geometry";
import coal from "./coal.webp";
import coalNormal from "./coal-normal.webp";
import gravel from "./gravel.webp";
import gravelNormal from "./gravel-normal.webp";
import oak from "./oak.webp";
import oakNormal from "./oak-normal.webp";

function haloTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,"#fff");
  gradient.addColorStop(.09,"#ffffff88");
  gradient.addColorStop(.32,"#ffffff25");
  gradient.addColorStop(1,"#ffffff00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,128,128);
  return new CanvasTexture(canvas);
}

function WorkLight({side,z,halo,index}) {
  return <group position={[side*1.86,2.24,z+.32]}>
    <mesh position={[side*.23,.41,-.09]}>
      <boxGeometry args={[.53,.042,.25]}/><meshStandardMaterial color="#312720"/>
    </mesh>
    <mesh position={[0,.28,0]}>
      <cylinderGeometry args={[.014,.014,.24,10]}/><meshStandardMaterial color="#242425"/>
    </mesh>
    <mesh position={[0,.145,0]}>
      <cylinderGeometry args={[.06,.18,.1,32]}/><meshStandardMaterial color="#4d4036" metalness={.5}/>
    </mesh>
    <mesh scale={[.055,.115,.055]}>
      <sphereGeometry args={[1,24,16]}/><meshBasicMaterial color="#ffdfaa" toneMapped={false}/>
    </mesh>
    {[-.12,.068].map(y=><mesh key={y} position={[0,y,0]}>
      <cylinderGeometry args={[.083,.084,.013,24]}/><meshStandardMaterial color="#332a1f"/>
    </mesh>)}
    {Array.from({length:8},(_,i)=><mesh key={i} position={[.08*Math.sin(i*Math.PI/4),-.02,.08*Math.cos(i*Math.PI/4)]}>
      <cylinderGeometry args={[.004,.004,.2,6]}/><meshStandardMaterial color="#1e1713"/>
    </mesh>)}
    <sprite scale={[1.8,1.8,1.8]} position={[0,0,.1]}>
      <spriteMaterial map={halo} blending={AdditiveBlending} color="#ff923d" depthWrite={false} transparent />
    </sprite>
    <pointLight position={[-side*.1,0,.05]} color="#ffb267" intensity={13} distance={8.5}
      castShadow={index<2} shadow-mapSize={[512,512]} shadow-normalBias={.025}
      shadow-autoUpdate={false} shadow-needsUpdate={true} shadow-camera-near={.08} shadow-camera-far={9}/>
  </group>;
}

export function Gallery({onReady, frames}) {
  const textures = useLoader(TextureLoader,[coal,coalNormal,gravel,gravelNormal,oak,oakNormal]);
  const [stone,ground,timber] = useMemo(()=>[0,2,4].map(i=>{
    const map=textures[i], normalMap=textures[i+1];
    map.colorSpace=SRGBColorSpace;
    for(const tex of [map,normalMap]){
      tex.wrapS=tex.wrapT=RepeatWrapping;
      tex.anisotropy=4;
    }
    return {map,normalMap,vertexColors:true};
  }),[textures]);
  const geometry = useMemo(() => buildMine(frames), [frames]);
  const halo = useMemo(haloTexture,[]);
  useEffect(()=>{
    onReady?.(true);
    return ()=> {
      halo.dispose();
      Object.values(geometry).forEach(g=>g.dispose());
    };
  },[onReady,geometry,halo]);

  return <>
    <color attach="background" args={["#111b24"]}/>
    <fogExp2 attach="fog" args={["#111b24",.055]}/>
    <hemisphereLight color="#bfdbff" groundColor="#625344" intensity={.93}/>
    <pointLight position={[1.2,2,6.6]} color="#9dccff" intensity={15} distance={9}/>
    <pointLight position={[-1.3,1.8,-7]} color="#9dcbff" intensity={15} distance={7}/>
    <mesh geometry={geometry.rock} receiveShadow>
      <meshStandardMaterial {...stone} normalScale={[.78,.78]} roughness={.59}/>
    </mesh>
    <mesh geometry={geometry.spoil} receiveShadow castShadow>
      <meshStandardMaterial {...stone} roughness={.43}/>
    </mesh>
    <mesh geometry={geometry.floor} receiveShadow>
      <meshStandardMaterial {...ground} normalScale={[.78,.78]} roughness={.76}/>
    </mesh>
    <mesh geometry={geometry.wood} receiveShadow castShadow>
      <meshStandardMaterial {...timber} roughness={.85}/>
    </mesh>
    <mesh geometry={geometry.iron} receiveShadow castShadow>
      <meshStandardMaterial color="#573d2d" roughness={.69} metalness={.46}/>
    </mesh>
    <mesh geometry={geometry.steel} receiveShadow>
      <meshStandardMaterial color="#978b7a" roughness={.28} metalness={.72} normalMap={stone.normalMap} normalScale={[.08,.08]}/>
    </mesh>
    {fixtures.map(([side,z],index)=><WorkLight key={z} {...{side,z,index,halo}}/>)}
  </>;
}
