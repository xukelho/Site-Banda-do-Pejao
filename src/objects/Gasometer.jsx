import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils } from "three";
import { Part, Ring, Turn, Rod, Rivet, Block, sides, halfPi } from "./Parts";

function Flame({started,studio}){
  const light=useRef(), flame=useRef(), start=useRef(null);
  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    if(started && start.current===null) start.current=t;
    const power=studio || (started && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ? 1 : started ? MathUtils.smoothstep(t-start.current,0,4.8) : 0;
    flame.current.scale.setScalar(power*(1+.06*Math.sin(9*t)));
    light.current.intensity=power*(studio ? .22 : 13+Math.sin(7*t)*.46);
  });
  return <group position={[0,.378,.281]}>
    <group ref={flame}>
      <mesh position={[0,.021,0]} scale={[.009,.029,.009]}>
        <sphereGeometry args={[1,24,16]}/><meshBasicMaterial color="#fff4b0" toneMapped={false}/>
      </mesh>
      <mesh position={[0,.028,0]} scale={[.014,.042,.012]}>
        <sphereGeometry args={[1,24,16]}/><meshBasicMaterial color="#ff9d28" transparent opacity={.49}/>
      </mesh>
    </group>
    <pointLight ref={light} position={[.004,.04,.027]} color="#ffbd72" intensity={0} distance={11} decay={1.6}
      castShadow={!studio} shadow-autoUpdate={false} shadow-needsUpdate shadow-normalBias={.004}
      shadow-camera-near={.026} shadow-camera-far={12} shadow-mapSize={[512,512]}/>
  </group>;
}

export function Gasometer({started=true,studio=false}){
  return <group>
    <Turn finish="steel" profile={[[0,0],[.128,0],[.138,.009],[.139,.026],[.134,.034],[.132,.18],[.138,.2],[.139,.227],[.132,.239],[0,.24]]}/>
    <Turn finish="brass" profile={[[0,.216],[.144,.216],[.151,.231],[.151,.251],[.14,.26],[.137,.272],[.137,.44],[.133,.466],[.119,.484],[.094,.496],[.05,.506],[0,.506]]}/>
    {[.017,.048,.172,.208,.253,.44].map((y,i)=><Ring key={y} y={y} radius={[.139,.133,.133,.14,.146,.137][i]} wire={i===3 ? .008 : .004} finish={i<3?"iron":"gold"}/>)}
    <Ring y={.235} radius={.149} wire={.006} finish="iron"/>
    <Turn finish="iron" profile={[[.021,.504],[.022,.558],[.034,.565],[.034,.574],[0,.577]]}/>
    <Ring radius={.038} wire={.009} y={.555} finish="brass"/>
    <Rod points={[[-.062,.581,0],[-.045,.584,0],[0,.577,0],[.045,.584,0],[.062,.581,0]]} r={.009} finish="steel"/>
    {sides.map(s=><group key={s}>
      <Block finish="iron" size={[.025,.102,.049]} position={[s*.136,.338,0]}/>
      <Ring finish="brass" radius={.022} wire={.007} position={[s*.155,.369,0]} rotation={[0,halfPi,0]}/>
      <Rivet finish="gold" r={.011} position={[s*.149,.308,0]} rotation={[0,0,halfPi]}/>
    </group>)}
    <Rod r={.009} finish="steel" points={[[-.149,.37,0],[-.18,.371,0],[-.184,.457,0],[-.179,.629,0],[-.14,.74,0],[-.068,.795,0],[0,.803,0],[.068,.795,0],[.14,.74,0],[.179,.629,0],[.184,.457,0],[.18,.371,0],[.149,.37,0]]}/>
    <Rod r={.014} finish="brass" points={[[.092,.448,-.025],[.157,.485,-.025],[.176,.532,-.025],[.205,.54,-.025],[.235,.54,-.025]]}/>
    <group position={[.235,.54,-.025]} rotation={[0,0,-halfPi]}>
      <Turn finish="iron" profile={[[.013,-.012],[.023,-.01],[.023,.022],[0,.022]]}/>
      <Ring finish="gold" radius={.023} wire={.003} y={.014}/>
    </group>
    <group position={[0,.378,.12]} rotation={[halfPi,0,0]}>
      <Turn finish="iron" profile={[[.042,0],[.048,.022],[.044,.045],[.051,.053]]}/>
      <Turn finish="brass" profile={[[.026,.041],[.064,.043],[.1,.053],[.139,.073],[.161,.094],[.164,.103],[.159,.11]]}/>
      <Turn finish="gold" profile={[[.159,.11],[.138,.081],[.099,.061],[.062,.05],[.026,.048]]}/>
      <Ring finish="gold" radius={.16} wire={.0055} y={.109}/>
      <Turn finish="iron" profile={[[.028,.04],[.028,.089],[.018,.1],[.012,.148],[.009,.162],[0,.162]]}/>
      <Ring finish="brass" radius={.025} wire={.006} y={.093}/>
    </group>
    <Flame started={started} studio={studio}/>
  </group>;
}
