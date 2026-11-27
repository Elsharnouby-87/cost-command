import { adjacentTopics, modules, routeTitle, topicGroups } from './course.js';
import { renderInstrument } from './instruments.js';
import { calculationRows, equationMarkup, esc, tables } from './visuals.js';

const arrow =
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5"/></svg>';
const book =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 5.5c-2-2-5-2.6-9-1.5v14c4-1 7-.5 9 1.5 2-2 5-2.6 9-1.5V4c-4-1-7-.5-9 1.5Zm0 0V20"/></svg>';
const chartIcon =
  '<svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M8 34V8m0 26h26M12 29l7-8 6 3 8-13"/><circle cx="19" cy="21" r="2"/><circle cx="25" cy="24" r="2"/><circle cx="33" cy="11" r="2"/></svg>';
const section = (title, body, cls = '') =>
  `<section class="lesson-section ${cls}"><h2>${esc(title)}</h2>${body}</section>`;

export const moduleLinks = modules
  .map(
    (m) =>
      `<a href="#${m.id}"><span aria-hidden="true" class="nav-dot"></span><strong>Module ${m.number}</strong><span class="nav-title">${esc(m.title)}</span></a>`,
  )
  .join('');

function renderBlock(block) {
  switch (block.type) {
    case 'prose':
      return section(block.title, block.paragraphs.map((p) => `<p>${esc(p)}</p>`).join(''));
    case 'flow':
      return section(
        block.title,
        `<ol class="flow">${block.entries.map(([title, text]) => `<li><strong>${esc(title)}</strong><p>${esc(text)}</p></li>`).join('')}</ol>`,
      );
    case 'cards':
      return section(
        block.title,
        `<div class="concepts">${block.entries.map(([title, text]) => `<div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('')}</div>`,
      );
    case 'table':
      return section(block.title, tables(block.headers, block.rows, [], block.title));
    case 'worked':
      return section(
        block.title,
        `<div class="worked-examples">${block.examples
          .map(
            ({ title, context, rows }) =>
              `<div class="worked-example">${title || context ? `<header>${title ? `<h3>${esc(title)}</h3>` : ''}${context ? `<p>${esc(context)}</p>` : ''}</header>` : ''}${calculationRows(rows)}</div>`,
          )
          .join('')}</div>`,
      );
    case 'formula':
      return section(
        block.title,
        `<p>${esc(block.detail)}</p><div class="equation" tabindex="0" role="region" aria-label="${esc(block.title)} equation">${equationMarkup(block)}</div>`,
        'formula-block',
      );
    case 'note':
      return `<p class="course-note">${esc(block.text)}</p>`;
    case 'instrument':
      return renderInstrument(block.id);
    default:
      return '';
  }
}

function topicSelect(module, active) {
  const options = topicGroups(module)
    .map(({ title, topics }) => {
      const list = topics
        .map((t) => `<option value="${t.id}"${t.id === active ? ' selected' : ''}>${esc(t.title)}</option>`)
        .join('');
      return title ? `<optgroup label="${esc(title)}">${list}</optgroup>` : list;
    })
    .join('');
  return `<label class="mobile-topics"><span>Topic</span><select id="topic-select"><option value="${module.id}">Module overview</option>${options}</select></label>`;
}

function sidebar(module, active) {
  const link = (t) =>
    `<a href="#${t.id}"${t.id === active ? ' aria-current="page"' : ''}>${esc(t.title)}<span aria-hidden="true">›</span></a>`;
  const groups = topicGroups(module)
    .map(
      ({ title, topics }) =>
        `${title ? `<p class="sidebar-group">${esc(title)}</p>` : ''}${topics.map(link).join('')}`,
    )
    .join('');
  return `<div class="topic-sidebar"><nav aria-label="Module ${module.number} topics"><p>Module ${module.number} topics</p>${link({ id: module.id, title: 'Overview' })}${groups}</nav></div>`;
}

function overviewTopics(module) {
  let index = 0;
  return topicGroups(module)
    .map(
      ({ title, topics }) => `
    ${title ? `<h3>${esc(title)}</h3>` : ''}
    <ol start="${index + 1}">${topics.map((t) => `<li><a href="#${t.id}"><span class="topic-index">${String(++index).padStart(2, '0')}</span><strong>${esc(t.title)}</strong>${arrow}</a></li>`).join('')}</ol>`,
    )
    .join('');
}

export function moduleOverview(module) {
  return `<div class="hero">
    <div class="shell hero-inner">
      <div class="hero-copy">
        <p class="hero-meta"><span></span> MODULE 0${module.number} / ${esc(module.title)}</p>
        <h1>${esc(module.hero[0])}<br><em>${esc(module.hero[1])}</em></h1>
        <p class="hero-summary">${esc(module.subtitle)}</p>
        <a class="button primary" href="#${module.start}">Start module ${module.number} ${arrow}</a>
      </div>
      <figure class="hero-scene">
        <div class="scene-image">
          <img src="./assets/graphics/${module.scene}.webp" alt="${esc(module.alt)}" width="1320" height="880" fetchpriority="high">
        </div>
        ${module.callouts.map(([label, id], i) => `<a class="callout callout-${i + 1}" href="#${id}"><span></span>${esc(label)}</a>`).join('')}
        <figcaption>Conceptual illustration</figcaption>
      </figure>
    </div>
  </div>
  <div class="shell overview">
    ${topicSelect(module, module.id)}
    <div class="overview-content">
      <section class="module-map"><p class="section-label">${book} MODULE OVERVIEW</p><h2>Explore the module</h2><p class="module-summary">${esc(module.summary)}</p>
        ${overviewTopics(module)}
      </section>
      <section class="feature">
        <div class="feature-icon" aria-hidden="true">${chartIcon}</div>
        <div><p class="section-label">FEATURED VISUALIZATION</p><h2>${esc(module.featureTitle)}</h2><p>${esc(module.featureText)}</p></div>
        <a href="#${module.feature}">${esc(module.featureLabel)} ${arrow}</a>
      </section>
    </div>
  </div>`;
}

export function lesson(module, topic) {
  const { previous, next } = adjacentTopics(module, topic);
  return `<div class="lesson-top"><div class="shell"><div class="breadcrumbs"><a href="#${module.id}">Module ${module.number} overview</a><span aria-hidden="true"> / </span><span>${esc(topic.title)}</span></div>
    ${topicSelect(module, topic.id)}</div></div>
    <div class="shell lesson-layout">
      ${sidebar(module, topic.id)}
      <article class="lesson" data-topic="${topic.id}">
        <header class="lesson-title"><p class="section-label">MODULE 0${module.number} / ${esc(module.title)}</p><h1>${esc(topic.title)}</h1><p>${esc(topic.intro)}</p></header>
        ${topic.blocks.map(renderBlock).join('')}
        <section class="takeaway"><h2>Remember</h2><p>${esc(topic.takeaway)}</p></section>
        <nav aria-label="Previous and next topics" class="pagination">
          <a href="#${previous}"><small>Previous</small><strong>${esc(routeTitle(previous))}</strong></a>
          ${next ? `<a href="#${next}"><small>Next</small><strong>${esc(routeTitle(next))}</strong></a>` : ''}
        </nav>
      </article>
    </div>`;
}
