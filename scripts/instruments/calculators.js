import { caseBudget, caseReserveRate, excavationExample, overheadExample } from '../../content/examples.js';
import { budget, emv, equipment, labor, overhead, pert } from '../math.js';
import { esc, legend, metrics, num, panel, percent, plot, usd, waterfall } from '../visuals.js';
import { budgetParts } from './risk.js';

const field = (id, label, value = '', min = 0, max = 1e12, step = 'any') => ({
  id,
  label,
  value,
  min,
  max,
  step,
});
const input = ({ id, label, value, min, max, step }) =>
  `<label>${esc(label)}<input name="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${value}" required></label>`;
const form = (fields, name) => `<form data-tool="${name}" class="calc" novalidate>
  <div class="fields">${fields.map(input).join('')}</div><div class="calc-status" aria-live="polite"></div><div class="calc-output" aria-live="polite"></div></form>`;

const equipmentFields = [
  ['qty', 'Work quantity (m³)'],
  ['production', 'Production rate (m³/h)'],
  ['shift', 'Billed shift (h/day)'],
  ['rental', 'Rental rate ($/day)'],
  ['fuel', 'Fuel & maintenance ($/h)'],
  ['operator', 'Operator ($/h)'],
  ['mobilization', 'Mobilization ($)'],
].map(([id, label]) => field(id, label, excavationExample[id]));
const calculatorSpecs = {
  profit: {
    title: 'Profit calculator',
    description: 'Enter a unit selling price, a unit cost and units sold. These are your inputs.',
    fields: [
      field('price', 'Unit price ($)'),
      field('cost', 'Unit cost ($)'),
      field('qty', 'Units sold', '', 0, 1e12, 1),
    ],
    renderResult: (x) =>
      metrics([
        ['Revenue', usd(x.price * x.qty, 2)],
        ['Total cost', usd(x.cost * x.qty, 2)],
        ['Profit', usd((x.price - x.cost) * x.qty, 2)],
        ['Profit margin', x.price > 0 ? percent((x.price - x.cost) / x.price) : 'Unavailable'],
      ]),
  },
  labor: {
    title: 'Annual labor cost calculator',
    description: 'Course defaults. Other annual costs include paid leave as assumed in the exercise.',
    fields: [
      field('hours', 'Scheduled hours per year', 1820),
      field('absence', 'Absent hours', 96),
      field('rate', 'Base wage ($/h)', 18),
      field('extras', 'Other annual costs ($)', 6000),
      field('salary', 'Annual salary ($)', 85000),
    ],
    renderResult: (x) => {
      const result = labor(x);
      return result
        ? metrics([
            ['Worked hours', num(result.worked) + ' h'],
            ['Adjusted gross pay', usd(result.gross, 2)],
            ['Annual hourly-worker cost', usd(result.annual, 2)],
            ['Loaded worked-hour cost', usd(result.loaded, 2) + '/h'],
            ['Annual salaried-worker cost', usd(result.salaried, 2)],
          ])
        : null;
    },
  },
  equipment: {
    title: 'Excavation estimate calculator',
    description:
      'Course defaults for self-performed excavation. Billable days are rounded up from operating hours. The example includes no separate standby charge.',
    fields: equipmentFields,
    renderResult: (x) => {
      const result = equipment(x);
      return result
        ? metrics([
            ['Operating hours', num(result.hours) + ' h'],
            ['Billed days', num(result.days)],
            ['Equipment cost', usd(result.cost, 2)],
            ['Cost per m³', usd(result.unit, 2)],
          ])
        : null;
    },
  },
  pert: {
    title: 'Three-point estimating calculator',
    description: 'Course defaults for data migration effort.',
    fields: [
      field('o', 'Optimistic effort (h)', 20),
      field('m', 'Most likely effort (h)', 32),
      field('p', 'Pessimistic effort (h)', 68),
      field('rate', 'Labor rate ($/h)', 110),
    ],
    renderResult: (x) => {
      const result = pert(x);
      return result
        ? metrics([
            ['Weighted effort', num(result.expected) + ' h'],
            ['Standard deviation', num(result.deviation) + ' h'],
            ['Expected cost', usd(result.cost, 2)],
            ['Deviation in cost units', usd(result.spread, 2)],
          ])
        : null;
    },
  },
  overhead: {
    title: 'G&A allocation calculator',
    description: 'Course defaults for the Project Alpha total cost input (TCI) example.',
    fields: [
      field('pool', 'Forecast G&A pool ($)', overheadExample.pool),
      field('annualDirect', 'Annual direct cost ($)', overheadExample.annualDirect),
      field('annualField', 'Annual field overhead ($)', overheadExample.annualField),
      field('direct', 'Project direct cost ($)', overheadExample.direct),
      field('field', 'Project field overhead ($)', overheadExample.field),
    ],
    renderResult: (x) => {
      const result = overhead(x);
      return result
        ? metrics([
            ['Forecast G&A rate', percent(result.rate)],
            ['Project TCI', usd(result.projectBase, 2)],
            ['Allocated G&A', usd(result.allocation, 2)],
            ['Break-even cost', usd(result.total, 2)],
          ])
        : null;
    },
  },
  emv: {
    title: 'Expected monetary value calculator',
    description: 'Course defaults for a supplier price increase.',
    fields: [
      field('probability', 'Occurrence probability (%)', 40, 0, 100),
      field('impact', 'Impact if it occurs ($)', 50000),
    ],
    renderResult: (x) =>
      metrics([
        ['If the risk occurs', usd(x.impact, 2)],
        ['Expected monetary value', usd(emv(x.probability / 100, x.impact), 2)],
      ]),
  },
  reserve: {
    title: 'Budget and reserve calculator',
    description: 'Course defaults for the ERP case. Change inputs to see how authorized funding responds.',
    fields: [
      field('base', 'Base estimate ($)', caseBudget.base),
      field('contingency', 'Contingency ($)', caseBudget.contingency),
      field('management', 'Management reserve (% of baseline)', caseReserveRate * 100, 0, 100),
    ],
    renderResult: (x) => {
      const result = budget(x.base, x.contingency, x.management / 100);
      return (
        metrics([
          ['Cost baseline', usd(result.baseline, 2)],
          ['Management reserve', usd(result.management, 2)],
          ['Authorized budget', usd(result.authorized, 2)],
        ]) + waterfall(budgetParts(result))
      );
    },
  },
  behavior: {
    title: 'Fixed, variable and total cost',
    description:
      'The plotted default uses the line from the course chart. Move activity within the charted 0–120 hour window.',
    fields: [
      field('activity', 'Hours worked', 60, 0, 120),
      field('fixed', 'Fixed cost ($)', 500),
      field('slope', 'Variable cost ($/h)', 8.33),
    ],
    renderResult: ({ activity, fixed, slope }) => {
      const total = fixed + activity * slope;
      return (
        plot({
          title: 'Cost versus hours worked',
          desc: 'Fixed cost is level, variable cost starts at zero, and the mixed line combines the two.',
          xlabel: 'Hours worked',
          ylabel: 'Total cost ($)',
          xmin: 0,
          xmax: 120,
          ymin: 0,
          ymax: Math.max(1, (fixed + slope * 120) * 1.08),
          lines: [
            {
              tone: 'gold',
              data: [
                [0, fixed],
                [120, fixed],
              ],
            },
            {
              tone: 'blue',
              data: [
                [0, 0],
                [120, slope * 120],
              ],
            },
            {
              tone: 'teal',
              data: [
                [0, fixed],
                [120, fixed + slope * 120],
              ],
            },
          ],
          points: [{ x: activity, y: total, tone: 'highlight' }],
        }) +
        legend([
          ['teal', 'Mixed total'],
          ['gold', 'Fixed total'],
          ['blue', 'Variable total'],
        ]) +
        metrics([
          ['Total cost', usd(total, 2)],
          ['Cost per worked hour', activity ? usd(total / activity, 2) : 'Unavailable at zero hours'],
        ])
      );
    },
  },
};

