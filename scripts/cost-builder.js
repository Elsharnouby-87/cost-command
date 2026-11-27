import { bidRows, excavationExample } from '../content/examples.js';
import { buildCost, equipment, leveled } from './math.js';
import { esc, usd, waterfall } from './visuals.js';

const { cost: excavation, hours, days } = equipment(excavationExample);
const { rental, fuel, operator, mobilization } = excavationExample;
const subcontract = leveled(bidRows.at(-1));
const bid = buildCost(excavation, subcontract, 0.05, 0.12);
const afterContingency = bid.direct + bid.contingency;
const stages = [
  {
    label: 'Excavation equipment',
    short: 'Equipment',
    tone: 'blue',
    value: excavation,
    total: excavation,
    basis: 'Charges for self-performed excavation',
    charges: [
      ['Rental', days * rental],
      ['Fuel and maintenance', hours * fuel],
      ['Operator', hours * operator],
      ['Mobilization', mobilization],
    ],
  },
  {
    label: 'Electrical subcontract',
    short: 'Subcontract',
    tone: 'teal',
    value: subcontract,
    total: bid.direct,
    basis: 'Leveled price of bid C, including cleanup and lift',
    equation: usd(subcontract, 2),
  },
  {
    label: 'Contingency',
    short: 'Contingency',
    tone: 'gold',
    value: bid.contingency,
    total: afterContingency,
    basis: '5% of equipment and subcontract direct costs',
    equation: `${usd(bid.direct)} × 5%`,
  },
  {
    label: 'Overhead & profit',
    short: 'Overhead & profit',
    tone: 'violet',
    value: bid.markup,
    total: bid.total,
    basis: '12% of direct costs plus contingency',
    equation: `${usd(afterContingency)} × 12%`,
  },
];

const playIcon =
  '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4.5 15 10l-8 5.5z" fill="currentColor"/></svg>';
const rotateIcon =
  '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.8 8a6 6 0 1 0 .2 3.3M16 4v4.5h-4.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>';

export function builderMarkup() {
  return `<div data-builder>
    <div class="builder-studio">
      <figure class="builder-viewport" data-scene-status="preview" aria-label="Construction-yard model of the tender cost layers">
        <img src="./assets/graphics/cost-builder-preview.webp" alt="" width="688" height="411" decoding="async">
        <canvas aria-hidden="true"></canvas>
        <svg class="builder-connector" aria-hidden="true"><line/></svg>
        <i class="builder-pin" aria-hidden="true"></i>
        <div class="builder-hotspot" aria-hidden="true"><span></span><strong></strong></div>
        <figcaption>Preview · completed assembly</figcaption>
        <div class="builder-view-controls"><button type="button" data-rotate hidden>${rotateIcon} Rotate view</button></div>
      </figure>
      <div class="builder-readout" aria-live="polite">
        <div class="builder-reading"></div>
      </div>
    </div>
    <div class="builder-controls">
      <div class="assembly" role="group" aria-label="Cost layers">
        ${stages.map(({ label, short, tone }, i) => `<button type="button" class="layer-${tone}" aria-label="${esc(label)}" aria-pressed="${i === stages.length - 1}" data-stage="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(short)}</button>`).join('')}
      </div>
      <button type="button" class="builder-play" data-play>${playIcon}<span>Play assembly</span></button>
    </div>
    <details class="builder-breakdown"><summary>View cumulative breakdown</summary><div class="builder-output"></div></details>
  </div>`;
}

export function mountCostBuilder(element) {
  const buttons = [...element.querySelectorAll('[data-stage]')];
  const host = element.querySelector('.builder-viewport');
  const readout = element.querySelector('.builder-reading');
  const annotation = host.querySelector('.builder-hotspot');
  const playback = element.querySelector('[data-play]');
  const status = playback.querySelector('span');
  const playbackIcon = playback.querySelector('path');
  const rotateButton = host.querySelector('[data-rotate]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = stages.length - 1,
    scene,
    pendingContext,
    timer = 0,
    disposed = false;

  function select(index, animate = true) {
    active = index;
    const current = stages[index];
    element.dataset.activeLayer = current.tone;
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      button.classList.toggle('included', i <= index);
    });
    readout.innerHTML = `
      <span class="builder-progress">Layer ${index + 1} of ${stages.length}</span>
      <h3>${esc(current.label)}</h3>
      <strong class="builder-amount">${usd(current.value, 2)}</strong>
      <p class="builder-basis">${esc(current.basis)}</p>
      ${
        current.charges
          ? `<dl class="builder-charges">${current.charges
              .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${usd(value)}</dd></div>`)
              .join('')}</dl>`
          : `<p class="builder-equation">${esc(current.equation)}</p>`
      }
      <div class="builder-subtotal"><span>${index === stages.length - 1 ? 'Final client bid' : 'Cumulative cost'}</span><strong>${usd(current.total, 2)}</strong></div>`;
    annotation.querySelector('span').textContent = current.short;
    annotation.querySelector('strong').textContent = usd(current.value, 2);
    element.querySelector('.builder-output').innerHTML = waterfall(stages.slice(0, index + 1));
    scene?.select(index, animate);
  }

  function stop() {
    clearTimeout(timer);
    timer = 0;
    status.textContent = 'Play assembly';
    playbackIcon.setAttribute('d', 'M7 4.5 15 10l-8 5.5z');
  }
  function play(index) {
    select(index);
    timer = setTimeout(() => {
      if (index < stages.length - 1) play(index + 1);
      else stop();
    }, 1600);
  }

  buttons.forEach(
    (button, index) =>
      (button.onclick = () => {
        stop();
        select(index);
      }),
  );
  element.querySelector('.assembly').addEventListener('keydown', (event) => {
    const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!offset) return;
    event.preventDefault();
    const focused = buttons.indexOf(event.target);
    const next = ((focused < 0 ? active : focused) + offset + stages.length) % stages.length;
    stop();
    select(next);
    buttons[next].focus();
  });
  playback.onclick = () => {
    if (timer) {
      stop();
      return;
    }
    status.textContent = 'Pause assembly';
    playbackIcon.setAttribute('d', 'M6 4.5h3v11H6zM11 4.5h3v11h-3z');
    play(0);
  };
  rotateButton.onclick = () => scene?.rotate();
  select(active, false);

  function disposeScene() {
    scene?.dispose();
    scene = undefined;
    pendingContext?.getExtension('WEBGL_lose_context')?.loseContext();
    pendingContext = undefined;
  }
  function fallback() {
    disposeScene();
    host.dataset.sceneStatus = 'fallback';
    rotateButton.hidden = true;
  }
  if (typeof IntersectionObserver === 'undefined' || typeof ResizeObserver === 'undefined') {
    fallback();
    return stop;
  }
  const observer = new IntersectionObserver(
    async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const canvas = host.querySelector('canvas');
        if (window.WebGL2RenderingContext)
          pendingContext = canvas.getContext('webgl2', {
            alpha: true,
            antialias: true,
            powerPreference: 'low-power',
          });
        if (!pendingContext) {
          fallback();
          return;
        }
        const { mountBuilderScene } = await import('./builder-3d.js');
        if (disposed) return;
        scene = mountBuilderScene(host, pendingContext, active, reducedMotion, fallback);
        pendingContext = undefined;
        host.dataset.sceneStatus = 'live';
        rotateButton.hidden = false;
      } catch {
        if (!disposed) fallback();
      }
    },
    { rootMargin: '200px' },
  );
  observer.observe(host);

  return () => {
    disposed = true;
    stop();
    observer.disconnect();
    disposeScene();
  };
}
