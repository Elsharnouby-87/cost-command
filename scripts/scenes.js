import { esc } from './visuals.js';

export function sceneMarkup(kind, description) {
  return `<figure class="course-scene" data-scene="${kind}" data-scene-status="preview">
    <canvas aria-hidden="true"></canvas>
    <figcaption>${esc(description)}</figcaption>
  </figure>`;
}

export function mountScene(host, onPick) {
  let state;
  let scene;
  let context;
  let disposed = false;

  function release() {
    scene?.dispose();
    scene = undefined;
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    context = undefined;
  }

  function fallback() {
    release();
    host.dataset.sceneStatus = 'fallback';
  }

  let observer;
  if (typeof IntersectionObserver === 'undefined' || typeof ResizeObserver === 'undefined') {
    fallback();
  } else {
    observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || disposed) return;
        observer.disconnect();
        try {
          context = host.querySelector('canvas').getContext('webgl2', {
            alpha: true,
            antialias: true,
            powerPreference: 'low-power',
          });
          if (!context) return fallback();
          const { mountScene3D } = await import('./scene-3d.js');
          if (disposed) return;
          scene = mountScene3D(host, context, host.dataset.scene, fallback, onPick);
          context = undefined;
          host.dataset.sceneStatus = 'live';
          scene.show(state, false);
        } catch {
          if (!disposed) fallback();
        }
      },
      { rootMargin: '140px' },
    );
    observer.observe(host);
  }

  return {
    show(next, animate = true) {
      state = next;
      scene?.show(state, animate);
    },
    dispose() {
      disposed = true;
      observer?.disconnect();
      release();
    },
  };
}
