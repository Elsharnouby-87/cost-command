import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  TorusGeometry,
  Vector3,
} from './vendor/three.module.min.js';

const vertical = new Vector3(0, 1, 0);
function material(color, metalness = 0.35, roughness = 0.48) {
  return new MeshStandardMaterial({ color, metalness, roughness });
}

function createPrimitives() {
  const unitBox = new BoxGeometry(1, 1, 1);
  const cylinders = new Map();

  function box(group, surface, x, y, z, w, h, d) {
    const mesh = new Mesh(unitBox, surface);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    group.add(mesh);
    return mesh;
  }

  function cylinder(group, surface, x, y, z, radius, height, sides = 24) {
    if (!cylinders.has(sides)) cylinders.set(sides, new CylinderGeometry(1, 1, 1, sides));
    const mesh = new Mesh(cylinders.get(sides), surface);
    mesh.position.set(x, y, z);
    mesh.scale.set(radius, height, radius);
    group.add(mesh);
    return mesh;
  }

  function pipe(group, surface, a, b, radius = 0.08) {
    const start = new Vector3(...a);
    const end = new Vector3(...b);
    const delta = end.clone().sub(start);
    const center = start.lerp(end, 0.5);
    const mesh = cylinder(group, surface, center.x, center.y, center.z, radius, delta.length(), 12);
    mesh.quaternion.setFromUnitVectors(vertical, delta.normalize());
    return mesh;
  }

  return { box, cylinder, pipe };
}

function platform(root, box, width, depth, topColor = 0x263744) {
  const steel = material(0x16222e);
  const rim = material(0x486274);
  box(root, steel, 0, -0.42, 0, width + 0.28, 0.59, depth + 0.28);
  box(root, rim, 0, -0.15, 0, width + 0.08, 0.09, depth + 0.08);
  box(root, material(topColor, 0.1, 0.78), 0, -0.06, 0, width, 0.13, depth);
}

