import { useMemo, useEffect } from "react";
import { useLoader } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace } from "three";
import { Block, Part, Rod, Turn, halfPi, sides, useFinish } from "../objects/Parts";
import { Papers } from "../objects/Prints";
import { LocalTextureLoader } from "../mine/LocalTextureLoader.js";
import cover from "../../historia/1962-o-pejao/imagem.jpg";
import { displays } from "./sections";

function Timber({ size, ...props }) {
  const wood = useFinish("wood");
  return <mesh {...props} receiveShadow><boxGeometry args={size}/>
    <meshStandardMaterial map={wood.map} normalMap={wood.normalMap} color="#c19167" roughness={.73}/>
  </mesh>;
}

function Disc({ radius, depth, finish = "brass", ...props }) {
  return <Part rotation={[halfPi,0,0]} finish={finish} {...props}>
    <cylinderGeometry args={[radius,radius,depth,40]}/>
  </Part>;
}

function Label({ text, width, ...props }) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 112;
    const c = canvas.getContext("2d");
    c.fillStyle = "#e3c28d";
    c.fillRect(0,0,512,112);
    c.strokeStyle = c.fillStyle = "#391e0a";
    c.lineWidth = 3;
    c.strokeRect(7,7,498,98);
    c.font = "bold 54px Georgia";
    c.textAlign = "center";
    c.fillText(text,256,75,455);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [text]);
  useEffect(() => () => map.dispose(), [map]);
  return <mesh {...props}><planeGeometry args={[width,width*112/512]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>;
}

function Shelf({ y }) {
  return <group position={[0,y,0]}>
    <Timber size={[1.92,.1,1.08]}/>
    <Timber size={[1.84,.18,.07]} position={[0,-.12,.46]}/>
    {sides.map(x=><Timber key={x} size={[.13,y,.16]} position={[x*.79,-y/2,.32]}/>)}
  </group>;
}

function Telephone() {
  const cable = useMemo(()=>Array.from({ length: 240 }, (_,i)=>{
    const t=i/239;
    return [-.53-.27*Math.sin(t*Math.PI)+.035*Math.cos(t*132), .78-.72*t+.022*Math.sin(t*132),.14+t*.18];
  }),[]);
  return <group>
    <Shelf y={1.04}/>
    <group position={[0,1.1,0]} rotation={[0,.18,0]}>
      <Block finish="black" size={[1.16,.19,.8]} r={.082} position={[0,.095,0]}/>
      <Block finish="gold" size={[1.11,.025,.75]} position={[0,.175,0]}/>
      <Block finish="black" size={[1.025,.37,.61]} position={[0,.31,-.07]} r={.09}/>
      <group position={[0,.37,.173]} rotation={[-.64,0,0]}>
        <Disc radius={.348} depth={.135} finish="black"/>
        <Disc radius={.308} depth={.035} position={[0,0,.076]}/>
        <Disc radius={.193} depth={.045} finish="black" position={[0,0,.09]}/>
        <Disc radius={.158} depth={.024} finish="gold" position={[0,0,.11]}/>
        <Label text="PEJÃO" width={.237} position={[0,0,.124]}/>
        {Array.from({length:10},(_,i)=><group key={i} rotation={[0,0,i*.53-.96]}>
          <Disc radius={.05} depth={.011} finish="black" position={[0,.25,.097]}/>
        </group>)}
        <Block size={[.035,.166,.035]} rotation={[0,0,-.67]} position={[.19,-.214,.119]} finish="steel"/>
      </group>
      <Rod finish="black" points={[[-.47,.72,0],[-.38,.83,0],[0,.86,0],[.38,.83,0],[.47,.72,0]]} r={.076}/>
      {sides.map(x=><group key={x} position={[x*.46,.68,0]} rotation={[0,0,x*.37]}>
        <Turn finish="black" profile={[[0,-.12],[.177,-.12],[.187,-.11],[.17,-.05],[.121,.02],[.104,.097],[.055,.129],[0,.13]]}/>
        <Disc radius={.182} depth={.027} rotation={[0,0,0]} position={[0,-.112,0]}/>
      </group>)}
      {sides.map(x=><Rod key={x} finish="brass" points={[[x*.28,.46,0],[x*.28,.62,0],[x*.28,.76,.1],[x*.28,.86,.1]]} r={.031}/>)}
      <Rod points={cable} r={.016} finish="black"/>
      <Rod points={[cable[239],[-.4,.025,.46],[-.32,.08,.36]]} r={.016} finish="black"/>
    </group>
  </group>;
}

function Cabinet() {
  return <group>
    <Timber size={[1.41,1.54,.67]} position={[0,.86,0]}/>
    {[.14,1.64].map(y=><Timber key={y} size={[1.53,.1,.76]} position={[0,y,0]}/>)}
    {["ACTAS","ESTATUTOS","ESCOLA","SÓCIOS","BANDA","ARQUIVO"].map((item,i)=>
      <group key={item} position={[i%2?.34:-.34,1.35-Math.floor(i/2)*.458,i===2?.32:.04]}>
        <Timber size={[.65,.43,.69]}/>
        <Block size={[.45,.14,.025]} finish="brass" position={[0,.065,.35]}/>
        <Label width={.387} text={item} position={[0,.067,.364]}/>
        <Rod points={[[-.145,-.057,.345],[-.132,-.09,.444],[.132,-.09,.444],[.145,-.057,.345]]} r={.022} finish="gold"/>
      </group>)}
    {Array.from({length:5},(_,i)=><group key={i} position={[-.52+i*.153,1.94,-.02]} rotation={[0,0,i===4?-.24:0]}>
      <Block size={[.143,.51,.39]} r={.017} finish={i%2?"leather":"black"}/>
      {[.19,.15,-.17].map(y=><Block key={y} size={[.145,.009,.395]} finish="brass" position={[0,y,0]}/>)}
    </group>)}
    <Label text="A.C.C.M.P." width={.46} position={[.403,1.8,.21]}/>
    <Block size={[.5,.14,.07]} position={[.403,1.79,.168]} finish="brass"/>
  </group>;
}

