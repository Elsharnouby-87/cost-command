import { observations, risks, scenarios, sensitivity, caseBudget, caseGap, emv, budget, equipment,
  bidRows, leveled, buildCost, labor, pert, overhead, priorities, riskRating, fit, parseCSV } from './math.js';
import { esc, num, usd, percent, metrics, legend, tables, plot, stacked, waterfall, panel } from './visuals.js';

const field = (id,label,value='',min=0,max=1e12,step='any')=>({id,label,value,min,max,step});
const input = ({id,label,value,min,max,step})=>`<label>${esc(label)}<input name="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${value}" required></label>`;
const form = (fields,name)=>`<form data-tool="${name}" class="calc" novalidate>
  <div class="fields">${fields.map(input).join('')}</div><div class="calc-status" aria-live="polite"></div><div class="calc-output" aria-live="polite"></div></form>`;

const defaultEquipment={qty:3000,production:60,shift:8,rental:400,fuel:25,operator:35,mobilization:600};
const equipmentFields=[
  ['qty','Work quantity (m³)'],['production','Production rate (m³/h)'],['shift','Billed shift (h/day)'],
  ['rental','Rental rate ($/day)'],['fuel','Fuel & maintenance ($/h)'],['operator','Operator ($/h)'],['mobilization','Mobilization ($)']
].map(([id,label])=>field(id,label,defaultEquipment[id]));
const calculatorSpecs={
  profit:{
    title:'Profit calculator', description:'Enter a unit selling price, a unit cost and units sold. These are your inputs.',
    fields:[field('price','Unit price ($)'),field('cost','Unit cost ($)'),field('qty','Units sold','',0,1e12,1)],
    get:x=>metrics([['Revenue',usd(x.price*x.qty,2)],['Total cost',usd(x.cost*x.qty,2)],['Profit',usd((x.price-x.cost)*x.qty,2)],['Profit margin',x.price>0?percent((x.price-x.cost)/x.price):'Unavailable']])
  },
  labor:{
    title:'Annual labor cost calculator', description:'Course defaults. Other annual costs include paid leave as assumed in the exercise.',
    fields:[field('hours','Scheduled hours per year',1820),field('absence','Absent hours',96),field('rate','Base wage ($/h)',18),field('extras','Other annual costs ($)',6000),field('salary','Annual salary ($)',85000)],
    get:x=>{const r=labor(x);return r?metrics([['Worked hours',num(r.worked)+' h'],['Adjusted gross pay',usd(r.gross)],['Annual hourly-worker cost',usd(r.annual,2)],['Loaded worked-hour cost',usd(r.loaded,2)+'/h'],['Annual salaried-worker cost',usd(r.salaried,2)]]):null;}
  },
  equipment:{
    title:'Excavation estimate calculator', description:'Course defaults for self-performed excavation. Billable days are rounded up from operating hours. The example includes no separate standby charge.',
    fields:equipmentFields,
    get:x=>{const r=equipment(x);return r?metrics([['Operating hours',num(r.hours)+' h'],['Billed days',num(r.days)],['Equipment cost',usd(r.cost,2)],['Cost per m³',usd(r.unit,2)]]):null;}
  },
  pert:{
    title:'Three-point estimating calculator', description:'Course defaults for data migration effort.',
    fields:[field('o','Optimistic effort (h)',20),field('m','Most likely effort (h)',32),field('p','Pessimistic effort (h)',68),field('rate','Labor rate ($/h)',110)],
    get:x=>{const r=pert(x);return r?metrics([['Weighted effort',num(r.expected)+' h'],['Standard deviation',num(r.deviation)+' h'],['Expected cost',usd(r.cost,2)],['Deviation in cost units',usd(r.spread,2)]]):null;}
  },
  overhead:{
    title:'G&A allocation calculator', description:'Course defaults for the Project Alpha total cost input (TCI) example.',
    fields:[field('pool','Forecast G&A pool ($)',1000000),field('annualDirect','Annual direct cost ($)',6500000),field('annualField','Annual field overhead ($)',1500000),field('direct','Project direct cost ($)',800000),field('field','Project field overhead ($)',200000)],
    get:x=>{const r=overhead(x);return r?metrics([['Forecast G&A rate',percent(r.rate)],['Project TCI',usd(r.projectBase,2)],['Allocated G&A',usd(r.allocation,2)],['Break-even cost',usd(r.total,2)]]):null;}
  },
  emv:{
    title:'Expected monetary value calculator', description:'Course defaults for a supplier price increase.',
    fields:[field('probability','Occurrence probability (%)',40,0,100),field('impact','Impact if it occurs ($)',50000)],
    get:x=>metrics([['If the risk occurs',usd(x.impact)],['Expected monetary value',usd(emv(x.probability/100,x.impact),2)]])
  },
  reserve:{
    title:'Budget and reserve calculator', description:'Course defaults for the ERP case. Change inputs to see how authorized funding responds.',
    fields:[field('base','Base estimate ($)',1000000),field('contingency','Contingency ($)',93000),field('management','Management reserve (% of baseline)',8,0,100)],
    get:x=>{const r=budget(x.base,x.contingency,x.management/100);return metrics([['Cost baseline',usd(r.baseline,2)],['Management reserve',usd(r.management,2)],['Authorized budget',usd(r.authorized,2)]])+waterfall(budgetParts(r));}
  },
  behavior:{
    title:'Fixed, variable and total cost', description:'The plotted default uses the line from the course chart. Move activity within the charted 0–120 hour window.',
    fields:[field('activity','Hours worked',60,0,120),field('fixed','Fixed cost ($)',500),field('slope','Variable cost ($/h)',8.33)],
    get:({activity,fixed,slope})=>{
      const total=fixed+activity*slope;
      return plot({title:'Cost versus hours worked',desc:'Fixed cost is level, variable cost starts at zero, and the mixed line combines the two.',xlabel:'Hours worked',ylabel:'Total cost ($)',xmin:0,xmax:120,ymin:0,ymax:Math.max(1,(fixed+slope*120)*1.08),
        lines:[{tone:'gold',data:[[0,fixed],[120,fixed]]},{tone:'blue',data:[[0,0],[120,slope*120]]},{tone:'teal',data:[[0,fixed],[120,fixed+slope*120]]}],
        points:[{x:activity,y:total,tone:'highlight'}]})
        +legend([['teal','Mixed total'],['gold','Fixed total'],['blue','Variable total']])
        +metrics([['Total cost',usd(total,2)],['Cost per worked hour',activity?usd(total/activity,2):'Unavailable at zero hours']]);
    }
  }
};

