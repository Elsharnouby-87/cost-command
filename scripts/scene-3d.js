import {
  ACESFilmicToneMapping,
  DirectionalLight,
  HemisphereLight,
  OrthographicCamera,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from './vendor/three.module.min.js';
import { models } from './scene-models.js';

export function mountScene3D(host, context, kind, onFallback, onPick) {
  const canvas = host.querySelector('canvas');
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  const stage = new Scene();
  const model = models[kind]();
  stage.add(model.root);
  stage.add(new HemisphereLight(0xddebff, 0x6b6f83, 2.1));
  const key = new DirectionalLight(0xffe4ba, 3.5);
  key.position.set(-7, 14, 9);
  const rim = new DirectionalLight(0x7abfff, 2);
  rim.position.set(5, 8, -8);
  stage.add(key, rim);

  const camera = new OrthographicCamera(-10, 10, 8, -8, 0.1, 90);
  camera.position.set(...model.camera);
  camera.lookAt(...model.target);
  camera.updateMatrixWorld();

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const ray = new Raycaster();
  const pointer = new Vector2();
  let state;
  let started = 0;
  let frame = 0;
  let visible = false;

  function render(now) {
    frame = 0;
    const progress = reducedMotion.matches || !started ? 1 : Math.min((now - started) / 950, 1);
    try {
      model.update(state, progress);
      renderer.render(stage, camera);
    } catch {
      onFallback();
      return;
    }
    if (host.dataset.sceneStatus === 'preview') host.dataset.sceneStatus = 'live';
    if (progress < 1) requestFrame();
  }

  function requestFrame() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(render);
  }

  function cancelFrame() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  function resize() {
    const width = host.clientWidth || 1;
    const height = host.clientHeight || 1;
    const aspect = width / height;
    const vertical = Math.max(model.frame[1], model.frame[0] / aspect);
    camera.top = vertical;
    camera.bottom = -vertical;
    camera.left = -vertical * aspect;
    camera.right = vertical * aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 480 ? 1.25 : 1.55));
    renderer.setSize(width, height, false);
    requestFrame();
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) * 2) / rect.width - 1,
      1 - ((event.clientY - rect.top) * 2) / rect.height,
    );
    ray.setFromCamera(pointer, camera);
    for (const hit of ray.intersectObjects(model.picks, true)) {
      let part = hit.object;
      while (part && !part.userData.asset) part = part.parent;
      if (part) return onPick(part.userData.asset);
    }
  }

  function visibilityChange() {
    if (document.hidden) cancelFrame();
    else requestFrame();
  }

  const sizeObserver = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestFrame();
    else cancelFrame();
  });
  const lost = (event) => {
    event.preventDefault();
    onFallback();
  };
  sizeObserver.observe(host);
  visibility.observe(host);
  canvas.addEventListener('webglcontextlost', lost);
  if (onPick) canvas.addEventListener('click', pick);
  document.addEventListener('visibilitychange', visibilityChange);
  reducedMotion.addEventListener('change', requestFrame);
  resize();

  return {
    show(next, animate) {
      state = next;
      started = animate && !reducedMotion.matches ? performance.now() : 0;
      requestFrame();
    },
    dispose() {
      cancelFrame();
      sizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      if (onPick) canvas.removeEventListener('click', pick);
      document.removeEventListener('visibilitychange', visibilityChange);
      reducedMotion.removeEventListener('change', requestFrame);
      const geometries = new Set();
      const materials = new Set();
      stage.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
