import { useMemo, useEffect } from "react";
import { CanvasTexture, DoubleSide, PlaneGeometry, SRGBColorSpace } from "three";
import { useLoader } from "@react-three/fiber";
import { LocalTextureLoader } from "../mine/LocalTextureLoader.js";
import soot from "./soot.webp";
import { Ring, Turn, Rivet, halfPi } from "./Parts";

function usePrint(draw,w,h){
  const grime=useLoader(LocalTextureLoader,soot);
  const map=useMemo(()=>{
    const canvas=document.createElement("canvas");
    canvas.width=w; canvas.height=h;
    const c=canvas.getContext("2d");
    let seed=213;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    const tint=c.createRadialGradient(w*.52,h*.46,0,w*.5,h*.5,h*.7);
    tint.addColorStop(0,"#ecdfba");
    tint.addColorStop(.72,"#cdb888");
    tint.addColorStop(1,"#79502b");
    c.fillStyle=tint;
    c.fillRect(0,0,w,h);
    for(let i=0;i<2400;i++){
      const x=rand()*w,y=rand()*h;
      const stain=c.createRadialGradient(x,y,0,x,y,1+rand()**3*60);
      stain.addColorStop(0,"#632d0917");
      stain.addColorStop(1,"#632d0900");
      c.fillStyle=stain;
      c.fillRect(x-61,y-61,122,122);
    }
    c.fillStyle="#481f0955";
    for(let i=0;i<48000;i++) c.fillRect(rand()*w,rand()*h,rand()*2,rand()*2);
    c.strokeStyle=c.fillStyle="#32261b";
    c.textAlign="center";
    c.save();
    draw(c,rand);
    c.restore();
    agePaper(c,rand,w,h,grime.image);
    const texture=new CanvasTexture(canvas);
    texture.colorSpace=SRGBColorSpace;
    texture.anisotropy=8;
    return texture;
  },[draw,w,h,grime]);
  useEffect(()=>()=>map.dispose(),[map]);
  return map;
}

function agePaper(c,random,w,h,grime){
  const circular=w===h;
  c.globalCompositeOperation="multiply";
  // A damp tide mark and foxing under the bezel and at the page margins.
  for(let i=0;i<1300;i++){
    const angle=random()*Math.PI*2;
    const r=510-random()**3*176;
    const x=circular ? 512+r*Math.sin(angle) : random()*w;
    const y=circular ? 512+r*Math.cos(angle) : random()*h;
    const radius=1+random()**6*32;
    const ink=c.createRadialGradient(x,y,0,x,y,radius);
    ink.addColorStop(0,"#71301130");
    ink.addColorStop(.8,"#96440948");
    ink.addColorStop(1,"#a8400200");
    c.fillStyle=ink;
    c.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  if(!circular){
    for(const y of [491,971]){
      const fold=c.createLinearGradient(0,y-18,0,y+18);
      fold.addColorStop(0,"#67321100");
      fold.addColorStop(.43,"#65351865");
      fold.addColorStop(.5,"#4827158a");
      fold.addColorStop(.54,"#64320f00");
      c.fillStyle=fold;
      c.fillRect(0,y-18,w,36);
    }
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2);
      c.translate(0,-(i%2?h:w));
      const edge=c.createLinearGradient(0,0,0,83);
      edge.addColorStop(0,"#441f0bc9");
      edge.addColorStop(.29,"#6e391c67");
      edge.addColorStop(1,"#65240500");
      c.fillStyle=edge;
      c.fillRect(0,0,i%2?w:h,84);
    }
  }
  c.globalAlpha=circular ? .37 : .32;
  c.drawImage(grime,0,0,w,h);
}

function dial(c){
  c.translate(512,512);
  for(const r of [502,485,433,428,349,346,146,133]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=r===485?6:2;c.stroke();
  }
  for(let i=0;i<360;i++){
    const length=i%10===0?48:i%5===0?31:16;
    c.fillRect(-1,-484,i%5===0?4:2,length);
    c.font="bold 25px Georgia";
    if(i%10===0) c.fillText(i,0,-389);
    c.rotate(Math.PI/180);
  }
  const labels=["N","NE","E","SE","S","SO","O","NO"];
  for(let i=0;i<16;i++){
    const r=i%2?127:i%4?193:243;
    c.beginPath();c.moveTo(0,-r);c.lineTo(30,0);c.lineTo(0,0);c.fill();
    c.beginPath();c.moveTo(0,-r);c.lineTo(-30,0);c.lineTo(0,0);c.stroke();
    if(i%2===0){
      c.font=i%4?"bold 34px Georgia":"bold 76px Georgia";
      c.fillStyle=i===0?"#862714":"#32261b";
      c.fillText(labels[i/2],0,-259);
      c.fillStyle="#32261b";
    }
    c.rotate(Math.PI/8);
  }
}

