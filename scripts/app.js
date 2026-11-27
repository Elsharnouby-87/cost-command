import module1 from '../content/module-1.js';
import module2 from '../content/module-2.js';
import module3 from '../content/module-3.js';
import { glossary } from '../content/references.js';
import { calculationRows, esc, tables } from './visuals.js';
import { renderInstrument, mountInstruments } from './instruments.js';

const modules = [module1,module2,module3];
const aliases = {module1:'home',module2:'m2',module3:'m3',roadmap:'home',lifecycle:'foundation',abc:'drivers'};
const topics=modules.flatMap(module=>module.topics.map(topic=>({...topic,module})));
const byId=new Map(topics.map(t=>[t.id,t]));
const formulas=topics.flatMap(topic=>topic.blocks.filter(block=>block.type==='formula').map(formula=>({...formula,topic})));
const main=document.querySelector('#content');
const moduleNav=document.querySelector('#modules');
const dialog=document.querySelector('#reference-dialog');
const search=document.querySelector('#search-field');
const results=document.querySelector('#search-results');
const arrow='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5"/></svg>';
const book='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 5.5c-2-2-5-2.6-9-1.5v14c4-1 7-.5 9 1.5 2-2 5-2.6 9-1.5V4c-4-1-7-.5-9 1.5Zm0 0V20"/></svg>';
const section=(title,body,cls='')=>`<section class="lesson-section ${cls}"><h2>${esc(title)}</h2>${body}</section>`;
function math({left,right}) {
  const expression = value => {
    if (value.includes(' ÷ ')) {
      const [numerator,denominator]=value.split(' ÷ ');
      return `<mfrac><mrow>${expression(numerator)}</mrow><mrow>${expression(denominator)}</mrow></mfrac>`;
    }
    return value.split(/([+×−()])/).filter(Boolean).map(token=>{
      const part=token.trim();
      if (!part) return '';
      if (/^[+×−()]$/.test(part)) return `<mo>${part}</mo>`;
      if (/^\d+(?:[,.]\d+)*$/.test(part)) return `<mn>${part}</mn>`;
      const product=part.match(/^(\d+(?:[,.]\d+)*)([A-Za-z])$/);
      if (product) return `<mn>${product[1]}</mn><mi>${product[2]}</mi>`;
      if (/^[a-zA-Zσ]$/.test(part)) return `<mi>${part}</mi>`;
      if (/^[XY][ₕₗ]$/.test(part)) return `<msub><mi>${part[0]}</mi><mi>${part[1]==='ₕ'?'h':'l'}</mi></msub>`;
      if (/^[a-zA-Z]{2}$/.test(part)&&left==='Y') return [...part].map(symbol=>`<mi>${symbol}</mi>`).join('');
      return `<mtext>${esc(part)}</mtext>`;
    }).join('');
  };
  return `<math display="block" aria-label="${esc(left)} equals ${esc(right)}"><mrow>${expression(left)}<mo>=</mo>${expression(right)}</mrow></math>`;
}

