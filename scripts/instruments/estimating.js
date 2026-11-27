import { bidRows, excavationExample, overheadExample } from '../../content/examples.js';
import { equipment, leveled, overhead } from '../math.js';
import { mountScene, sceneMarkup } from '../scenes.js';
import { esc, legend, num, panel, percent, tables, usd } from '../visuals.js';

const excavation = equipment(excavationExample);
const lastShiftHours = excavation.hours - (excavation.days - 1) * excavationExample.shift;
const excavatorStages = [
  {
    key: 'work',
    title: 'Productive time',
    figure: '50 min',
    text: 'In this course example, the adjusted 60 m³/h production rate already allows for a 50-minute productive hour.',
  },
  {
    key: 'idle',
    title: 'Non-productive time',
    figure: '10 min',
    text: 'This is the remainder of the illustrated hour. It is already reflected in the adjusted production rate. The course does not price a separate standby charge in this example.',
  },
  {
    key: 'rental',
    title: 'Rental billing',
    figure: `${excavation.days} days`,
    text: `The work takes ${num(excavation.hours)} operating hours, with ${num(lastShiftHours)} hours in the final shift. At ${excavationExample.shift} hours per day, the supplier bills ${excavation.days} whole days.`,
  },
];

export function renderExcavation() {
  return panel(
    'Follow the excavator’s time',
    `<div data-excavation>
    <div class="visual-stage">
      ${sceneMarkup('excavation', 'Conceptual construction scene · the clock graphic uses course values')}
      <span class="visual-stage-label" aria-hidden="true"></span>
    </div>
    <div class="visual-controls" role="group" aria-label="Excavation time">
      ${excavatorStages.map(({ key, title }, index) => `<button type="button" data-time="${key}" aria-pressed="${index === 0}">${title}</button>`).join('')}
    </div>
    <div class="visual-readout excavation-readout" aria-live="polite"></div>
  </div>`,
    'See where a working hour goes, then compare operating time with the days billed.',
  );
}

export function mountExcavation(element) {
  const scene = mountScene(element.querySelector('[data-scene]'));
  const buttons = [...element.querySelectorAll('[data-time]')];
  const readout = element.querySelector('.excavation-readout');
  const stageLabel = element.querySelector('.visual-stage-label');
  function show(key, animate) {
    const { title, figure, text } = excavatorStages.find((stage) => stage.key === key);
    const billing = key === 'rental';
    element.dataset.activeTime = key;
    stageLabel.textContent = `${title} · ${figure}`;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.time === key)));
    readout.innerHTML = `<div class="visual-reading"><h3>${title}</h3><strong>${figure}</strong></div>
      <p>${esc(text)}</p>
      <div class="scene-time-track" aria-hidden="true">
        ${
          billing
            ? Array.from({ length: excavation.days }, (_, i) =>
                i === excavation.days - 1
                  ? `<i class="rounded-shift" style="--worked-share:${(lastShiftHours / excavationExample.shift) * 100}%"></i>`
                  : '<i></i>',
              ).join('')
            : '<i class="productive-time"></i><i class="other-time"></i>'
        }
      </div>
      ${legend(
        billing
          ? [
              ['teal', 'Operating hours'],
              ['gold', 'Billed by rounding up'],
            ]
          : [
              ['teal', '50 productive minutes'],
              ['gold', '10 other minutes'],
            ],
      )}`;
    scene.show({ mode: key }, animate);
  }
  buttons.forEach((button) => button.addEventListener('click', () => show(button.dataset.time, true)));
  show('work', false);
  return scene.dispose;
}

const bidParts = [
  ['quote', 'Quoted work', 'blue'],
  ['cleanup', 'Cleanup allowance', 'teal'],
  ['lift', 'Lift allowance', 'gold'],
];
const bidScale = 50000;
const leader = (cost) => bidRows.reduce((best, row) => (cost(row) < cost(best) ? row : best));