function refinery() {
  const root = new Group();
  const { box, cylinder, pipe } = createPrimitives();
  const steel = material(0x8aa7b4, 0.65);
  const pale = material(0xbbccd0, 0.5);
  const blue = material(0x2f6781);
  const teal = material(0x30abab);
  const gold = material(0xd99d54);
  const dark = material(0x293945);
  const glass = material(0x3f8295, 0.52, 0.2);
  platform(root, box, 15.8, 9.8);

  for (const x of [-6, -3, 0, 3, 6]) {
    box(root, steel, x, 1.1, -1, 0.13, 2.2, 0.13);
    box(root, steel, x, 1.1, 0.6, 0.13, 2.2, 0.13);
    box(root, blue, x, 2.15, -0.2, 0.2, 0.18, 1.75);
  }
  for (const [z, surface] of [
    [-0.77, steel],
    [-0.38, teal],
    [0.02, gold],
    [0.42, steel],
  ]) {
    pipe(root, surface, [-7.5, 2.31, z], [7.5, 2.31, z], 0.095);
  }
  for (const [x, z, h] of [
    [-5.7, -2.9, 4.8],
    [-4, -3.7, 5.9],
    [-2.1, -2.75, 3.75],
    [0.1, -3.75, 4.6],
  ]) {
    cylinder(root, dark, x, 0.22, z, 0.63, 0.44);
    cylinder(root, pale, x, h / 2 + 0.36, z, 0.37, h);
    cylinder(root, steel, x, h + 0.36, z, 0.42, 0.18);
    for (let y = 1.1; y < h; y += 1.35) {
      cylinder(root, blue, x, y, z, 0.56, 0.1);
      cylinder(root, gold, x, y + 0.22, z, 0.56, 0.023);
    }
    pipe(root, steel, [x + 0.43, 0.4, z], [x + 0.43, h + 0.3, z], 0.053);
    pipe(root, teal, [x, 2.31, z + 0.37], [x, 2.31, -0.38]);
  }
  for (const [x, z] of [
    [2.1, -3.3],
    [4.45, -3.25],
    [6.65, -2.95],
  ]) {
    cylinder(root, blue, x, 0.71, z, 0.93, 1.4);
    cylinder(root, steel, x, 1.43, z, 0.95, 0.11);
    cylinder(root, pale, x, 1.54, z, 0.73, 0.16);
    for (const y of [0.31, 0.78, 1.27]) cylinder(root, pale, x, y, z, 0.939, 0.031);
    pipe(root, gold, [x, 0.45, z + 0.92], [x, 0.45, -0.77]);
    pipe(root, gold, [x, 0.45, -0.77], [x, 2.31, -0.77]);
  }

  // V5 CP02: conceptual refinery infrastructure, not a process design.
  const concrete = material(0x687780, 0.08, 0.85);
  const marking = material(0xe5c67e, 0.05, 0.8);
  box(root, concrete, 0, 0.015, 4.35, 15.2, 0.035, 0.65);
  for (let x = -7; x <= 7; x += 1.1) {
    box(root, marking, x, 0.04, 4.35, 0.55, 0.012, 0.045);
  }
  for (const x of [-6, -3, 0, 3, 6]) {
    pipe(root, steel, [x, 0.15, -1], [x, 2.1, 0.6], 0.035);
    pipe(root, steel, [x, 0.15, 0.6], [x, 2.1, -1], 0.035);
  }
  for (const [x,z,h] of [[-5.7,-2.9,4.8],[-4,-3.7,5.9],[-2.1,-2.75,3.75],[0.1,-3.75,4.6]]) {
    for (let y=1.1;y<h;y+=1.35) {
      const rail = new Mesh(new TorusGeometry(0.55,0.018,6,32),gold);
      rail.rotation.x=-Math.PI/2;
      rail.position.set(x,y+0.28,z);
      root.add(rail);
      for (let a=0;a<Math.PI*2;a+=Math.PI/2) {
        pipe(root, gold,[x+0.55*Math.cos(a),y+0.05,z+0.55*Math.sin(a)],[x+0.55*Math.cos(a),y+0.28,z+0.55*Math.sin(a)],0.018);
      }
    }
  }
  // Illustrative utility route tracer, not a process-flow or rate calculation.
  const tracerMaterial = new MeshStandardMaterial({color:0x9dfee3,emissive:0x36ffd3,emissiveIntensity:1.3});
  const tracers = Array.from({length:12},()=>cylinder(root,tracerMaterial,0,2.31,-0.38,0.12,0.12,12));
  const assets = [];
  const rings = [];
  const ringGeometry = new TorusGeometry(1.24, 0.034, 7, 38);
  function asset(id, x, z) {
    const group = new Group();
    group.position.set(x, 0.08, z);
    group.userData.asset = id;
    root.add(group);
    assets.push(group);
    box(group, dark, 0, 0.05, 0, 2.2, 0.15, 2.03);
    const glow = new MeshStandardMaterial({ color: 0x9dfee3, emissive: 0x36ffd3, emissiveIntensity: 0.83 });
    const ring = new Mesh(ringGeometry, glow);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.17;
    group.add(ring);
    rings.push(ring);
    const beacon = new MeshStandardMaterial({color:0x9dfee3,emissive:0x36ffd3,emissiveIntensity:0.8});
    const marker = cylinder(group,beacon,0,0.23,0,0.075,0.08);
    marker.visible=false;
    group.userData.marker=marker;
    return group;
  }
  const compressor = asset('compressor', -6, 2.45);
  pipe(compressor, teal, [-0.78, 0.72, 0], [0.81, 0.72, 0], 0.42);
  pipe(compressor, pale, [-0.91, 0.72, 0], [-0.71, 0.72, 0], 0.46);
  pipe(compressor, steel, [0.78, 0.72, 0], [0.96, 0.72, 0], 0.38);
  for (const x of [-0.5, -0.25, 0, 0.25, 0.5])
    pipe(compressor, blue, [x, 0.72, 0], [x + 0.07, 0.72, 0], 0.441);
  pipe(root, teal, [-6, 0.86, 2.1], [-6, 0.86, 0.02]);
  pipe(root, teal, [-6, 0.86, 0.02], [-6, 2.31, 0.02]);

  const office = asset('office', -2.9, 3.1);
  box(office, pale, 0, 0.72, 0, 1.88, 1.25, 1.6);
  box(office, steel, 0, 1.41, 0, 2.05, 0.15, 1.75);
  for (const x of [-0.61, 0, 0.61]) box(office, glass, x, 0.94, 0.81, 0.43, 0.5, 0.03);
  box(office, blue, 0.34, 1.57, 0, 0.64, 0.17, 0.57);

  const generator = asset('generator', 0.25, 2);
  box(generator, gold, -0.38, 0.64, 0, 0.95, 0.91, 1.13);
  for (let y = 0.46; y < 0.91; y += 0.13) box(generator, dark, -0.39, y, 0.572, 0.61, 0.046, 0.03);
  cylinder(generator, teal, 0.64, 0.53, -0.03, 0.35, 0.76);
  pipe(generator, pale, [0.64, 0.8, -0.02], [-0.1, 0.8, -0.02], 0.07);

  const welding = asset('welding', 3.3, 3.05);
  for (const x of [-0.88, 0.88])
    for (const z of [-0.8, 0.8]) {
      box(welding, steel, x, 0.98, z, 0.13, 1.8, 0.12);
    }
  box(welding, blue, 0, 1.93, 0, 1.98, 0.12, 1.76);
  box(welding, gold, 0, 0.65, 0.15, 1.4, 0.16, 0.74);
  pipe(welding, pale, [-0.53, 0.88, 0.3], [0.62, 0.88, 0.3], 0.17);

  const shutdown = asset('shutdown', 6.15, 2.05);
  for (const x of [-0.52, 0.52])
    for (const z of [-0.37, 0.36]) {
      box(shutdown, blue, x, 0.35, z, 0.7, 0.54, 0.56);
      box(shutdown, steel, x, 0.66, z, 0.74, 0.08, 0.6);
    }
  box(shutdown, gold, 0, 0.69, -0.69, 1.87, 0.15, 0.15);

  return {
    root,
    picks: assets,
    camera: [12, 15, 22],
    target: [0, 2.25, 0],
    frame: [10.6, 6.85],
    focusPoint(state) { const a=assets.find(item=>item.userData.asset===state?.asset); return state?.focused && a ? [a.position.x, 0.85, a.position.z] : null; },
    update(state, progress) {
      tracers.forEach((tracer,i)=>{
        tracer.visible=Boolean(state?.traceFlow) && !state?.focused;
        tracer.position.x=-7.35+14.7*((i/12+progress*0.35)%1);
      });
      rings.forEach((ring, index) => {
        const asset = assets[index];
        const selected = asset.userData.asset === (state?.asset ?? 'compressor');
        const matching = !state?.matches || state.matches.includes(asset.userData.asset);
        asset.visible = matching;
        ring.visible = selected;
        ring.material.color.setHex(0x9dfee3);
        ring.scale.setScalar(1 + 0.13 * Math.sin(Math.PI * progress));
        ring.material.emissiveIntensity = 0.8 + 1.2 * Math.sin(Math.PI * progress);
        assets[index].userData.marker.visible = ring.visible;
        assets[index].userData.marker.position.y = 0.25 + 0.1 * Math.sin(Math.PI * progress);
      });
    },
  };
}