export function renderCalculator(id) {
  const spec = calculatorSpecs[id];
  return spec ? panel(spec.title, form(spec.fields, id), spec.description) : '';
}

const calculatorSession = new Map();

export function mountCalculators(root) {
  root.querySelectorAll('form[data-tool]').forEach((form) => {
    const id = form.dataset.tool;
    const { fields, renderResult } = calculatorSpecs[id];
    const inputs = fields.map((field) => form.elements.namedItem(field.id));
    const status = form.querySelector('.calc-status');
    const output = form.querySelector('.calc-output');
    const saved = calculatorSession.get(id);
    if (saved) {
      for (const [name, value] of saved) form.elements.namedItem(name).value = value;
    }

    function update() {
      calculatorSession.set(
        id,
        inputs.map((input) => [input.name, input.value]),
      );

      const valid = inputs.every((input) => input.validity.valid && Number.isFinite(input.valueAsNumber));
      const values = Object.fromEntries(inputs.map((input) => [input.name, input.valueAsNumber]));
      const markup = valid ? renderResult(values) : null;
      output.innerHTML = markup ?? '';
      if (markup) {
        status.textContent = '';
      } else if (inputs.every((input) => input.value === '')) {
        status.textContent = 'Enter values to calculate.';
      } else {
        status.textContent = 'Check the input values and their relationships before calculating.';
      }
    }

    form.addEventListener('submit', (event) => event.preventDefault());
    form.addEventListener('input', update);
    update();
  });
}