export function renderBids() {
  return panel(
    'Compare proposals on the same scope',
    `<div data-bid-studio>
    <div class="visual-controls" role="group" aria-label="Bid comparison stage">
      <button type="button" data-bid-stage="quote" aria-pressed="true">Quoted prices</button>
      <button type="button" data-bid-stage="leveled" aria-pressed="false">Level the bids</button>
    </div>
    <div class="bid-stage" aria-label="Prices on a common dollar scale">
      ${bidRows
        .map(
          (row) => `<div class="bid-run" data-bid="${row.label}">
        <div class="bid-line"><h3>Bid ${row.label}</h3><strong></strong></div>
        <div class="bid-track" aria-hidden="true">${bidParts
          .map(
            ([id, , color]) =>
              `<i class="${color}" data-bid-part="${id}" style="--share:${(row[id] / bidScale) * 100}%"></i>`,
          )
          .join('')}</div>
      </div>`,
        )
        .join('')}
      ${legend(bidParts.map(([, label, color]) => [color, label]))}
    </div>
    <div class="visual-readout bid-readout" aria-live="polite"></div>
    ${tables(
      ['Bid', 'Base quote', 'Cleanup', 'Scissor lift', 'Leveled cost'],
      bidRows.map((row) => [
        row.label,
        usd(row.quote),
        row.cleanup ? usd(row.cleanup) : 'Included',
        row.lift ? usd(row.lift) : 'Included',
        usd(leveled(row)),
      ]),
      [2],
    )}
  </div>`,
    'Add the excluded cleanup and lift costs on a common scale. Watch which quote becomes the lowest comparable bid.',
  );
}

export function mountBids(element) {
  const buttons = [...element.querySelectorAll('[data-bid-stage]')];
  const runs = [...element.querySelectorAll('[data-bid]')];
  const readout = element.querySelector('.bid-readout');
  function show(stage) {
    element.dataset.stage = stage;
    const isLeveled = stage === 'leveled';
    const cost = isLeveled ? leveled : (row) => row.quote;
    const best = leader(cost);
    buttons.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.bidStage === stage)),
    );
    runs.forEach((run, index) => {
      const row = bidRows[index];
      run.querySelector('strong').textContent = usd(cost(row));
      run.classList.toggle('is-lowest', row === best);
    });
    readout.innerHTML = `<div class="visual-reading"><h3>${isLeveled ? 'Lowest leveled bid' : 'Lowest quoted price'} · ${best.label}</h3>
      <strong>${usd(cost(best))}</strong></div><p>${
        isLeveled
          ? 'Bid C already includes both items. Add cleanup and the lift to A, and the lift to B.'
          : 'Bid A has the lowest quoted price. Compare the same work in every bid before making a selection.'
      }</p>`;
  }
  buttons.forEach((button) => button.addEventListener('click', () => show(button.dataset.bidStage)));
  show('quote');
}

const alpha = overhead(overheadExample);
const annualTci = overheadExample.annualDirect + overheadExample.annualField;
const allocationStages = [
  [
    'pool',
    'Company cost pool',
    usd(overheadExample.pool),
    'Group the shared annual general and administrative expenses.',
  ],
  [
    'base',
    'Company allocation base',
    usd(annualTci),
    `${usd(overheadExample.annualDirect)} direct costs + ${usd(overheadExample.annualField)} field overhead.`,
  ],
  [
    'rate',
    'G&A rate',
    percent(alpha.rate),
    `${usd(overheadExample.pool)} pool ÷ ${usd(annualTci)} company total cost input.`,
  ],
  [
    'alpha',
    'Allocate to Project Alpha',
    usd(alpha.allocation),
    `${usd(alpha.projectBase)} Project Alpha total cost input × ${percent(alpha.rate)}. Adding this allocation gives a ${usd(alpha.total)} break-even estimate.`,
  ],
];

export function renderOverheadFlow() {
  return panel(
    'Trace overhead to Project Alpha',
    `<div data-allocation>
    <div class="allocation-flow" role="group" aria-label="Overhead allocation steps">
      ${allocationStages
        .map(
          (
            [key, label, value],
            index,
          ) => `<button type="button" data-allocation-step="${key}" aria-pressed="${index === 0}">
        <span>${esc(label)}</span><strong>${esc(value)}</strong>
      </button>`,
        )
        .join('')}
    </div>
    <div class="visual-readout allocation-readout" aria-live="polite"></div>
  </div>`,
    'Follow the company-wide costs into the rate, then apply that rate to Alpha’s own base.',
  );
}

export function mountOverheadFlow(element) {
  const buttons = [...element.querySelectorAll('[data-allocation-step]')];
  const readout = element.querySelector('.allocation-readout');
  function show(index) {
    const [, label, value, text] = allocationStages[index];
    buttons.forEach((button, pos) => {
      button.setAttribute('aria-pressed', String(pos === index));
      button.classList.toggle('is-passed', pos < index);
    });
    readout.innerHTML = `<div class="visual-reading"><h3>${esc(label)}</h3><strong>${esc(value)}</strong></div><p>${esc(text)}</p>`;
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => show(index)));
  show(0);
}
