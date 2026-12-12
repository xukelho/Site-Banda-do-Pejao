import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils } from "three";
import { Workshop } from "./objects/Parts";
import { TableProps } from "./TableProps";

function CameraMove({started}) {
  const startedAt=useRef(null);
  useFrame(({camera,clock},delta)=>{
    if(started&&startedAt.current===null) startedAt.current=clock.elapsedTime;
    const elapsed=startedAt.current===null?0:clock.elapsedTime-startedAt.current;
    const progress=started?MathUtils.smoothstep(elapsed,0,4.8):0;
    const idle=started?MathUtils.smoothstep(elapsed,4.8,6.4):0,drift=idle*.06;
    camera.position.x=MathUtils.damp(camera.position.x,MathUtils.lerp(0,1.36,progress)+Math.sin(elapsed*.34)*drift,1.35,delta);
    camera.position.y=MathUtils.damp(camera.position.y,MathUtils.lerp(2.15,2.63,progress)+Math.sin(elapsed*.48)*drift*.4,1.35,delta);
    camera.position.z=MathUtils.damp(camera.position.z,MathUtils.lerp(8.5,4.63,progress)+Math.sin(elapsed*.27)*drift,1.35,delta);
    const offset = MathUtils.smoothstep(camera.aspect,.7,1.55)*progress;
    camera.lookAt(-1.32*offset+Math.sin(elapsed*.3)*drift*.2,1.46+Math.sin(elapsed*.37)*drift*.12,-1.15);
  });
  return null;
}

export function MineScene({started}) {
  return <>
    <Workshop>
      <group position={[0,0,-1.15]}>
        <TableProps started={started}/>
      </group>
    </Workshop>
    <CameraMove started={started}/>
  </>;
}
