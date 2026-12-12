import { useState, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Gallery } from "./Gallery";

const views = [
  ["Galeria", .12,1.56,7.6, 0,1.58,-4],
  ["Escoras", .94,1.28,5.7, -1.65,2.13,1.75],
  ["Carris", -.88,.54,1.22, .42,1.22,-4.6],
  ["Frente", -.82,1.68,-.68, 1.64,1.8,-5.2],
];

function View({index}) {
  const {camera,gl,invalidate} = useThree();
  useEffect(()=>{
    const [,x,y,z,tx,ty,tz]=views[index];
    camera.position.set(x,y,z);
    camera.lookAt(tx,ty,tz);
    camera.rotation.reorder("YXZ");
    invalidate();
    const canvas=gl.domElement;
    const drag=e=>{
      if(!e.buttons) return;
      camera.rotation.y=Math.max(-1.38,Math.min(1.38,camera.rotation.y-e.movementX*.004));
      camera.rotation.x=Math.max(-1.2,Math.min(1.2,camera.rotation.x-e.movementY*.004));
      invalidate();
    };
    const travel=e=>{
      camera.position.z=Math.max(-14,Math.min(9,camera.position.z-e.deltaY*.005));
      invalidate();
    };
    canvas.addEventListener("pointermove",drag);
    canvas.addEventListener("wheel",travel);
    return ()=>{
      canvas.removeEventListener("pointermove",drag);
      canvas.removeEventListener("wheel",travel);
    };
  },[camera,gl,index,invalidate]);
  return null;
}

export function MinePreview(){
  const [view,select]=useState({index:0});
  return <main className="experience preview">
    <Canvas shadows frameloop="demand" dpr={[1,1.5]} camera={{fov:64,near:.035,far:60}}>
      <Gallery/>
      <View key={view.id} index={view.index}/>
    </Canvas>
    <nav>{views.map(([label],i)=><button key={i} aria-pressed={i===view.index} onClick={()=>select({index:i,id:performance.now()})}>{label}</button>)}</nav>
  </main>;
}
