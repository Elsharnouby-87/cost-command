export const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

export function calculationRows(rows) {
  return `<dl class="calculation-rows">${rows
    .map(
      ([label, expression, result, highlight]) => `
    <div class="calculation-row${highlight ? ' calculation-total' : ''}">
      <dt>${esc(label)}</dt>
      <dd>${expression ? `<span class="calculation-expression">${esc(expression)}</span>` : ''}
        ${result ? `<strong class="calculation-result">${expression && !result.startsWith('≈') ? '<span>= </span>' : ''}${esc(result)}</strong>` : ''}
      </dd>
    </div>`,
    )
    .join('')}</dl>`;
}
export const num = (value, d = 2) =>
  Number.isFinite(value) ? value.toLocaleString('en-US', { maximumFractionDigits: d }) : 'Unavailable';
export const usd = (value, d = 0) =>
  Number.isFinite(value)
    ? value.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: d,
        maximumFractionDigits: d,
      })
    : 'Unavailable';
export const percent = (value) => {
  const scaled = value * 100;
  return Number.isFinite(scaled) ? `${num(scaled)}%` : 'Unavailable';
};
const metric = (label, value) =>
  `<div class="metric"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
export const metrics = (cells) =>
  `<div class="metrics">${cells.map(([label, value]) => metric(label, value)).join('')}</div>`;
export const legend = (entries) =>
  `<div class="legend">${entries.map(([tone, label]) => `<span><i class="${tone}"></i>${esc(label)}</span>`).join('')}</div>`;
export const tables = (headers, rows, marked = [], name = headers.join(', ')) =>
  `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(name)}"><table><thead><tr>${headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((row, index) => `<tr${marked.includes(index) ? ' class="marked"' : ''}>${row.map((v, i) => (i === 0 ? `<th scope="row" data-label="${esc(headers[i])}">${esc(v)}</th>` : `<td data-label="${esc(headers[i])}">${esc(v)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`;

const abbreviated = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
function tickNumber(value, compactAt = 10000) {
  const magnitude = Math.abs(value);
  if (magnitude >= 1e15 || (magnitude > 0 && magnitude < 0.01)) {
    return value.toExponential(1).replace('e+', 'e');
  }
  return magnitude >= compactAt ? abbreviated.format(value) : num(value);
}
const tickMoney = (amount) => `${amount < 0 ? '−' : ''}$${tickNumber(Math.abs(amount), 1000)}`;
function renderPlot(
  compact,
  {
    title,
    desc,
    xlabel,
    ylabel,
    xmin,
    xmax,
    ymin,
    ymax,
    lines = [],
    points = [],
    residuals = [],
    highlight,
    xformat = tickNumber,
    yformat = tickMoney,
  },
) {
  const left = compact ? 68 : 80,
    right = compact ? 302 : 622,
    top = 38,
    bottom = compact ? 212 : 291;
  const width = compact ? 330 : 658,
    height = compact ? 264 : 350;
  const X = (x) => left + ((x - xmin) / (xmax - xmin)) * (right - left);
  const Y = (y) => bottom - ((y - ymin) / (ymax - ymin)) * (bottom - top);
  const ticks = Array.from({ length: 5 }, (_, i) => i / 4);
  const grid = ticks
    .map((t) => {
      const y = ymin + (ymax - ymin) * t;
      return `<path class="grid-line" d="M${left} ${Y(y)}H${right}"/>
      <text class="y-axis-tick" x="${left - 7}" y="${Y(y) + 4}" text-anchor="end">${esc(yformat(y))}</text>`;
    })
    .join('');
  const xgrid = (compact ? [0, 0.5, 1] : ticks)
    .map((t) => {
      const x = xmin + (xmax - xmin) * t;
      return `<path class="grid-line" d="M${X(x)} ${top}V${bottom}"/><text class="x-axis-tick" x="${X(x)}" y="${bottom + 19}" text-anchor="middle">${esc(xformat(x))}</text>`;
    })
    .join('');
  const traces = lines
    .map(
      ({ data, tone }) =>
        `<polyline class="trace ${tone}" points="${data.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}"/>`,
    )
    .join('');
  const errors = residuals
    .map(([x, actual, predicted]) => `<path class="residual" d="M${X(x)} ${Y(actual)}V${Y(predicted)}"/>`)
    .join('');
  const dots = points
    .map(
      ({ x, y, tone = 'observed', month }) =>
        `<circle class="dot ${tone}"${month ? ` data-point-month="${esc(month)}"` : ''} cx="${X(x)}" cy="${Y(y)}" r="${tone === 'highlight' ? 7 : 5}"><title>${esc(xformat(x))} · ${esc(yformat(y))}</title></circle>`,
    )
    .join('');
  const cross = highlight
    ? `<path class="guide" d="M${left} ${Y(highlight[1])}H${X(highlight[0])}V${bottom}"/>`
    : '';
  return `<svg class="plot ${compact ? 'compact-plot' : 'wide-plot'}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><desc>${esc(desc)}</desc>
    <text class="axis-title y-axis-title" x="${left}" y="17">${esc(ylabel)}</text>
    ${grid}${xgrid}
    <path class="axis" d="M${left} ${top}V${bottom}H${right}"/>${errors}${traces}${cross}${dots}
    <text class="axis-title" x="${(left + right) / 2}" y="${height - 8}" text-anchor="middle">${esc(xlabel)}</text></svg>`;
}