function excavation() {
  const root = new Group();
  const { box, cylinder, pipe } = createPrimitives();
  const dark = material(0x243443);
  const steel = material(0x74838b, 0.65);
  const amber = material(0xf4b540, 0.34);
  const trim = material(0xffd475);
  const soil = material(0x9b5f3f, 0.05, 0.96);
  platform(root, box, 13.2, 8.3, 0x51463f);
  box(root, soil, 3.37, 0.075, 0.16, 4.66, 0.26, 4.82);
  for (const x of [1.5, 2.23, 2.96, 3.69, 4.42, 5.15]) {
    box(root, material(0x664435), x, 0.213, 0.11, 0.08, 0.034, 4.5);
  }
  for (const x of [-5.65, -3.8, -1.95, -0.1, 1.75, 3.6, 5.45]) {
    box(root, amber, x, 0.041, 3.5, 0.77, 0.034, 0.09);
  }

  const digger = new Group();
  digger.position.set(-2.34, 0.02, 0.64);
  root.add(digger);
  for (const z of [-0.64, 0.64]) {
    box(digger, dark, 0, 0.35, z, 2.76, 0.57, 0.5);
    for (let x = -1.26; x <= 1.3; x += 0.19) box(digger, steel, x, 0.657, z, 0.07, 0.046, 0.54);
  }
  cylinder(digger, steel, -0.11, 0.76, 0, 0.68, 0.22);
  box(digger, amber, -0.25, 1.05, 0, 2, 0.56, 1.51);
  box(digger, amber, 0.19, 1.72, 0.47, 0.89, 0.94, 0.8);
  box(digger, material(0x204962, 0.57, 0.26), 0.22, 1.81, 0.875, 0.63, 0.56, 0.026);
  box(digger, trim, 0.19, 2.26, 0.47, 1.02, 0.14, 0.92);
  for (const x of [-1.08, -0.87, -0.66]) box(digger, dark, x, 1.13, 0.76, 0.105, 0.38, 0.02);

  const boom = new Group();
  boom.position.set(0.43, 1.16, -0.4);
  digger.add(boom);
  pipe(boom, amber, [0, 0, 0], [1.75, 0.35, 0], 0.22);
  pipe(boom, steel, [0.27, -0.16, 0.18], [1.53, 0.01, 0.18], 0.079);
  const stick = new Group();
  stick.position.set(1.75, 0.35, 0);
  boom.add(stick);
  pipe(stick, amber, [0, 0, 0], [1.48, 0, 0], 0.151);
  pipe(stick, steel, [0.19, 0.12, 0.13], [1.24, 0.12, 0.13], 0.059);
  const bucket = new Group();
  bucket.position.set(1.48, 0, 0);
  stick.add(bucket);
  box(bucket, dark, 0.24, -0.05, 0, 0.67, 0.43, 0.81);
  for (const z of [-0.3, -0.1, 0.1, 0.3]) box(bucket, steel, 0.55, -0.18, z, 0.24, 0.09, 0.08);

  return {
    root,
    picks: [],
    camera: [8.7, 9, 19],
    target: [0, 1.5, 0],
    frame: [8.45, 4.95],
    update(state, progress) {
      const work = state?.mode === 'work';
      const stroke = work ? Math.sin(Math.PI * progress) : 0;
      boom.rotation.z = 0.63 - 0.39 * stroke;
      stick.rotation.z = (work ? -1.57 : -2.03) - 0.2 * stroke;
      bucket.rotation.z = work ? 0.28 + stroke * 0.64 : 0.81;
    },
  };
}