const classification = {
  'Compressor package':['A dedicated package can be traced to its work package. Its purchase can provide benefits over more than one accounting year.','Equipment','Direct','Capital for the owner'],
  'Head office':['Rent supports several projects, stays fixed within the rental period and is an administration expense.','Indirect','Fixed','Period','Administration'],
  'Generator and fuel':['A fixed rental charge combines with fuel consumption that varies with operation. Dedicated equipment can be traced to one project.','Semi-variable','Direct if dedicated'],
  'Welding rework':['A failed weld creates an abnormal cost. Controllability depends on who has authority over the work.','Abnormal','Potentially controllable'],
  'Shutdown estimate':['Last year’s actual spending is recorded after the work. Next year’s estimate is prepared in advance.','Historical actual','Predetermined estimate']
};
const probabilityLabels=['Rare','Unlikely','Moderate','Likely','Almost certain'];
const impactLabels=['Negligible','Minor','Moderate','Major','Severe'];
const radioSelect=(name,labels,initial)=>`<label>${name}<select name="${name}">${labels.map((label,i)=>`<option value="${i+1}" ${i+1===initial?'selected':''}>${i+1} · ${label}</option>`).join('')}</select></label>`;
const budgetParts = r => [
  {label:'Base estimate',value:r.base,tone:'blue'},
  {label:'Contingency reserve',value:r.contingency,tone:'teal'},
  {label:'Management reserve',value:r.management,tone:'gold'}
];

