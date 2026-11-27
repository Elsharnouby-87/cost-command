import { observations } from '../../content/examples.js';
import { builderMarkup, mountCostBuilder } from '../cost-builder.js';
import { legend, metrics, num, panel, percent, plot, tables, usd } from '../visuals.js';
import { renderRefinery } from './refinery.js';
import { monthPicker, mountMonthPicker } from './months.js';
import { renderBids } from './estimating.js';

export const costViews = {
  classification: renderRefinery,
  'high-low': () =>
    panel(
      'Select by activity',
      `<div data-high-low>
    ${monthPicker()}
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
      points: observations.map(([month, x, y]) => ({
        month,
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
    )}</div>`,
      'The teal endpoints are July and October. Choose a month to highlight its actual observation.',
    ),
  bids: renderBids,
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
  root.querySelectorAll('[data-high-low]').forEach(mountMonthPicker);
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
