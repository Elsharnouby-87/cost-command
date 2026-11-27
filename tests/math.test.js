import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bidRows,
  caseBudget,
  caseGap,
  observations,
  risks,
  scenarios,
  sensitivity,
} from '../content/examples.js';
import {
  budget,
  buildCost,
  emv,
  equipment,
  fit,
  labor,
  leveled,
  overhead,
  parseCSV,
  pert,
  riskRating,
} from '../scripts/math.js';

const close = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`);

test('course high–low and independent least-squares benchmark', () => {
  const r = fit(observations.map(([, x, y]) => [x, y]));
  assert.equal(r.min, 1000);
  assert.equal(r.max, 4000);
  close(r.highLowSlope, 25 / 3);
  close(r.highLowIntercept, 46666.666666666664);
  close(r.intercept, 39501.557632398755);
  close(r.slope, 8.722741433021806);
  close(r.r2, 0.6427283161173964);
  close(r.t, 3.793668791607015);
  close(r.predict(3000), 65669.78193146418);
});
test('regression handles tied extrema, insufficient, invalid and constant inputs', () => {
  const r = fit([
    [2, 4],
    [2, 8],
    [4, 12],
  ]);
  assert.equal(r.highLowSlope, 3);
  assert.equal(r.highLowIntercept, 0);
  assert.equal(
    fit([
      [1, 3],
      [1, 4],
    ]),
    null,
  );
  assert.equal(
    fit([
      [1, 3],
      [2, NaN],
    ]),
    null,
  );
  assert.ok(
    Number.isNaN(
      fit([
        [1, 3],
        [2, 3],
      ]).r2,
    ),
  );
  assert.ok(
    Number.isNaN(
      fit([
        [1, 3],
        [2, 5],
      ]).t,
    ),
  );
});
test('CSV recognizes formats and rejects invalid data', () => {
  assert.deepEqual(parseCSV('activity,cost\n1,100\n2,200'), [
    [1, 100],
    [2, 200],
  ]);
  assert.deepEqual(parseCSV('\uFEFF"activity";"cost"\r\n"1";"100"\r\n"2";"200"'), [
    [1, 100],
    [2, 200],
  ]);
  assert.throws(() => parseCSV('1,-1\n2,200'));
  assert.throws(() => parseCSV('1,100'));
  assert.throws(() => parseCSV('1,100,200\n2,300'));
  assert.throws(() => parseCSV('1,100\n'.repeat(501)));
});
test('labor course arithmetic', () => {
  assert.equal(35 * 52 * 18, 32760);
  assert.deepEqual(labor({ hours: 1820, absence: 96, rate: 18, extras: 6000, salary: 85000 }), {
    worked: 1724,
    gross: 31032,
    annual: 37032,
    loaded: 37032 / 1724,
    salaried: 91000,
  });
  assert.equal(labor({ hours: 96, absence: 96, rate: 18, extras: 6000, salary: 85000 }), null);
});
test('excavation costs, rental ceiling and invalid production', () => {
  const inputs = {
    qty: 3000,
    production: 60,
    shift: 8,
    rental: 400,
    fuel: 25,
    operator: 35,
    mobilization: 600,
  };
  assert.deepEqual(equipment(inputs), { hours: 50, days: 7, cost: 6400, unit: 6400 / 3000 });
  assert.equal(equipment({ ...inputs, production: 0 }), null);
  assert.equal(equipment({ ...inputs, production: 1e-310 }), null);
});
test('fractional equipment rates bill whole shifts without a floating-point overcharge', () => {
  const inputs = {
    qty: 700,
    production: 2.8,
    shift: 2.5,
    rental: 400,
    fuel: 25,
    operator: 35,
    mobilization: 600,
  };
  const result = equipment(inputs);
  close(result.hours, 250);
  assert.equal(result.days, 100);
  close(result.cost, 55600);
  assert.equal(equipment({ ...inputs, qty: 700.001 }).days, 101);
  assert.equal(equipment({ ...inputs, qty: 0.01 }).days, 1);
});
test('regression slope significance is stable across activity units', () => {
  const original = fit(observations.map(([, x, y]) => [x, y]));
  const rescaled = fit(observations.map(([, x, y]) => [x * 1e16, y]));
  close(rescaled.t, original.t);
  close(rescaled.predict(3000 * 1e16), original.predict(3000));
});
test('leveled bids and markup order', () => {
  assert.deepEqual(bidRows.map(leveled), [46300, 46300, 45800]);
  const r = buildCost(6400, 45800, 0.05, 0.12);
  assert.equal(r.direct, 52200);
  assert.equal(r.contingency, 2610);
  close(r.markup, 6577.2);
  close(r.total, 61387.2);
});
test('resource techniques and productivity arithmetic', () => {
  assert.equal(24 + 40 + 10, 74);
  assert.equal(24 * 90 + 40 * 80 + 10 * 65, 6010);
  close(60 * 1.2 * 70, 5040);
  assert.equal(6 * 14 * 80, 6720);
  assert.deepEqual(pert({ o: 20, m: 32, p: 68, rate: 110 }), {
    expected: 36,
    deviation: 8,
    cost: 3960,
    spread: 880,
  });
  assert.equal(pert({ o: 40, m: 32, p: 68, rate: 110 }), null);
  assert.equal(6.5 / 8, 0.8125);
  assert.equal(7 / 8, 0.875);
});
test('forecast corporate pool and Project Alpha allocation', () => {
  const inputs = {
    pool: 450000 + 300000 + 180000 + 70000,
    annualDirect: 6500000,
    annualField: 1500000,
    direct: 800000,
    field: 200000,
  };
  assert.deepEqual(overhead(inputs), {
    rate: 0.125,
    projectBase: 1000000,
    allocation: 125000,
    total: 1125000,
  });
  assert.equal(overhead({ ...inputs, annualDirect: 0, annualField: 0 }), null);
  assert.equal(overhead({ ...inputs, annualDirect: 1e-310, annualField: 0 }), null);
});
test('all twenty-five reachable source matrix cells', () => {
  const expected = [
    ['L', 'L', 'L', 'L', 'L'],
    ['L', 'L', 'L', 'H', 'H'],
    ['L', 'L', 'H', 'H', 'C'],
    ['L', 'H', 'H', 'C', 'C'],
    ['L', 'H', 'C', 'C', 'C'],
  ];
  for (let p = 1; p <= 5; p++)
    for (let i = 1; i <= 5; i++) {
      const r = riskRating(p, i);
      assert.equal(r.score, p * i);
      assert.equal(r.label[0], expected[p - 1][i - 1]);
    }
  assert.equal(riskRating(0, 4), null);
  assert.equal(riskRating(2.5, 4), null);
});
test('risk case exposure, scenarios, transfer and funding gap', () => {
  assert.deepEqual(
    risks.map(([, , p, i]) => emv(p, i)),
    [36000, 30000, 20000, 7000],
  );
  assert.equal(emv(0.4, 50000), 20000);
  assert.equal(emv(0.3, 150000), 45000);
  assert.equal(
    risks.reduce((total, r) => total + r[3], 0),
    265000,
  );
  assert.deepEqual(caseBudget, {
    base: 1000000,
    contingency: 93000,
    baseline: 1093000,
    management: 87440,
    authorized: 1180440,
  });
  assert.equal(caseGap, 49560);
  assert.equal(budget(0, 0, 0.08).authorized, 0);
  assert.deepEqual(
    scenarios.map((s) => s.value),
    [970000, 1093000, 1230000],
  );
  assert.deepEqual(
    sensitivity.map((s) => [s.low, s.high]),
    [
      [-15000, 90000],
      [-35000, 55000],
      [-5000, 5000],
    ],
  );
  assert.equal(caseBudget.contingency - 40000 - 30000, 23000);
  assert.equal(caseBudget.management - 65000, 22440);
});