function risk() {
  const root = new Group();
  const { box, pipe } = createPrimitives();
  const navy = material(0x142436);
  const frames = material(0x435d75, 0.62);
  const rails = material(0x7890b6, 0.52);
  platform(root, box, 14, 8.7, 0x162635);
  for (let x = -6; x <= 6; x++) box(root, frames, x, 0.018, 0, 0.025, 0.015, 8.2);
  for (let z = -4; z <= 4; z++) box(root, frames, 0, 0.019, z, 13.3, 0.015, 0.026);

  const panels = [];
  for (const [index, x, z] of [
    [0, -5.35, -0.5],
    [1, -2.53, -2.52],
    [2, 1.95, -2.58],
    [3, 5.2, -0.62],
  ]) {
    const frame = new Group();
    root.add(frame);
    frame.position.set(x, 0, z);
    box(frame, navy, 0, 1.85, 0, 1.15, 3.7, 1.02);
    box(frame, rails, 0, 3.75, 0, 1.22, 0.1, 1.09);
    box(frame, frames, 0, 1.87, 0.52, 0.9, 3.25, 0.07);
    const glow = new MeshStandardMaterial({ color: 0xbba7ff, emissive: 0xac85ff, emissiveIntensity: 0.22 });
    for (let row = 0; row < 8; row++) {
      box(frame, navy, 0, 0.55 + row * 0.38, 0.59, 0.81, 0.27, 0.068);
      box(frame, glow, 0.25, 0.55 + row * 0.38, 0.633, 0.21, 0.046, 0.019);
      box(frame, rails, -0.23, 0.55 + row * 0.38, 0.63, 0.16, 0.026, 0.012);
    }
    panels[index] = glow;
    pipe(root, frames, [x, 0.056, z], [x, 0.056, 2.45], 0.076);
    pipe(root, frames, [x, 0.056, 2.45], [0, 0.056, 2.45], 0.076);
  }
  const colors = [0x509bc5, 0x59e9cb, 0xc3a4f6];
  const layers = colors.map((color, index) => {
    const layer = new Group();
    root.add(layer);
    const display = new MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.22,
      metalness: 0.48,
    });
    box(layer, navy, 0, -0.14, 0, 4.04 - 0.22 * index, 0.3, 2.35 - 0.13 * index);
    box(layer, display, 0, 0.035, 0, 3.96 - 0.22 * index, 0.08, 2.29 - 0.13 * index);
    box(layer, display, 0, -0.12, 1.178 - 0.065 * index, 3.72 - 0.22 * index, 0.045, 0.035);
    return layer;
  });

  return {
    root,
    picks: [],
    camera: [9.8, 11.3, 19],
    target: [0, 1.6, 0],
    frame: [9.25, 5.34],
    update(state, progress) {
      panels.forEach((glow, i) => {
        const active = state?.risks?.includes(i);
        glow.color.setHex(active && state?.downside ? 0xffba63 : 0xbba7ff);
        glow.emissive.setHex(active && state?.downside ? 0xff6e2b : 0xac85ff);
        glow.emissiveIntensity = active ? 1.5 : 0.08;
      });
      layers.forEach((layer, i) => {
        layer.position.set(0, 0.55 + i * 0.63 + Math.sin(Math.PI * progress) * (i * 0.38), 1.85);
      });
    },
  };
}

export const models = { refinery, excavation, risk };
