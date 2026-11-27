import { mountScene, sceneMarkup } from '../scenes.js';
import { esc, panel } from '../visuals.js';

const lenses = {
  all: 'All applicable lenses',
  nature: 'Nature',
  function: 'Function',
  trace: 'Traceability',
  behavior: 'Cost behavior',
  product: 'Product or period',
  accounting: 'Accounting period',
  normality: 'Normality',
  control: 'Controllability',
  timing: 'Timing',
};

const assets = [
  {
    id: 'compressor',
    name: 'Compressor package',
    lenses: {
      trace: ['Direct', 'The dedicated package can be traced to its work package.'],
      accounting: [
        'Capital for the owner',
        'The owner’s purchase can provide benefits across accounting periods.',
      ],
    },
  },
  {
    id: 'office',
    name: 'Head office',
    lenses: {
      function: ['Administration', 'The shared office supports administrative work.'],
      trace: ['Indirect', 'The rent supports several projects.'],
      behavior: ['Fixed', 'The rent remains fixed within the rental period.'],
      product: ['Period', 'Office rent is an administrative expense for the period.'],
    },
  },
  {
    id: 'generator',
    name: 'Generator and fuel',
    lenses: {
      nature: [
        'Materials and expenses',
        'Fuel is a consumable material. The generator rental is an equipment expense.',
      ],
      behavior: ['Semi-variable', 'Rental is a fixed charge. Fuel changes with hours of operation.'],
      trace: [
        'Direct if dedicated',
        'The combined cost can be charged directly when equipment serves one project.',
      ],
    },
  },
  {
    id: 'welding',
    name: 'Welding rework',
    lenses: {
      normality: ['Abnormal', 'Rework caused by a failed weld is outside normal production.'],
      control: ['Potentially controllable', 'The classification depends on who has authority over the work.'],
    },
  },
  {
    id: 'shutdown',
    name: 'Shutdown estimate',
    lenses: {
      timing: [
        'Historical and predetermined',
        'Last year’s actual spending is historical. Next year’s estimate is prepared in advance.',
      ],
    },
  },
];

export function renderRefinery() {
  return panel(
    'Explore costs inside the refinery',
    `<div data-classification>
    <div class="visual-stage">
      ${sceneMarkup('refinery', 'Conceptual refinery layout')}
      <span class="visual-stage-label" aria-hidden="true"></span>
    </div>
    <div class="visual-controls" role="group" aria-label="Refinery cost items">
      ${assets.map(({ id, name }, index) => `<button type="button" data-asset="${id}" aria-pressed="${index === 0}">${esc(name)}</button>`).join('')}
    </div>
    <p class="course-note">Select a highlighted asset in the 3D scene or use the buttons below the model. Each lens describes a different way of classifying the same cost item.</p>
    <div class="lens-row"><label>Classification lens <select></select></label></div>
    <div class="classification-result visual-readout" aria-live="polite"></div>
  </div>`,
    'Choose the equipment or the cost item, then use a classification lens to see how that cost is treated.',
  );
}

export function mountRefinery(element) {
  const buttons = [...element.querySelectorAll('[data-asset]')];
  const select = element.querySelector('select');
  const readout = element.querySelector('.classification-result');
  const stageLabel = element.querySelector('.visual-stage-label');
  let current = assets[0];
  const scene = mountScene(element.querySelector('[data-scene]'), chooseAsset);

  function showLens() {
    const entries = Object.entries(current.lenses).filter(
      ([key]) => select.value === 'all' || key === select.value,
    );
    readout.innerHTML = `<h3>${esc(current.name)}</h3><div class="lens-grid">${entries
      .map(
        ([key, [label, text]]) =>
          `<div><small>${esc(lenses[key])}</small><strong>${esc(label)}</strong><p>${esc(text)}</p></div>`,
      )
      .join('')}</div>`;
  }

  function chooseAsset(id, animate = true) {
    const selected = assets.find((asset) => asset.id === id);
    if (!selected) return;
    current = selected;
    const previousLens = select.value;
    const keys = ['all', ...Object.keys(current.lenses)];
    select.innerHTML = keys.map((key) => `<option value="${key}">${esc(lenses[key])}</option>`).join('');
    if (keys.includes(previousLens)) select.value = previousLens;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.asset === id)));
    stageLabel.textContent = `${current.name} · ${Object.keys(current.lenses).length} classification lenses`;
    scene.show({ asset: id }, animate);
    showLens();
  }

  buttons.forEach((button) => button.addEventListener('click', () => chooseAsset(button.dataset.asset)));
  select.addEventListener('change', showLens);
  chooseAsset(current.id, false);
  return scene.dispose;
}