function renderBlock(block) {
  switch (block.type) {
    case 'prose':return section(block.title,block.paragraphs.map(p=>`<p>${esc(p)}</p>`).join(''));
    case 'flow':return section(block.title,`<ol class="flow">${block.entries.map(([title,text])=>`<li><strong>${esc(title)}</strong><p>${esc(text)}</p></li>`).join('')}</ol>`);
    case 'cards':return section(block.title,`<div class="concepts">${block.entries.map(([title,text])=>`<div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('')}</div>`);
    case 'table':return section(block.title,tables(block.headers,block.rows));
    case 'worked':return section(block.title,`<div class="worked-examples">${block.examples.map(({title,context,rows})=>
      `<div class="worked-example">${title||context?`<header>${title?`<h3>${esc(title)}</h3>`:''}${context?`<p>${esc(context)}</p>`:''}</header>`:''}${calculationRows(rows)}</div>`
    ).join('')}</div>`);
    case 'formula':return section(block.title,`<p>${esc(block.detail)}</p><div class="equation" tabindex="0" role="region" aria-label="${esc(block.title)} equation">${math(block)}</div>`,'formula-block');
    case 'note':return `<aside class="course-note">${esc(block.text)}</aside>`;
    case 'instrument':return renderInstrument(block.id);
    default: return '';
  }
}

function topicGroups(module) {
  if (!module.topicGroups) return [{title:'',topics:module.topics}];
  const starts=module.topicGroups.map(group=>module.topics.findIndex(topic=>topic.id===group.from));
  return module.topicGroups.map((group,i)=>({title:group.title,topics:module.topics.slice(starts[i],starts[i+1])}));
}

function topicSelect(module,active){
  const options=topicGroups(module).map(({title,topics})=>{
    const list=topics.map(t=>`<option value="${t.id}"${t.id===active?' selected':''}>${esc(t.title)}</option>`).join('');
    return title?`<optgroup label="${esc(title)}">${list}</optgroup>`:list;
  }).join('');
  return `<label class="mobile-topics"><span>Topic</span><select id="topic-select"><option value="${module.id}">Module overview</option>${options}</select></label>`;
}

function sidebar(module,active){
  const link=t=>`<a href="#${t.id}"${t.id===active?' aria-current="page"':''}>${esc(t.title)}<span aria-hidden="true">›</span></a>`;
  const groups=topicGroups(module).map(({title,topics})=>
    `${title?`<p class="sidebar-group">${esc(title)}</p>`:''}${topics.map(link).join('')}`).join('');
  return `<aside class="topic-sidebar"><nav aria-label="Module ${module.number} topics"><p>Module ${module.number} topics</p>${link({id:module.id,title:'Overview'})}${groups}</nav></aside>`;
}

function overviewTopics(module) {
  let index=0;
  return topicGroups(module).map(({title,topics})=>`
    ${title?`<h3>${esc(title)}</h3>`:''}
    <ol start="${index+1}">${topics.map(t=>`<li><a href="#${t.id}"><span class="topic-index">${String(++index).padStart(2,'0')}</span><strong>${esc(t.title)}</strong>${arrow}</a></li>`).join('')}</ol>`).join('');
}

function moduleOverview(module) {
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
        ${module.callouts.map(([label,id],i)=>`<a class="callout callout-${i+1}" href="#${id}"><span></span>${esc(label)}</a>`).join('')}
        <figcaption>Conceptual illustration</figcaption>
      </figure>
    </div>
  </div>
  <div class="shell overview">
    ${topicSelect(module,module.id)}
    <div class="overview-content">
      <section class="module-map"><p class="section-label">${book} MODULE OVERVIEW</p><h2>Explore the module</h2><p class="module-summary">${esc(module.summary)}</p>
        ${overviewTopics(module)}
      </section>
      <aside class="feature">
        <div class="feature-icon" aria-hidden="true">${'<svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M8 34V8m0 26h26M12 29l7-8 6 3 8-13"/><circle cx="19" cy="21" r="2"/><circle cx="25" cy="24" r="2"/><circle cx="33" cy="11" r="2"/></svg>'}</div>
        <div><p class="section-label">FEATURED VISUALIZATION</p><h2>${esc(module.featureTitle)}</h2><p>${esc(module.featureText)}</p></div>
        <a href="#${module.feature}">${esc(module.featureLabel)} ${arrow}</a>
      </aside>
    </div>
  </div>`;
}

function lesson(module,topic) {
  const order=[module.id,...module.topics.map(t=>t.id)];
  const position=order.indexOf(topic.id);
  const previous=order[position-1];
  const next=order[position+1]||modules[module.number]?.id;
  const title=id=>byId.get(id)?.title||modules.find(m=>m.id===id)?.title;
  return `<div class="lesson-top"><div class="shell"><div class="breadcrumbs"><a href="#${module.id}">Module ${module.number} overview</a><span aria-hidden="true"> / </span><span>${esc(topic.title)}</span></div>
    ${topicSelect(module,topic.id)}</div></div>
    <div class="shell lesson-layout">
      ${sidebar(module,topic.id)}
      <article class="lesson" data-topic="${topic.id}">
        <header class="lesson-title"><p class="section-label">MODULE 0${module.number} / ${esc(module.title)}</p><h1>${esc(topic.title)}</h1><p>${esc(topic.intro)}</p></header>
        ${topic.blocks.map(renderBlock).join('')}
        <aside class="takeaway"><h2>Remember</h2><p>${esc(topic.takeaway)}</p></aside>
        <nav aria-label="Previous and next topics" class="pagination">
          <a href="#${previous}"><small>Previous</small><strong>${esc(title(previous))}</strong></a>
          ${next?`<a href="#${next}"><small>Next</small><strong>${esc(title(next))}</strong></a>`:''}
        </nav>
      </article>
    </div>`;
}

let activeView;
let disposeInstruments;
moduleNav.innerHTML=modules.map(m=>`<a href="#${m.id}"><span aria-hidden="true" class="nav-dot"></span><strong>Module ${m.number}</strong><span class="nav-title">${esc(m.title)}</span></a>`).join('');
function route(focus=false) {
  const hash=location.hash.slice(1);
  const key=aliases[hash]||hash;
  const topic=byId.get(key);
  const module=topic?.module||modules.find(m=>m.id===key)||modules[0];
  const view=topic?.id||module.id;
  if (activeView===view) return;
  activeView=view;
  document.body.dataset.module=module.number;
  moduleNav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  moduleNav.querySelector(`[href="#${module.id}"]`).setAttribute('aria-current','true');
  disposeInstruments?.();
  main.innerHTML=topic?lesson(module,topic):moduleOverview(module);
  document.title=topic?`${topic.title} · COST COMMAND`:`${module.title} · COST COMMAND`;
  const select=document.querySelector('#topic-select');
  if (select) select.onchange=()=>location.hash=select.value;
  disposeInstruments=mountInstruments(main);
  const scene=main.querySelector('.hero-scene');
  if (scene&&'IntersectionObserver' in window) {
    const observer=new IntersectionObserver(([entry])=>scene.classList.toggle('in-view',entry.isIntersecting));
    observer.observe(scene);
    const clean=new MutationObserver(()=>{if (!scene.isConnected) {observer.disconnect();clean.disconnect();}});
    clean.observe(main,{childList:true});
  }
  window.scrollTo(0,0);
  if (focus) {
    const heading=main.querySelector('h1');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
}

const toolLabels={search:'Search the course',glossary:'Glossary',formula:'Formula reference'};
const searchLabels={search:'Topic or keyword',glossary:'Find a term',formula:'Find an equation'};
const normalizeSearch=text=>text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ');
const searchable=topics.map(t=>{
  const terms=glossary.filter(([, ,id])=>id===t.id).map(([term])=>term);
  const copy=[t.module.title,t.title,t.intro,t.takeaway,...t.blocks.map(b=>JSON.stringify(b)),...terms];
  return {topic:t,content:normalizeSearch(copy.join(' '))};
});
let utilityMode='search';
const matches=(source,query)=>{
  const normalized=normalizeSearch(source);
  return query.every(word=>normalized.includes(word));
};

function renderReferences() {
  const words=normalizeSearch(search.value).split(/\s+/).filter(Boolean);
  let entries;
  if (utilityMode==='glossary') {
    entries=glossary.filter(([term,def])=>matches(term+' '+def,words)).map(([term,def,id])=>`<li><a href="#${id}">${esc(term)}</a><p>${esc(def)}</p></li>`);
  } else if (utilityMode==='formula') {
    entries=formulas.filter(f=>matches([f.title,f.left,f.right,f.detail].join(' '),words)).map(f=>`<li><a href="#${f.topic.id}">${esc(f.title)}</a><div class="equation">${math(f)}</div><p>${esc(f.detail)}</p></li>`);
  } else {
    entries=searchable.filter(({content})=>words.every(word=>content.includes(word))).map(({topic})=>`<li><a href="#${topic.id}">${esc(topic.title)}</a><p>Module ${topic.module.number} · ${esc(topic.intro)}</p></li>`);
  }
  results.innerHTML=entries.length?`<ul>${entries.join('')}</ul>`:'<p>No results. Try a different term.</p>';
}

document.querySelectorAll('[data-open]').forEach(button=>button.onclick=()=>{
  utilityMode=button.dataset.open;
  document.querySelector('#dialog-title').textContent=toolLabels[utilityMode];
  document.querySelector('#search-label').textContent=searchLabels[utilityMode];
  search.value='';
  renderReferences();
  dialog.showModal();
  search.focus();
});
document.querySelector('#close-dialog').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{
  if (event.target.closest('a[href^="#"]')) dialog.close();
  if (event.target===dialog) {
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) dialog.close();
  }
});
dialog.addEventListener('keydown',event=>{
  if (event.key==='Escape') {
    event.preventDefault();
    dialog.close();
  }
});
search.oninput=renderReferences;
document.querySelector('.skip').onclick=event=>{event.preventDefault();const heading=main.querySelector('h1')||main;heading.tabIndex=-1;heading.focus();};
if ('scrollRestoration' in history) history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>route(true));
route();
