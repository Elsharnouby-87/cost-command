import { bidRows, observations } from '../../content/examples.js';
import { builderMarkup, mountCostBuilder } from '../cost-builder.js';
import { leveled } from '../math.js';
import { esc, legend, metrics, num, panel, percent, plot, stacked, tables, usd } from '../visuals.js';

const classification = {
  'Compressor package': [
    'A dedicated package can be traced to its work package. Its purchase can provide benefits over more than one accounting year.',
    'Equipment',
    'Direct',
    'Capital for the owner',
  ],
  'Head office': [
    'Rent supports several projects, stays fixed within the rental period and is an administration expense.',
    'Indirect',
    'Fixed',
    'Period',
    'Administration',
  ],
  'Generator and fuel': [
    'A fixed rental charge combines with fuel consumption that varies with operation. Dedicated equipment can be traced to one project.',
    'Semi-variable',
    'Direct if dedicated',
  ],
  'Welding rework': [
    'A failed weld creates an abnormal cost. Controllability depends on who has authority over the work.',
    'Abnormal',
    'Potentially controllable',
  ],
  'Shutdown estimate': [
    'Last year’s actual spending is recorded after the work. Next year’s estimate is prepared in advance.',
    'Historical actual',
    'Predetermined estimate',
  ],
};
const bidLegend = [
  ['blue', 'Quoted work'],
  ['teal', 'Cleanup allowance'],
  ['gold', 'Lift allowance'],
];

export const costViews = {
  classification: () =>
    panel(
      'Trace one cost through the plant',
      `<div data-classification>
    <div class="button-row">${Object.keys(classification)
      .map((label, i) => `<button type="button" data-item="${i}" aria-pressed="${i === 0}">${label}</button>`)
      .join('')}</div>
    <div class="classification-result" aria-live="polite"></div></div>`,
      'Conceptual refinery examples. Select an item to see how different classifications can describe it.',
    ),
  'high-low': () =>
    panel(
      'Select by activity',
      `
    ${plot({
      title: 'Highest and lowest labor-hour observations',
      desc: 'July (1,000 hours) and October (4,000 hours) define the high–low line. September has lower cost than July.',
      xlabel: 'Labor hours (h)',
      ylabel: 'Overhead cost ($)',
      xmin: 1000,
      xmax: 4000,
      ymin: 40000,
      ymax: 85000,
      lines: [
        {
          tone: 'teal',
          data: [
            [1000, 55000],
            [4000, 80000],
          ],
        },
      ],
      points: observations.map(([, x, y]) => ({
        x,
        y,
        tone: x === 1000 || x === 4000 ? 'highlight' : 'observed',
      })),
    })}
    ${legend([
      ['teal', 'Highest and lowest activity'],
      ['blue', 'Other observations'],
    ])}
    ${tables(
      ['Month', 'Labor hours', 'Overhead'],
      observations.map(([m, x, y]) => [m, num(x, 0), usd(y)]),
      [4, 7],
    )}`,
      'The highlighted observations are July and October. All ten source observations are shown.',
    ),
  bids: () =>
    panel(
      'Compare proposals on the same scope',
      stacked(
        bidRows.map((row) => ({
          name: `Subcontractor ${row.label}`,
          parts: [
            { label: 'Quoted work', value: row.quote, tone: 'blue' },
            { label: 'Cleanup and disposal', value: row.cleanup, tone: 'teal' },
            { label: 'Scissor lift', value: row.lift, tone: 'gold' },
          ],
        })),
        50000,
        'Leveled quote amounts',
      ) +
        legend(bidLegend) +
        tables(
          ['Bid', 'Base quote', 'Cleanup', 'Scissor lift', 'Leveled cost'],
          bidRows.map((r) => [
            r.label,
            usd(r.quote),
            r.cleanup ? usd(r.cleanup) : 'Included',
            r.lift ? usd(r.lift) : 'Included',
            usd(leveled(r)),
          ]),
          [2],
        ),
    ),
  productivity: () =>
    panel(
      'An eight-hour shift, unpacked',
      `<div data-productivity>
    <label>Productive hours <input type="range" min="6.5" max="7" step=".1" value="6.5" name="worked"></label>
    <div class="shift-labels"><span>Start of shift</span><span>8 hours</span></div>
    <div class="shift-track"><i></i></div>
    <div class="shift-result" aria-live="polite"></div></div>`,
      'Move within the course’s 6.5–7.0 productive-hour example.',
    ),
  builder: () => panel('Cost Builder', builderMarkup(), 'Select a layer to see its contribution to the bid.'),
};

export function mountCostInstruments(root) {
  root.querySelectorAll('[data-classification]').forEach((el) => {
    const buttons = [...el.querySelectorAll('button')];
    const show = (index) => {
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
      const [description, ...tags] = Object.values(classification)[index];
      el.querySelector('.classification-result').innerHTML =
        `<p>${esc(description)}</p><div>${tags.map((label) => `<span>${esc(label)}</span>`).join('')}</div>`;
    };
    buttons.forEach((b, i) => (b.onclick = () => show(i)));
    show(0);
  });
  root.querySelectorAll('[data-productivity]').forEach((el) => {
    const slider = el.querySelector('input');
    const show = () => {
      const productive = slider.valueAsNumber;
      el.querySelector('i').style.width = `${(productive / 8) * 100}%`;
      el.querySelector('.shift-result').innerHTML = metrics([
        ['Productive', num(productive) + ' h'],
        ['Non-productive', num(8 - productive) + ' h'],
        ['Utilization', percent(productive / 8)],
      ]);
    };
    slider.oninput = show;
    show();
  });
  const builder = root.querySelector('[data-builder]');
  return builder ? mountCostBuilder(builder) : undefined;
}
