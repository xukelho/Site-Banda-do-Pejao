import { LocalTextureLoader } from "../mine/LocalTextureLoader.js";
import { createContext, useContext, useEffect, useMemo } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { CatmullRomCurve3, DoubleSide, MeshStandardMaterial, PMREMGenerator, MirroredRepeatWrapping, RepeatWrapping, SRGBColorSpace, Vector2, Vector3 } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { weather } from "./Weathering";
import enamel from "./enamel.webp";
import soot from "./soot.webp";
import iron from "./iron.webp";
import wood from "../mine/oak.webp";
import woodNormal from "../mine/oak-normal.webp";
import coal from "../mine/coal.webp";
import coalNormal from "../mine/coal-normal.webp";

const Materials = createContext(null);
export const useFinish = name => useContext(Materials)[name];
export const halfPi = Math.PI/2;
export const sides = [-1,1];

export function Workshop({children,studio=false}) {
  const {scene,gl} = useThree();
  const maps = useLoader(LocalTextureLoader,[iron,wood,woodNormal,coal,coalNormal,enamel,soot]);
  const finishes = useMemo(()=>{
    const [metal,oak,grain,rock,fractures,paint,mask] = maps;
    for (const map of maps) {
      map.wrapS = map.wrapT = RepeatWrapping;
      map.anisotropy = 4;
    }
    mask.wrapS = mask.wrapT = MirroredRepeatWrapping;
    for (const map of [metal,oak,rock,paint]) map.colorSpace = SRGBColorSpace;
    const alloy = (color,metalness,roughness) => new MeshStandardMaterial({
      color,metalness,roughness,map:metal,bumpMap:metal,bumpScale:.0018,side:DoubleSide
    });
    const timber = (color,scale) => new MeshStandardMaterial({
      color,map:oak,normalMap:grain,normalScale:new Vector2(scale,scale),roughness:.7,side:DoubleSide
    });
    const rust = {amount:1.04,oxide:0xaf5627,scale:1.17};
    const patina = {amount:.94,oxide:0x507360,offset:.12};
    const dust = {amount:.93,oxide:0x271f17,scale:1.48};
    const wood = timber(0xe4cfb6,.59);
    const handle = timber(0xffcd93,.29);
    wood.vertexColors = handle.vertexColors = true;
    return {
      wood: weather(wood,mask,dust),
      handle: weather(handle,mask,{...dust,offset:.37}),
      iron: weather(alloy(0x736459,.72,.56),mask,rust),
      steel: weather(alloy(0xceccd0,.76,.39),mask,rust),
      brass: weather(alloy(0xffb459,.8,.39),mask,patina),
      gold: weather(alloy(0xffd181,.86,.27),mask,{...patina,amount:.73}),
      enamel: weather(new MeshStandardMaterial({
        map:paint,bumpMap:paint,bumpScale:.0018,metalness:.19,roughness:.5,side:DoubleSide
      }),mask,{...dust,amount:.54}),
      black: weather(alloy(0x443f3a,.25,.58),mask,dust),
      leather: weather(alloy(0x743c21,.08,.72),mask,dust),
      coal: weather(new MeshStandardMaterial({
        map:rock,normalMap:fractures,normalScale:new Vector2(.76,.76),roughness:.42,color:0x898990
      }),mask,{amount:.81,oxide:0x93724f,scale:1.28})
    };
  },[maps]);
  useEffect(()=>{
    if (!studio && !gl.shadowMap.enabled) return () => Object.values(finishes).forEach(m=>m.dispose());
    // Local reflections keep glass and metal readable without an external HDR file.
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = generator.fromScene(room,.03);
    generator.dispose();
    room.dispose();
    const original = scene.environment, strength = scene.environmentIntensity;
    scene.environment = env.texture;
    scene.environmentIntensity = studio ? .54 : .09;
    return ()=>{
      scene.environment = original;
      scene.environmentIntensity = strength;
      env.dispose();
      Object.values(finishes).forEach(m=>m.dispose());
    };
  },[gl,scene,studio,finishes]);
  return <Materials.Provider value={finishes}>{children}</Materials.Provider>;
}

export function Part({finish="iron",children,...props}) {
  return <mesh castShadow receiveShadow material={useFinish(finish)} {...props}>{children}</mesh>;
}
export function Block({size,r=.004,...props}) {
  const [x,y,z] = size;
  const geometry = useMemo(()=>new RoundedBoxGeometry(x,y,z,2,r),[x,y,z,r]);
  return <Part geometry={geometry} {...props}/>;
}
export function Turn({profile,...props}) {
  return <Part {...props}><latheGeometry args={[profile.map(([x,y])=>new Vector2(x,y)),80]}/></Part>;
}
export function Ring({radius,wire,y=0,...props}) {
  return <Part position={[0,y,0]} rotation={[halfPi,0,0]} {...props}>
    <torusGeometry args={[radius,wire,12,72]}/>
  </Part>;
}
export function Rod({points,r,...props}) {
  const curve = new CatmullRomCurve3(points.map(p=>new Vector3(...p)));
  return <Part {...props}><tubeGeometry args={[curve,Math.max(14,points.length*5),r,12]}/></Part>;
}
export function Rivet({r=.012,finish="brass",...props}){
  return <Part finish={finish} scale={[r,r*.53,r]} {...props}><sphereGeometry args={[1,20,10]}/></Part>;
}
