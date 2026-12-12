import { useMemo } from "react";
import { LatheGeometry, Vector2 } from "three";
import { Block, Part, Ring, Rivet, Rod, Turn, halfPi, sides } from "./Parts";

function shellGeometry(){
  const profile=[[.37,.012],[.375,.018],[.37,.027],[.337,.039],[.319,.046],[.314,.056],[.31,.1],[.298,.162],[.279,.207],[.25,.25],[.218,.278],[.18,.299],[.137,.314],[.095,.323],[.053,.33],[.016,.332],[0,.332]];
  const rings=[];
  for(let i=1;i<profile.length;i++){
    const a=profile[i-1], b=profile[i];
    for(let j=0;j<5;j++) rings.push(new Vector2(a[0],a[1]).lerp(new Vector2(b[0],b[1]),j/5));
  }
  rings.push(new Vector2(0,.332));
  const distance=Array(rings.length).fill(0);
  for(let i=rings.length-2;i>=0;i--) distance[i]=distance[i+1]+rings[i].distanceTo(rings[i+1]);
  const shell=new LatheGeometry(rings,192);
  const {position,uv}=shell.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
    const brim=Math.max(0,1-y/.06);
    const rib=Math.exp(-((Math.abs(x)-.096)**2)/.00016)*.013+Math.exp(-(x*x)/.00064)*.021;
    const lift=rib*Math.min(1,Math.max(0,(y-.135)*8));
    const arc=distance[i%rings.length]*.86;
    const angle=uv.getX(i)*Math.PI*2;
    uv.setXY(i,.5+arc*Math.sin(angle),.5+arc*Math.cos(angle));
    position.setXYZ(i,x*.93, y+lift+.014*(1-z/.37)**2*brim+brim*.015, z*1.1+Math.max(0,z)**3*brim*2.15);
  }
  shell.computeVertexNormals();
  return shell;
}

export function Helmet(){
  const geometry=useMemo(shellGeometry,[]);
  return <group position={[0,-.017,0]}>
    <Part finish="enamel" geometry={geometry}/>
    <group scale={[.93,1,1.1]}>
      <Turn finish="leather" profile={[[.312,.067],[.317,.07],[.315,.096],[.312,.101],[.31,.108],[.307,.109]]}/>
      <Ring finish="black" radius={.314} wire={.003} y={.068}/>
      <Ring finish="black" radius={.311} wire={.003} y={.107}/>
      <Turn finish="black" profile={[[.298,.031],[.302,.039],[.307,.074]]}/>
    </group>
    {sides.map(s=><group key={s}>
      {[-.095,.09].map(z=><Rivet key={z} finish="brass" position={[s*.283,.088,z]} rotation={[0,0,halfPi]}/>)}
      <Rivet finish="iron" r={.019} position={[s*.276,.148,0]} rotation={[0,0,halfPi]}/>
      <Rivet finish="black" r={.01} position={[s*.284,.148,0]} rotation={[0,0,halfPi]}/>
    </group>)}
    <Block size={[.031,.057,.043]} position={[.293,.117,.092]} rotation={[0,-.24,0]} finish="iron"/>
    <Rivet r={.01} position={[.309,.105,.093]} rotation={[0,0,halfPi]}/>
    <Rod finish="black" r={.011} points={[[.06,.2,.365],[.185,.151,.293],[.292,.12,.099],[.297,.102,-.108],[.192,.076,-.303],[.096,.069,-.378],[.021,.032,-.51],[-.18,.029,-.49],[-.209,.028,-.414]]}/>
    <group position={[0,.184,.333]} rotation={[-.09,0,0]}>
      <Block size={[.113,.2,.037]} finish="iron" position={[0,0,-.018]} rotation={[-.19,0,0]}/>
      <group rotation={[halfPi,0,0]}>
        <Turn finish="black" profile={[[0,-.044],[.076,-.044],[.087,-.02],[.092,.02],[.097,.03],[.097,.068],[.094,.073],[.079,.073],[.076,.042]]}/>
        <Turn finish="steel" profile={[[.013,.002],[.042,.012],[.067,.034],[.082,.067]]}/>
        <Ring finish="brass" radius={.089} y={.071} wire={.005}/>
        <Ring finish="black" radius={.08} y={.07} wire={.004}/>
        <Ring finish="iron" radius={.096} y={.039} wire={.003}/>
        <Rivet finish="gold" r={.024} position={[0,.022,0]}/>
        <mesh position={[0,.07,0]} scale={[.08,.009,.08]}>
          <sphereGeometry args={[1,48,20]}/>
          <meshPhysicalMaterial color="#c6aa81" transparent opacity={.34} roughness={.31} clearcoat={.57}/>
        </mesh>
      </group>
    </group>
  </group>;
}
