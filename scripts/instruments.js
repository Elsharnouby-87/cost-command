import { mountCalculators, renderCalculator } from './instruments/calculators.js';
import { costViews, mountCostInstruments } from './instruments/cost.js';
import { mountDecisionRoom, renderDecisionRoom } from './instruments/decision-room.js';
import {
  mountBids,
  mountExcavation,
  mountOverheadFlow,
  renderExcavation,
  renderOverheadFlow,
} from './instruments/estimating.js';
import { mountRefinery } from './instruments/refinery.js';
import { mountRegression, renderRegression } from './instruments/regression.js';
import { mountRiskInstruments, riskViews } from './instruments/risk.js';

const views = {
  ...costViews,
  ...riskViews,
  regression: renderRegression,
  'excavation-scene': renderExcavation,
  'overhead-flow': renderOverheadFlow,
  'case-room': renderDecisionRoom,
};

const interactiveViews = [
  ['[data-regression]', mountRegression],
  ['[data-classification]', mountRefinery],
  ['[data-excavation]', mountExcavation],
  ['[data-bid-studio]', mountBids],
  ['[data-allocation]', mountOverheadFlow],
  ['[data-decision-room]', mountDecisionRoom],
];

export function renderInstrument(id) {
  return renderCalculator(id) || views[id]?.() || '';
}

export function mountInstruments(root) {
  mountCalculators(root);
  mountRiskInstruments(root);
  const cleanup = [mountCostInstruments(root)];
  for (const [selector, mount] of interactiveViews) {
    for (const element of root.querySelectorAll(selector)) cleanup.push(mount(element));
  }
  return () => cleanup.forEach((dispose) => dispose?.());
}