function MineCart() {
  return <group rotation={[0,-.29,0]}>
    <Block size={[1.52,.14,.72]} position={[0,.476,0]}/>
    <Block finish="black" size={[1.38,.71,.75]} position={[0,.884,0]}/>
    {sides.map(x=><group key={x}>
      <Block size={[.091,.75,.84]} position={[x*.705,.885,0]} rotation={[0,0,-x*.12]}/>
      <Block size={[1.51,.7,.035]} position={[0,.88,x*.4]}/>
      <Block size={[.11,.72,.05]} finish="black" position={[x*.54,.875,.43]}/>
      <Block size={[2.05,.08,.07]} position={[0,.055,x*.322]}/>
      {[.61,1.14].map(y=><Disc key={y} radius={.032} depth={.018} finish="steel" position={[x*.54,y,.46]}/>)}
      <Disc radius={.213} depth={.15} finish="black" position={[x*.49,.304,.325]}/>
      <Disc radius={.152} depth={.025} position={[x*.49,.304,.408]} finish="iron"/>
      <Disc radius={.07} depth={.072} position={[x*.49,.304,.422]}/>
    </group>)}
    <Block size={[1.65,.065,.93]} position={[0,1.239,0]}/>
    <Label width={.58} text="E. C. D." position={[0,.9,.42]}/>
    {Array.from({length:33},(_,i)=><Part key={i} finish="coal"
      position={[.64*Math.sin(i*17),1.284+.21*Math.cos(i*17)**2*Math.cos(i*4)**2,.31*Math.sin(i*4)]}
      rotation={[i*.45,i*7,i]} scale={[.17,.123,.16]}><dodecahedronGeometry/></Part>)}
  </group>;
}

function Lectern({ newspaper }) {
  const front = useLoader(LocalTextureLoader,cover);
  front.colorSpace = SRGBColorSpace;
  return <group position={[0,1.71,0]}>
    <Disc radius={.039} depth={1.74} position={[0,-.85,-.24]} rotation={[0,0,0]}/>
    <Disc radius={.095} depth={.12} position={[0,-.78,-.24]} rotation={[0,0,0]}/>
    <group rotation={[-.28,0,0]}>
      <Timber size={[newspaper?1.26:1.75,newspaper?1.65:1.25,.074]}/>
      <Block size={[newspaper?1.3:1.78,.05,.22]} finish="brass" position={[0,newspaper?-.81:-.61,.086]}/>
      {newspaper ? <>
        {[0,1,2].map(i=><mesh key={i} rotation={[0,0,(i-1)*.04]} position={[0,0,.065+i*.018]}>
          <boxGeometry args={[1.07,1.5,.018]}/><meshStandardMaterial color="#c4a981"/>
        </mesh>)}
        <mesh position={[0,0,.116]}><planeGeometry args={[1.055,1.505]}/>
          <meshBasicMaterial map={front} color="#ffebce" toneMapped={false}/></mesh>
      </> : sides.map(x=><group key={x} position={[x*.4,0,.065]} scale={1.46} rotation={[halfPi,0,.08]}>
        <Papers/>
      </group>)}
    </group>
  </group>;
}

function Projector() {
  return <group>
    <Shelf y={.89}/>
    <group position={[0,1.354,0]} rotation={[0,-.21,0]}>
      <Block size={[1.08,.72,.53]} finish="black" r={.057}/>
      <Block size={[1.15,.095,.64]} finish="iron" position={[0,-.36,0]}/>
      <Block size={[.92,.56,.035]} position={[0,0,.272]}/>
      <Label width={.36} text="PEJÃO" position={[.17,-.137,.295]}/>
      {sides.map(x=><group key={x} position={[x*.408,.652,.16]}>
        <Rod points={[[0,0,-.1],[0,-.4,-.1]]} r={.058}/>
        <Disc radius={.37} depth={.113} finish="black"/>
        <Disc radius={.369} depth={.018} finish="brass" position={[0,0,.07]}/>
        <Disc radius={.082} depth={.095} finish="iron" position={[0,0,.085]}/>
        {Array.from({length:7},(_,i)=><group key={i} rotation={[0,0,i*2*Math.PI/7]}>
          <Disc radius={.086} depth={.008} finish="black" position={[0,.221,.08]}/>
        </group>)}
      </group>)}
      {[0,1].map(i=><Disc key={i} radius={.113} depth={.08} finish="black" position={[-.29,i*.28-.15,.32]}/>)}
      <group rotation={[0,halfPi,0]} position={[.538,.078,0]}>
        <Disc radius={.146} depth={.284} finish="black" position={[0,0,.124]}/>
        <Disc radius={.172} depth={.1} position={[0,0,.273]}/>
        <mesh position={[0,0,.324]}><circleGeometry args={[.133,32]}/><meshBasicMaterial color="#ffdc96"/></mesh>
      </group>
    </group>
  </group>;
}

export default function Displays() {
  const exhibits = { telephone: <Telephone/>, cart: <MineCart/>, cabinet: <Cabinet/>,
    stand: <Lectern/>, press: <Lectern newspaper/>, projector: <Projector/> };
  return Object.entries(displays).map(([id,{side,z}])=>(
    <group key={id} position={[side*1.73,0,z]} rotation={[0,-side*halfPi,0]}>
      {exhibits[id]}
    </group>
  ));
}
