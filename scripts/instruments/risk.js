import { caseBudget, risks, sensitivity } from '../../content/examples.js';
import { emv, priorities, riskRating } from '../math.js';
import { calculationRows, esc, num, usd, percent, metrics, legend, tables, plot, panel } from '../visuals.js';

const probabilityLabels = ['Rare', 'Unlikely', 'Moderate', 'Likely', 'Almost certain'];
const impactLabels = ['Negligible', 'Minor', 'Moderate', 'Major', 'Severe'];
const ratingSelect = (name, labels, initial) =>
  `<label>${name}<select name="${name}">${labels.map((label, i) => `<option value="${i + 1}" ${i + 1 === initial ? 'selected' : ''}>${i + 1} · ${label}</option>`).join('')}</select></label>`;
export const budgetParts = (r) => [
  { label: 'Base estimate', value: r.base, tone: 'blue' },
  { label: 'Contingency reserve', value: r.contingency, tone: 'teal' },
  { label: 'Management reserve', value: r.management, tone: 'gold' },
];

export const riskViews = {
  matrix: () =>
    panel(
      'Probability × impact matrix',
      `<div data-matrix>
    <div class="fields">${ratingSelect('Probability', probabilityLabels, 4)}${ratingSelect('Impact', impactLabels, 4)}</div>
    <div class="risk-axis">Cost impact →</div>
    <div class="risk-grid">
      <span aria-hidden="true">P / I</span>${impactLabels.map((_, i) => `<span>${i + 1}</span>`).join('')}
      ${[5, 4, 3, 2, 1]
        .map(
          (p) =>
            `<span>${p}</span>${[1, 2, 3, 4, 5]
              .map((i) => {
                const r = riskRating(p, i);
                return `<button type="button" data-p="${p}" data-i="${i}" aria-label="Probability ${p}, impact ${i}: ${r.score}, ${r.label}" class="${r.tone}">${r.score}</button>`;
              })
              .join('')}`,
        )
        .join('')}
    </div><div class="matrix-output" aria-live="polite"></div>
    ${legend(priorities.map((p) => [p.tone, p.label]))}</div>`,
      'Select ratings or choose a cell. Probability rises from bottom to top.',
    ),
  decision: () =>
    panel(
      'Decision tree · contract premium or price spike',
      `
    <div class="decision-root">Contract choice</div><div class="decision-branches">
      <div><strong>Fixed-price contract</strong>${calculationRows([['Upfront premium', '', '$40,000', true]])}</div>
      <div><strong>Variable-price contract</strong>${calculationRows([
        ['Price spike', '30% × $150,000', '$45,000'],
        ['No price spike', '70% × $0', '$0'],
        ['Expected incremental cost', '$45,000 + $0', '$45,000', true],
      ])}</div>
    </div>`,
      'The comparison isolates the extra price exposure and assumes equal underlying contract prices.',
    ),
  confidence: () =>
    panel(
      'Read a cumulative probability curve',
      `<div data-confidence>
    <label>Budget confidence <select name="confidence"><option value="50">P50</option><option value="80" selected>P80</option><option value="85">P85</option></select></label>
    <div class="confidence-plot"></div><p class="confidence-description" aria-live="polite"></p></div>`,
      'Conceptual curve. The horizontal budget scale is schematic.',
    ),
  tornado: () =>
    panel(
      'Tornado diagram · ERP case',
      `<div data-tornado>
    <label>Compare effects <select name="sensitivity"><option value="both">Low and high effects</option><option value="low">Low effects</option><option value="high">High effects</option></select></label>
    <div class="tornado-output"></div></div>`,
      'Dollar impact on estimated cost from the course’s ±20% input tests.',
    ),
  'risk-register': () =>
    panel(
      'Step 1 · Quantitative risk register',
      tables(
        ['ID', 'Risk event', 'Probability', 'Impact', 'EMV', 'Listed priority'],
        risks.map(([id, label, p, impact, priority]) => [
          id,
          label,
          percent(p),
          usd(impact),
          usd(emv(p, impact)),
          priority,
        ]),
      ) +
        metrics([
          ['Sum of listed impacts', usd(risks.reduce((s, r) => s + r[3], 0))],
          ['Expected combined exposure', usd(caseBudget.contingency)],
        ]),
      'The team uses a workshop to identify four known risks. The register retains the case’s listed priorities. The separate matrix example uses a different budget basis.',
    ),
};