function regressionView() {
  return panel('Compare the estimates',`<div data-regression>
    <div class="regression-plot"></div>
    <div class="reg-tools">
      <label><input type="checkbox" name="residuals" checked> Show residuals</label>
      <label>Forecast activity <input type="number" name="forecast" value="3000" min="0" max="1000000000000" step="any"></label>
    </div>
    <p class="reg-forecast" aria-live="polite"></p>
    <div class="reg-metrics" aria-live="polite"></div>
    <details class="data-tools"><summary>Edit data or use CSV</summary>
      <p>Use two nonnegative numeric columns (activity, cost) and 2–500 rows. Imported data stays in your browser.</p>
      <div class="button-row"><button type="button" data-reg="reset">Reset course data</button><button type="button" data-reg="add">Add observation</button><button type="button" data-reg="export">Export CSV</button><label class="upload">Import CSV<input type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" name="csv"></label></div>
      <p class="reg-message" role="status"></p>
      <div class="editable-wrap"><table><thead><tr><th scope="col">Observation</th><th scope="col">Activity</th><th scope="col">Cost ($)</th><th scope="col">Remove</th></tr></thead><tbody></tbody></table></div>
    </details></div>`, 'XYZ Company source observations · overhead cost versus labor hours.');
}

const regressionSession={rows:observations.map(([,x,y])=>[x,y]),source:true,forecast:'3000',residuals:true};

function initRegression(element) {
  let {rows,source}=regressionSession;
  const tbody=element.querySelector('tbody');
  const forecast=element.querySelector('[name="forecast"]');
  const residuals=element.querySelector('[name="residuals"]');
  const message=element.querySelector('.reg-message');
  forecast.value=regressionSession.forecast;
  residuals.checked=regressionSession.residuals;
  function refresh() {
    if (!element.isConnected) return;
    Object.assign(regressionSession,{rows,source,forecast:forecast.value,residuals:residuals.checked});
    const model=fit(rows);
    const plotBox=element.querySelector('.regression-plot');
    const results=element.querySelector('.reg-metrics');
    const forecastText=element.querySelector('.reg-forecast');
    if (!model) {
      plotBox.textContent='Enter at least two complete observations with distinct activity values.';
      forecastText.textContent='';
      results.innerHTML='';
      return;
    }
    const {min,max,predict,slope,intercept,r2,t,highLowSlope,highLowIntercept}=model;
    const highLow=x=>highLowIntercept+highLowSlope*x;
    const bounds=rows.map(([,y])=>y).concat([predict(min),predict(max),highLow(min),highLow(max)]);
    const ymin=Math.min(...bounds),ymax=Math.max(...bounds),pad=Math.max(1,(ymax-ymin)*.12);
    plotBox.innerHTML=plot({title:'Overhead cost regression',desc:'Observations, fitted least-squares line, high–low line and optional residuals.',
      xlabel:source?'Labor hours (h)':'Activity (entered units)',ylabel:'Overhead cost ($)',xmin:min,xmax:max,ymin:ymin-pad,ymax:ymax+pad,
      lines:[{tone:'gold',data:[[min,highLow(min)],[max,highLow(max)]]},{tone:'teal',data:[[min,predict(min)],[max,predict(max)]]}],
      residuals:residuals.checked?rows.map(([x,y])=>[x,y,predict(x)]):[],points:rows.map(([x,y])=>({x,y}))})
      +legend([['blue','Observed'],['teal','Regression'],['gold','High–low'],...(residuals.checked?[['muted','Residuals']]:[])]);
    results.innerHTML=metrics([['Regression slope',usd(slope,2)],['Regression intercept',usd(intercept,2)],['R²',Number.isFinite(r2)?num(r2,3):'Undefined for constant cost'],['Slope t-statistic',num(t)],['High–low slope',usd(highLowSlope,2)],['High–low intercept',usd(highLowIntercept,2)]]);
    const x=forecast.valueAsNumber;
    forecastText.textContent=x>=min&&x<=max
      ?`At ${num(x)} activity units: regression ${usd(predict(x),2)} · high–low ${usd(highLow(x),2)}.`
      :`Enter an activity from ${num(min)} to ${num(max)} to forecast within the observations.`;
    forecastText.textContent+=' If activity extrema are tied, the high–low line uses mean cost at each tied extremum.';
  }
  function renderRows() {
    tbody.innerHTML=rows.map(([x,y],i)=>`<tr><th scope="row">${i+1}</th><td><input type="number" min="0" step="any" aria-label="Activity ${i+1}" data-row="${i}" data-col="0" value="${Number.isFinite(x)?x:''}"></td><td><input type="number" min="0" step="any" aria-label="Cost ${i+1}" data-row="${i}" data-col="1" value="${Number.isFinite(y)?y:''}"></td><td><button type="button" aria-label="Remove observation ${i+1}" data-remove="${i}">×</button></td></tr>`).join('');
    refresh();
  }
  element.addEventListener('input',event=>{
    const {row,col}=event.target.dataset;
    if (row!==undefined) {rows[Number(row)][Number(col)]=event.target.valueAsNumber;source=false;}
    refresh();
  });
  element.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    if (button.dataset.remove!==undefined) {
      rows.splice(Number(button.dataset.remove),1);source=false;renderRows();
      (tbody.querySelector('input')||element.querySelector('[data-reg="add"]')).focus();
    }
    if (button.dataset.reg==='add') {
      if (rows.length>=500) {message.textContent='The table supports up to 500 observations.';return;}
      rows.push([0,0]);source=false;renderRows();tbody.lastElementChild.querySelector('input').focus();
    }
    if (button.dataset.reg==='reset') {
      rows=observations.map(([,x,y])=>[x,y]);source=true;forecast.value=3000;
      message.textContent='Course observations restored.';renderRows();
    }
    if (button.dataset.reg==='export') {
      if (rows.length<2||rows.some(row=>row.some(v=>!Number.isFinite(v)||v<0))) {
        message.textContent='Enter at least two complete, nonnegative rows before exporting.';return;
      }
      const blob=new Blob(['activity,cost\n'+rows.map(row=>row.join(',')).join('\n')],{type:'text/csv'});
      const url=URL.createObjectURL(blob);
      const link=Object.assign(document.createElement('a'),{href:url,download:'cost-command-data.csv'});
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      message.textContent='CSV prepared.';
    }
  });
  element.querySelector('[name="csv"]').addEventListener('change',async event=>{
    const [file]=event.target.files;
    if (!file) return;
    try {
      if (file.size>1000000) throw new Error('Use a CSV smaller than 1 MB.');
      rows=parseCSV(await file.text());
      forecast.value=rows[0][0];source=false;message.textContent=`${rows.length} observations imported.`;renderRows();
    } catch (error) {message.textContent=error.message;}
    event.target.value='';
  });
  renderRows();
}

