import { observations } from '../../content/examples.js';
import { fit, MAX_OBSERVATIONS, parseCSV } from '../math.js';
import { legend, metrics, num, panel, plot, usd } from '../visuals.js';

import { monthPicker, mountMonthPicker } from './months.js';

const DEFAULT_FORECAST = '3000';
const MAX_CSV_BYTES = 1_000_000;
const courseRows = () => observations.map(([, activity, cost]) => [activity, cost]);

export function renderRegression() {
  return panel(
    'Compare the estimates',
    `<div data-regression>
    ${monthPicker()}
    <div class="regression-plot"></div>
    <div class="reg-tools">
      <label><input type="checkbox" name="residuals" checked> Show gaps (residuals)</label>
      <label>Activity to estimate <input type="number" name="forecast" value="${DEFAULT_FORECAST}" min="0" step="any"></label>
    </div>
    <p class="reg-forecast" aria-live="polite"></p>
    <div class="reg-metrics" aria-live="polite"></div>
    <details class="data-tools">
      <summary>Fit statistics and high–low results</summary>
      <div class="reg-fit-metrics" aria-live="polite"></div>
      <p>If several observations share the highest or lowest activity, high–low uses their average cost at that activity.</p>
    </details>
    <details class="data-tools"><summary>Edit data or use CSV</summary>
      <p>Use two nonnegative numeric columns (activity, cost) and 2–${MAX_OBSERVATIONS} rows. Imported data stays in your browser.</p>
      <div class="button-row"><button type="button" data-reg="reset">Reset course data</button><button type="button" data-reg="add">Add observation</button><button type="button" data-reg="export">Export CSV</button><label class="upload">Import CSV<input type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" name="csv"></label></div>
      <p class="reg-message" role="status"></p>
      <div class="editable-wrap"><table><thead><tr><th scope="col">Observation</th><th scope="col">Activity</th><th scope="col">Cost ($)</th><th scope="col">Remove</th></tr></thead><tbody></tbody></table></div>
    </details></div>`,
    'The solid line uses all observations. The dashed line uses the lowest and highest activity levels.',
  );
}

const regressionSession = { rows: courseRows(), source: true, forecast: DEFAULT_FORECAST, residuals: true };

