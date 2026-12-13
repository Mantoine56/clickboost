import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

import type { Room } from "./viewpoints";

export function makeRoom(room: Room) {
  const studio = room === "studio";
  const group = new THREE.Group();
  const geometries = new Map<string, THREE.BufferGeometry>();
  const paints = new Map<string, THREE.MeshStandardMaterial>();
  const cream = "#fff6df", timber = "#b16d47", black = "#453036", honey = "#fab674";
  const accent = studio ? "#ec7247" : "#196566";
  const soft = studio ? "#facba5" : "#aecfbc";
  const leaf = studio ? "#446e42" : "#227f64";

  function add(shape: string, build: () => THREE.BufferGeometry, colour: string, x: number, y: number, z: number) {
    if (!geometries.has(shape)) geometries.set(shape, build());
    if (!paints.has(colour)) paints.set(colour, new THREE.MeshStandardMaterial({ color: colour, roughness: .85 }));
    const mesh = new THREE.Mesh(geometries.get(shape),paints.get(colour));
    mesh.position.set(x,y,z);
    mesh.receiveShadow = mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  }
  function box(colour:string, x:number,y:number,z:number,w:number,h:number,d:number,r=0) {
    return add([w,h,d,r].join("/"), () => r ? new RoundedBoxGeometry(w,h,d,2,r) : new THREE.BoxGeometry(w,h,d), colour,x,y,z);
  }
  function round(colour:string, x:number,y:number,z:number,r:number,h:number,bottom=r) {
    return add("c"+[r,h,bottom].join("/"), () => new THREE.CylinderGeometry(r,bottom,h,24),colour,x,y,z);
  }
  function ball(colour:string, x:number,y:number,z:number,r:number) {
    return add("s"+r, () => new THREE.SphereGeometry(r,16,10),colour,x,y,z);
  }
  function flowerpot(x:number, y:number, z:number, s=1) {
    round(cream,x,y+s*.25,z,.28*s,s*.5,.21*s);
    for (let i=0;i<9;i++) {
      const a = i * 2.4;
      const l = ball(i%2 ? leaf : "#81ab63",x+Math.sin(a)*.19*s,y+(.68+i*.038)*s,z+Math.cos(a)*.19*s,.11*s);
      l.scale.set(.8,3.1,.55);
      l.rotation.set(Math.cos(a)*.8,0,-Math.sin(a)*.8);
    }
  }
  function lamp(x:number,z:number) {
    round(black,x,2.97,z,.016,.8);
    round(accent,x,2.55,z,.09,.32,.38);
    ball(cream,x,2.4,z,.115);
  }

  box(studio ? "#f1cf9b" : "#e6dfcf",0,-.12,0,9.2,.24,6.3,.08);
  box(cream,0,1.68,-3.03,9.18,3.37,.2,.045);
  box(soft,-4.49,1.68,0,.21,3.37,6.25,.05);
  for (let i=0;i<12;i++) box(studio ? "#d5ae7c" : "#cbc4b2",0,.003,-2.75+.5*i,9.05,.005,.01);
  // Window, sill, wall art and plants are shared across the two miniature sets.
  box(cream,-4.36,1.95,-.05,.12,2.15,3.2);
  for (let i=0;i<3;i++) box("#9cd8ed",-4.29,1.95,-1.05+i,.03,1.97,.91);
  box(cream,-4.22,.9,-.05,.37,.12,3.32,.02);
  flowerpot(-3.6,0,2.22,1.45);
  flowerpot(3.88,0,-2.07,1.22);
  if (studio) {
    box(accent,-1.95,.48,-2.32,4.61,.94,1.14,.035);
    box(cream,-1.95,.99,-2.32,4.72,.12,1.23,.034);
    for (let i=0;i<6;i++) {
      box("#bc462b",-3.8+i*.74,.5,-1.745,.013,.85,.01);
      box(black,-3.48+i*.74,.8,-1.72,.23,.04,.045);
    }
    box(black,-1.65,1.055,-2.25,1.38,.034,.86,.025);
    round(accent,-1.84,1.23,-2.24,.3,.32);
    round(black,-1.84,1.41,-2.24,.3,.05);
    ball(timber,-1.84,1.47,-2.24,.058);
    box(soft,-1.65,2.83,-2.5,1.1,1.07,.64);
    box(timber,-1.65,2.32,-2.42,1.69,.21,.94,.04);
    for (let i=0;i<2;i++) {
      box(timber,-3.53,1.66+i*.67,-2.67,1.47,.069,.5);
      for(let j=0;j<4;j++) round(j%2 ? cream : honey,-4.01+j*.3,1.84+i*.67,-2.65,.118,.28);
    }
    flowerpot(-.12,1.05,-2.38,.73);
    box(timber,-1.25,.52,.38,3.1,1,1.22,.04);
    for (let i=0;i<20;i++) box("#d8925b",-2.69+i*.15,.54,1.006,.075,.93,.05);
    box(cream,-1.25,1.09,.44,3.31,.15,1.54,.05);
    round("#f5ba70",-1,1.24,.4,.34,.17,.22);
    for(let i=0;i<5;i++) ball(i%2?accent:"#f6c137",-1+.16*Math.sin(i*1.3),1.38,.4+.16*Math.cos(i*1.3),.117);
    for(const x of [-2.27,-1.25,-.23]) {
      round(black,x,.36,1.56,.06,.69,.085);
      round(black,x,.045,1.56,.255,.078);
      round(accent,x,.75,1.56,.303,.115);
    }
    lamp(-2.1,.36);
    lamp(-.4,.36);
    box(soft,2.4,.91,-2.58,3.35,1.79,.61,.052);
    box(timber,2.4,1.8,-2.56,3.4,.09,.72,.03);
    for (let i=0;i<3;i++) {
      box(black,1.42+i,2.5,-2.89,.8,.93,.08);
      box(cream,1.42+i,2.5,-2.83,.74,.87,.05);
      ball([accent,leaf,honey][i],1.42+i,2.5,-2.79,.28).scale.z=.1;
    }
    for (const z of [-.55,1.2]) round(timber,2.47,.42,z,.31,.84,.36);
    box("#ca8855",2.47,.83,.32,1.48,.13,2.94,.064);
    lamp(2.47,.34);
    for (const side of [-1,1]) {
      for (const z of [-.6,.34,1.28]) {
        const x=2.47+side*1.03;
        box(accent,x,.46,z,.53,.14,.56,.063);
        box(accent,x+side*.24,.71,z,.085,.47,.56,.042);
        for(const offset of [-1,1]) box(black,x+offset*.175,.2,z,.054,.4,.41);
        round(cream,2.47+side*.47,.919,z,.218,.049);
        round(soft,2.47+side*.38,1.01,z-.31,.073,.23,.065);
      }
    }
  } else {
    for (let i=0;i<2;i++) {
      const z = -1.65+i*2.05;
      box(accent,-2.76,.39,z,2.09,.78,1.65,.12);
      box(cream,-2.76,.78,z,2.12,.14,1.71,.068);
      box("#36bbb9",-2.76,.84,z,1.82,.047,1.43,.021);
      for(let j=0;j<4;j++) box("#81dfd1",-2.79+.17*j,.866,z+.25-.105*j,.47,.006,.026);
    }
    for(let i=0;i<3;i++) box(timber,-2.76,.095*(3-i),1.49+.3*i,1.34,.19*(3-i),.33,.025);
    box(timber,0,1.35,-1.89,2.65,2.7,1.88,.05);
    for(let i=0;i<21;i++) box(honey,-1.22+.122*i,1.35,-.921,.087,2.61,.08,.022);
    box(black,.07,1.24,-.84,1.45,2.42,.083,.025);
    box("#9d4e2c",.07,1.24,-.788,1.26,2.26,.029);
    for(let i=0;i<10;i++) box("#de8547",.07,.21+i*.225,-.767,1.26,.057,.013);
    box(cream,.59,1.27,-.694,.065,.7,.094,.026);
    box(timber,0,.12,-.54,2.66,.24,.55,.04);
    for(let i=0;i<13;i++) box(soft,1.56,1.13,-2.11+i*.24,.095,2.26,.094,.04);
    for(const z of [-.66,1.04]) {
      box(accent,2.99,.26,z,1.3,.45,.84,.12);
      box("#d7ede0",2.95,.54,z,1.72,.27,.84,.12);
      box("#d7ede0",3.7,.92,z,.3,1.11,.86,.14).rotation.z=-.41;
      box(cream,3.67,1.25,z,.21,.36,.67,.1).rotation.z=-.41;
      round(black,3.99,1.02,z+.55,.026,2.04);
      ball(soft,3.99,1.78,z+.55,.104).scale.y=1.63;
      lamp(2.72,z);
    }
    flowerpot(-.98,0,1.51,1);
  }
  return { group, dispose() {
    geometries.forEach(g => g.dispose());
    paints.forEach(p => p.dispose());
  }};
}

// Sample the actual set surfaces for the alternate view. These are generated points, never scan data.
export function sampleRoom(group: THREE.Group) {
  const positions: number[] = [], colours: number[] = [];
  const point = new THREE.Vector3(), normal = new THREE.Vector3(), size = new THREE.Vector3();
  const shade = new THREE.Color();
  const light = new THREE.Vector3(.42,.79,.44);
  group.updateMatrixWorld();
  group.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return;
    mesh.geometry.computeBoundingBox();
    mesh.geometry.boundingBox.getSize(size);
    const count = Math.min(20000,Math.floor(225 * (size.x * size.y + size.z * (size.x + size.y))) + 18);
    const sampler = new MeshSurfaceSampler(mesh).build();
    for (let i=0;i<count;i++) {
      sampler.sample(point,normal);
      point.applyMatrix4(mesh.matrixWorld);
      normal.transformDirection(mesh.matrixWorld);
      shade.copy(mesh.material.color).multiplyScalar(.6+.55*normal.dot(light));
      positions.push(point.x,point.y,point.z);
      colours.push(shade.r,shade.g,shade.b);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colours,3));
  const paint = new THREE.PointsMaterial({ size:.087,vertexColors:true });
  return new THREE.Points(geometry,paint);
}
