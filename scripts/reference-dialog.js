import { glossary } from '../content/references.js';
import { topics } from './course.js';
import { equationMarkup, esc } from './visuals.js';

const normalize = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ');

function topicSearchText(topic) {
  const terms = glossary.filter(([, , id]) => id === topic.id).map(([term]) => term);
  return [
    topic.module.title,
    topic.title,
    topic.intro,
    topic.takeaway,
    ...topic.blocks.map((block) => JSON.stringify(block)),
    ...terms,
  ].join(' ');
}

const tools = {
  search: {
    title: 'Search the course',
    label: 'Topic or keyword',
    entries: topics.map((topic) => ({
      id: topic.id,
      title: topic.title,
      description: `Module ${topic.module.number} · ${topic.intro}`,
      keywords: normalize(topicSearchText(topic)),
    })),
  },
  glossary: {
    title: 'Glossary',
    label: 'Find a term',
    entries: glossary.map(([term, definition, id]) => ({
      id,
      title: term,
      description: definition,
      keywords: normalize(`${term} ${definition}`),
    })),
  },
  formula: {
    title: 'Formula reference',
    label: 'Find an equation',
    entries: topics.flatMap((topic) =>
      topic.blocks
        .filter((block) => block.type === 'formula')
        .map((formula) => ({
          id: topic.id,
          title: formula.title,
          description: formula.detail,
          formula,
          keywords: normalize([formula.title, formula.left, formula.right, formula.detail].join(' ')),
        })),
    ),
  },
};

function renderEntry({ id, title, description, formula }) {
  const equation = formula
    ? `<div class="equation" tabindex="0" role="region" aria-label="${esc(title)} equation">${equationMarkup(formula)}</div>`
    : '';
  return `<li><a href="#${id}">${esc(title)}</a>${equation}<p>${esc(description)}</p></li>`;
}

export function mountReferenceDialog() {
  const dialog = document.querySelector('#reference-dialog');
  const title = dialog.querySelector('#dialog-title');
  const label = dialog.querySelector('#search-label');
  const search = dialog.querySelector('#search-field');
  const results = dialog.querySelector('#search-results');
  let tool = tools.search;

  function renderResults() {
    const words = normalize(search.value).split(/\s+/).filter(Boolean);
    const matches = tool.entries.filter(({ keywords }) => words.every((word) => keywords.includes(word)));
    results.innerHTML = matches.length
      ? `<ul>${matches.map(renderEntry).join('')}</ul>`
      : '<p>No results. Try a different term.</p>';
  }

  document.querySelectorAll('[data-open]').forEach((button) => {
    button.addEventListener('click', () => {
      tool = tools[button.dataset.open];
      title.textContent = tool.title;
      label.textContent = tool.label;
      search.value = '';
      renderResults();
      dialog.showModal();
      search.focus();
    });
  });

  dialog.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#"]')) dialog.close();
    if (event.target !== dialog) return;

    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const { clientX, clientY } = event;
    if (clientX < left || clientX > right || clientY < top || clientY > bottom) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    }
  });
  search.addEventListener('input', renderResults);
}
