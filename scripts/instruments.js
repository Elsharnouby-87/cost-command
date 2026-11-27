import { mountCalculators, renderCalculator } from './instruments/calculators.js';
import { costViews, mountCostInstruments } from './instruments/cost.js';
import { mountRegression, renderRegression } from './instruments/regression.js';
import { mountRiskInstruments, riskViews } from './instruments/risk.js';

const views = {
  ...costViews,
  ...riskViews,
  regression: renderRegression,
};

export function renderInstrument(id) {
  return renderCalculator(id) || views[id]?.() || '';
}

export function mountInstruments(root) {
  mountCalculators(root);
  root.querySelectorAll('[data-regression]').forEach(mountRegression);
  mountRiskInstruments(root);
  return mountCostInstruments(root);
}