const bidLegend=[['blue','Quoted work'],['teal','Cleanup allowance'],['gold','Lift allowance']];
const views={
  classification:()=>panel('Trace one cost through the plant',`<div data-classification>
    <div class="button-row">${Object.keys(classification).map((label,i)=>`<button type="button" data-item="${i}" aria-pressed="${i===0}">${label}</button>`).join('')}</div>
    <div class="classification-result" aria-live="polite"></div></div>`,
    'Conceptual refinery examples. Select an item to see how different classifications can describe it.'),
  'high-low':()=>panel('Select by activity',`
    ${plot({title:'Highest and lowest labor-hour observations',desc:'July (1,000 hours) and October (4,000 hours) define the high–low line. September has lower cost than July.',xlabel:'Labor hours (h)',ylabel:'Overhead cost ($)',
      xmin:1000,xmax:4000,ymin:40000,ymax:85000,lines:[{tone:'teal',data:[[1000,55000],[4000,80000]]}],
      points:observations.map(([,x,y])=>({x,y,tone:x===1000||x===4000?'highlight':'observed'}))})}
    ${legend([['teal','Highest and lowest activity'],['blue','Other observations']])}
    ${tables(['Month','Labor hours','Overhead'],observations.map(([m,x,y])=>[m,num(x,0),usd(y)]),[4,7])}`,
    'The highlighted observations are July and October. All ten source observations are shown.'),
  regression:regressionView,
  bids:()=>panel('Compare proposals on the same scope',stacked(bidRows.map(row=>({name:`Subcontractor ${row.label}`,parts:[
    {label:'Quoted work',value:row.quote,tone:'blue'},{label:'Cleanup and disposal',value:row.cleanup,tone:'teal'},{label:'Scissor lift',value:row.lift,tone:'gold'}
  ]})),50000,'Leveled quote amounts')+legend(bidLegend)
   +tables(['Bid','Base quote','Cleanup','Scissor lift','Leveled cost'],bidRows.map(r=>[r.label,usd(r.quote),r.cleanup?usd(r.cleanup):'Included',r.lift?usd(r.lift):'Included',usd(leveled(r))]),[2])),
  productivity:()=>panel('An eight-hour shift, unpacked',`<div data-productivity>
    <label>Productive hours <input type="range" min="6.5" max="7" step=".1" value="6.5" name="worked"></label>
    <div class="shift-labels"><span>Start of shift</span><span>8 hours</span></div>
    <div class="shift-track"><i></i></div>
    <div class="shift-result" aria-live="polite"></div></div>`, 'Move within the course’s 6.5–7.0 productive-hour example.'),
  builder:()=>panel('Cost Builder',`<div data-builder>
    <div class="assembly-figure" aria-hidden="true"><div class="assembly-platform"></div><i></i><i></i><i></i><i></i></div>
    <div class="assembly" aria-label="Cost layers">
      ${['Excavation equipment','Electrical subcontract','Contingency','Overhead & profit'].map((layer,i)=>`<button type="button" aria-pressed="${i===3}" data-stage="${i}"><span>${i+1}</span>${layer}</button>`).join('')}
    </div><div class="builder-output" aria-live="polite"></div></div>`,
    'Choose a stage to see the included cost layers and cumulative bid amount.'),
  matrix:()=>panel('Probability × impact matrix',`<div data-matrix>
    <div class="fields">${radioSelect('Probability',probabilityLabels,4)}${radioSelect('Impact',impactLabels,4)}</div>
    <div class="risk-axis">Cost impact →</div>
    <div class="risk-grid">
      <span aria-hidden="true">P / I</span>${impactLabels.map((_,i)=>`<span>${i+1}</span>`).join('')}
      ${[5,4,3,2,1].map(p=>`<span>${p}</span>${[1,2,3,4,5].map(i=>{const r=riskRating(p,i);return `<button type="button" data-p="${p}" data-i="${i}" aria-label="Probability ${p}, impact ${i}: ${r.score}, ${r.label}" class="${r.tone}">${r.score}</button>`;}).join('')}`).join('')}
    </div><div class="matrix-output" aria-live="polite"></div>
    ${legend(priorities.map(p=>[p.tone,p.label]))}</div>`,
    'Select ratings or choose a cell. Probability rises from bottom to top.'),
  decision:()=>panel('Decision tree · contract premium or price spike',`
    <div class="decision-root">Contract choice</div><div class="decision-branches">
      <div><strong>Fixed-price contract</strong><p>Pay a $40,000 premium up front.</p>${metrics([['Incremental cost','$40,000']])}</div>
      <div><strong>Variable-price contract</strong><p>30% × $150,000 spike + 70% × $0 incremental cost.</p>${metrics([['Expected incremental cost','$45,000']])}</div>
    </div>`, 'The comparison isolates the extra price exposure and assumes equal underlying contract prices.'),
  confidence:()=>panel('Read a cumulative probability curve',`<div data-confidence>
    <label>Budget confidence <select name="confidence"><option value="50">P50</option><option value="80" selected>P80</option><option value="85">P85</option></select></label>
    <div class="confidence-plot"></div><p class="confidence-description" aria-live="polite"></p></div>`, 'Conceptual curve. The horizontal budget scale is schematic.'),
  tornado:()=>panel('Tornado diagram · ERP case',`<div data-tornado>
    <label>Compare effects <select name="sensitivity"><option value="both">Low and high effects</option><option value="low">Low effects</option><option value="high">High effects</option></select></label>
    <div class="tornado-output"></div></div>`, 'Dollar impact on estimated cost from the course’s ±20% input tests.'),
  'risk-register':()=>panel('Step 1 · Quantitative risk register',tables(['ID','Risk event','Probability','Impact','EMV','Listed priority'],risks.map(([id,label,p,impact,priority])=>[id,label,percent(p),usd(impact),usd(emv(p,impact)),priority]))
    +metrics([['Sum of listed impacts',usd(risks.reduce((s,r)=>s+r[3],0))],['Expected combined exposure',usd(caseBudget.contingency)]]), 'The team uses a workshop to identify four known risks. The register retains the case’s listed priorities. The separate matrix example uses a different budget basis.'),
  'case-scenarios':()=>panel('Step 2 · Compare combined scenarios',`<div data-scenarios><div class="button-row">
    ${scenarios.map((s,i)=>`<button type="button" data-case="${i}" aria-pressed="${i===1}">${s.label}</button>`).join('')}</div>
    <div class="scenario-output" aria-live="polite"></div></div>`),
  'case-budget':()=>panel('Step 3 · Fund the exposure',waterfall(budgetParts(caseBudget))
    +metrics([['Approved cost baseline',usd(caseBudget.baseline)],['Authorized budget',usd(caseBudget.authorized)],['Downside funding gap',usd(caseGap)]])
    +'<p>The project manager controls the $93,000 contingency for R1–R4, equal to 9.3% of base cost. Management sets aside $87,440, or 8% of the approved baseline, for surprises such as supplier bankruptcy or a sudden tax change. Executive change control is required to draw it.</p>'
    +'<p>The reserve narrows the gap to the $1,230,000 downside. Subtracting the $1,180,440 authorized budget gives a remaining funding gap of $49,560.</p>')
};

