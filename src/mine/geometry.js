import {
  BoxGeometry, BufferGeometry, Float32BufferAttribute, IcosahedronGeometry,
  MathUtils, Vector3, CatmullRomCurve3, TubeGeometry, CylinderGeometry
} from "three";
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const noise = new ImprovedNoise();
const sample = (x, y, z) => noise.noise(x + 24, y + 71, z + 42);
const clamp = x => MathUtils.clamp(x, 0, 1);
const entrance = 12.5;
const sides = [-1, 1];
export const supportDepth = .34;
export const frames = [8.8, 6.35, 3.9, 1.4, -1.05, -3.4, -5.95, -8.45, -11, -13.6, -16, -18.4, -21, -23.5, -25.8];
export const fixtures = [[-1, 3.9], [1, -3.4], [-1, -11], [1, -18.4]];

function grid(width, depth, length, point, inward = false) {
  const pos = [], uv = [], colors = [], indices = [];
  for (let j = 0; j <= depth; j++) {
    for (let i = 0; i <= width; i++) {
      const [x,y,z,u,v,shade] = point(i / width, entrance - length * j / depth);
      pos.push(x,y,z);
      uv.push(u,v);
      colors.push(shade,shade,shade);
      if (j && i) {
        const a = j * (width + 1) + i, b = a - width - 1;
        indices.push(b-1,b,a, b-1,a,a-1);
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos,3));
  geo.setAttribute("uv", new Float32BufferAttribute(uv,2));
  geo.setAttribute("color", new Float32BufferAttribute(colors,3));
  geo.setIndex(inward ? indices.reverse() : indices);
  geo.computeVertexNormals();
  return geo;
}

function excavation(frames, length) {
  // Continuous section from one footwall over the crown to the opposite floor.
  const profile = new CatmullRomCurve3([
    [-3.05,-.4],[-2.93,1.5],[-2.75,3.18],[-2.35,3.63],
    [-.4,3.84],[1.9,3.76],[2.65,3.46],[2.88,1.9],[3.1,-.4]
  ].map(([x,y])=>new Vector3(x,y,0)));
  const section = profile.getSpacedPoints(168);
  return grid(168, Math.round(length * 11), length, (t,z) => {
    const {x,y} = section[Math.round(168*t)];
    const s = 14*t;
    const seam = s + .18*z + .2*sample(s,.2*z,2);
    const relief = .5*sample(s, .72*z, 3) + .21*sample(3*seam, z, 5)
      + .105*sample(9*seam, 5*z, 1) + .06*sample(20*s, 12*z, 9);
    const contact = frames.some(f => Math.abs(f-z)<.24);
    const shade = (.8 + relief*.75) * (.28+.72*clamp(y)) * (contact ? .45 : 1);
    return [x*(1+relief*.34),y+relief*clamp(y-2.6),z,
      z/3.75 + .06*sample(s,z*.25,1), s/3.35 + .045*sample(s*.7,z*.55,3), shade];
  }, true);
}

function groundLevel(x,z) {
  const bank = clamp((Math.abs(x)-1)/1.85);
  return -.025 + .04*sample(6*x,4*z,5) + .03*sample(x,z,1)
    + bank**2*(.49 + .5*sample(x*1.6,z,3));
}

function floor(contacts, length) {
  const width = 112, depth = Math.round(length * 460 / 36);
  const geo = grid(width, depth, length, (t,z) => {
    const x = t*7-3.5;
    const side = clamp((3-Math.abs(x))/.95);
    const ties = Math.min(1,Math.abs(z/.83 - Math.round(z/.83))*4);
    const shade = (.18 + .82*side) * (Math.abs(x)<1.02 ? .46+.54*ties : 1);
    return [x, groundLevel(x,z), z, x/1.82, -z/1.82, shade];
  });

  // Bake contact shading into nearby floor vertices, including the unlit sides.
  const {color,position} = geo.attributes;
  for (const [x,z,r] of contacts) {
    const radius = r*1.7+.05;
    const minRow = Math.max(0, Math.floor((entrance-z-radius)*depth/length));
    const maxRow = Math.min(depth, Math.ceil((entrance-z+radius)*depth/length));
    for (let j=minRow; j<=maxRow; j++) {
      for (let i=0; i<=width; i++) {
        const k = j*(width+1)+i;
        const distance = Math.hypot(position.getX(k)-x,position.getZ(k)-z);
        if (distance>=radius) continue;
        const c = color.getX(k)*(.12+.88*MathUtils.smoothstep(distance,r*.38,radius));
        color.setXYZ(k,c,c,c);
      }
    }
  }
  return geo;
}

// Keep the grain parallel to each timber. Round and erode its arrises before placement.
function timber(start,end,h,d,random,shade=1) {
  const from = new Vector3(...start), axis = new Vector3(...end).sub(from);
  const length = axis.length(), radius = Math.min(.032,h*.22,d*.22);
  const geo = new BoxGeometry(length,h,d,Math.ceil(length*5),4,4);
  const { position, uv } = geo.attributes;
  const colors = [], seed = random()*16, p = new Vector3(), q = new Vector3();
  const bounds = new Vector3(length/2-radius,h/2-radius,d/2-radius);
  const min = bounds.clone().negate();
  for (let i=0;i<position.count;i++) {
    p.fromBufferAttribute(position,i);
    q.copy(p).clamp(min,bounds);
    p.sub(q).setLength(radius).add(q);
    const wear = sample(p.x*3,p.y*12+seed,p.z*13);
    const cap = Math.abs(p.x) > length/2-.001;
    uv.setXY(i, seed+(cap?p.z:p.x)/1.8, seed+(p.y+p.z)/1.4);
    const c = shade*(.84+wear*.28)*(.45+.55*clamp((length/2-Math.abs(p.x))*5));
    colors.push(c,c,c);
    p.y += .017*wear;
    p.z += .02*sample(p.x*2,p.y*11,p.z*9+seed);
    position.setXYZ(i,p.x,p.y,p.z);
  }
  geo.setAttribute("color",new Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  geo.rotateZ(Math.atan2(axis.y,Math.hypot(axis.x,axis.z))).rotateY(-Math.atan2(axis.z,axis.x));
  const mid = from.addScaledVector(axis,.5);
  return geo.translate(mid.x,mid.y,mid.z);
}

function supports(random, frames, length) {
  const wood = [], iron = [], steel = [];
  const beam = (a,b,h,d,shade) => wood.push(timber(a,b,h,d,random,shade));
  const bar = (x,y,z,w,h,d) => new BoxGeometry(w,h,d).translate(x,y,z);
  frames.forEach((z,i) => {
    const top = 3.15 + random()*.065;
    beam([-2.77,top+.15,z],[2.77,top+.15,z],.325,.36);
    sides.forEach(sign => {
      const foot = 2.58+random()*.1;
      const head = 2.27+random()*.06;
      const x = sign*head;
      beam([sign*foot,-.09,z],[x,top+.04,z],.33,supportDepth);
      // Knee braces and iron dogs at the joints.
      beam([sign*2.35,top-.86,z],[sign*1.48,top,z],.22,.26,.88);
      iron.push(bar(x,top+.04,z+.178,.105,.39,.025));
      for (const y of [top-.095,top+.165]) {
        iron.push(new CylinderGeometry(.03,.03,.046,8).rotateX(Math.PI/2).translate(x,y,z+.2));
      }
      if (!i) return;
      for (let j=0;j<4;j++) {
        const a = sign*(.28+j*.55+random()*.045);
        beam([a,3.56,z-.08],[a,3.56,frames[i-1]+.08],.14,.28+random()*.22,.68);
      }
      if (i%3!==0) for(let j=0;j<3;j++){
        beam([sign*2.67,2.1+j*.29,z-.06],[sign*2.67,2.14+j*.29,frames[i-1]+.06],.24,.13,.65);
      }
    });
  });
  for (let i=Math.ceil((entrance-length)/.83);i<=Math.floor(entrance/.83);i++) {
    const z=i*.83;
    beam([-1.01,.003,z],[.98,.003,z],.105,.195+random()*.05,.6);
    for(const sign of sides) {
      iron.push(bar(sign*.62,.063,z,.22,.025,.165));
      for (const offset of [-.087,.087]) iron.push(bar(sign*.62+offset,.089,z,.033,.05,.044));
    }
  }
  const centre = entrance - length / 2;
  for(const sign of sides) {
    const x = sign*.62;
    iron.push(bar(x,.086,centre,.138,.022,length),bar(x,.133,centre,.027,.077,length));
    const rail = bar(x,.18,centre,.068,.035,length);
    const uv = rail.attributes.uv;
    for (let i=0; i<uv.count; i++) uv.setXY(i, uv.getX(i)*.08, uv.getY(i)*30);
    steel.push(rail);
    for (let j=0;j<2;j++) {
      const points = [];
      frames.forEach((z,i) => {
        points.push(new Vector3(sign*(2.24-j*.035),2.05-j*.09,z));
        if (frames[i+1]) points.push(new Vector3(sign*(2.22-j*.035),1.86-j*.14+random()*.14,(z+frames[i+1])/2));
      });
      iron.push(new TubeGeometry(new CatmullRomCurve3(points),180,.018-j*.006,8));
    }
  }
  return {wood:mergeGeometries(wood),iron:mergeGeometries(iron),steel:mergeGeometries(steel)};
}

function spoil(random,contacts) {
  const rocks = [];
  for(let i=0;i<1600;i++){
    const z = 9-random()*27, edge = i<900;
    const x = (edge?1.26+random()*1.6:random()*2.5)*(random()<.5?1:-1);
    if(Math.abs(Math.abs(x)-.62)<.105) continue;
    const r = .012+random()**3*(edge ? .17 : .059);
    if (r>.025) contacts.push([x,z,r]);
    const geo = new IcosahedronGeometry(1,r>.09 ? 1 : 0);
    const {position,uv} = geo.attributes;
    const colors = [], shade = .5+random()*.66;
    geo.rotateY(random()*6).rotateX(random()*2);
    for(let k=0;k<position.count;k++){
      const a=position.getX(k), b=position.getY(k), c=position.getZ(k);
      position.setXYZ(k, a+.33*b,b+.38*sample(4*a,4*b,4*c),c+.2*a);
      uv.setXY(k, x+a*r, z+(c+b)*r);
      const light = shade*clamp(.84+b);
      colors.push(light,light,light);
    }
    geo.scale(r,.35*r+random()*.44*r,r*(.5+random())).translate(x,groundLevel(x,z),z);
    geo.computeVertexNormals();
    rocks.push(geo);
  }
  return mergeGeometries(rocks);
}

export function buildMine(galleryFrames = frames) {
  // Extend the entrance behind the opening camera without renumbering portrait bays.
  const supportsZ = [11.25, ...galleryFrames];
  const length = entrance + .2 - supportsZ.at(-1);
  let seed = 891;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const contacts = supportsZ.flatMap(z => sides.map(sign => [sign*2.6,z,.26]));
  const structure = supports(random, supportsZ, length);
  const debris = spoil(random,contacts);
  return {rock:excavation(supportsZ, length), floor:floor(contacts, length), ...structure, spoil:debris};
}
