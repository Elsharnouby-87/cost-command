import {
  BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Shape, Vector3
} from './vendor/three.module.min.js';

export const yardLayout = {
  towerX:-4.85, stagingX:-1.45, stackX:2.15, stackZ:-1.6, railY:6.43
};

const up=new Vector3(0,1,0);

function batchStatic(yard) {
  yard.updateMatrixWorld(true);
  const batches=new Map();
  yard.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const key=[mesh.geometry.uuid,mesh.material.uuid,mesh.castShadow,mesh.receiveShadow].join('/');
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(mesh);
  });
  const model=new Group();
  for(const meshes of batches.values()){
    const [first]=meshes;
    const batch=new InstancedMesh(first.geometry,first.material,meshes.length);
    batch.castShadow=first.castShadow;
    batch.receiveShadow=first.receiveShadow;
    meshes.forEach((mesh,index)=>batch.setMatrixAt(index,mesh.matrixWorld));
    model.add(batch);
  }
  return model;
}

export function createYard(palette) {
  const {towerX,stagingX,stackX,stackZ,railY}=yardLayout;
  const yard=new Group();
  const boxGeometry=new BoxGeometry(1,1,1);
  const roundGeometry=new CylinderGeometry(1,1,1,16);
  const steel=new MeshStandardMaterial({color:0x283b4b,roughness:.49,metalness:.52});
  const edge=new MeshStandardMaterial({color:0x899bad,roughness:.48,metalness:.53});
  const concrete=new MeshStandardMaterial({color:0x3c4f59,roughness:.94});
  const paving=new MeshStandardMaterial({color:0x263b45,roughness:.92});
  const dark=new MeshStandardMaterial({color:0x0d1920,roughness:.89});
  const amber=new MeshStandardMaterial({color:0xe6a932,roughness:.54,metalness:.31});
  const mutedAmber=new MeshStandardMaterial({color:0x77532a,roughness:.88});
  const orange=new MeshStandardMaterial({color:0xec6e39,roughness:.68});
  const paintedLine=new MeshStandardMaterial({color:0x7b9298,roughness:.89});
  const tealWire=new MeshBasicMaterial({color:0x3d8993});
  const lit=new MeshBasicMaterial({color:0xffd195});
  const resources={geometries:new Set([boxGeometry,roundGeometry]),materials:new Set()};

  function mesh(parent,geometry,material,x,y,z,cast=true){
    const object=new Mesh(geometry,material);
    object.position.set(x,y,z);
    object.castShadow=cast;
    object.receiveShadow=true;
    resources.geometries.add(geometry);
    resources.materials.add(material);
    parent.add(object);
    return object;
  }
  function box(parent,material,x,y,z,w,h,d,cast=true){
    const object=mesh(parent,boxGeometry,material,x,y,z,cast);
    object.scale.set(w,h,d);
    return object;
  }
  function drum(parent,material,x,y,z,r,h,cast=true){
    const object=mesh(parent,roundGeometry,material,x,y,z,cast);
    object.scale.set(r,h,r);
    return object;
  }
  function beam(parent,material,a,b,width,round=false,cast=true){
    const start=new Vector3(...a);
    const end=new Vector3(...b);
    const direction=end.clone().sub(start);
    const center=start.lerp(end,.5);
    const object=mesh(parent,round?roundGeometry:boxGeometry,material,center.x,center.y,center.z,cast);
    object.scale.set(width,direction.length(),width);
    object.quaternion.setFromUnitVectors(up,direction.normalize());
    return object;
  }
  function deck(parent,material,x,y,z,w,d,h,chamfer){
    const outline=new Shape();
    const points=[
      [-w/2+chamfer,-d/2],[w/2-chamfer,-d/2],[w/2,-d/2+chamfer],[w/2,d/2-chamfer],
      [w/2-chamfer,d/2],[-w/2+chamfer,d/2],[-w/2,d/2-chamfer],[-w/2,-d/2+chamfer]
    ];
    points.forEach(([px,pz],i)=>i===0?outline.moveTo(px,pz):outline.lineTo(px,pz));
    outline.closePath();
    const geometry=new ExtrudeGeometry(outline,{depth:h,bevelEnabled:false});
    geometry.rotateX(-Math.PI/2);
    return mesh(parent,geometry,material,x,y,z);
  }
  function marking(x,z,w,d,material=paintedLine){
    box(yard,material,x,.018,z,w,.01,d,false);
  }

  // Concrete raft, perimeter kerbs and the two marked working bays.
  deck(yard,dark,0,-.63,0,15.5,10.6,.23,.36);
  deck(yard,concrete,0,-.4,0,15.3,10.4,.39,.34);
  box(yard,paving,0,-.008,0,14.48,.033,9.66,false);
  for(const side of [-1,1]){
    box(yard,edge,side*7.21,.048,0,.15,.13,9.78);
    box(yard,edge,0,.047,side*4.83,14.52,.13,.15);
    marking(0,side*4.36,13.6,.024);
    marking(side*6.72,0,.024,8.75);
  }
  for(let x=-6;x<7;x+=.55){
    marking(x,3.92,.29,.038,mutedAmber);
  }
  for(const x of [stagingX,stackX]){
    deck(yard,steel,x,.01,stackZ,4.02,2.8,.165,.16);
    for(const side of [-1,1]){
      box(yard,tealWire,x,.184,stackZ+side*1.29,3.7,.019,.033,false);
      box(yard,edge,x+side*1.79,.185,stackZ,.03,.022,2.58,false);
    }
    for(const dx of [-1.6,1.6])for(const dz of [-1.05,1.05]){
      box(yard,amber,x+dx,.21,stackZ+dz,.26,.04,.24);
    }
  }
  for(let i=0;i<6;i++){
    const stripe=box(yard,amber,stagingX-1.34+i*.34,.188,stackZ-1.43,.045,.01,.19,false);
    stripe.rotation.y=-Math.PI/5;
  }

  // Square-section tower crane, braced mast and trussed working jib.
  deck(yard,concrete,towerX,.015,stackZ,1.72,1.72,.19,.12);
  box(yard,steel,towerX,.24,stackZ,1.34,.11,1.34);
  const half=.42;
  for(const dx of [-half,half])for(const dz of [-half,half]){
    box(yard,amber,towerX+dx,3.45,stackZ+dz,.103,6.33,.103);
    drum(yard,edge,towerX+dx,.324,stackZ+dz,.11,.14);
  }
  for(let y=.35;y<6.35;y+=.86){
    const top=Math.min(y+.86,6.48);
    for(const d of [-half,half]){
      beam(yard,amber,[towerX-half,y,stackZ+d],[towerX+half,y,stackZ+d],.06);
      beam(yard,amber,[towerX+d,y,stackZ-half],[towerX+d,y,stackZ+half],.06);
      beam(yard,amber,[towerX-half,y,stackZ+d],[towerX+half,top,stackZ+d],.049);
      beam(yard,amber,[towerX+d,y,stackZ+half],[towerX+d,top,stackZ-half],.049);
    }
  }
  drum(yard,steel,towerX,6.63,stackZ,.53,.29);
  box(yard,amber,towerX-.15,6.57,stackZ,.98,.26,1.06);
  box(yard,edge,towerX+.28,6.18,stackZ+.59,.67,.62,.48);
  box(yard,dark,towerX+.28,6.25,stackZ+.842,.52,.34,.019);
  box(yard,lit,towerX+.49,6.27,stackZ+.854,.07,.29,.01,false);
  const jibStart=-7.15,jibEnd=5.93,lower=6.52,upper=7.09,span=.27;
  for(const dz of [-span,span]){
    beam(yard,amber,[jibStart,lower,stackZ+dz],[jibEnd,lower,stackZ+dz],.069);
    beam(yard,amber,[jibStart,upper,stackZ+dz],[jibEnd,upper,stackZ+dz],.057);
    for(let x=jibStart;x<jibEnd-.03;x+=.69){
      const next=Math.min(x+.69,jibEnd);
      beam(yard,amber,[x,lower,stackZ+dz],[x,upper,stackZ+dz],.046);
      beam(yard,amber,[x,lower,stackZ+dz],[next,upper,stackZ+dz],.038);
    }
  }
  for(let x=jibStart;x<jibEnd;x+=.69){
    beam(yard,amber,[x,upper,stackZ-span],[x,upper,stackZ+span],.041);
  }
  for(let i=0;i<4;i++)box(yard,concrete,-6.55+i*.24,6.1,stackZ,.20,.72,.76);
  beam(yard,amber,[towerX,7.01,stackZ],[towerX,8.15,stackZ],.068);
  beam(yard,edge,[towerX,8.12,stackZ],[5.35,7.10,stackZ],.015,true);
  beam(yard,edge,[towerX,8.12,stackZ],[-6.97,7.10,stackZ],.017,true);
  drum(yard,lit,towerX,8.17,stackZ,.07,.08,false);
  box(yard,lit,5.91,6.57,stackZ,.07,.1,.11,false);

  // A steel frame under construction, with a small service cabin and materials yard.
  const columns=[[-5.72,1.2],[-2.91,1.2],[-5.72,3.42],[-2.91,3.42]];
  for(const [x,z] of columns){
    box(yard,concrete,x,.13,z,.52,.29,.54);
    box(yard,steel,x,1.43,z,.14,2.53,.17);
    for(const side of [-1,1])box(yard,edge,x+side*.072,1.43,z,.036,2.53,.20);
  }
  for(const y of [1.16,2.70]){
    for(const z of [1.2,3.42])box(yard,edge,-4.315,y,z,2.98,.13,.12);
    for(const x of [-5.72,-2.91])box(yard,edge,x,y,2.31,.12,.13,2.34);
  }
  for(const x of [-5.72,-2.91]){
    beam(yard,steel,[x,.3,1.2],[x,2.65,3.42],.055);
    beam(yard,steel,[x,.3,3.42],[x,2.65,1.2],.055);
  }
  for(let i=0;i<6;i++)box(yard,steel,-5.58+i*.51,2.70,2.31,.056,.092,2.22);
  box(yard,edge,-4.97,2.78,2.28,1.53,.075,2.26);
  for(const z of [1.22,3.34]){
    box(yard,amber,-4.97,3.13,z,1.52,.029,.035);
    box(yard,amber,-4.97,2.96,z,1.52,.023,.025);
    for(const x of [-5.70,-5.0,-4.27])box(yard,amber,x,2.966,z,.031,.38,.031);
  }
  box(yard,steel,-.56,.45,3.25,1.84,.81,.96);
  box(yard,edge,-.56,.91,3.25,1.99,.12,1.06);
  for(let i=0;i<14;i++)box(yard,edge,-1.38+i*.126,.46,3.73,.025,.69,.022);
  box(yard,dark,-.56,.56,3.754,1.46,.29,.045);
  box(yard,lit,-.56,.58,3.781,1.35,.19,.014,false);
  box(yard,steel,-.56,.39,3.82,1.58,.07,.08);
  for(let i=0;i<6;i++){
    const layer=i<4?0:1;
    const x=4.87+(layer?i-3.6:i-1.5)*.135;
    const pipe=drum(yard,i%2===0?edge:steel,x,.14+layer*.14,1.4,.071,1.48);
    pipe.rotation.x=Math.PI/2;
    const plug=drum(yard,dark,x,.14+layer*.14,2.142,.052,.012);
    plug.rotation.x=Math.PI/2;
  }
  for(const x of [-1.9,.46,5.76])for(const z of [3.78,4.16]){
    box(yard,dark,x,.045,z,.17,.073,.17);
    drum(yard,orange,x,.16,z,.055,.23);
    drum(yard,edge,x,.2,z,.056,.044);
  }
  for(const x of [-6.87,6.87])for(const z of [-4.43,4.43]){
    box(yard,steel,x,.19,z,.14,.35,.14);
    box(yard,lit,x,.37,z,.1,.075,.1,false);
  }

  // Crawler excavator in the cut soil bay.
  const excavator=new Group();
  excavator.position.set(2.5,0,2.74);
  excavator.rotation.y=-.30;
  yard.add(excavator);
  deck(yard,mutedAmber,2.85,.027,2.8,3.17,1.9,.036,.14);
  for(const z of [-.36,.36]){
    box(excavator,dark,-.13,.18,z,1.17,.22,.23);
    for(let i=0;i<8;i++)box(excavator,steel,-.65+.14*i,.28,z,.039,.024,.245);
  }
  drum(excavator,steel,-.11,.34,0,.33,.13);
  box(excavator,amber,-.24,.48,0,.87,.28,.70);
  box(excavator,amber,.03,.72,.22,.40,.48,.35);
  box(excavator,dark,.029,.76,.405,.32,.32,.022);
  box(excavator,edge,.032,.975,.23,.46,.055,.41);
  beam(excavator,amber,[.08,.54,-.15],[.70,1.28,-.15],.105);
  beam(excavator,amber,[.70,1.28,-.15],[1.19,.60,-.15],.078);
  beam(excavator,edge,[.19,.55,-.045],[.62,1.09,-.045],.022,true);
  beam(excavator,edge,[.70,1.18,-.065],[.99,.72,-.065],.022,true);
  const bucket=box(excavator,steel,1.26,.42,-.15,.26,.28,.36);
  bucket.rotation.z=.33;

  const layers=palette.map((color,index)=>{
    const layer=new Group();
    const shell=new MeshStandardMaterial({color,roughness:.39,metalness:.42});
    const surface=new MeshStandardMaterial({color,roughness:.52,metalness:.46,emissive:color,emissiveIntensity:.055});
    const trim=new MeshBasicMaterial({color});
    deck(layer,steel,0,-.14,0,3.38,2.37,.23,.15);
    const face=deck(layer,surface,0,.085,0,3.40,2.40,.08,.16);
    for(const d of [-1,1]){
      box(layer,shell,0,-.01,d*1.14,3.19,.13,.083);
      box(layer,trim,0,.027,d*1.194,3.15,.018,.013,false);
      box(layer,trim,d*1.697,.027,0,.013,.018,2.10,false);
    }
    for(let i=0;i<=index;i++){
      box(layer,trim,-1.28+i*.23,.177,.89,.15,.018,.051,false);
    }
    for(const x of [-1.42,1.42])for(const z of [-.94,.94]){
      drum(layer,edge,x,.182,z,.059,.046);
    }
    return {layer,face:face.material};
  });

  const hoist=new Group();
  box(hoist,amber,0,railY+.045,stackZ,.49,.18,.64);
  box(hoist,dark,0,railY-.07,stackZ,.31,.12,.32);
  const cable=drum(hoist,edge,0,0,stackZ,.014,1,false);
  const block=box(hoist,amber,0,0,stackZ,.23,.22,.24);
  const spreader=box(hoist,steel,0,0,stackZ,.91,.052,.27);
  const slings=[-1,1].map(side=>beam(hoist,edge,[side*.43,0,stackZ],[side*1.13,-.41,stackZ],.009,true,false));

  return {
    yard:batchStatic(yard),layers,hoist,cable,block,spreader,slings,
    dispose(){
      resources.geometries.forEach(geometry=>geometry.dispose());
      resources.materials.forEach(material=>material.dispose());
    }
  };
}