export function mountRegression(element) {
  let { rows, source } = regressionSession;
  let importVersion = 0;
  const tbody = element.querySelector('tbody');
  const forecast = element.querySelector('[name="forecast"]');
  const residuals = element.querySelector('[name="residuals"]');
  const message = element.querySelector('.reg-message');
  const plotBox = element.querySelector('.regression-plot');
  const results = element.querySelector('.reg-metrics');
  const fitResults = element.querySelector('.reg-fit-metrics');
  const forecastText = element.querySelector('.reg-forecast');
  const updateMonth = mountMonthPicker(element);
  forecast.value = regressionSession.forecast;
  residuals.checked = regressionSession.residuals;
  function refresh() {
    if (!element.isConnected) return;
    Object.assign(regressionSession, {
      rows,
      source,
      forecast: forecast.value,
      residuals: residuals.checked,
    });
    const model = fit(rows);
    if (!model) {
      plotBox.textContent =
        'Enter at least two complete observations with distinct activity values in a range that can be calculated.';
      forecastText.textContent = '';
      results.innerHTML = '';
      fitResults.innerHTML = '';
      updateMonth(false);
      return;
    }
    const { min, max, predict, slope, intercept, r2, t, highLowSlope, highLowIntercept } = model;
    forecast.min = min;
    forecast.max = max;
    const highLow = (x) => highLowIntercept + highLowSlope * x;
    const bounds = rows.map(([, y]) => y).concat([predict(min), predict(max), highLow(min), highLow(max)]);
    const ymin = Math.min(...bounds),
      ymax = Math.max(...bounds),
      pad = Math.max(1, (ymax - ymin) * 0.12);
    plotBox.innerHTML =
      plot({
        title: 'Overhead cost regression',
        desc: 'Observations, fitted least-squares line, high–low line and optional residuals.',
        xlabel: source ? 'Labor hours (h)' : 'Activity (entered units)',
        ylabel: 'Overhead cost ($)',
        xmin: min,
        xmax: max,
        ymin: ymin - pad,
        ymax: ymax + pad,
        lines: [
          {
            tone: 'gold',
            data: [
              [min, highLow(min)],
              [max, highLow(max)],
            ],
          },
          {
            tone: 'teal',
            data: [
              [min, predict(min)],
              [max, predict(max)],
            ],
          },
        ],
        residuals: residuals.checked ? rows.map(([x, y]) => [x, y, predict(x)]) : [],
        points: rows.map(([x, y], index) => ({ x, y, month: source ? observations[index][0] : undefined })),
      }) +
      legend([
        ['blue', 'Observed'],
        ['teal', 'Regression'],
        ['gold', 'High–low'],
        ...(residuals.checked ? [['muted', 'Residuals']] : []),
      ]);
    updateMonth(source);
    results.innerHTML = metrics([
      [source ? 'Added cost per labor hour (slope)' : 'Added cost per activity unit (slope)', usd(slope, 2)],
      ['Estimated fixed cost (intercept)', usd(intercept, 2)],
    ]);
    fitResults.innerHTML = metrics([
      ['R²', Number.isFinite(r2) ? num(r2, 3) : 'Undefined for constant cost'],
      ['Slope t-statistic', num(t)],
      ['High–low slope', usd(highLowSlope, 2)],
      ['High–low intercept', usd(highLowIntercept, 2)],
    ]);
    const x = forecast.valueAsNumber;
    forecastText.textContent =
      x >= min && x <= max
        ? `At ${num(x)} ${source ? 'labor hours' : 'activity units'}: regression ${usd(predict(x), 2)} · high–low ${usd(highLow(x), 2)}.`
        : `Enter an activity from ${num(min)} to ${num(max)} to forecast within the observations.`;
  }
  function renderRows() {
    tbody.innerHTML = rows
      .map(
        ([x, y], i) =>
          `<tr><th scope="row">${i + 1}</th><td><input type="number" min="0" step="any" aria-label="Activity ${i + 1}" data-row="${i}" data-col="0" value="${Number.isFinite(x) ? x : ''}"></td><td><input type="number" min="0" step="any" aria-label="Cost ${i + 1}" data-row="${i}" data-col="1" value="${Number.isFinite(y) ? y : ''}"></td><td><button type="button" aria-label="Remove observation ${i + 1}" data-remove="${i}">×</button></td></tr>`,
      )
      .join('');
    refresh();
  }
  element.addEventListener('input', (event) => {
    const { row, col } = event.target.dataset;
    if (row !== undefined) {
      importVersion++;
      rows[Number(row)][Number(col)] = event.target.valueAsNumber;
      source = false;
    }
    refresh();
  });
  element.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.remove !== undefined) {
      importVersion++;
      rows.splice(Number(button.dataset.remove), 1);
      source = false;
      renderRows();
      (tbody.querySelector('input') || element.querySelector('[data-reg="add"]')).focus();
    }
    if (button.dataset.reg === 'add') {
      if (rows.length >= MAX_OBSERVATIONS) {
        message.textContent = `The table supports up to ${MAX_OBSERVATIONS} observations.`;
        return;
      }
      importVersion++;
      rows.push([0, 0]);
      source = false;
      renderRows();
      tbody.lastElementChild.querySelector('input').focus();
    }
    if (button.dataset.reg === 'reset') {
      importVersion++;
      rows = courseRows();
      source = true;
      forecast.value = DEFAULT_FORECAST;
      message.textContent = 'Course observations restored.';
      renderRows();
    }
    if (button.dataset.reg === 'export') {
      if (rows.length < 2 || rows.some((row) => row.some((v) => !Number.isFinite(v) || v < 0))) {
        message.textContent = 'Enter at least two complete, nonnegative rows before exporting.';
        return;
      }
      const blob = new Blob(['activity,cost\n' + rows.map((row) => row.join(',')).join('\n')], {
        type: 'text/csv',
      });
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement('a'), {
        href: url,
        download: 'cost-command-data.csv',
      });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      message.textContent = 'CSV prepared.';
    }
  });
  element.querySelector('[name="csv"]').addEventListener('change', async (event) => {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;

    input.value = '';
    const version = ++importVersion;
    const isCurrent = () => element.isConnected && version === importVersion;
    try {
      if (file.size > MAX_CSV_BYTES) throw new Error('Use a CSV smaller than 1 MB.');
      const text = await file.text();
      // A late import must not replace a newer edit, upload or reset.
      if (!isCurrent()) return;

      rows = parseCSV(text);
      forecast.value = rows[0][0];
      source = false;
      message.textContent = `${rows.length} observations imported.`;
      renderRows();
    } catch (error) {
      if (isCurrent()) message.textContent = error.message;
    }
  });
  renderRows();
}
