import {
  BoxGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  Vector3,
} from './vendor/three.module.min.js';

export const yardLayout = {
  towerX: -4.85,
  stagingX: -1.45,
  stackX: 2.15,
  stackZ: -1.6,
  railY: 6.43,
};

const up = new Vector3(0, 1, 0);

function batchStatic(yard) {
  yard.updateMatrixWorld(true);
  const batches = new Map();
  yard.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const key = [mesh.geometry.uuid, mesh.material.uuid, mesh.castShadow, mesh.receiveShadow].join('/');
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(mesh);
  });
  const model = new Group();
  for (const meshes of batches.values()) {
    const [first] = meshes;
    const batch = new InstancedMesh(first.geometry, first.material, meshes.length);
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    meshes.forEach((mesh, index) => batch.setMatrixAt(index, mesh.matrixWorld));
    model.add(batch);
  }
  return model;
}

export function createYard(palette) {
  const { towerX, stagingX, stackX, stackZ, railY } = yardLayout;
  const yard = new Group();
  const boxGeometry = new BoxGeometry(1, 1, 1);
  const roundGeometry = new CylinderGeometry(1, 1, 1, 16);
  const steel = new MeshStandardMaterial({ color: 0x283b4b, roughness: 0.49, metalness: 0.52 });
  const edge = new MeshStandardMaterial({ color: 0x899bad, roughness: 0.48, metalness: 0.53 });
  const concrete = new MeshStandardMaterial({ color: 0x3c4f59, roughness: 0.94 });
  const paving = new MeshStandardMaterial({ color: 0x263b45, roughness: 0.92 });
  const dark = new MeshStandardMaterial({ color: 0x0d1920, roughness: 0.89 });
  const amber = new MeshStandardMaterial({ color: 0xe6a932, roughness: 0.54, metalness: 0.31 });
  const mutedAmber = new MeshStandardMaterial({ color: 0x77532a, roughness: 0.88 });
  const orange = new MeshStandardMaterial({ color: 0xec6e39, roughness: 0.68 });
  const paintedLine = new MeshStandardMaterial({ color: 0x7b9298, roughness: 0.89 });
  const tealWire = new MeshBasicMaterial({ color: 0x3d8993 });
  const lit = new MeshBasicMaterial({ color: 0xffd195 });
  const resources = { geometries: new Set([boxGeometry, roundGeometry]), materials: new Set() };

  function mesh(parent, geometry, material, x, y, z, cast = true) {
    const object = new Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = cast;
    object.receiveShadow = true;
    resources.geometries.add(geometry);
    resources.materials.add(material);
    parent.add(object);
    return object;
  }
  function box(parent, material, x, y, z, w, h, d, cast = true) {
    const object = mesh(parent, boxGeometry, material, x, y, z, cast);
    object.scale.set(w, h, d);
    return object;
  }
  function drum(parent, material, x, y, z, r, h, cast = true) {
    const object = mesh(parent, roundGeometry, material, x, y, z, cast);
    object.scale.set(r, h, r);
    return object;
  }
  function beam(parent, material, a, b, width, round = false, cast = true) {
    const start = new Vector3(...a);
    const end = new Vector3(...b);
    const direction = end.clone().sub(start);
    const center = start.lerp(end, 0.5);
    const object = mesh(
      parent,
      round ? roundGeometry : boxGeometry,
      material,
      center.x,
      center.y,
      center.z,
      cast,
    );
    object.scale.set(width, direction.length(), width);
    object.quaternion.setFromUnitVectors(up, direction.normalize());
    return object;
  }
  function deck(parent, material, x, y, z, w, d, h, chamfer) {
    const outline = new Shape();
    const points = [
      [-w / 2 + chamfer, -d / 2],
      [w / 2 - chamfer, -d / 2],
      [w / 2, -d / 2 + chamfer],
      [w / 2, d / 2 - chamfer],
      [w / 2 - chamfer, d / 2],
      [-w / 2 + chamfer, d / 2],
      [-w / 2, d / 2 - chamfer],
      [-w / 2, -d / 2 + chamfer],
    ];
    points.forEach(([px, pz], i) => (i === 0 ? outline.moveTo(px, pz) : outline.lineTo(px, pz)));
    outline.closePath();
    const geometry = new ExtrudeGeometry(outline, { depth: h, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    return mesh(parent, geometry, material, x, y, z);
  }
  function marking(x, z, w, d, material = paintedLine) {
    box(yard, material, x, 0.018, z, w, 0.01, d, false);
  }

  // Concrete raft, perimeter kerbs and the two marked working bays.
  deck(yard, dark, 0, -0.63, 0, 15.5, 10.6, 0.23, 0.36);
  deck(yard, concrete, 0, -0.4, 0, 15.3, 10.4, 0.39, 0.34);
  box(yard, paving, 0, -0.008, 0, 14.48, 0.033, 9.66, false);
  for (const side of [-1, 1]) {
    box(yard, edge, side * 7.21, 0.048, 0, 0.15, 0.13, 9.78);
    box(yard, edge, 0, 0.047, side * 4.83, 14.52, 0.13, 0.15);
    marking(0, side * 4.36, 13.6, 0.024);
    marking(side * 6.72, 0, 0.024, 8.75);
  }
  for (let x = -6; x < 7; x += 0.55) {
    marking(x, 3.92, 0.29, 0.038, mutedAmber);
  }
  for (const x of [stagingX, stackX]) {
    deck(yard, steel, x, 0.01, stackZ, 4.02, 2.8, 0.165, 0.16);
    for (const side of [-1, 1]) {
      box(yard, tealWire, x, 0.184, stackZ + side * 1.29, 3.7, 0.019, 0.033, false);
      box(yard, edge, x + side * 1.79, 0.185, stackZ, 0.03, 0.022, 2.58, false);
    }
    for (const dx of [-1.6, 1.6])
      for (const dz of [-1.05, 1.05]) {
        box(yard, amber, x + dx, 0.21, stackZ + dz, 0.26, 0.04, 0.24);
      }
  }
  for (let i = 0; i < 6; i++) {
    const stripe = box(
      yard,
      amber,
      stagingX - 1.34 + i * 0.34,
      0.188,
      stackZ - 1.43,
      0.045,
      0.01,
      0.19,
      false,
    );
    stripe.rotation.y = -Math.PI / 5;
  }

  // Square-section tower crane, braced mast and trussed working jib.
  deck(yard, concrete, towerX, 0.015, stackZ, 1.72, 1.72, 0.19, 0.12);
  box(yard, steel, towerX, 0.24, stackZ, 1.34, 0.11, 1.34);
  const half = 0.42;
  for (const dx of [-half, half])
    for (const dz of [-half, half]) {
      box(yard, amber, towerX + dx, 3.45, stackZ + dz, 0.103, 6.33, 0.103);
      drum(yard, edge, towerX + dx, 0.324, stackZ + dz, 0.11, 0.14);
    }
  for (let y = 0.35; y < 6.35; y += 0.86) {
    const top = Math.min(y + 0.86, 6.48);
    for (const d of [-half, half]) {
      beam(yard, amber, [towerX - half, y, stackZ + d], [towerX + half, y, stackZ + d], 0.06);
      beam(yard, amber, [towerX + d, y, stackZ - half], [towerX + d, y, stackZ + half], 0.06);
      beam(yard, amber, [towerX - half, y, stackZ + d], [towerX + half, top, stackZ + d], 0.049);
      beam(yard, amber, [towerX + d, y, stackZ + half], [towerX + d, top, stackZ - half], 0.049);
    }
  }
  drum(yard, steel, towerX, 6.63, stackZ, 0.53, 0.29);
  box(yard, amber, towerX - 0.15, 6.57, stackZ, 0.98, 0.26, 1.06);
  box(yard, edge, towerX + 0.28, 6.18, stackZ + 0.59, 0.67, 0.62, 0.48);
  box(yard, dark, towerX + 0.28, 6.25, stackZ + 0.842, 0.52, 0.34, 0.019);
  box(yard, lit, towerX + 0.49, 6.27, stackZ + 0.854, 0.07, 0.29, 0.01, false);
  const jibStart = -7.15,
    jibEnd = 5.93,
    lower = 6.52,
    upper = 7.09,
    span = 0.27;
  for (const dz of [-span, span]) {
    beam(yard, amber, [jibStart, lower, stackZ + dz], [jibEnd, lower, stackZ + dz], 0.069);
    beam(yard, amber, [jibStart, upper, stackZ + dz], [jibEnd, upper, stackZ + dz], 0.057);
    for (let x = jibStart; x < jibEnd - 0.03; x += 0.69) {
      const next = Math.min(x + 0.69, jibEnd);
      beam(yard, amber, [x, lower, stackZ + dz], [x, upper, stackZ + dz], 0.046);
      beam(yard, amber, [x, lower, stackZ + dz], [next, upper, stackZ + dz], 0.038);
    }
  }
  for (let x = jibStart; x < jibEnd; x += 0.69) {
    beam(yard, amber, [x, upper, stackZ - span], [x, upper, stackZ + span], 0.041);
  }
  for (let i = 0; i < 4; i++) box(yard, concrete, -6.55 + i * 0.24, 6.1, stackZ, 0.2, 0.72, 0.76);
  beam(yard, amber, [towerX, 7.01, stackZ], [towerX, 8.15, stackZ], 0.068);
  beam(yard, edge, [towerX, 8.12, stackZ], [5.35, 7.1, stackZ], 0.015, true);
  beam(yard, edge, [towerX, 8.12, stackZ], [-6.97, 7.1, stackZ], 0.017, true);
  drum(yard, lit, towerX, 8.17, stackZ, 0.07, 0.08, false);
  box(yard, lit, 5.91, 6.57, stackZ, 0.07, 0.1, 0.11, false);

  // A steel frame under construction, with a small service cabin and materials yard.
  const columns = [
    [-5.72, 1.2],
    [-2.91, 1.2],
    [-5.72, 3.42],
    [-2.91, 3.42],
  ];
  for (const [x, z] of columns) {
    box(yard, concrete, x, 0.13, z, 0.52, 0.29, 0.54);
    box(yard, steel, x, 1.43, z, 0.14, 2.53, 0.17);
    for (const side of [-1, 1]) box(yard, edge, x + side * 0.072, 1.43, z, 0.036, 2.53, 0.2);
  }
  for (const y of [1.16, 2.7]) {
    for (const z of [1.2, 3.42]) box(yard, edge, -4.315, y, z, 2.98, 0.13, 0.12);
    for (const x of [-5.72, -2.91]) box(yard, edge, x, y, 2.31, 0.12, 0.13, 2.34);
  }
  for (const x of [-5.72, -2.91]) {
    beam(yard, steel, [x, 0.3, 1.2], [x, 2.65, 3.42], 0.055);
    beam(yard, steel, [x, 0.3, 3.42], [x, 2.65, 1.2], 0.055);
  }
  for (let i = 0; i < 6; i++) box(yard, steel, -5.58 + i * 0.51, 2.7, 2.31, 0.056, 0.092, 2.22);
  box(yard, edge, -4.97, 2.78, 2.28, 1.53, 0.075, 2.26);
  for (const z of [1.22, 3.34]) {
    box(yard, amber, -4.97, 3.13, z, 1.52, 0.029, 0.035);
    box(yard, amber, -4.97, 2.96, z, 1.52, 0.023, 0.025);
    for (const x of [-5.7, -5.0, -4.27]) box(yard, amber, x, 2.966, z, 0.031, 0.38, 0.031);
  }
  box(yard, steel, -0.56, 0.45, 3.25, 1.84, 0.81, 0.96);
  box(yard, edge, -0.56, 0.91, 3.25, 1.99, 0.12, 1.06);
  for (let i = 0; i < 14; i++) box(yard, edge, -1.38 + i * 0.126, 0.46, 3.73, 0.025, 0.69, 0.022);
  box(yard, dark, -0.56, 0.56, 3.754, 1.46, 0.29, 0.045);
  box(yard, lit, -0.56, 0.58, 3.781, 1.35, 0.19, 0.014, false);
  box(yard, steel, -0.56, 0.39, 3.82, 1.58, 0.07, 0.08);
  for (let i = 0; i < 6; i++) {
    const layer = i < 4 ? 0 : 1;
    const x = 4.87 + (layer ? i - 3.6 : i - 1.5) * 0.135;
    const pipe = drum(yard, i % 2 === 0 ? edge : steel, x, 0.14 + layer * 0.14, 1.4, 0.071, 1.48);
    pipe.rotation.x = Math.PI / 2;
    const plug = drum(yard, dark, x, 0.14 + layer * 0.14, 2.142, 0.052, 0.012);
    plug.rotation.x = Math.PI / 2;
  }
  for (const x of [-1.9, 0.46, 5.76])
    for (const z of [3.78, 4.16]) {
      box(yard, dark, x, 0.045, z, 0.17, 0.073, 0.17);
      drum(yard, orange, x, 0.16, z, 0.055, 0.23);
      drum(yard, edge, x, 0.2, z, 0.056, 0.044);
    }
  for (const x of [-6.87, 6.87])
    for (const z of [-4.43, 4.43]) {
      box(yard, steel, x, 0.19, z, 0.14, 0.35, 0.14);
      box(yard, lit, x, 0.37, z, 0.1, 0.075, 0.1, false);
    }

  // Crawler excavator in the cut soil bay.
  const excavator = new Group();
  excavator.position.set(2.5, 0, 2.74);
  excavator.rotation.y = -0.3;
  yard.add(excavator);
  deck(yard, mutedAmber, 2.85, 0.027, 2.8, 3.17, 1.9, 0.036, 0.14);
  for (const z of [-0.36, 0.36]) {
    box(excavator, dark, -0.13, 0.18, z, 1.17, 0.22, 0.23);
    for (let i = 0; i < 8; i++) box(excavator, steel, -0.65 + 0.14 * i, 0.28, z, 0.039, 0.024, 0.245);
  }
  drum(excavator, steel, -0.11, 0.34, 0, 0.33, 0.13);
  box(excavator, amber, -0.24, 0.48, 0, 0.87, 0.28, 0.7);
  box(excavator, amber, 0.03, 0.72, 0.22, 0.4, 0.48, 0.35);
  box(excavator, dark, 0.029, 0.76, 0.405, 0.32, 0.32, 0.022);
  box(excavator, edge, 0.032, 0.975, 0.23, 0.46, 0.055, 0.41);
  beam(excavator, amber, [0.08, 0.54, -0.15], [0.7, 1.28, -0.15], 0.105);
  beam(excavator, amber, [0.7, 1.28, -0.15], [1.19, 0.6, -0.15], 0.078);
  beam(excavator, edge, [0.19, 0.55, -0.045], [0.62, 1.09, -0.045], 0.022, true);
  beam(excavator, edge, [0.7, 1.18, -0.065], [0.99, 0.72, -0.065], 0.022, true);
  const bucket = box(excavator, steel, 1.26, 0.42, -0.15, 0.26, 0.28, 0.36);
  bucket.rotation.z = 0.33;

  const layers = palette.map((color, index) => {
    const layer = new Group();
    const shell = new MeshStandardMaterial({ color, roughness: 0.39, metalness: 0.42 });
    const surface = new MeshStandardMaterial({
      color,
      roughness: 0.52,
      metalness: 0.46,
      emissive: color,
      emissiveIntensity: 0.055,
    });
    const trim = new MeshBasicMaterial({ color });
    deck(layer, steel, 0, -0.14, 0, 3.38, 2.37, 0.23, 0.15);
    const face = deck(layer, surface, 0, 0.085, 0, 3.4, 2.4, 0.08, 0.16);
    for (const d of [-1, 1]) {
      box(layer, shell, 0, -0.01, d * 1.14, 3.19, 0.13, 0.083);
      box(layer, trim, 0, 0.027, d * 1.194, 3.15, 0.018, 0.013, false);
      box(layer, trim, d * 1.697, 0.027, 0, 0.013, 0.018, 2.1, false);
    }
    for (let i = 0; i <= index; i++) {
      box(layer, trim, -1.28 + i * 0.23, 0.177, 0.89, 0.15, 0.018, 0.051, false);
    }
    for (const x of [-1.42, 1.42])
      for (const z of [-0.94, 0.94]) {
        drum(layer, edge, x, 0.182, z, 0.059, 0.046);
      }
    return { layer, face: face.material };
  });

  const hoist = new Group();
  box(hoist, amber, 0, railY + 0.045, stackZ, 0.49, 0.18, 0.64);
  box(hoist, dark, 0, railY - 0.07, stackZ, 0.31, 0.12, 0.32);
  const cable = drum(hoist, edge, 0, 0, stackZ, 0.014, 1, false);
  const block = box(hoist, amber, 0, 0, stackZ, 0.23, 0.22, 0.24);
  const spreader = box(hoist, steel, 0, 0, stackZ, 0.91, 0.052, 0.27);
  const slings = [-1, 1].map((side) =>
    beam(hoist, edge, [side * 0.43, 0, stackZ], [side * 1.13, -0.41, stackZ], 0.009, true, false),
  );

  const staticYard = batchStatic(yard);
  return {
    yard: staticYard,
    layers,
    hoist,
    cable,
    block,
    spreader,
    slings,
    dispose() {
      staticYard.children.forEach((batch) => batch.dispose());
      resources.geometries.forEach((geometry) => geometry.dispose());
      resources.materials.forEach((material) => material.dispose());
    },
  };
}
