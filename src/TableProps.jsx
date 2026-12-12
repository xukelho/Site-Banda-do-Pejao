import { useMemo, useEffect } from "react";
import { CanvasTexture } from "three";
import { Table } from "./objects/Table";
import { Gasometer } from "./objects/Gasometer";
import { Helmet } from "./objects/Helmet";
import { Pickaxe } from "./objects/Pickaxe";
import { Papers, Compass } from "./objects/Prints";
import { Coal } from "./objects/Coal";

// The seven objects are static. Keep their soft contact shading under them
// even when most of the light in the gallery comes from the lamp.
function Contact(){
  const map=useMemo(()=>{
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=128;
    const c=canvas.getContext("2d");
    const gradient=c.createRadialGradient(64,64,0,64,64,64);
    gradient.addColorStop(0,"#000");
    gradient.addColorStop(.42,"#000c");
    gradient.addColorStop(1,"#0000");
    c.fillStyle=gradient;
    c.fillRect(0,0,128,128);
    return new CanvasTexture(canvas);
  },[]);
  useEffect(()=>()=>map.dispose(),[map]);
  return [
    [-1.12,-.415,.52,.52], [.97,-.336,1.08,1.12],
    [-.592,.3,.28,.87], [.12,.32,1.94,.185],
    [-.268,-.326,.93,1.07], [.278,-.094,.48,.48], [1.335,.33,.62,.56]
  ].map(([x,z,w,d])=><mesh key={x} position={[x,0,z]} rotation={[-Math.PI/2,0,0]}>
    <planeGeometry args={[w,d]}/><meshBasicMaterial map={map} transparent opacity={.88} depthWrite={false}/>
  </mesh>);
}

export function TableProps({started,studio}){
  return <>
    <Table/>
    <group position={[0,1.254,0]}>
      <Contact/>
      <group position={[-1.12,0,-.415]} rotation={[0,.32,0]}><Gasometer started={started} studio={studio}/></group>
      <group position={[.97,0,-.336]} rotation={[0,-.49,0]}><Helmet/></group>
      <group position={[-.086,0,.315]} rotation={[0,-.032,0]}><Pickaxe/></group>
      <group position={[-.268,0,-.326]} rotation={[0,.026,0]}><Papers/></group>
      <group position={[.278,0,-.094]} rotation={[0,-.23,0]}><Compass/></group>
      <group position={[1.335,0,.299]}><Coal/></group>
    </group>
  </>;
}
