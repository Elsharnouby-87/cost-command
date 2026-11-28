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

const teaching = {
  compressor: [
    'What are we paying for?',
    'A dedicated equipment package',
    ['Project work package', 'Compressor purchase', 'Benefits across periods'],
  ],
  office: [
    'Can we trace the cost to one job?',
    'Shared office rent',
    ['Project A', 'Shared office rent', 'Project B'],
  ],
  generator: [
    'What changes when operating hours rise?',
    'Rental plus fuel',
    ['Fixed rental', 'Fuel varies with hours', 'Combined cost'],
  ],
  welding: [
    'Is this part of normal production?',
    'Rework after a failed weld',
    ['Original weld', 'Failed weld', 'Rework'],
  ],
  shutdown: [
    'When is the cost determined?',
    'Actual spending versus an estimate',
    ['Last year: actual', 'Time passes', 'Next year: estimate'],
  ],
};
const symbols = { compressor: '⚙', office: '▦', generator: 'ϟ', welding: '◇', shutdown: '◷' };
const diagramSymbols = {
  compressor: ['▤', '⚙', '◷'],
  office: ['▦', '⌂', '▦'],
  generator: ['▰', 'ϟ', 'Σ'],
  welding: ['✓', '×', '↻'],
  shutdown: ['◷', '→', '▤'],
};
const diagramConnectors = {
  office: ['←', '→'],
  generator: ['+', '='],
};
function diagram(id) {
  const [, context, labels] = teaching[id];
  const nodes = labels.map(
    (label, index) =>
      `<div class="refinery-node"><span aria-hidden="true">${diagramSymbols[id][index]}</span><strong>${esc(label)}</strong></div>`,
  );
  const [left, right] = diagramConnectors[id] ?? ['→', '→'];
  return `<div class="refinery-diagram" data-kind="${id}" role="group" aria-label="${esc(context)}">
   ${nodes[0]}<span class="refinery-arrow" aria-hidden="true">${left}</span>
   ${nodes[1]}<span class="refinery-arrow" aria-hidden="true">${right}</span>${nodes[2]}
 </div>`;
}
export function renderRefinery() {
  return panel(
    'Explore costs inside the refinery',
    `<div data-classification class="refinery-learning">
 <p>Choose one cost item. See where it belongs, then discover the different ways to classify it.</p>
 <h3 class="refinery-step">01 · Choose a cost item</h3>
 <div class="visual-controls refinery-items" role="group" aria-label="Refinery cost items">${assets.map((a) => `<button type="button" data-asset="${a.id}" aria-pressed="false"><span aria-hidden="true">${symbols[a.id]}</span>${esc(a.name)}</button>`).join('')}</div>
 <div class="visual-stage">${sceneMarkup('refinery', 'Conceptual refinery layout')}<span class="visual-stage-label" aria-hidden="true"></span></div>
 <div class="refinery-view-actions"><button type="button" data-focus aria-pressed="false">Focus on item</button><button type="button" data-flow aria-pressed="false">Trace pipe route</button></div>
 <h3 class="refinery-step">02 · Understand the cost</h3>
 <div data-explanation></div>
 <h3 class="refinery-step">03 · See its classifications</h3>
 <p>One cost can have several valid classifications, depending on the question you ask.</p>
 <div class="classification-result visual-readout" aria-live="polite"></div>
 <details class="refinery-compare"><summary>Compare classifications across all items</summary><div data-compare></div></details>
 <a class="refinery-next" href="#lab">Next: explore how costs change with activity →</a>
 </div>`,
    'Select a cost item to see where it belongs and how to classify it.',
  );
}
export function mountRefinery(element) {
  const buttons = [...element.querySelectorAll('[data-asset]')];
  const focus = element.querySelector('[data-focus]'),
    flow = element.querySelector('[data-flow]');
  const readout = element.querySelector('.classification-result');
  let current = assets[0],
    focused = false,
    traceFlow = false;
  const scene = mountScene(element.querySelector('[data-scene]'), chooseAsset);
  function showScene(animate = true) {
    scene.show({ asset: current.id, focused, traceFlow }, animate);
  }
  function chooseAsset(id, animate = true) {
    const next = assets.find((a) => a.id === id);
    if (!next) return;
    current = next;
    traceFlow = false;
    flow.setAttribute('aria-pressed', 'false');
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.asset === id)));
    element.querySelector('.visual-stage-label').textContent = current.name;
    const [question, context] = teaching[id];
    element.querySelector('[data-explanation]').innerHTML =
      '<h4>' + esc(question) + '</h4><p>' + esc(context) + '</p>' + diagram(id);
    readout.innerHTML =
      '<div class="lens-grid">' +
      Object.entries(current.lenses)
        .map(
          ([key, [label, description]]) =>
            '<div><small>' +
            esc(lenses[key]) +
            '</small><strong>' +
            esc(label) +
            '</strong><p>' +
            esc(description) +
            '</p></div>',
        )
        .join('') +
      '</div>';
    showScene(animate);
  }
  buttons.forEach((b) => b.addEventListener('click', () => chooseAsset(b.dataset.asset)));
  focus.addEventListener('click', () => {
    focused = !focused;
    traceFlow = false;
    flow.setAttribute('aria-pressed', 'false');
    focus.setAttribute('aria-pressed', String(focused));
    focus.textContent = focused ? 'Show whole refinery' : 'Focus on item';
    showScene();
  });
  flow.addEventListener('click', () => {
    traceFlow = !traceFlow;
    focused = false;
    focus.setAttribute('aria-pressed', 'false');
    focus.textContent = 'Focus on item';
    flow.setAttribute('aria-pressed', String(traceFlow));
    showScene();
  });
  element.querySelector('[data-compare]').innerHTML = Object.entries(lenses)
    .filter(([k]) => k !== 'all')
    .map(
      ([k, label]) =>
        '<section><h4>' +
        esc(label) +
        '</h4>' +
        assets
          .filter((a) => a.lenses[k])
          .map((a) => '<p><strong>' + esc(a.name) + '</strong> — ' + esc(a.lenses[k][0]) + '</p>')
          .join('') +
        '</section>',
    )
    .join('');
  chooseAsset(current.id, false);
  return scene.dispose;
}