export function Compass(){
  const map=usePrint(dial,1024,1024);
  return <group>
    <Turn finish="brass" profile={[[0,0],[.124,0],[.14,.005],[.145,.013],[.145,.041],[.142,.049],[.134,.057],[.126,.057],[.124,.049],[.124,.023],[0,.023]]}/>
    <Ring finish="iron" y={.017} radius={.145} wire={.002}/>
    <Ring finish="gold" y={.05} radius={.139} wire={.004}/>
    <Ring finish="gold" y={.055} radius={.125} wire={.003}/>
    <Ring finish="brass" y={.026} radius={.122} wire={.003}/>
    <Ring finish="brass" position={[0,.026,-.197]} radius={.037} wire={.006}/>
    <group rotation={[-halfPi,0,0]} position={[0,.026,-.14]}>
      <Turn finish="brass" profile={[[.016,0],[.017,.015],[.01,.021],[.017,.031],[0,.031]]}/>
    </group>
    <mesh position={[0,.024,0]} rotation={[-halfPi,0,0]}>
      <circleGeometry args={[.125,96]}/><meshStandardMaterial map={map} roughness={.89}/>
    </mesh>
    <group rotation={[0,.59,0]}>
      {[-1,1].map(s=><mesh key={s} position={[0,.036,s*.054]} rotation={[s*halfPi,Math.PI/4,0]} scale={[1,1,.26]} castShadow>
        <coneGeometry args={[.019,.111,4]}/>
        <meshStandardMaterial color={s<0?"#ad2410":"#333639"} roughness={.37} metalness={.55}/>
      </mesh>)}
    </group>
    <Rivet position={[0,.039,0]} finish="gold" r={.013}/>
    <Rivet position={[0,.046,0]} finish="black" r={.005}/>
    <mesh position={[0,.052,0]} scale={[.124,.002,.124]}>
      <sphereGeometry args={[1,64,16]}/><meshPhysicalMaterial transparent opacity={.17} roughness={.31} clearcoat={.66} color="#c6a674"/>
    </mesh>
  </group>;
}

function score(c,random){
  c.font="italic 30px Georgia";
  c.fillText("Banda Filarmónica dos Mineiros do Pejão",512,95);
  c.font="bold 69px Georgia";
  c.fillText("Marcha do Pejão",512,178);
  c.font="italic 28px Georgia";
  c.fillText("Clarinete em Si ♭",512,226);
  c.fillText("Allegro",134,270);
  c.lineWidth=2;
  for(let row=0;row<8;row++){
    const y=300+row*139;
    for(let i=0;i<5;i++) c.fillRect(76,y+i*13,872,1.8);
    c.save();c.translate(103,y+29);
    c.beginPath();c.moveTo(-7,38);
    c.bezierCurveTo(22,51,2,-23,-2,-44);
    c.bezierCurveTo(21,-24,-35,-6,-16,16);
    c.bezierCurveTo(3,36,29,8,7,-2);
    c.bezierCurveTo(-3,-8,-16,4,-6,9);
    c.lineWidth=4;c.stroke();c.restore();
    c.font="bold 25px Georgia";
    if(!row){c.fillText("2",143,y+23); c.fillText("4",143,y+48);}
    for(let bar=0;bar<6;bar++){
      const x=169+bar*130;
      c.fillRect(x+128,y,2,52);
      const n=random()>.37?4:2;
      for(let j=0;j<n;j++){
        const a=x+14+j*128/n,b=y+Math.floor(random()*9)*6.5;
        c.beginPath();c.ellipse(a,b,9,6,-.4,0,Math.PI*2);c.fill();
        c.fillRect(a+7,y-14,2,b-y+14);
        if(n===4 && j%2===0) c.fillRect(a+7,y-14,34,5);
      }
    }
  }
  c.fillRect(940,1273,6,52);
  c.font="20px Georgia"; c.fillText("—   1   —",512,1406);
}
function Page({index,map}){
  const geometry=useMemo(()=>{
    const geo=new PlaneGeometry(.526,.746,42,60);
    geo.rotateX(-halfPi);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      const curl=(index===2 ? .023 : 0)*Math.pow(Math.max(0,(x+z-.43)/.2),2);
      const fold=.0022*Math.exp(-((Math.abs(z)-.124)**2)/.000091);
      const fray=Math.sin(i*31.61+index*4)*Math.cos(i*13.9);
      if(Math.abs(x)>.262) p.setX(i,x+fray*.004);
      if(Math.abs(z)>.372) p.setZ(i,z+fray*.0027);
      p.setY(i,fold+.0008*Math.sin(x*40+index)+.0007*Math.cos(z*16)+curl+.0013*(x/.263)**8);
    }
    geo.computeVertexNormals();
    return geo;
  },[index]);
  return <mesh position={[(index-1)*.025,.003+index*.005,0]} rotation={[0,(index-1)*.114,0]} geometry={geometry} castShadow receiveShadow>
    <meshStandardMaterial map={map} roughness={.94} side={DoubleSide} color={["#ae8858","#e2c79e","#fffbee"][index]}/>
  </mesh>;
}
export function Papers(){
  const map=usePrint(score,1024,1450);
  return [0,1,2].map(index=><Page key={index} index={index} map={map}/>);
}
