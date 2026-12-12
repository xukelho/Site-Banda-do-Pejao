import { useMemo } from "react";
import { LatheGeometry, Float32BufferAttribute, Vector2 } from "three";
import { Part, Ring, Turn, halfPi } from "./Parts";

// The forged cheeks taper from the eye to a point and a narrow chisel.
function headGeometry(){
  const profile=[
    [0.0001,-.53],[.006,-.529],[.013,-.491],[.026,-.41],[.039,-.314],[.05,-.2],[.058,-.126],
    [.067,-.095],[.086,-.072],[.092,-.041],[.092,.041],[.086,.072],[.067,.095],
    [.058,.126],[.052,.2],[.047,.31],[.045,.385],[.048,.458],[.055,.518],[.055,.523],[.0001,.524]
  ];
  const head = new LatheGeometry(profile.map(p=>new Vector2(...p)),40);
  const {position,uv} = head.attributes;
  for(let i=0;i<position.count;i++){
    const z=position.getY(i), r=profile[i%profile.length][0];
    const square = n => Math.sign(n)*Math.abs(n/r)**.58*r;
    const bend = .58*z*z;
    const taper = Math.min(1,(.53-z)*9);
    position.setXYZ(i,square(position.getX(i))*(z>.15?1.12:1)+bend,
      square(position.getZ(i))*taper,z);
    uv.setY(i,z+.53);
  }
  head.computeVertexNormals();
  return head;
}
export function Pickaxe(){
  const handle=useMemo(()=>{
    const profile=[[0,-.856],[.046,-.856],[.053,-.848],[.057,-.77],[.064,-.682],[.049,-.54],[.043,-.27],[.042,.17],[.046,.6],[.05,.73],[.055,.802],[.053,.844],[.044,.854],[0,.855]];
    const geo=new LatheGeometry(profile.map(p=>new Vector2(...p)),64);
    const {position,uv}=geo.attributes;
    const colors=[];
    for(let i=0;i<uv.count;i++){
      const x=position.getY(i);
      const grip=Math.exp(-(((x-.61)/.21)**2));
      const socket=Math.exp(-(((x+.64)/.16)**2));
      const shade=1-.78*grip-.88*socket;
      colors.push(shade,shade,shade);
      uv.setXY(i,.45+position.getY(i)*.47,.35+uv.getX(i)*.23);
    }
    geo.setAttribute("color",new Float32BufferAttribute(colors,3));
    return geo;
  },[]);
  const head=useMemo(headGeometry,[]);
  return <group position={[0,.075,0]} rotation={[0,0,-.024]}>
    <group rotation={[0,0,-halfPi]} scale={[1,1,1.14]}>
      <Part finish="handle" geometry={handle}/>
      <Turn finish="iron" profile={[[.058,-.631],[.06,-.61],[.056,-.565],[.054,-.558]]}/>
      <Ring finish="steel" radius={.052} wire={.0028} y={-.56}/>
    </group>
    <Part finish="steel" geometry={head} position={[-.73,0,0]}/>
    <Part position={[-.857,0,0]} scale={[.002,.007,.041]}><sphereGeometry args={[1,24,12]}/></Part>
  </group>;
}
