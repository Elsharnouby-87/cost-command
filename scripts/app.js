import { resolveRoute } from './course.js';
import { lesson, moduleLinks, moduleOverview } from './course-view.js';
import { mountInstruments } from './instruments.js';
import { mountReferenceDialog } from './reference-dialog.js';

const main = document.querySelector('#content');
const moduleNav = document.querySelector('#modules');
moduleNav.innerHTML = moduleLinks;

let activeView;
let disposeInstruments;
let sceneObserver;

function showRoute(focus = false) {
  const { module, topic, id } = resolveRoute(location.hash.slice(1));
  if (activeView === id) return;
  activeView = id;

  // Give the old view a chance to release timers, observers and WebGL resources.
  sceneObserver?.disconnect();
  sceneObserver = undefined;
  disposeInstruments?.();

  document.body.dataset.module = module.number;
  moduleNav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  moduleNav.querySelector(`[href="#${module.id}"]`).setAttribute('aria-current', 'true');
  main.innerHTML = topic ? lesson(module, topic) : moduleOverview(module);
  document.title = `${(topic ?? module).title} · COST COMMAND`;

  const select = main.querySelector('#topic-select');
  select.addEventListener('change', () => {
    location.hash = select.value;
  });
  disposeInstruments = topic ? mountInstruments(main) : undefined;

  const scene = main.querySelector('.hero-scene');
  if (scene && 'IntersectionObserver' in window) {
    sceneObserver = new IntersectionObserver(([entry]) => {
      scene.classList.toggle('in-view', entry.isIntersecting);
    });
    sceneObserver.observe(scene);
  }

  window.scrollTo(0, 0);
  if (focus) focusContent({ preventScroll: true });
}

function focusContent(options) {
  const heading = main.querySelector('h1') ?? main;
  heading.tabIndex = -1;
  heading.focus(options);
}

document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  focusContent();
});

mountReferenceDialog();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', () => showRoute(true));
showRoute();
