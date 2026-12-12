import { useMemo } from "react";
import { BoxGeometry, Vector3 } from "three";
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";
import { Part } from "./Parts";

const noise=new ImprovedNoise();
function fragment(seed) {
  const geo=new BoxGeometry(2,2,2,34,34,34);
  const p=new Vector3(), {position,uv}=geo.attributes;
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).normalize();
    const {x,y,z}=p;
    const layer=y+.32*x-.21*z;
    const n=(f)=>noise.noise(seed+x*f,layer*f*1.6,z*f);
    const fracture=.23*n(2)+.18*n(4)+.083*n(10)+.05*n(23);
    const flat=a=>Math.sign(a)*Math.pow(Math.abs(a),.7);
    p.set(flat(x),flat(y),flat(z)).multiplyScalar(1+fracture);
    p.x=Math.min(p.x,.82-.23*y+fracture*.55);
    p.y=Math.max(-.71,Math.min(p.y,.82-.27*x+fracture*.44));
    p.z=Math.max(p.z,-.83+.28*x+fracture*.5);
    uv.setXY(i,.29*(p.x+p.z)+seed*.3,.26*(p.y+p.z*.6-p.x*.4));
    position.setXYZ(i,p.x,p.y+.71,p.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function Chunk({seed,...props}) {
  const geometry=useMemo(()=>fragment(seed),[seed]);
  return <Part geometry={geometry} finish="coal" {...props}/>;
}
export function Coal(){
  return <group>
    <Chunk seed={7} scale={[.176,.143,.126]} rotation={[0,-.55,0]}/>
    <Chunk seed={12} position={[.143,0,.142]} scale={[.084,.061,.071]} rotation={[0,.22,0]}/>
    <Chunk seed={31} position={[-.102,0,.169]} scale={[.054,.031,.038]} rotation={[0,.48,0]}/>
    <Chunk seed={24} position={[-.019,0,.211]} scale={[.02,.022,.02]}/>
  </group>;
}
