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
    <div class="refinery-tools">
    <label>Classification lens <select></select></label>
    <label>Explore across assets <select data-filter><option value="all">All assets</option><option value="behavior">Cost behavior</option><option value="trace">Traceability</option><option value="function">Function</option><option value="nature">Nature</option><option value="product">Product or period</option><option value="accounting">Accounting period</option><option value="normality">Normality</option><option value="control">Controllability</option><option value="timing">Timing</option></select></label>
    <button type="button" data-focus aria-pressed="false">Focus selected asset</button><button type="button" data-flow>Trace illustrative pipe route</button>
    </div>
    <p data-filter-summary aria-live="polite"></p>
    <div class="classification-result visual-readout" aria-live="polite"></div>
    <section class="refinery-cost-demo">
      <h3>See how activity changes cost</h3>
      <p>Course cost-behavior example: Y = 500 + 8.33X. This is an illustrative labor-hour model, not actual refinery operating costs.</p>
      <label>Labor hours <input data-hours type="range" min="0" max="120" step="1" value="60"></label>
      <div class="refinery-cost-track" aria-hidden="true"><i data-fixed></i><i data-variable></i></div>
      <div class="refinery-cost-values" aria-live="polite"></div>
      <p>Fixed cost stays constant; variable cost rises with activity. The slider is an illustrative range, not a validated operating range.</p>
      <a href="#lab">Explore the full cost behavior lesson →</a>
    </section>
  </div>`,
    'Choose the equipment or the cost item, then use a classification lens to see how that cost is treated.',
  );
}

export function mountRefinery(element) {
  const buttons = [...element.querySelectorAll('[data-asset]')];
  const select = element.querySelector('select');
  const filter = element.querySelector('[data-filter]');
  const focus = element.querySelector('[data-focus]');
  const hours = element.querySelector('[data-hours]');
  let focused = false;
  let traceFlow = false;
  const flow = element.querySelector("[data-flow]");
  const money = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
  function updateCost() {
    const x = hours.valueAsNumber;
    const fixed = 500;
    const variable = 8.33*x;
    const total = fixed+variable;
    element.querySelector('[data-fixed]').style.width = (fixed/total*100)+'%';
    element.querySelector('[data-variable]').style.width = (variable/total*100)+'%';
    element.querySelector('.refinery-cost-values').innerHTML = '<div><small>Activity</small><strong>'+x+' h</strong></div><div><small>Fixed</small><strong>'+money.format(fixed)+'</strong></div><div><small>Variable</small><strong>'+money.format(variable)+'</strong></div><div><small>Total</small><strong>'+money.format(total)+'</strong></div>';
  }
  hours.addEventListener('input',updateCost);
  updateCost();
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
    if (!selected || (filter.value !== 'all' && !selected.lenses[filter.value])) return;
    current = selected;
    const previousLens = select.value;
    const keys = ['all', ...Object.keys(current.lenses)];
    select.innerHTML = keys.map((key) => `<option value="${key}">${esc(lenses[key])}</option>`).join('');
    if (keys.includes(previousLens)) select.value = previousLens;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.asset === id)));
    stageLabel.textContent = `${current.name} · ${Object.keys(current.lenses).length} classification lenses`;
    scene.show({ asset: id, focused, traceFlow, matches: assets.filter(a=>filter.value==='all'||a.lenses[filter.value]).map(a=>a.id) }, animate);
    showLens();
  }

  buttons.forEach((button) => button.addEventListener('click', () => chooseAsset(button.dataset.asset)));
  select.addEventListener('change', showLens);
  filter.addEventListener('change',()=>{
    const matching=assets.filter(a=>filter.value==='all'||a.lenses[filter.value]);
    buttons.forEach(b=>{b.disabled=!matching.some(a=>a.id===b.dataset.asset);});
    element.querySelector('[data-filter-summary]').textContent=matching.length+' of '+assets.length+' assets have an example for this lens.';
    if (matching.length) chooseAsset(matching.some(a=>a.id===current.id)?current.id:matching[0].id);
  });
  flow.addEventListener('click',()=>{
    traceFlow=true;
    focused=false;
    focus.setAttribute('aria-pressed','false');
    focus.textContent='Focus selected asset';
    chooseAsset(current.id);
  });
  focus.addEventListener('click',()=>{
    focused=!focused;
    focus.setAttribute('aria-pressed',String(focused));
    focus.textContent=focused?'Return to plant overview':'Focus selected asset';
    chooseAsset(current.id);
  });
  chooseAsset(current.id, false);
  return scene.dispose;
}