export const plot = (config) => renderPlot(false, config) + renderPlot(true, config);

export function stacked(rows, max, label, precision = 0) {
  return `<div class="stacked" role="group" aria-label="${esc(label)}">${rows
    .map(({ name, parts }) => {
      const total = parts.reduce((sum, { value }) => sum + value, 0);
      return `<div class="bar-row"><header><strong>${esc(name)}</strong><span>${usd(total, precision)}</span></header>
      <div class="stack-track">${parts.map(({ label, value, tone }) => `<i class="${tone}" style="width:${(100 * value) / max}%" title="${esc(label)} · ${usd(value, precision)}"></i>`).join('')}</div>
      <span class="sr-only">${parts.map(({ label, value }) => `${esc(label)} ${usd(value, precision)}`).join(', ')}</span></div>`;
    })
    .join('')}</div>`;
}

export function waterfall(parts) {
  const max = parts.reduce((sum, part) => sum + part.value, 0) || 1;
  let total = 0;
  return `<div class="waterfall" role="group" aria-label="Cumulative cost waterfall">${parts
    .map(({ label, value, tone }) => {
      const previous = total;
      total += value;
      return `<div class="waterfall-row"><div><strong>${esc(label)}</strong><span>+${usd(value, value % 1 ? 2 : 0)} · ${usd(total, total % 1 ? 2 : 0)} total</span></div><div class="waterfall-track"><i class="${tone}" style="--start:${(100 * previous) / max}%;--size:${(100 * value) / max}%"></i></div></div>`;
    })
    .join('')}</div>`;
}

export const panel = (title, body, description = '') =>
  `<section class="instrument"><header><h2>${esc(title)}</h2>${description ? `<p>${esc(description)}</p>` : ''}</header><div class="instrument-body">${body}</div></section>`;

export function equationMarkup({ left, right }) {
  const expression = (value) => {
    if (value.includes(' ÷ ')) {
      const [numerator, denominator] = value.split(' ÷ ');
      return `<mfrac><mrow>${expression(numerator)}</mrow><mrow>${expression(denominator)}</mrow></mfrac>`;
    }
    return value
      .split(/([+×−()])/)
      .filter(Boolean)
      .map((token) => {
        const part = token.trim();
        if (!part) return '';
        if (/^[+×−()]$/.test(part)) return `<mo>${part}</mo>`;
        if (/^\d+(?:[,.]\d+)*$/.test(part)) return `<mn>${part}</mn>`;
        const product = part.match(/^(\d+(?:[,.]\d+)*)([A-Za-z])$/);
        if (product) return `<mn>${product[1]}</mn><mi>${product[2]}</mi>`;
        if (/^[a-zA-Zσ]$/.test(part)) return `<mi>${part}</mi>`;
        if (/^[XY][ₕₗ]$/.test(part))
          return `<msub><mi>${part[0]}</mi><mi>${part[1] === 'ₕ' ? 'h' : 'l'}</mi></msub>`;
        if (/^[a-zA-Z]{2}$/.test(part) && left === 'Y')
          return [...part].map((symbol) => `<mi>${symbol}</mi>`).join('');
        return `<mtext>${esc(part)}</mtext>`;
      })
      .join('');
  };
  return `<math display="block" aria-label="${esc(left)} equals ${esc(right)}"><mrow>${expression(left)}<mo>=</mo>${expression(right)}</mrow></math>`;
}
