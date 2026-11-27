import { budget, emv } from '../scripts/math.js';

export const observations = [
  ['March', 2000, 50000],
  ['April', 3000, 70000],
  ['May', 1500, 55000],
  ['June', 3500, 65000],
  ['July', 1000, 55000],
  ['August', 2000, 65000],
  ['September', 1500, 45000],
  ['October', 4000, 80000],
  ['November', 2500, 55000],
  ['December', 2500, 60000],
];

export const risks = [
  ['R1', 'Procurement · FX or price spike on imported servers and network hardware', 0.4, 90000, 'Critical'],
  ['R2', 'Technical / labor · Data migration rework and consultant overtime', 0.5, 60000, 'Critical'],
  [
    'R3',
    'Schedule · Legacy integration delay adds two months of cloud and project management costs',
    0.25,
    80000,
    'High',
  ],
  ['R4', 'Regulatory · Cybersecurity audit compliance additions', 0.2, 35000, 'Medium'],
];
export const sensitivity = [
  { label: 'Imported hardware FX', low: -15000, high: 90000 },
  { label: 'Consultant hourly rates', low: -35000, high: 55000 },
  { label: 'Software licensing', low: -5000, high: 5000 },
];
export const scenarios = [
  {
    label: 'Best case',
    value: 970000,
    mode: 'none',
    riskIds: [],
    text: 'Clean migration finishes early and no risks trigger.',
  },
  {
    label: 'Base case',
    value: 1093000,
    mode: 'expected',
    riskIds: ['R1', 'R2', 'R3', 'R4'],
    text: 'The base estimate plus the $93,000 expected exposure.',
  },
  {
    label: 'Downside',
    value: 1230000,
    mode: 'actual',
    riskIds: ['R1', 'R2', 'R3'],
    text: 'R1, R2 and R3 occur together, adding $230,000 to the base estimate.',
  },
];

export const caseReserveRate = 0.08;
const caseContingency = risks.reduce(
  (total, [, , probability, impact]) => total + emv(probability, impact),
  0,
);
export const caseBudget = budget(1_000_000, caseContingency, caseReserveRate);
export const caseGap = scenarios.at(-1).value - caseBudget.authorized;

export const excavationExample = {
  qty: 3000,
  production: 60,
  shift: 8,
  rental: 400,
  fuel: 25,
  operator: 35,
  mobilization: 600,
};

export const bidRows = [
  { label: 'A', quote: 42000, cleanup: 2500, lift: 1800 },
  { label: 'B', quote: 44500, cleanup: 0, lift: 1800 },
  { label: 'C', quote: 45800, cleanup: 0, lift: 0 },
];

export const overheadExample = {
  pool: 1_000_000,
  annualDirect: 6_500_000,
  annualField: 1_500_000,
  direct: 800_000,
  field: 200_000,
};