export function renderInstrument(id) {
  const spec=calculatorSpecs[id];
  if (spec) return panel(spec.title,form(spec.fields,id),spec.description);
  return views[id]?.()||'';
}

const calculatorSession=new Map();

export function mountInstruments(root) {
  root.querySelectorAll('form[data-tool]').forEach(element=>{
    const {fields,get}=calculatorSpecs[element.dataset.tool];
    const status=element.querySelector('.calc-status');
    const saved=calculatorSession.get(element.dataset.tool);
    if (saved) for (const [name,value] of saved) element.elements.namedItem(name).value=value;
    const output=element.querySelector('.calc-output');
    function update(){
      const inputs=fields.map(({id})=>element.elements.namedItem(id));
      const valid=inputs.every(el=>el.validity.valid&&Number.isFinite(el.valueAsNumber));
      calculatorSession.set(element.dataset.tool,inputs.map(el=>[el.name,el.value]));
      output.innerHTML=valid?get(Object.fromEntries(inputs.map(el=>[el.name,el.valueAsNumber])))||'':'';
      status.textContent=output.innerHTML?'':inputs.every(el=>el.value==='')?'Enter values to calculate.':'Check the input values and their relationships before calculating.';
    }
    element.addEventListener('submit',e=>e.preventDefault());
    element.addEventListener('input',update);update();
  });
  root.querySelectorAll('[data-regression]').forEach(initRegression);
  root.querySelectorAll('[data-classification]').forEach(el=>{
    const buttons=[...el.querySelectorAll('button')];
    const show=index=>{
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      const [description,...tags]=Object.values(classification)[index];
      el.querySelector('.classification-result').innerHTML=`<p>${esc(description)}</p><div>${tags.map(label=>`<span>${esc(label)}</span>`).join('')}</div>`;
    };
    buttons.forEach((b,i)=>b.onclick=()=>show(i));show(0);
  });
  root.querySelectorAll('[data-productivity]').forEach(el=>{
    const slider=el.querySelector('input');
    const show=()=>{
      const productive=slider.valueAsNumber;
      el.querySelector('i').style.width=`${productive/8*100}%`;
      el.querySelector('.shift-result').innerHTML=metrics([['Productive',num(productive)+' h'],['Non-productive',num(8-productive)+' h'],['Utilization',percent(productive/8)]]);
    };
    slider.oninput=show;show();
  });
  root.querySelectorAll('[data-builder]').forEach(el=>{
    const buttons=[...el.querySelectorAll('button')];
    const directEquipment=equipment(defaultEquipment).cost;
    const sub=leveled(bidRows.at(-1));
    const built=buildCost(directEquipment,sub,.05,.12);
    const parts=[{label:'Excavation equipment',value:directEquipment,tone:'blue'},{label:'Electrical subcontract',value:sub,tone:'teal'},
      {label:'Contingency · 5% of direct cost',value:built.contingency,tone:'gold'},{label:'Overhead and profit · 12% after contingency',value:built.markup,tone:'violet'}];
    function show(index){
      const included=parts.slice(0,index+1);
      el.querySelectorAll('.assembly-figure i').forEach((layer,i)=>layer.classList.toggle('visible',i<=index));
      buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===index));b.classList.toggle('included',i<=index);});
      el.querySelector('.builder-output').innerHTML=waterfall(included)+metrics([['Cumulative cost',usd(included.reduce((s,p)=>s+p.value,0),2)]]);
    }
    buttons.forEach((b,i)=>b.onclick=()=>show(i));show(3);
  });
  root.querySelectorAll('[data-matrix]').forEach(el=>{
    const p=el.querySelector('[name="Probability"]'),i=el.querySelector('[name="Impact"]');
    const cells=[...el.querySelectorAll('.risk-grid button')];
    const show=()=>{
      const r=riskRating(+p.value,+i.value);
      cells.forEach(cell=>cell.setAttribute('aria-pressed',String(cell.dataset.p===p.value&&cell.dataset.i===i.value)));
      el.querySelector('.matrix-output').innerHTML=metrics([['Product',`${p.value} × ${i.value} = ${r.score}`],['Priority',r.label]])+`<p>${esc(r.action)}</p>`;
    };
    cells.forEach(cell=>cell.onclick=()=>{p.value=cell.dataset.p;i.value=cell.dataset.i;show();});
    el.addEventListener('change',show);show();
  });
  root.querySelectorAll('[data-confidence]').forEach(el=>{
    const select=el.querySelector('select');
    const cdf=x=>100/(1+Math.exp(-9*(x-.5)));
    const point=p=>.5+Math.log(p/(100-p))/9;
    function show(){
      const p=+select.value,x=point(p);
      el.querySelector('.confidence-plot').innerHTML=plot({title:'Schematic cumulative cost curve',desc:`P${p} is selected. At that budget, ${p}% of modeled outcomes are at or below its cost.`,xlabel:'Budget (schematic position)',ylabel:'Cumulative probability (%)',xmin:0,xmax:1,ymin:0,ymax:100,xformat:()=>'',yformat:y=>num(y)+'%',
        lines:[{tone:'teal',data:Array.from({length:101},(_,i)=>[i/100,cdf(i/100)])}],
        points:[{x:.5,y:50,tone:'observed'},{x:point(80),y:80,tone:'observed'},{x,y:p,tone:'highlight'}],highlight:[x,p]});
      el.querySelector('.confidence-description').textContent=`At P${p}, ${p}% of modeled outcomes finish at or below that budget. The horizontal distance from P50 to P80 represents a contingency above a P50 base in the course framework.`;
    }
    select.onchange=show;show();
  });
  root.querySelectorAll('[data-tornado]').forEach(el=>{
    const select=el.querySelector('select');
    const order=[...sensitivity].sort((a,b)=>(b.high-b.low)-(a.high-a.low));
    function show(){
      const mode=select.value;
      el.querySelector('.tornado-output').innerHTML=`<div class="tornado">${order.map(row=>`<div><header><strong>${esc(row.label)}</strong><span>${mode==='high'?'':usd(row.low)}${mode==='both'?' to ':''}${mode==='low'?'':'+ '+usd(row.high)}</span></header><div class="tornado-track">
        ${mode!=='high'?`<i class="blue low-side" style="width:${-row.low/2000}%"></i>`:''}
        ${mode!=='low'?`<i class="gold high-side" style="width:${row.high/2000}%"></i>`:''}</div></div>`).join('')}
        <div class="tornado-axis"><span>−$100k</span><span>$0</span><span>+$100k</span></div></div>`;
    }
    select.onchange=show;show();
  });
  root.querySelectorAll('[data-scenarios]').forEach(el=>{
    const buttons=[...el.querySelectorAll('button')];
    function show(index){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
      const rows=scenarios.map((r,i)=>({name:r.label,parts:[{label:r.label,value:r.value,tone:i===index?'teal':'blue'}]}));
      el.querySelector('.scenario-output').innerHTML=stacked(rows,scenarios.at(-1).value,'All three course scenarios')+`<p>${esc(scenarios[index].text)}</p>`;
    }
    buttons.forEach((b,i)=>b.onclick=()=>show(i));show(1);
  });
}