export function mountRiskInstruments(root) {
  root.querySelectorAll('[data-matrix]').forEach((el) => {
    const p = el.querySelector('[name="Probability"]'),
      i = el.querySelector('[name="Impact"]');
    const cells = [...el.querySelectorAll('.risk-grid button')];
    const show = () => {
      const r = riskRating(+p.value, +i.value);
      cells.forEach((cell) =>
        cell.setAttribute('aria-pressed', String(cell.dataset.p === p.value && cell.dataset.i === i.value)),
      );
      el.querySelector('.matrix-output').innerHTML =
        metrics([
          ['Product', `${p.value} × ${i.value} = ${r.score}`],
          ['Priority', r.label],
        ]) + `<p>${esc(r.action)}</p>`;
    };
    cells.forEach(
      (cell) =>
        (cell.onclick = () => {
          p.value = cell.dataset.p;
          i.value = cell.dataset.i;
          show();
        }),
    );
    el.addEventListener('change', show);
    show();
  });
  root.querySelectorAll('[data-confidence]').forEach((el) => {
    const select = el.querySelector('select');
    const cdf = (x) => 100 / (1 + Math.exp(-9 * (x - 0.5)));
    const point = (p) => 0.5 + Math.log(p / (100 - p)) / 9;
    function show() {
      const p = +select.value,
        x = point(p);
      el.querySelector('.confidence-plot').innerHTML = plot({
        title: 'Schematic cumulative cost curve',
        desc: `P${p} is selected. At that budget, ${p}% of modeled outcomes are at or below its cost.`,
        xlabel: 'Budget (schematic position)',
        ylabel: 'Cumulative probability (%)',
        xmin: 0,
        xmax: 1,
        ymin: 0,
        ymax: 100,
        xformat: () => '',
        yformat: (y) => num(y) + '%',
        lines: [{ tone: 'teal', data: Array.from({ length: 101 }, (_, i) => [i / 100, cdf(i / 100)]) }],
        points: [
          { x: 0.5, y: 50, tone: 'observed' },
          { x: point(80), y: 80, tone: 'observed' },
          { x, y: p, tone: 'highlight' },
        ],
        highlight: [x, p],
      });
      el.querySelector('.confidence-description').textContent =
        `At P${p}, ${p}% of modeled outcomes finish at or below that budget. The horizontal distance from P50 to P80 represents a contingency above a P50 base in the course framework.`;
    }
    select.onchange = show;
    show();
  });
  root.querySelectorAll('[data-tornado]').forEach((el) => {
    const select = el.querySelector('select');
    const order = [...sensitivity].sort((a, b) => b.high - b.low - (a.high - a.low));
    function show() {
      const mode = select.value;
      el.querySelector('.tornado-output').innerHTML = `<div class="tornado">${order
        .map(
          (
            row,
          ) => `<div><header><strong>${esc(row.label)}</strong><span>${mode === 'high' ? '' : usd(row.low)}${mode === 'both' ? ' to ' : ''}${mode === 'low' ? '' : '+ ' + usd(row.high)}</span></header><div class="tornado-track">
        ${mode !== 'high' ? `<i class="blue low-side" style="width:${-row.low / 2000}%"></i>` : ''}
        ${mode !== 'low' ? `<i class="gold high-side" style="width:${row.high / 2000}%"></i>` : ''}</div></div>`,
        )
        .join('')}
        <div class="tornado-axis"><span>−$100k</span><span>$0</span><span>+$100k</span></div></div>`;
    }
    select.onchange = show;
    show();
  });
}
