import { topic, prose, cards, flow, table, note, formula, instrument, worked } from './blocks.js';
import { priorities } from '../scripts/math.js';

export default {
  number: 3, id: 'm3', title: 'Risk & Contingency Assessment',
  hero: ['See the', 'Uncertainty.'], subtitle: 'Turn cost threats into visible exposure, compare scenarios and see what the authorized budget can absorb.',
  alt: 'Industrial decision room with a violet-lit control table and a process equipment hologram',
  scene: 'control-room', callouts: [['Risk matrix','matrix'],['Budget confidence','quantify'],['Reserves','reserves']],
  start: 'identify', feature: 'riskcase', featureLabel: 'Open the integrated case', featureTitle: 'How much budget is enough?',
  featureText: 'Follow the original ERP migration case from the risk register to the authorized budget and the downside funding gap.',
  summary: 'Identify cost risks, rank them and quantify their exposure. Use sensitivity, scenarios and reserve governance to test whether the budget can cover them.',
  topics: [
    topic('identify','Risk identification','Review the estimate line by line for anything that could increase cost. Look for internal and external causes, map how each one reaches the ledger, then record it in the risk register.',
      'Record the assumption, risk event, probability and financial impact before deciding how to fund the exposure.',
      cards('Cost risk map',[
        ['Scope & estimates','Vague deliverables, optimistic assumptions, estimating errors and scope creep can force rework or extra scope.'],
        ['Schedule','Each extra week can add recurring overhead. Delays can also require overtime or trigger penalties.'],
        ['Procurement & supply','Supplier price increases, shortages and shipping bottlenecks affect cost. Check how the contract assigns cost exposure under terms such as cost-plus and fixed price.'],
        ['Resource & labor','Turnover, shortages, wage inflation and reduced productivity affect effort or rates.'],
        ['Macro & finance','Currency, interest rates and taxes can increase delivered costs or financing requirements.'],
        ['Regulation & compliance','New legal mandates, permitting delays, safety standards and environmental fines can change timing and cost.']]),
      cards('Two routes to the ledger',[
        ['Direct impact','Costs tied to deliverables or corrective work, such as rework, scrap, rush freight and subcontract change orders.'],
        ['Indirect impact','Extended rentals, storage, temporary accommodation and project office overhead when the schedule or operating arrangements change.']]),
      flow('Techniques for finding risks',[
        ['Test assumptions','Review estimate assumptions such as vendor quote expiry and people availability.'],
        ['Review historical evidence','Use close-out accounts and lessons learned to detect repeated overruns.'],
        ['Audit contracts and scope','Look for escalation clauses, uncapped liabilities, pass-through costs and unclear obligations.'],
        ['Run a risk workshop','Use a Risk Breakdown Structure (RBS) to guide workshop input from finance, procurement and operations.'],
        ['Use three-point estimates','Ask for optimistic, most likely and pessimistic estimates. A wide spread flags a line item for closer review.']])),
    topic('matrix','Probability & impact','Agree on one 1–5 likelihood scale and one 1–5 impact scale for the whole team. The cost brackets below illustrate percentages of a $500,000 budget. Multiplying the ratings sets the response priority.',
      'A matrix rating prioritizes management attention. Use the dollar exposure methods in the next topic to size funding.',
      formula('Matrix rating','Rating','Probability rating × Impact rating','Multiply the two ordinal integers. The result is dimensionless and ranges from 1 to 25.'),
      instrument('matrix'),
      table('Priority and required response',['Score','Priority','Required response'],
        [...priorities].reverse().map(({ min,max,label,action })=>[`${min}–${max}`,label,action])),
      table('Rating scales · course example on a $500,000 budget',['Level','Probability of occurrence','Cost impact'],[
        ['1','Rare, <10%','Negligible, <1% or <$5,000'],['2','Unlikely, 10–30%','Minor, 1–3% or $5,000–$15,000'],
        ['3','Moderate, 31–50%','Moderate, 3–7% or $15,000–$35,000'],['4','Likely, 51–80%','Major, 7–15% or $35,000–$75,000'],['5','Almost certain, >80%','Severe, >15% or >$75,000']]),
      note('The source brackets share some endpoints and use whole percentages. Agree the rating at boundaries. Scores 7, 13 and 14 cannot occur when two integers from 1 to 5 are multiplied.')),
    topic('quantify','Risk quantification','Quantitative analysis estimates dollar exposure and budget confidence. Use the method that matches the uncertainty you are trying to represent.',
      'EMV is an average of possible costs. A percentile is a funding level associated with a modeled probability.',
      table('Qualitative and quantitative assessment',['Comparison','Qualitative','Quantitative'],[
        ['Goal','Rank and prioritize risks','Estimate dollar exposure, reserves and confidence'],
        ['Outputs','Priority ratings and matrix colors','EMV, dollar ranges and P50/P80 budgets'],
        ['Inputs','Team judgment and approximate thresholds','Past costs, vendor quotes and three-point inputs'],
        ['Where useful','Quick reviews or small budgets','Large projects, tight margins or executive decisions']]),
      formula('Expected monetary value','EMV','p × I','p is the probability as a fraction. I is the dollar impact if the risk occurs.'),
      worked('EMV for discrete events', {context:'Use EMV for events such as a fine, supplier failure or tariff. The actual cost can be zero or the full impact. Sum active risks’ EMVs to estimate average exposure. Several events occurring together can produce a higher cost.', rows:[
        ['Supplier price increase','40% × $50,000','$20,000',true],
        ['Binary loss example','50% × $100,000','$50,000']
      ]}),
      instrument('emv'),
      formula('Three-point weighted cost','E','(O + 4M + P) ÷ 6','Use PERT for uncertainty in a line item. O is the optimistic cost, M the most likely cost and P the pessimistic cost. The technique gives the most likely value the highest weight.'),
      formula('Three-point cost spread','σ','(P − O) ÷ 6','The course uses this estimated standard deviation to indicate how much the line-item cost may vary. Its units match the input costs.'),
      prose('Decision Tree for branching choices','Map sequential decisions and follow each possible path through its probabilities and costs. Compare the expected costs when choosing between alternatives, such as the two contracting options below.'),
      instrument('decision'),
      prose('Monte Carlo simulation','Each run samples costs for uncertain line items using distributions informed by their three-point estimates. It also samples whether discrete risks occur, applying the modeled impact when they do. EMV summarizes the average effect of an event; joint outcomes depend on how the risks are modeled together.',
        'The course describes 1,000 to 10,000+ runs. Their possible project costs form a cumulative curve showing the modeled chance of finishing at or below each budget.',
        'P50 corresponds to 50% of outcomes at or below the budget. P80 or P85 corresponds to 80% or 85%. The course uses the cost difference between P80 and P50 as one way to express contingency above a P50 base.'),
      instrument('confidence'),
      note('The curve shows the method schematically. Budget positions have no dollar scale because the course does not specify a full set of distributions and dependencies.')),
    topic('reserves','Contingency & management reserve','The two reserves cover different exposures and sit at different levels of budget authority. Contingency funds identified risks; management reserve funds unforeseen shocks under change control.',
      'Contingency sits inside the cost baseline. Management reserve sits above the baseline within the authorized budget.',
      table('Reserve governance',['Attribute','Contingency','Management reserve'],[
        ['Risk covered','Identified or known unknowns','Unforeseen events or major approved scope changes'],
        ['Calculation','EMV sums, three-point estimates or percentile gap','Set by leadership based on risk tolerance. The course cites 5–15% of the baseline as a general example, with 5–10% for standard work and 10–15%+ for novel or complex work.'],
        ['Budget position','Inside cost baseline','Outside baseline, inside total budget'],
        ['Control','Project manager draws for logged risks','Sponsor or steering committee approves formal transfer into the baseline'],
        ['Examples','A flagged supplier increase, weather delay or minor rework','Unexpected regulatory ban, unprecedented supply failure or newly discovered scope gap']]),
      formula('Budget layers','Authorized budget','(Base estimate + Contingency) + Management reserve','The base estimate is the cost of planned work under normal conditions. Adding contingency gives the cost baseline used to assess project performance. The authorized budget adds management reserve and sets the approved funding ceiling.'),
      instrument('reserve'),
      flow('Access management reserve',[
        ['Identify the need','An unforeseen event or a major approved scope change can require funding above the baseline. Leadership sets the reserve because specific unknown events cannot be estimated individually in advance.'],
        ['Submit a formal change request','The project manager presents the change and funding need to the sponsor or steering committee.'],
        ['Transfer after approval','Once approved, move the authorized amount from management reserve into the cost baseline.']]),
      worked('Course example · hardware tariff', {context:'If the tariff occurs, the project manager can draw against available contingency for the logged risk without executive approval. Release unused contingency as exposure expires.', rows:[
        ['Expected exposure','40% × $50,000','$20,000'],
        ['Funds needed if the tariff occurs','','$50,000',true]
      ]})),
    topic('maturity','Contingency & estimate maturity','Combine explicit risk estimates with engineering maturity. Early estimates commonly carry more uncertainty than estimates supported by defined scope and firm quotes.',
      'Keep the base estimate free of hidden buffers, then manage the approved buffer as risks expire.',
      prose('Set contingency for the project','A flat 10% can leave a complex project underfunded and add unnecessary reserve to a simple one. Use quantified risk and estimate maturity. The course cites AACE as an example when discussing estimate classes.'),
      table('Stage-gate ranges illustrated in the course',['Stage','Scope defined','Estimate basis','Illustrative contingency'],[
        ['Concept / feasibility (Class 5)','0–2%','Rough order of magnitude','30–50%+'],
        ['Preliminary / design (Class 3)','10–40%','Budget authorization','15–30%'],
        ['Detailed / pre-execution (Class 2)','30–75%','Control estimate','10–15%'],
        ['Final / bid ready (Class 1)','65–100%','Firm vendor quotes','5–10%']]),
      flow('Four rules for managing contingency',[
        ['Audit hidden padding','Ask package leads for their most likely estimate. Check whether it already includes buffers before funding the same risk separately.'],
        ['Control scope changes','Use formal change requests for scope additions. Reserve contingency for uncertainty in approved scope.'],
        ['Release as risk expires','Tie reserve portions to milestones. When a risky phase ends without incident, release unused funds and track any execution variance separately.'],
        ['Model FX and inflation','Estimate currency and local inflation explicitly for imported goods, foreign contractors or multi-year projects. Keep the assumptions visible in the estimate.']])),
    topic('scenario','Sensitivity & scenarios','Sensitivity changes one input while holding the rest constant. Scenario analysis combines several changes into a plausible future and tests its effect on the budget.',
      'Use sensitivity to find where mitigation matters. Use combined scenarios to test how much financial protection is available.',
      prose('One variable at a time','The source tests a ±15% input swing. Use the largest effects to select the top three to five drivers. In this example, consider fixing the steel price or using a three-point estimate for that cost.',
        'A tornado ranks inputs by the span between their low and high effects. The full two-sided data below comes from the separate ERP case at a ±20% input test.'),
      worked('Cost increase at +15%', {rows:[
        ['Steel price','','$120,000'],
        ['Software licensing','','$4,000']
      ]}),
      instrument('tornado'),
      prose('Combine linked events','A supply delay can cause overtime, urgent shipping and extra exposure to currency changes at the same time. Use sensitivity first to find the drivers with the biggest effects, then combine related events into plausible scenarios before sizing reserves.'),
      cards('Combine events into scenarios',[
        ['Upside','Favorable delivery, stable exchange rates or no rework.'],
        ['Base','Normal execution plus average EMV realizations in the case.'],
        ['Downside','The course combines a two-month permit delay, 20% currency devaluation and a key contractor default.']]),
      cards('Use the downside to make a funding decision',[
        ['Moderate downside','Compare the moderate downside budget with the expected case to test whether contingency can cover the additional exposure.'],
        ['Severe downside','Use the stress case to help leadership size management reserve or decide whether the residual exposure makes the project too risky to approve.']]),
      table('Risk assessment workflow',['Step','Tool','Decision question','Output'],[
        ['Identify','Risk register and breakdown structure','What could go wrong?','Risk events and assumptions'],
        ['Prioritize','Probability × impact matrix','Which risks need urgent action?','Priority-ranked risk list'],
        ['Stress-test','Sensitivity analysis','Which individual inputs move cost most?','Tornado chart of cost drivers'],
        ['Combine','Scenario analysis','What if risks occur together?','Best, expected and downside budgets'],
        ['Fund','Quantification and reserves','How much budget protection is needed?','Contingency for the project manager and management reserve under leadership control']])),
    topic('riskcase','Integrated risk case study','The course examines a $1,000,000 enterprise ERP and cloud migration at detailed pre-execution, with some vendor quotes locked. The base covers planned hardware, licenses and internal and external labor.',
      'Compare authorized funding to the downside as well as the expected exposure. In this case, the shortfall against the downside is $49,560.',
      instrument('risk-register'),
      table('Step 2 · Stress-test at a ±20% input swing',['Input','Lower cost impact','Higher cost impact'],[
        ['Consultant rates','−$35,000','+$55,000'],
        ['Imported hardware FX','−$15,000','+$90,000'],
        ['Software licensing','−$5,000','+$5,000']]),
      note('The team prioritizes a fixed-price hardware quote.'),
      instrument('case-scenarios'),
      instrument('case-budget'),
      worked('Step 4 · Reserve movement',
        {title:'Month 2 · R1 triggers',context:'The project manager can draw for the logged FX risk without executive approval.',rows:[
          ['Contingency after the FX draw','$93,000 − $40,000','$53,000']
        ]},
        {title:'Month 4 · R2 closes',context:'The migration finishes without rework. The unused allocation for R2 returns to the company.',rows:[
          ['Contingency after the release','$53,000 − $30,000','$23,000']
        ]},
        {title:'Month 5 · Regulatory change',context:'A new data-localization law requires a local server. The project manager submits a formal request for management reserve.',rows:[
          ['Management reserve after transfer, if approved','$87,440 − $65,000','$22,440']
        ]}))
  ]
};
