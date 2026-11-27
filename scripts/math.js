export const observations = [
  ['March',2000,50000], ['April',3000,70000], ['May',1500,55000], ['June',3500,65000],
  ['July',1000,55000], ['August',2000,65000], ['September',1500,45000], ['October',4000,80000],
  ['November',2500,55000], ['December',2500,60000]
];

export const risks = [
  ['R1','Procurement · FX or price spike on imported servers and network hardware',.40,90000,'Critical'],
  ['R2','Technical / labor · Data migration rework and consultant overtime',.50,60000,'Critical'],
  ['R3','Schedule · Legacy integration delay adds two months of cloud and project management costs',.25,80000,'High'],
  ['R4','Regulatory · Cybersecurity audit compliance additions',.20,35000,'Medium']
];
export const sensitivity = [
  { label:'Imported hardware FX', low:-15000, high:90000 },
  { label:'Consultant hourly rates', low:-35000, high:55000 },
  { label:'Software licensing', low:-5000, high:5000 }
];
export const scenarios = [
  { label:'Best case', value:970000, text:'Clean migration finishes early and no risks trigger.' },
  { label:'Base case', value:1093000, text:'The base estimate plus the $93,000 expected exposure.' },
  { label:'Downside', value:1230000, text:'R1, R2 and R3 occur together, adding $230,000 to the base estimate.' }
];

const sum = values => values.reduce((total,value)=>total+value,0);
export const emv = (probability, impact) => probability * impact;
export function budget(base, contingency, rate) {
  const baseline = base + contingency;
  const management = baseline * rate;
  return {base, contingency, baseline, management, authorized:baseline + management};
}
export const caseBudget = budget(1000000,sum(risks.map(([, ,p,impact])=>emv(p,impact))),.08);
export const caseGap = scenarios.at(-1).value - caseBudget.authorized;

export const excavationExample={qty:3000,production:60,shift:8,rental:400,fuel:25,operator:35,mobilization:600};

export function equipment({qty,production,shift,rental,fuel,operator,mobilization}) {
  if (!(qty > 0 && production > 0 && shift > 0)) return null;
  const hours=qty/production;
  const days=Math.ceil(hours/shift);
  const cost=days*rental + hours*(fuel+operator) + mobilization;
  return {hours,days,cost,unit:cost/qty};
}

export const bidRows = [
  {label:'A',quote:42000,cleanup:2500,lift:1800},
  {label:'B',quote:44500,cleanup:0,lift:1800},
  {label:'C',quote:45800,cleanup:0,lift:0}
];
export const leveled = ({quote,cleanup,lift}) => quote + cleanup + lift;
export function buildCost(equipmentCost, sub, contingencyRate, markupRate) {
  const direct=equipmentCost+sub;
  const contingency=direct*contingencyRate;
  const markup=(direct+contingency)*markupRate;
  return {direct,contingency,markup,total:direct+contingency+markup};
}
export function labor({hours,absence,rate,extras,salary}) {
  const worked=hours-absence;
  if (worked<=0) return null;
  const gross=worked*rate;
  return {worked,gross,annual:gross+extras,loaded:(gross+extras)/worked,salaried:salary+extras};
}
export function pert({o,m,p,rate}) {
  if (!(o<=m && m<=p)) return null;
  const expected=(o+4*m+p)/6;
  const deviation=(p-o)/6;
  return {expected,deviation,cost:expected*rate,spread:deviation*rate};
}
export function overhead({pool,annualDirect,annualField,direct,field}) {
  const annualBase=annualDirect+annualField;
  if (annualBase<=0) return null;
  const rate=pool/annualBase;
  const projectBase=direct+field;
  return {rate,projectBase,allocation:projectBase*rate,total:projectBase*(1+rate)};
}
export const priorities = [
  { min:15, max:25, label:'Critical', tone:'critical', action:'Prepare an immediate mitigation plan, assign an executive owner and track weekly.' },
  { min:8, max:12, label:'High / Medium', tone:'moderate', action:'Develop a contingency plan, monitor monthly and allocate funds in contingency reserve.' },
  { min:1, max:6, label:'Low', tone:'low', action:'Accept the risk, keep it on the watchlist and review if project scope changes.' }
];
export function riskRating(p,i) {
  if (![p,i].every(n=>Number.isInteger(n)&&n>=1&&n<=5)) return null;
  const score=p*i;
  return {score,...priorities.find(({min,max})=>score>=min&&score<=max)};
}
const mean = xs => sum(xs)/xs.length;
export function fit(rows) {
  if (rows.length < 2 || rows.some(r=>r.length!==2 || r.some(v=>!Number.isFinite(v) || v<0))) return null;
  const xs=rows.map(([x])=>x);
  const ys=rows.map(([,y])=>y);
  const [min,max]=[Math.min(...xs),Math.max(...xs)];
  if (min===max) return null;
  const mx=mean(xs);
  const my=mean(ys);
  const xx=sum(xs.map(x=>(x-mx)**2));
  const yy=sum(ys.map(y=>(y-my)**2));
  const xy=sum(rows.map(([x,y])=>(x-mx)*(y-my)));
  const slope=xy/xx;
  const intercept=my-slope*mx;
  const predict=x=>intercept+slope*x;
  const sse=sum(rows.map(([x,y])=>(y-predict(x))**2));
  const stdError=rows.length>2?Math.sqrt(sse/(rows.length-2)/xx):NaN;
  const low=mean(rows.filter(([x])=>x===min).map(([,y])=>y));
  const high=mean(rows.filter(([x])=>x===max).map(([,y])=>y));
  const highLowSlope=(high-low)/(max-min);
  const highLowIntercept=low-highLowSlope*min;
  if (![slope,intercept,sse,highLowSlope,highLowIntercept].every(Number.isFinite)) return null;
  return {slope,intercept,r2:yy?Math.max(0,1-sse/yy):NaN,t:stdError>1e-12?slope/stdError:NaN,
    min,max,highLowSlope,highLowIntercept,predict};
}

export function parseCSV(text) {
  const lines=text.trim().replace(/^\uFEFF/,'').split(/\r?\n/);
  const rows=[];
  for (const [index,line] of lines.entries()) {
    const cells=line.split(/[,;\t]/).map(cell=>cell.trim().replace(/^"(.*)"$/,'$1'));
    if (index===0 && cells.length===2 && cells.every(cell=>/^[A-Za-z][\w\s/$()%-]*$/.test(cell))) continue;
    if (cells.length!==2||cells.some(cell=>!cell||!Number.isFinite(Number(cell))||Number(cell)<0)) {
      throw new Error(`Row ${index+1} needs two nonnegative numbers without thousands separators.`);
    }
    rows.push(cells.map(Number));
  }
  if (rows.length<2||rows.length>500) throw new Error('Use 2–500 observations.');
  return rows;
}
