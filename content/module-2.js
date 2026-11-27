import { topic, prose, cards, flow, table, note, formula, instrument, worked } from './blocks.js';

export default {
  number: 2, id: 'm2', title: 'Cost Estimating',
  hero: ['Build the', 'Cost.'], subtitle: 'Turn quantities, time and resources into an estimate you can explain, check and defend.',
  alt: 'Isometric industrial construction site with a tower crane, pipe fabrication, excavator and material staging',
  scene: 'construction', callouts: [['Labor','labor'],['Equipment','equipment'],['Project support','support']],
  start: 'labor', feature: 'cost-builder', featureLabel: 'Open Cost Builder', featureTitle: 'From quantities to a bid.',
  featureText: 'Rebuild the course excavation and electrical tender, one cost layer at a time. Watch where contingency and markup enter.',
  summary: 'Estimate labor, equipment and subcontracted work. Factor in utilization and shared overhead, then see how scope maturity changes the uncertainty of the estimate.',
  topicGroups: [
    { title:'Direct cost estimating', from:'labor' },
    { title:'Indirect cost estimating', from:'overhead' }
  ],
  topics: [
    topic('labor','Labor cost estimation','Labor cost is the full cost of employing people. It includes wages, salary, benefits, payroll tax, bonuses, commissions and other employment costs.',
      'Separate scheduled hours, worked hours and the costs of paid leave so the same item enters the estimate once.',
      cards('Two independent distinctions', [
        ['Direct labor','Wages and benefits for staff producing the deliverable or providing the service, such as assembly workers or electricians. Tracing their cost to a job or product helps assess its profitability.'],
        ['Indirect labor','Shared administration, payroll, HR, IT and maintenance support. Their cost is harder to trace to a single output.'],
        ['Fixed labor','A salary or long-term commitment can stay steady as production changes within the example’s conditions.'],
        ['Variable labor','Hourly or temporary labor moves with hours worked. Overtime and related payroll contributions can rise in peak periods.']]),
      note('Automotive example: the factory pays the same committed salaries at zero or 10,000 units under the example’s conditions. Temporary staffing, hourly work and overtime respond to production demand.'),
      worked('Course example · hourly and salaried employees',
        {title:'Hourly employee', rows:[
          ['Scheduled hours','35 h/week × 52 weeks','1,820 h'],
          ['Scheduled gross pay','1,820 h × $18/h','$32,760'],
          ['Absence','12 days × 8 h/day','96 h'],
          ['Hours worked','1,820 h − 96 h','1,724 h'],
          ['Pay for hours worked','1,724 h × $18/h','$31,032'],
          ['Annual labor cost','$31,032 + $6,000','$37,032',true],
          ['Loaded hourly rate','$37,032 ÷ 1,724 h','$21.48/h',true]
        ]},
        {title:'Salaried employee', context:'The example assumes an exempt employee on a fixed annual salary. The add-on in both cases covers taxes, training and paid time off.', rows:[
          ['Fixed annual salary','','$85,000'],
          ['Annual labor cost','$85,000 + $6,000','$91,000',true]
        ]}),
      formula('Loaded labor rate','Rate','Annual labor cost ÷ Annual worked hours','Annual labor cost is in dollars. Worked hours are the denominator, and the rate is in dollars per worked hour.'),
      instrument('labor'),
      cards('What goes into labor cost',[
        ['Pay and employer charges','Wages, salaries, bonuses, commissions and payroll taxes such as social security contributions.'],
        ['Leave and benefits','Include vacation, sick and personal leave, insurance and retirement benefits. Optional perks can include meals or commuting support. Use historical absence data. The example includes paid leave in the annual add-ons.'],
        ['Training and development','Include training programs, mentorship, tuition or other professional development costs covered by the employer.']]),
      formula('Labor share of sales','Share (%)','100 × Labor cost ÷ Sales','Use the same period and currency throughout. This ratio helps set competitive prices and assess margins.'),
      formula('Labor share of operating costs','Share (%)','100 × Labor cost ÷ Operating costs','Use this share to plan the budget, track cost and spot opportunities to improve efficiency.'),
      cards('Three ways to manage labor cost',[
        ['Diagnose chronic absence','Check whether absence stems from health, family needs or job satisfaction. Match the response to the cause, from flexible arrangements where appropriate to improving workplace culture.'],
        ['Use remote or hybrid work where practical','Reduced demand for office space can lower rent, utilities, supplies and upkeep. Flexibility may also improve retention and lower recruitment costs.'],
        ['Use workforce analytics','Study workloads, schedules and output to improve staffing and productivity. Use reliable cost projections to plan hiring and growth.']])),
    topic('equipment','Equipment cost estimation','Equipment is a direct cost of the job that uses it. Start with the work quantity and the machine’s achievable production rate. Use the resulting duration to price the work at the applicable hourly or daily rate.',
      'Round billed rental shifts up where the course assumes full shifts. Use operating hours for fuel and operator charges.',
      table('Ownership and rental',['Cost','Rental or lease','Owned'],[
        ['Fixed and acquisition','Rental or lease fees, mobilization and demobilization, damage waivers','Depreciation (purchase less salvage), financing interest, taxes and insurance'],
        ['Operating and variable','Fuel, lubricants and routine daily maintenance','Fuel, tires and wear parts, major repairs and shop or storage overhead']]),
      formula('Operating duration','Hours','Work quantity ÷ Production rate','For excavation, divide m³ by m³/h to obtain operating hours.'),
      formula('Rate-based equipment charge','Charge','Billable duration × Unit rate','Use hours for a rate in dollars per hour, or billable days for a rate in dollars per day. Add any separately priced charges, such as mobilization and demobilization.'),
      flow('Estimate and track equipment time',[
        ['Calculate a realistic production rate','Adjust the manufacturer’s maximum output for the weather, terrain and operator efficiency expected on site. The course illustrates 45–50 productive minutes in a clock hour. The excavation example already builds 50 productive minutes into its 60 m³/h rate.'],
        ['Include idle and standby time','Check for periods when the equipment stays on site between work phases. Output stops during standby, but fixed ownership charges or rental fees can continue. Allow for that time when estimating the equipment charge.'],
        ['Track actual hours with time cards','Record the equipment’s actual hours against the specific job cost code. This keeps the cost with the work package and gives you actual hours to compare with the estimate.']]),
      table('Course example · rented hydraulic excavator',['Input','Estimate basis'],[
        ['Work quantity','3,000 m³ of soil'],['Adjusted production rate','60 m³/h, allowing for a 50-minute productive hour'],
        ['Rental rate','$400 per eight-hour day, with partial days billed as full days'],
        ['Fuel and maintenance','$25 per operating hour'],['Operator wage including burden','$35 per operating hour'],
        ['Mobilization and demobilization','$600 flat charge for delivery and pickup']]),
      worked('Course example · 3,000 m³ excavation', {rows:[
        ['Operating hours','3,000 m³ ÷ 60 m³/h','50 h'],
        ['Calculated duration','50 h ÷ 8 h/day','6.25 days'],
        ['Billed days after rounding up','','7 days'],
        ['Equipment rental','7 days × $400/day','$2,800'],
        ['Fuel and maintenance','50 h × $25/h','$1,250'],
        ['Operator','50 h × $35/h','$1,750'],
        ['Mobilization and demobilization','','$600'],
        ['Total equipment cost','$2,800 + $1,250 + $1,750 + $600','$6,400',true],
        ['Cost per cubic meter','$6,400 ÷ 3,000 m³','$2.13/m³',true]
      ]}),
      instrument('equipment')),
    topic('bid-leveling','Subcontractor cost estimation','Subcontract packages can account for a large share of construction cost. Define the scope and seek competitive quotes before leveling prices and allowing for subcontract-specific risks.',
      'An inclusive quote can have the highest sticker price and the lowest comparable total.',
      flow('From scope definition to a checked subcontract estimate',[
        ['Define work packages','Use a Work Breakdown Structure (WBS) or Bill of Quantities (BOQ) to break down the scope. Identify what your own team will do and what each subcontracted trade must deliver.'],
        ['Issue a clear tender package','Give bidders the same drawings, specifications, schedule and uniform pricing sheet. The course recommends inviting 3–5 qualified subcontractors per trade to support competitive bidding.'],
        ['Level the bids','Compare quotes side by side for scope gaps, assumptions and exclusions such as hoisting, cleanup, permits or temporary power. Add an allowance where the quote leaves that item for you to provide. This puts each bid on a common scope.'],
        ['Check market reasonableness','Before award, compare the leveled quotes with historical unit rates or a quick estimate of what it would cost to perform the work in-house. This checks whether the comparable price is reasonable.'],
        ['Allow for subcontract risks','Review potential change orders, bonding requirements and subcontractor default. Include a risk allowance where needed. This allowance covers uncertainty. Bid-leveling allowances cover identifiable gaps in the quoted scope.']]),
      instrument('bids'),
      worked('Selection for the course example', {context:'Bid C includes cleanup and scissor lift rental in its quoted price.', rows:[
        ['Leveled bid A','$42,000 + $2,500 + $1,800','$46,300'],
        ['Leveled bid B','$44,500 + $1,800','$46,300'],
        ['Leveled bid C','','$45,800',true],
        ['Saving vs. bid A or B','$46,300 − $45,800','$500']
      ]})),
    topic('cost-builder','Final bid & Cost Builder','Bring equipment, the selected subcontract price, direct materials and in-house labor into the bid estimate. The course then applies general conditions, contingency and markup to arrive at the client price.',
      'Identify which costs belong in each layer and write down the base for every percentage. In the worked example, the overhead-and-profit markup is applied after contingency.',
      instrument('builder'),
      flow('Rolling into the final bid',[
        ['Assemble direct job costs','Add estimated equipment costs, the selected leveled subcontract cost, and any direct materials and in-house labor required for the scope.'],
        ['Add indirect costs (general conditions)','Allow for shared site costs such as site supervision, temporary utilities, permits and insurance. Include them where they apply to the bid.'],
        ['Add contingency','Set aside a buffer for unforeseen site conditions. The course illustrates 5–10% depending on design completeness. The worked example uses 5% of direct costs.'],
        ['Apply markup (overhead and profit)','Apply the chosen markup consistently to its stated cost base to establish the selling price. In the worked example the base is the direct subtotal plus contingency.']]),
      note('The worked example includes excavation equipment (including the operator) and the selected electrical subcontract. It gives no separate amounts for materials, other in-house labor or general conditions.'),
      formula('Client bid price','Bid','Direct subtotal + Contingency + Markup','The contingency rate applies to direct costs. The markup applies to the subtotal after contingency.'),
      worked('Client bid price in the worked example', {rows:[
        ['Direct subtotal','$6,400 + $45,800','$52,200'],
        ['Contingency','$52,200 × 5%','$2,610'],
        ['Subtotal after contingency','$52,200 + $2,610','$54,810'],
        ['Overhead and profit','$54,810 × 12%','$6,577.20'],
        ['Final bid','$54,810 + $6,577.20','$61,387.20',true]
      ]})),
    topic('resources','Resource-based estimating','Build the estimate from the people, equipment, materials and schedules needed for specific tasks. Convert allocations to hours or quantities and price each at its applicable rate.',
      'Method choice depends on scope maturity, usable historical data and uncertainty.',
      flow('Build a resource estimate',[
        ['Map tasks to resources','Define the required people, skill mix, equipment and materials for each package.'],
        ['Assign capacity, rates and schedules','Use calendars, allocation and availability to derive hours or units.'],
        ['Add policy-required costs','Apply rates and include approved non-labor costs or buffers.'],
        ['Review constraints','Check experience, availability and over-allocation. Document the assumptions.']]),
      table('Choose a method by project conditions',['Method','When it fits','What it uses'],[
        ['Bottom-up','Scope and tasks are clearly defined','Price the roles and resources for each task and add the estimates.'],
        ['Analogous','Early planning with a comparable project','Start from a historical project and adjust for known differences.'],
        ['Parametric','Early planning with a reliable measured rate','Multiply a driver such as the number of pages by a rate based on past performance.'],
        ['Expert judgment and three-point estimating (PERT)','High uncertainty or technical risk','Ask experienced leads for optimistic, most likely and pessimistic values.']]),
      worked('Course examples · website redesign',
        {title:'Bottom-up', rows:[
          ['Senior designer','24 h × $90/h','$2,160'],
          ['Web developer','40 h × $80/h','$3,200'],
          ['QA specialist','10 h × $65/h','$650'],
          ['Total effort','24 h + 40 h + 10 h','74 h'],
          ['Total estimate','$2,160 + $3,200 + $650','$6,010',true]
        ]},
        {title:'Analogous', context:'Use a junior developer’s work on a comparable five-page site as the baseline.', rows:[
          ['Historical effort','','60 h'],
          ['Extra effort for custom animations','','20%'],
          ['Adjusted effort','60 h × 1.20','72 h'],
          ['Estimated cost','72 h × $70/h','$5,040',true]
        ]},
        {title:'Parametric', context:'Use the historical build-and-test time per custom page.', rows:[
          ['Estimated effort','6 pages × 14 h/page','84 h'],
          ['Estimated cost','84 h × $80/h','$6,720',true]
        ]},
        {title:'Three-point (PERT)', context:'Estimate a database engineer’s time to migrate customer records.', rows:[
          ['Optimistic · clean data','','20 h'],
          ['Most likely · minor format cleanup','','32 h'],
          ['Pessimistic · manual repairs to legacy tables','','68 h'],
          ['Expected effort','(20 + 4 × 32 + 68) h ÷ 6','36 h'],
          ['Effort standard deviation','(68 − 20) h ÷ 6','8 h'],
          ['Expected cost','36 h × $110/h','$3,960',true],
          ['Cost spread · one standard deviation','8 h × $110/h','±$880']
        ]}),
      formula('PERT weighted effort','E','(O + 4M + P) ÷ 6','O, M and P are the optimistic, most likely and pessimistic estimates in hours.'),
      formula('PERT standard deviation','σ','(P − O) ÷ 6','The spread in the worked example is one estimated standard deviation around expected cost. Estimating the probability within that range requires a distribution assumption.'),
      instrument('pert')),
    topic('productivity','Productivity & efficiency','You pay a crew for the whole shift. Part of that shift goes into breaks, briefings, moving between work areas or waiting for materials. The estimate needs enough paid time to deliver the hours of actual work the job requires.',
      'Estimate the direct work hours first. Then adjust them for the share of paid time the crew spends on direct work. Record what the adjustment covers in the Basis of Estimate.',
      worked('Start with an eight-hour shift', {context:'In this example, one hour goes to breaks and site delays.', rows:[
        ['Paid shift','','8 h'],
        ['Time away from direct work','','1 h'],
        ['Time available for direct work','8 h − 1 h','7 h'],
        ['Efficiency factor','7 h ÷ 8 h','0.875 (87.5%)',true]
      ]}),
      cards('What each term means',[
        ['Productivity','How much the crew produces for the time put in, such as cubic meters of concrete placed per labor hour.'],
        ['Base hours','How many hours of direct work the job needs at the planned productivity rate. Divide the work quantity by output per productive hour.'],
        ['Efficiency factor','The share of paid time spent on direct work, also called utilization. In this example, every paid hour delivers 0.875 hours of direct work.']]),
      prose('Why divide by efficiency?','Multiplying paid hours by the efficiency factor tells you how many hours of direct work you get. When you start with the direct work hours the job needs, divide to work backward to the paid hours you must budget.'),
      formula('Adjusted paid hours','Paid hours','Base hours ÷ Efficiency factor','Enter efficiency as a decimal between zero and one, including one for 100% efficiency.'),
      worked('Worked example · a job that needs 14 hours of direct work', {context:'Use the same shift efficiency. The result is two paid eight-hour shifts at seven productive hours each.', rows:[
        ['Base hours','','14 h'],
        ['Efficiency factor','','0.875'],
        ['Paid hours to budget','14 h ÷ 0.875','16 h',true]
      ]}),
      instrument('productivity'),
      prose('Adjust for the job conditions','Before award, site details and the final design may still be incomplete. Start from a standard crew rate based on comparable jobs. The course illustrates 6.5–7.0 productive hours out of eight paid hours, or about 81–88% utilization.'),
      table('Source adjustment examples',['Factor','Impact described in the course'],[
        ['Learning curve','Repetition can improve the rate after an initially slower period.'],
        ['Overtime & fatigue','5–25% loss on extended hours. The example describes diminishing returns after 2–3 weeks at 50–60+ hours per week.'],
        ['Site & weather','5–20% penalty across examples such as extreme temperatures, high altitude, occupied facilities and remote logistics.'],
        ['Congestion','10–30% penalty when trades compete for restricted space.'],
        ['Shift work','5–15% penalty in examples of night or split shifts with less supervision or greater fatigue.']]),
      flow('Document the productivity assumptions',[
        ['Start with a historical crew rate','Use actual performance on comparable work as the standard crew rate. In pre-award, adjust it for expected site and design conditions that differ from that baseline.'],
        ['Locate nonproductive time','State whether toolbox talks, PPE and clearance time are built into the labor rate or included through the efficiency factor. This defines the direct working time, or wrench time, assumed in the estimate. Before adjusting, check which time losses the historical rate already includes.'],
        ['Count an effect once','If the productivity allowance already covers a weather impact, adding contingency for that same impact duplicates it.'],
        ['Record the Basis of Estimate','Write down the exact formula and the assumptions behind the rate and factor so reviewers and post-award project controls can reconstruct the estimate.']]),
      note('The course’s ranges illustrate adjustments. The printed learning-curve percentage is ambiguous, so the example here describes the effect qualitatively.')),
    topic('overhead','Overhead & corporate costs','Overhead allocation distributes shared costs using a forecast pool and a causal allocation base. Keep project field overhead separate from organization-wide general and administrative costs.',
      'Use the same base for the forecast rate and the project allocation. Remove direct charges from the pool before allocating.',
      flow('Allocation from pool to proposal',[
        ['Pool costs','Group fringe benefits, field or facilities overhead, and general and administrative (G&A) costs.'],
        ['Choose the base','Use total direct costs, direct labor hours or costs, or Total Cost Input (TCI) as justified. TCI includes direct and project-level indirect costs.'],
        ['Set a forecast rate','Divide the anticipated annual cost pool by the total expected allocation base across the organization for that same period.'],
        ['Apply the rate','Multiply the project’s applicable base by the rate.']]),
      table('Three pools of shared costs',['Pool','Typical contents'],[
        ['Fringe benefits','Employer payroll taxes, health insurance, paid time off and retirement contributions.'],
        ['Field, facilities or engineering overhead','Project supervision, facility rent and utilities, IT infrastructure and equipment depreciation.'],
        ['General and administrative (G&A)','Executive pay, corporate accounting, legal, HR and business development.']]),
      cards('What goes into corporate G&A',[
        ['Executive management','Salaries, bonuses and benefits for company leadership.'],
        ['Central support','HR, accounting, finance, payroll, legal, IT and corporate marketing.'],
        ['Headquarters facilities','Rent, utilities, property taxes, insurance and office maintenance.'],
        ['Governance and compliance','External audits, corporate licensing, general liability insurance and regulatory fees.']]),
      table('Choose a consistent allocation base',['Base','What it measures'],[
        ['Total Direct Costs (TDC)','Direct labor, materials and subcontracts in the course example.'],
        ['Direct labor hours or cost','Labor effort or expenditure, often used in consulting, engineering and service work.'],
        ['Total Cost Input (TCI)','Direct costs plus project-level indirect costs, such as field overhead.']]),
      formula('Predetermined overhead rate','Rate','Forecast cost pool ÷ Forecast base','A dollar base yields a ratio, expressed as a percentage by multiplying by 100. An hours base yields dollars per hour.'),
      formula('Overhead allocated to the project','Overhead','Project allocation base × Rate','Use the same kind of base at project and organization level. Multiply a dollar base by the rate as a decimal, or an hours base by the dollars-per-hour rate.'),
      table('Course example · annual G&A',['Pool component','Forecast'],[
        ['Executive and management salaries','$450,000'],['Central HR, accounting, legal and IT','$300,000'],['HQ rent, utilities and insurance','$180,000'],['Audits, licensing and marketing','$70,000'],['G&A pool','$1,000,000']]),
      worked('Project Alpha', {context:'Add direct costs and field overhead to get total cost input (TCI). The break-even estimate includes corporate G&A before profit.', rows:[
        ['Forecast annual TCI','$6,500,000 + $1,500,000','$8,000,000'],
        ['Corporate G&A rate','$1,000,000 ÷ $8,000,000','12.5%'],
        ['Project Alpha TCI','$800,000 + $200,000','$1,000,000'],
        ['G&A allocated to Alpha','$1,000,000 × 12.5%','$125,000'],
        ['Break-even estimate','$1,000,000 + $125,000','$1,125,000',true]
      ]}),
      note('The separate $2 million forecast in the course illustrates how to establish a corporate pool. The Project Alpha example uses the pool in the table above.'),
      instrument('overhead')),
    topic('support','Project support costs','Shared services support several work packages and are typically pooled as indirect costs. Before award, forecast these costs using a defined method because actual expenditure is still unknown.',
      'Use the cost breakdown structure and tender rules to establish where each shared expense belongs.',
      cards('Shared project services',[
        ['Administration','Document control, reception and shared coordination.'],
        ['IT and software','Shared licenses, data storage, server maintenance and technical support.'],
        ['Facilities and utilities','Site offices, power, water, internet and security.'],
        ['Shared equipment','Pool vehicles, shared plotting and routine maintenance of general tools.'],
        ['Quality, safety & compliance','Project-wide audits, inspections and monitoring.']]),
      cards('Four source-supported estimating methods',[
        ['Percentage of direct cost','Apply historical experience such as the course’s 8–15% illustration on direct labor.'],
        ['Parametric','Use a cost-estimating relationship such as IT cost per full-time equivalent per month.'],
        ['Activity-based','Count software seats or audits and apply an appropriate unit rate.'],
        ['Pooled overhead rate','Divide a support pool by a driver such as total direct labor hours.']]),
      flow('Review before award',[
        ['Avoid double counting','Identify the cost in the Cost Breakdown Structure. If a document controller is charged directly, remove that cost from the indirect pool.'],
        ['Check contract billing rules','The Request for Proposal can determine which support costs may be charged directly and which must be absorbed into overhead, especially in government or EPC contracts.'],
        ['Tie support cost to duration','Site trailers and software subscriptions may increase when the schedule extends, even when the amount of physical work stays fixed. Use the planned project duration in the estimate.']])),
    topic('accuracy','Accuracy & confidence','Indirect estimate uncertainty depends on time, scope complexity and how well overhead is forecast. The course separates time-driven site overhead and allocation-driven home-office overhead.',
      'Estimate maturity informs the expected range. Budget percentiles describe modeled outcomes and should not be used interchangeably with accuracy bands.',
      table('Illustrative accuracy ranges from the course',['Stage','Scope defined','Typical range','Approach'],[
        ['Early feasibility / ROM','0–15%','−30% to +50% or wider','Historical share of direct cost'],
        ['Budget / preliminary','15–40%','−15% to +30%','Parametric or analogous'],
        ['Detailed / bid tender','60–100%','−5% to +10%','Bottom-up staffing and schedule']]),
      prose('From an estimate to a confidence level','Before a bid, the course uses Monte Carlo or three-point estimating to model uncertainty. The accuracy ranges describe likely variation at each maturity stage. Budget percentiles show what modeled share of outcomes is covered by a selected budget.'),
      cards('Budget confidence levels',[
        ['P50','Median modeled budget. Half of the modeled outcomes are at or below it in the continuous illustration. The course uses it as a planning reference.'],
        ['P70–P80','In a lump-sum or fixed-price bid, the cited range balances competitive pricing against risks such as extended site overhead.'],
        ['P90+','The course associates higher targets with high-risk projects and volatile inflation, where severe overruns can threaten the company’s finances.']]),
      cards('Three sources of indirect cost uncertainty',[
        ['Schedule duration','A 10% schedule slip can extend recurring supervision, facilities, scaffolding, security and utilities even if direct quantities stay the same.'],
        ['Corporate overhead absorption','Fewer contracts can shrink the forecast base while the home-office pool remains. A smaller base raises the rate for a given pool. The source discusses revenue; Project Alpha uses TCI as its allocation base.'],
        ['Scope and mobilization','Incomplete ground data, uncertain permit timing and unclear client logistics widen the estimate for site setup and demobilization.']]),
      flow('Improve confidence before award',[
        ['Separate fixed and time-related costs','Estimate bonds, permits and mobilization as fixed amounts. Tie monthly supervision and rental rates to the critical-path schedule.'],
        ['Check historical burn rates','Compare the proposed indirect allowance with close-out costs from comparable projects.'],
        ['Track the risk buffer','The course illustrates a base near P50 and a separate, traceable line for the contingency needed to reach P80.']]))
  ]
};
