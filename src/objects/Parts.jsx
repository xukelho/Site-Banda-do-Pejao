import { createContext, useContext, useEffect, useMemo } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { CanvasTexture, CatmullRomCurve3, DoubleSide, MeshStandardMaterial, PMREMGenerator, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector2, Vector3 } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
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
  const maps = useLoader(TextureLoader,[iron,wood,woodNormal,coal,coalNormal]);
  const finishes = useMemo(()=>{
    const [metal,oak,grain,rock,fractures] = maps;
    for (const map of maps) {
      map.wrapS = map.wrapT = RepeatWrapping;
      map.anisotropy = 4;
    }
    for (const map of [metal,oak,rock]) map.colorSpace = SRGBColorSpace;
    // Use the surface variations in the metal to expose dark chips in the paint.
    const paint = alloyPaint(metal);
    const alloy = (color,metalness,roughness) => new MeshStandardMaterial({
      color,metalness,roughness,map:metal,bumpMap:metal,bumpScale:.0018,side:DoubleSide
    });
    const timber = (color,scale) => new MeshStandardMaterial({
      color,map:oak,normalMap:grain,normalScale:new Vector2(scale,scale),roughness:.7,side:DoubleSide
    });
    return {
      wood: timber(0xffefd7,.48), handle: timber(0xffd69a,.24),
      iron: alloy(0x736459,.72,.56), steel: alloy(0xceccd0,.76,.39),
      brass: alloy(0xffb459,.8,.39), gold: alloy(0xffd181,.86,.27),
      enamel: new MeshStandardMaterial({map:paint,bumpMap:metal,bumpScale:.001,metalness:.24,roughness:.48,side:DoubleSide}), black: alloy(0x383432,.25,.58),
      leather: alloy(0x743c21,.08,.72),
      coal:new MeshStandardMaterial({map:rock,normalMap:fractures,normalScale:new Vector2(.76,.76),roughness:.39,color:0x898990})
    };
  },[maps]);
  useEffect(()=>{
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
      finishes.enamel.map.dispose();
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

function alloyPaint(texture){
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=1024;
  const c=canvas.getContext("2d");
  c.drawImage(texture.image,0,0);
  const image=c.getImageData(0,0,1024,1024);
  const a=image.data;
  for(let i=0;i<a.length;i+=4){
    const value=a[i+1];
    if(value<88 || value>174){
      const base=value<88 ? .45 : .66;
      a[i]*=base;
      a[i+1]*=base;
      a[i+2]*=base;
    } else {
      a[i]*=1.35;
      a[i+1]*=.86;
      a[i+2]*=.22;
    }
  }
  c.putImageData(image,0,0);
  const paint=new CanvasTexture(canvas);
  paint.colorSpace=SRGBColorSpace;
  paint.anisotropy=4;
  return paint;
}
