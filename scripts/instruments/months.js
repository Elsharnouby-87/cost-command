import { observations } from '../../content/examples.js';
import { num, usd } from '../visuals.js';

let selectedMonth = 'April';
const byMonth = new Map(observations.map(([month, hours, cost]) => [month, { hours, cost }]));

export function monthPicker() {
  return `<div class="month-picker">
    <label>Highlight a course month <select name="course-month">${observations
      .map(([month]) => `<option>${month}</option>`)
      .join('')}</select></label>
    <p class="month-values" aria-live="polite"></p>
  </div>`;
}

export function mountMonthPicker(element) {
  const picker = element.querySelector('.month-picker');
  const select = picker.querySelector('select');
  const values = picker.querySelector('.month-values');
  select.value = selectedMonth;

  function update(show = true) {
    picker.hidden = !show;
    if (!show) return;
    const { hours, cost } = byMonth.get(selectedMonth);
    values.textContent = `${selectedMonth} · ${num(hours)} labor hours · ${usd(cost)} actual overhead`;
    element.querySelectorAll('[data-point-month]').forEach((dot) => {
      dot.classList.toggle('month-spotlight', dot.dataset.pointMonth === selectedMonth);
    });
  }

  select.addEventListener('change', () => {
    selectedMonth = select.value;
    update();
  });
  update();
  return update;
}
