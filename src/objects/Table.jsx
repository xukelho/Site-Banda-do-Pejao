import { useMemo } from "react";
import { BoxGeometry, Float32BufferAttribute, Vector3 } from "three";
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";
import { Part, Rivet, Block, sides, halfPi } from "./Parts";

const noise = new ImprovedNoise();

function Board({w,h,d,seed,leg=false,...props}) {
  const geometry = useMemo(()=>{
    const box = new BoxGeometry(w,h,d,Math.ceil(w*16),6,10);
    const {position,uv} = box.attributes;
    const p = new Vector3(), q = new Vector3();
    const bound = new Vector3(w/2-.014,h/2-.014,d/2-.014);
    const colors = [];
    const min = bound.clone().negate();
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);
      q.copy(p).clamp(min,bound);
      const wear = noise.noise(13*p.x,37*p.y+seed,28*p.z);
      const foot = leg ? Math.max(0,1-(p.x+w/2)/.36+.3*wear) : 0;
      const edge = Math.abs(p.z)>d/2-.012;
      const scorched = Math.max(0,noise.noise(p.x*3,seed,p.z*4));
      const shade = Math.max(.07,(edge ? .61 : 1)-.79*foot-.98*scorched);
      colors.push(shade,shade,shade);
      p.sub(q).setLength(.013+.011*wear).add(q);
      p.z += .004*wear;
      p.y += .002*wear;
      uv.setXY(i,p.x/1.82+seed*.37,(p.z+p.y)/1.44+seed*.217);
      position.setXYZ(i,p.x,p.y,p.z);
    }
    box.setAttribute("color",new Float32BufferAttribute(colors,3));
    box.computeVertexNormals();
    return box;
  },[w,h,d,seed,leg]);
  return <Part finish="wood" geometry={geometry} {...props}/>;
}

export function Table(){
  return <group>
    {Array.from({length:6},(_,i)=><group key={i} position={[0,1.187,(i-2.5)*.298]}>
      <Board w={3.36+.012*Math.sin(7*i)} h={.126} d={.293} seed={i+.2}/>
      {sides.map(s=><Rivet key={s} position={[s*1.387,.062,.025*Math.sin(i)]} finish="iron" r={.016}/>)}
    </group>)}
    {sides.map(s=><group key={s}>
      <Board w={2.75} h={.18} d={.094} position={[0,1.037,s*.666]} seed={4+s}/>
      <Board w={1.44} h={.18} d={.134} position={[s*1.374,1.037,0]} rotation={[0,halfPi,0]} seed={7+s}/>
      <Board w={1.31} h={.126} d={.11} position={[s*1.374,.28,0]} rotation={[0,halfPi,0]} seed={2+s}/>
      {sides.map(t=><group key={t} position={[s*1.374,0,t*.631]}>
        <Board leg w={1.125} h={.177} d={.19} rotation={[0,0,halfPi]} position={[0,.562,0]} seed={5.2+s+t}/>
        <Board w={.56} h={.11} d={.1} rotation={[0,0,-s*.75]} position={[-s*.238,.793,0]} seed={3+s}/>
        <Block size={[.187,.106,.203]} position={[0,1.025,0]}/>
        <Block size={[.205,.104,.012]} position={[-s*.167,1.025,t*.094]}/>
        {[-.205,-.11,.02].map(x=><Rivet key={x} r={.016} finish="steel" position={[s*x,1.025,t*.101]} rotation={[halfPi,0,0]}/>)}
        <Rivet position={[s*.09,.279,0]} finish="iron" r={.024} rotation={[0,0,halfPi]}/>
      </group>)}
    </group>)}
    <Board w={2.97} h={.118} d={.116} position={[0,.3,0]} seed={6}/>
  </group>;
}
