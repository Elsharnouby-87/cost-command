import { caseBudget, caseGap, risks, scenarios } from '../../content/examples.js';
import { emv } from '../math.js';
import { mountScene, sceneMarkup } from '../scenes.js';
import { calculationRows, esc, panel, percent, usd } from '../visuals.js';

const riskNames = ['Hardware and FX', 'Migration rework', 'Integration delay', 'Cybersecurity audit'];
const layers = [
  ['Base estimate', caseBudget.base, 'base'],
  ['Contingency', caseBudget.contingency, 'contingency'],
  ['Management reserve', caseBudget.management, 'reserve'],
];
const displayMax = scenarios.at(-1).value;

export function renderDecisionRoom() {
  return panel(
    'Steps 2 & 3 · Risk decision room',
    `<div data-decision-room>
    <div class="visual-controls decision-controls" role="group" aria-label="ERP scenarios">
      ${scenarios
        .map(
          (scenario, index) => `<button type="button" data-case="${index}" aria-pressed="${index === 1}">
        <span>${esc(scenario.label)}</span><strong>${usd(scenario.value)}</strong>
      </button>`,
        )
        .join('')}
    </div>
    <div class="visual-stage">
      ${sceneMarkup('risk', 'Conceptual ERP server room · scenario calculations below')}
      <span class="visual-stage-label" aria-hidden="true"></span>
    </div>
    <div class="decision-desk scenario-output" aria-live="polite">
      <div class="scenario-summary"></div>
      <ul class="risk-states" aria-label="Risks in the selected scenario">
        ${risks.map(([id], index) => `<li data-risk-id="${id}"><h3><small>${id}</small> ${riskNames[index]}</h3><p></p></li>`).join('')}
      </ul>
      <div class="funding-view"></div>
    </div>
    <details class="funding-steps">
      <summary>Show how the baseline and reserves were calculated</summary>
      <div class="worked-example">${calculationRows([
        [
          'Cost baseline',
          `${usd(caseBudget.base)} + ${usd(caseBudget.contingency)}`,
          usd(caseBudget.baseline),
        ],
        [
          'Contingency share of base cost',
          `${usd(caseBudget.contingency)} ÷ ${usd(caseBudget.base)}`,
          percent(caseBudget.contingency / caseBudget.base),
        ],
        [
          'Management reserve',
          `${usd(caseBudget.baseline)} × ${percent(caseBudget.management / caseBudget.baseline)}`,
          usd(caseBudget.management),
        ],
        [
          'Authorized budget',
          `${usd(caseBudget.baseline)} + ${usd(caseBudget.management)}`,
          usd(caseBudget.authorized),
        ],
        ['Downside funding gap', `${usd(displayMax)} − ${usd(caseBudget.authorized)}`, usd(caseGap), true],
      ])}</div>
      <p>The project manager controls contingency for R1–R4. Management reserve covers surprises such as supplier bankruptcy or a sudden tax change. Access requires executive change control.</p>
    </details>
  </div>`,
    'Choose a course scenario to see which risks it includes and whether the authorized budget covers it.',
  );
}

export function mountDecisionRoom(element) {
  const scene = mountScene(element.querySelector('[data-scene]'));
  const buttons = [...element.querySelectorAll('[data-case]')];
  const indicators = [...element.querySelectorAll('[data-risk-id]')];
  const summary = element.querySelector('.scenario-summary');
  const funding = element.querySelector('.funding-view');
  const stageLabel = element.querySelector('.visual-stage-label');

  function show(index, animate) {
    const scenario = scenarios[index];
    const gap = scenario.value - caseBudget.authorized;
    stageLabel.textContent = `${scenario.label} · ${usd(scenario.value)}`;
    const activeRisks = [];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    indicators.forEach((indicator, i) => {
      const active = scenario.riskIds.includes(indicator.dataset.riskId);
      if (active) activeRisks.push(i);
      indicator.dataset.riskMode = active ? scenario.mode : 'excluded';
      const [, , probability, impact] = risks[i];
      indicator.querySelector('p').textContent = active
        ? scenario.mode === 'expected'
          ? `EMV included · ${usd(emv(probability, impact))}`
          : `Occurs · ${usd(impact)}`
        : scenario.mode === 'none'
          ? 'No trigger'
          : 'Outside this scenario';
    });
    element.dataset.funding = gap > 0 ? 'gap' : 'covered';
    summary.innerHTML = `<div class="visual-reading"><h3>${esc(scenario.label)}</h3><strong>${usd(scenario.value)}</strong></div><p>${esc(scenario.text)}</p>`;
    funding.innerHTML = `
      <div class="funding-heading"><div><h3>Authorized funding</h3><p>The light marker shows the selected scenario’s cost.</p></div><strong>${usd(caseBudget.authorized)}</strong></div>
      <div class="funding-track" aria-hidden="true">${layers
        .map(
          ([, value, tone]) => `<i class="funding-${tone}" style="width:${(value / displayMax) * 100}%"></i>`,
        )
        .join('')}
        ${gap > 0 ? `<i class="funding-gap" style="width:${(gap / displayMax) * 100}%"></i>` : ''}
        <b class="scenario-marker" style="--scenario-offset:${(1 - scenario.value / displayMax) * 100}%"></b>
      </div>
      <ul class="funding-layers">${layers
        .map(
          ([label, value, tone]) =>
            `<li class="layer-${tone}"><span>${label}</span><strong>${usd(value)}</strong></li>`,
        )
        .join('')}</ul>
      <div class="funding-outcome"><span>${gap > 0 ? 'Funding gap' : 'Below authorized ceiling'}</span><strong>${usd(Math.abs(gap))}</strong></div>`;
    scene.show({ risks: activeRisks, downside: scenario.mode === 'actual' }, animate);
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => show(index, true)));
  show(1, false);
  return scene.dispose;
}
