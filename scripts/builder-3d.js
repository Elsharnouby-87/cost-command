import {
  ACESFilmicToneMapping,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  OrthographicCamera,
  PCFSoftShadowMap,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from './vendor/three.module.min.js';
import { createYard, yardLayout } from './builder-model.js';

const colors = [0x55a5e2, 0x45c9bd, 0xf4bd67, 0xbb9aed];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (a, b, p) => a + (b - a) * p;
const smooth = (p) => p * p * (3 - 2 * p);
const stackedY = (index) => 0.61 + index * 0.91;

export function mountBuilderScene(host, context, initialStage, reducedMotion, onFallback) {
  const canvas = host.querySelector('canvas');
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const camera = new OrthographicCamera(-10, 10, 5.5, -5.5, 0.1, 80);
  const scene = new Scene();
  const model = createYard(colors);
  scene.add(model.yard, model.hoist, ...model.layers.map(({ layer }) => layer));
  scene.add(new HemisphereLight(0xd7edff, 0x6d5f48, 2.5));
  const sun = new DirectionalLight(0xffffdb, 3.3);
  sun.position.set(-4.5, 19, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { near: 0.5, far: 36, left: -12, right: 12, top: 11, bottom: -11 });
  sun.shadow.normalBias = 0.025;
  sun.shadow.bias = -0.00022;
  scene.add(sun);
  const rim = new DirectionalLight(0xb2d7ff, 1.7);
  rim.position.set(5, 7, -12);
  scene.add(rim);
  const ground = new Mesh(new PlaneGeometry(85, 85), new ShadowMaterial({ opacity: 0.33 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.64;
  ground.receiveShadow = true;
  scene.add(ground);

  const label = host.querySelector('.builder-hotspot');
  const pin = host.querySelector('.builder-pin');
  const line = host.querySelector('.builder-connector line');
  const projection = new Vector3();
  const { stagingX, stackX, stackZ, railY } = yardLayout;
  let width = 1,
    height = 1,
    stage = initialStage,
    yaw = 0.49,
    viewTarget = 0.49;
  let frame = 0,
    lift = null,
    turn = null,
    visible = true,
    disposed = false;

  function setCamera() {
    camera.position.set(24 * Math.sin(yaw), 16.2, 24 * Math.cos(yaw));
    camera.lookAt(0.05, 2.78, 0);
    camera.updateMatrixWorld();
  }
  function placeAnnotation(point) {
    projection.set(point.x + 1.32, point.y + 0.18, point.z - 0.8).project(camera);
    const x = (projection.x * 0.5 + 0.5) * width;
    const y = (0.5 - projection.y * 0.5) * height;
    const labelWidth = label.offsetWidth;
    const labelHeight = label.offsetHeight;
    const placeLeft = x + labelWidth + 33 > width;
    const left = clamp(placeLeft ? x - labelWidth - 23 : x + 23, 12, Math.max(12, width - labelWidth - 12));
    const top = clamp(y - 15, 58, height - labelHeight - 14);
    label.style.left = `${left}px`;
    label.style.top = `${top}px`;
    pin.style.left = `${x}px`;
    pin.style.top = `${y}px`;
    line.setAttribute('x1', String(x));
    line.setAttribute('y1', String(y));
    line.setAttribute('x2', String(placeLeft ? left + labelWidth : left));
    line.setAttribute('y2', String(top + labelHeight / 2));
  }
  function positionLayers(time) {
    let activeX = stackX;
    let activeY = stackedY(stage);
    if (lift) {
      const t = clamp((time - lift) / 1120, 0, 1);
      const travel = smooth(clamp((t - 0.14) / 0.72, 0, 1));
      activeX = mix(stagingX, stackX, travel);
      activeY = mix(0.39, stackedY(stage), smooth(t)) + Math.sin(t * Math.PI) * 1.87;
      if (t === 1) lift = null;
    }

    model.layers.forEach(({ layer, face }, index) => {
      layer.visible = index <= stage;
      layer.position.set(
        index === stage ? activeX : stackX,
        index === stage ? activeY : stackedY(index),
        stackZ,
      );
      face.emissiveIntensity = index === stage ? 0.32 : 0.035;
    });
    const hookY = activeY + 0.94;
    model.hoist.position.x = activeX;
    model.block.position.y = hookY;
    model.spreader.position.y = hookY - 0.22;
    const bottom = hookY + 0.055;
    model.cable.position.y = (railY + bottom) / 2;
    model.cable.scale.y = Math.max(0.05, railY - bottom);
    model.slings.forEach((beam) => (beam.position.y = hookY - 0.33));
    return model.layers[stage].layer.position;
  }
  function draw(time) {
    if (turn) {
      const progress = clamp((time - turn.start) / 380, 0, 1);
      yaw = mix(turn.from, viewTarget, smooth(progress));
      if (progress === 1) turn = null;
    }
    setCamera();
    const point = positionLayers(time);
    renderer.render(scene, camera);
    placeAnnotation(point);
  }
  function tick(time) {
    frame = 0;
    draw(time);
    if (lift || turn) requestFrame();
  }
  function requestFrame() {
    if (!frame && visible && !disposed && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    width = Math.round(host.clientWidth) || 1;
    height = Math.round(host.clientHeight) || 1;
    const aspect = width / height;
    const halfHeight = Math.max(7.25, 9.45 / aspect);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.updateProjectionMatrix();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, width < 500 ? 1.35 : 1.55);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    requestFrame();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestFrame();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  visibility.observe(host);
  const visibilityChange = () => {
    if (document.hidden && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!document.hidden) requestFrame();
  };
  document.addEventListener('visibilitychange', visibilityChange);
  const lost = (event) => {
    event.preventDefault();
    onFallback();
  };
  canvas.addEventListener('webglcontextlost', lost);
  resize();
  draw(performance.now());

  return {
    select(index, animate = true) {
      stage = index;
      lift = animate && !reducedMotion.matches ? performance.now() : null;
      requestFrame();
    },
    rotate() {
      viewTarget = viewTarget === 0.49 ? 0.88 : 0.49;
      if (reducedMotion.matches) yaw = viewTarget;
      else turn = { from: yaw, start: performance.now() };
      requestFrame();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', visibilityChange);
      canvas.removeEventListener('webglcontextlost', lost);
      model.dispose();
      ground.geometry.dispose();
      ground.material.dispose();
      sun.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
