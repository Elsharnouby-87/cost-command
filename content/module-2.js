import { topic, prose, cards, flow, table, note, formula, instrument, worked } from './blocks.js';

export default {
  number: 2,
  id: 'm2',
  title: 'Cost Estimating',
  hero: ['Build the', 'Cost.'],
  subtitle: 'Turn quantities, time and resources into an estimate you can explain, check and defend.',
  alt: 'Isometric industrial construction site with a tower crane, pipe fabrication, excavator and material staging',
  scene: 'construction',
  callouts: [
    ['Labor', 'labor'],
    ['Equipment', 'equipment'],
    ['Project support', 'support'],
  ],
  start: 'labor',
  feature: 'cost-builder',
  featureLabel: 'Open Cost Builder',
  featureTitle: 'From quantities to a bid.',
  featureText:
    'Rebuild the course excavation and electrical tender, one cost layer at a time. Watch where contingency and markup enter.',
  summary:
    'Price the people, equipment and subcontracted work needed for a job. Learn how working time and shared costs change the estimate, then judge how much confidence to place in it.',
  topicGroups: [
    { title: 'Direct cost estimating', from: 'labor' },
    { title: 'Indirect cost estimating', from: 'overhead' },
  ],
  topics: [
    topic(
      'labor',
      'Labor cost estimation',
      'If an employee earns $18 an hour, what does an hour of their work cost the employer? Start with the pay and add employment costs such as payroll tax, benefits and training. Then spread the total over the hours the employee actually works.',
      'Separate scheduled hours, worked hours and the costs of paid leave so the same item enters the estimate once.',
      cards('Who does the work and how does the cost behave?', [
        [
          'Direct labor',
          'Wages and benefits for staff producing the deliverable or providing the service, such as assembly workers or electricians. Tracing their cost to a job or product helps assess its profitability.',
        ],
        [
          'Indirect labor',
          'Shared administration, payroll, HR, IT and maintenance support. Their cost is harder to trace to a single output.',
        ],
        [
          'Fixed labor',
          'A salary or long-term commitment can stay steady as production changes within the example’s conditions.',
        ],
        [
          'Variable labor',
          'Hourly or temporary labor moves with hours worked. Overtime and related payroll contributions can rise in peak periods.',
        ],
      ]),
      note(
        'In the automotive example, the factory pays the same committed salaries at zero or 10,000 units. Temporary staffing, hourly work and overtime can increase with demand.',
      ),
      prose(
        'Why the loaded rate is higher than the wage',
        'Scheduled hours come from the work calendar. Subtract the absence hours to find the hours worked. The loaded rate tells you how much each worked hour costs after including the employer’s additional costs. In this example, paid leave is part of the annual add-on.',
      ),
      formula(
        'Loaded labor rate',
        'Rate',
        'Annual labor cost ÷ Annual worked hours',
        'Annual labor cost is in dollars. Worked hours are the denominator, and the rate is in dollars per worked hour.',
      ),
      worked(
        'Course example · hourly and salaried employees',
        {
          title: 'Hourly employee',
          context:
            'The course starts with a 35-hour week and includes taxes, training and paid time off in the annual add-on.',
          rows: [
            ['Scheduled hours', '35 h/week × 52 weeks', '1,820 h'],
            ['Scheduled gross pay', '1,820 h × $18/h', '$32,760'],
            ['Absence', '12 days × 8 h/day', '96 h'],
            ['Hours worked', '1,820 h − 96 h', '1,724 h'],
            ['Pay for hours worked', '1,724 h × $18/h', '$31,032'],
            ['Annual labor cost', '$31,032 + $6,000', '$37,032', true],
            ['Loaded hourly rate', '$37,032 ÷ 1,724 h', '$21.48/h', true],
          ],
        },
        {
          title: 'Salaried employee',
          context:
            'The example assumes an exempt employee on a fixed annual salary. Add the same annual employment costs to that salary.',
          rows: [
            ['Fixed annual salary', '', '$85,000'],
            ['Annual labor cost', '$85,000 + $6,000', '$91,000', true],
          ],
        },
      ),
      instrument('labor'),
      cards('What goes into labor cost', [
        [
          'Pay and employer charges',
          'Wages, salaries, bonuses, commissions and payroll taxes such as social security contributions.',
        ],
        [
          'Leave and benefits',
          'Include vacation, sick and personal leave, insurance and retirement benefits. Optional perks can include meals or commuting support. Use historical absence data. The example includes paid leave in the annual add-ons.',
        ],
        [
          'Training and development',
          'Include training programs, mentorship, tuition or other professional development costs covered by the employer.',
        ],
      ]),
      formula(
        'Labor share of sales',
        'Share (%)',
        '100 × Labor cost ÷ Sales',
        'Use the same period and currency throughout. This ratio helps set competitive prices and assess margins.',
      ),
      formula(
        'Labor share of operating costs',
        'Share (%)',
        '100 × Labor cost ÷ Operating costs',
        'Use this share to plan the budget, track cost and spot opportunities to improve efficiency.',
      ),
      cards('Three ways to manage labor cost', [
        [
          'Diagnose chronic absence',
          'Check whether absence stems from health, family needs or job satisfaction. Match the response to the cause, from flexible arrangements where appropriate to improving workplace culture.',
        ],
        [
          'Use remote or hybrid work where practical',
          'Reduced demand for office space can lower rent, utilities, supplies and upkeep. Flexibility may also improve retention and lower recruitment costs.',
        ],
        [
          'Use workforce analytics',
          'Study workloads, schedules and output to improve staffing and productivity. Use reliable cost projections to plan hiring and growth.',
        ],
      ]),
    ),
    topic(
      'equipment',
      'Equipment cost estimation',
      'An excavator needs 50 hours to move the soil in the course example. The supplier bills it for seven full days, while fuel and operator costs use the 50 working hours. Start by working out how long the machine needs, then check how you will be charged for that time.',
      'Estimate operating hours and billed time separately. Charge the equipment directly to the job that uses it.',
      table(
        'Ownership and rental',
        ['Cost', 'Rental or lease', 'Owned'],
        [
          [
            'Fixed and acquisition',
            'Rental or lease fees, mobilization and demobilization, damage waivers',
            'Depreciation (purchase less salvage), financing interest, taxes and insurance',
          ],
          [
            'Operating and variable',
            'Fuel, lubricants and routine daily maintenance',
            'Fuel, tires and wear parts, major repairs and shop or storage overhead',
          ],
        ],
      ),
      flow('Estimate and track equipment time', [
        [
          'Calculate a realistic production rate',
          'Adjust the manufacturer’s maximum output for the weather, terrain and operator efficiency expected on site. The course illustrates 45–50 productive minutes in a clock hour. The excavation example already builds 50 productive minutes into its 60 m³/h rate.',
        ],
        [
          'Include idle and standby time',
          'The machine may sit on site between work phases. It produces nothing during standby, and ownership or rental charges can continue. Allow for that time in the estimate.',
        ],
        [
          'Track actual hours with time cards',
          'Use the job’s cost code to log the actual equipment hours. The time card then tells you which work package incurred the cost and helps you compare actual hours with the estimate.',
        ],
      ]),
      formula(
        'Operating duration',
        'Hours',
        'Work quantity ÷ Production rate',
        'Production rate is how much work the machine completes per hour on site. For excavation, divide soil volume in m³ by production in m³/h.',
      ),
      formula(
        'Rate-based equipment charge',
        'Charge',
        'Billed time × Rate',
        'Billed time is the time the supplier charges for. Use hours for an hourly rate and billed days for a daily rate. Add separate charges such as mobilization and demobilization.',
      ),
      table(
        'Course example · rented hydraulic excavator',
        ['Input', 'Estimate basis'],
        [
          ['Work quantity', '3,000 m³ of soil'],
          ['Adjusted production rate', '60 m³/h, allowing for a 50-minute productive hour'],
          ['Rental rate', '$400 per eight-hour day, with partial days billed as full days'],
          ['Fuel and maintenance', '$25 per operating hour'],
          ['Operator wage including burden', '$35 per operating hour'],
          ['Mobilization and demobilization', '$600 flat charge for delivery and pickup'],
        ],
      ),
      worked('Course example · 3,000 m³ excavation', {
        rows: [
          ['Operating hours', '3,000 m³ ÷ 60 m³/h', '50 h'],
          ['Calculated duration', '50 h ÷ 8 h/day', '6.25 days'],
          ['Billed days after rounding up', '', '7 days'],
          ['Equipment rental', '7 days × $400/day', '$2,800'],
          ['Fuel and maintenance', '50 h × $25/h', '$1,250'],
          ['Operator', '50 h × $35/h', '$1,750'],
          ['Mobilization and demobilization', '', '$600'],
          ['Total equipment cost', '$2,800 + $1,250 + $1,750 + $600', '$6,400', true],
          ['Cost per cubic meter', '$6,400 ÷ 3,000 m³', '$2.13/m³', true],
        ],
      }),
      instrument('excavation-scene'),
      instrument('equipment'),
    ),
    topic(
      'bid-leveling',
      'Subcontractor cost estimation',
      'One electrician’s quote includes cleanup and a scissor lift. Another leaves those costs for you to pay. Add the cost of missing work before comparing prices. That is bid leveling, and it matters because subcontracts can make up a large share of the estimate.',
      'Compare quotes for the same scope. The highest quoted price can be the lowest total once you add missing work.',
      flow('From scope definition to a checked subcontract estimate', [
        [
          'Define work packages',
          'Use a Work Breakdown Structure (WBS) or Bill of Quantities (BOQ) to break down the scope. Identify what your own team will do and what each subcontracted trade must deliver.',
        ],
        [
          'Issue a clear tender package',
          'Give bidders the same drawings, specifications, schedule and uniform pricing sheet. The course recommends inviting 3–5 qualified subcontractors per trade to support competitive bidding.',
        ],
        [
          'Level the bids',
          'Compare quotes side by side for scope gaps, assumptions and exclusions such as hoisting, cleanup, permits or temporary power. Add an allowance where the quote leaves that item for you to provide. This puts each bid on a common scope.',
        ],
        [
          'Check market reasonableness',
          'Before award, compare the leveled quotes with historical unit rates or a quick estimate of what it would cost to perform the work in-house. This checks whether the comparable price is reasonable.',
        ],
        [
          'Allow for subcontract risks',
          'Review potential change orders, bonding requirements and subcontractor default. Include a risk allowance where needed. This allowance covers uncertainty. Bid-leveling allowances cover identifiable gaps in the quoted scope.',
        ],
      ]),
      instrument('bids'),
      worked('Selection for the course example', {
        context: 'Bid C includes cleanup and scissor lift rental in its quoted price.',
        rows: [
          ['Leveled bid A', '$42,000 + $2,500 + $1,800', '$46,300'],
          ['Leveled bid B', '$44,500 + $1,800', '$46,300'],
          ['Leveled bid C', '', '$45,800', true],
          ['Saving vs. bid A or B', '$46,300 − $45,800', '$500'],
        ],
      }),
    ),
    topic(
      'cost-builder',
      'Final bid & Cost Builder',
      'You know what the excavator costs and which electrical quote to use. Now turn those costs into a price for the client. Build it in layers and check which subtotal each percentage applies to.',
      'Write down the base for every percentage. In the course example, the markup applies to the subtotal after adding contingency.',
      flow('Rolling into the final bid', [
        [
          'Assemble direct job costs',
          'Add estimated equipment costs, the selected leveled subcontract cost, and any direct materials and in-house labor required for the scope.',
        ],
        [
          'Add indirect costs (general conditions)',
          'Allow for shared site costs such as site supervision, temporary utilities, permits and insurance. Include them where they apply to the bid.',
        ],
        [
          'Add contingency',
          'Set aside a buffer for unforeseen site conditions. The course illustrates 5–10% depending on design completeness. The worked example uses 5% of direct costs.',
        ],
        [
          'Apply markup (overhead and profit)',
          'Apply the chosen markup consistently to its stated cost base to establish the selling price. In the worked example the base is the direct subtotal plus contingency.',
        ],
      ]),
      note(
        'The worked example includes excavation equipment (including the operator) and the selected electrical subcontract. It gives no separate amounts for materials, other in-house labor or general conditions.',
      ),
      formula(
        'Client bid price',
        'Bid',
        'D + C + M',
        'D is the direct subtotal, C is contingency and M is markup for overhead and profit. In the worked example, calculate contingency on D and markup on D + C.',
      ),
      worked('Client bid price in the worked example', {
        rows: [
          ['Direct subtotal', '$6,400 + $45,800', '$52,200'],
          ['Contingency', '$52,200 × 5%', '$2,610'],
          ['Subtotal after contingency', '$52,200 + $2,610', '$54,810'],
          ['Overhead and profit', '$54,810 × 12%', '$6,577.20'],
          ['Final bid', '$54,810 + $6,577.20', '$61,387.20', true],
        ],
      }),
      instrument('builder'),
    ),
    topic(
      'resources',
      'Resource-based estimating',
      'Start with a task and ask what it takes to finish it. List the people, equipment and materials, work out how many hours or units you need, and apply the rates. How much detail you have determines which estimating method you can use.',
      'Use detailed tasks for bottom-up estimates, a comparable job for analogous estimates and a measured rate for parametric estimates. Use three-point estimating where a single value would hide real uncertainty.',
      flow('Build a resource estimate', [
        [
          'Map tasks to resources',
          'Define the required people, skill mix, equipment and materials for each package.',
        ],
        [
          'Work out hours and quantities',
          'Check schedules and availability to see how much time each resource can spend on the work and how many units are needed.',
        ],
        [
          'Price the resources',
          'Multiply hours or units by their rates. Add any other costs or buffers required by policy.',
        ],
        [
          'Review constraints',
          'Check experience, availability and over-allocation. Document the assumptions.',
        ],
      ]),
      table(
        'Choose a method by project conditions',
        ['Method', 'When it fits', 'What it uses'],
        [
          [
            'Bottom-up',
            'Scope and tasks are clearly defined',
            'Price the roles and resources for each task and add the estimates.',
          ],
          [
            'Analogous',
            'Early planning with a comparable project',
            'Use a similar job as a starting point and adjust for differences.',
          ],
          [
            'Parametric',
            'Early planning with a reliable measured rate',
            'Multiply the number of units, such as pages of a website, by a rate measured on past work.',
          ],
          [
            'Expert judgment and three-point estimating (PERT)',
            'High uncertainty or technical risk',
            'Ask experienced leads for a best case, a most likely case and a worst case. These are the optimistic, most likely and pessimistic estimates.',
          ],
        ],
      ),
      worked(
        'Course examples · website redesign',
        {
          title: 'Bottom-up',
          rows: [
            ['Interface design · senior designer', '24 h × $90/h', '$2,160'],
            ['Front-end code · web developer', '40 h × $80/h', '$3,200'],
            ['Testing · QA specialist', '10 h × $65/h', '$650'],
            ['Total effort', '24 h + 40 h + 10 h', '74 h'],
            ['Total estimate', '$2,160 + $3,200 + $650', '$6,010', true],
          ],
        },
        {
          title: 'Analogous',
          context: 'Use a junior developer’s work on a comparable five-page site as the baseline.',
          rows: [
            ['Cost of the previous site', '60 h × $70/h', '$4,200'],
            ['Extra effort for custom animations', '', '20%'],
            ['Adjusted effort', '60 h × 1.20', '72 h'],
            ['Estimated cost', '72 h × $70/h', '$5,040', true],
          ],
        },
        {
          title: 'Parametric',
          context: 'Use the historical build-and-test time per custom page.',
          rows: [
            ['Estimated effort', '6 pages × 14 h/page', '84 h'],
            ['Estimated cost', '84 h × $80/h', '$6,720', true],
          ],
        },
        {
          title: 'Three-point (PERT)',
          context: 'Estimate a database engineer’s time to migrate customer records.',
          rows: [
            ['Optimistic · clean data', '', '20 h'],
            ['Most likely · minor format cleanup', '', '32 h'],
            ['Pessimistic · manual repairs to legacy tables', '', '68 h'],
            ['Expected effort', '(20 + 4 × 32 + 68) h ÷ 6', '36 h'],
            ['Effort standard deviation', '(68 − 20) h ÷ 6', '8 h'],
            ['Expected cost', '36 h × $110/h', '$3,960', true],
            ['Cost spread · one standard deviation', '8 h × $110/h', '±$880'],
          ],
        },
      ),
      formula(
        'PERT weighted effort',
        'E',
        '(O + 4M + P) ÷ 6',
        'O, M and P are the optimistic, most likely and pessimistic estimates in hours.',
      ),
      formula(
        'PERT standard deviation',
        'σ',
        '(P − O) ÷ 6',
        'The spread in the worked example is one estimated standard deviation around expected cost. Estimating the probability within that range requires a distribution assumption.',
      ),
      instrument('pert'),
    ),
    topic(
      'productivity',
      'Productivity & efficiency',
      'You pay a crew for the whole shift. Part of that shift goes into breaks, briefings, moving between work areas or waiting for materials. If the job needs fourteen hours of direct work, how many hours should you budget?',
      'Estimate the direct work hours first. Then adjust them for the share of paid time the crew spends on direct work. Record what the adjustment covers in the Basis of Estimate.',
      worked('Start with an eight-hour shift', {
        context: 'In this example, one hour goes to breaks and site delays.',
        rows: [
          ['Paid shift', '', '8 h'],
          ['Time away from direct work', '', '1 h'],
          ['Time available for direct work', '8 h − 1 h', '7 h'],
          ['Efficiency factor', '7 h ÷ 8 h', '0.875 (87.5%)', true],
        ],
      }),
      cards('What each term means', [
        [
          'Productivity',
          'How much the crew produces for the time put in, such as cubic meters of concrete placed per labor hour.',
        ],
        [
          'Base hours',
          'How many hours of direct work the job needs at the planned productivity rate. Divide the work quantity by output per productive hour.',
        ],
        [
          'Efficiency factor',
          'The share of paid time spent on direct work, also called utilization. In this example, every paid hour delivers 0.875 hours of direct work.',
        ],
      ]),
      prose(
        'Why divide by efficiency?',
        'Multiplying paid hours by the efficiency factor tells you how many hours of direct work you get. When you start with the direct work hours the job needs, divide to work backward to the paid hours you must budget.',
      ),
      formula(
        'Adjusted paid hours',
        'Paid hours',
        'Base hours ÷ Efficiency factor',
        'Enter efficiency as a decimal between zero and one, including one for 100% efficiency.',
      ),
      worked('Worked example · a job that needs 14 hours of direct work', {
        context:
          'Use the same shift efficiency. The result is two paid eight-hour shifts at seven productive hours each.',
        rows: [
          ['Base hours', '', '14 h'],
          ['Efficiency factor', '', '0.875'],
          ['Paid hours to budget', '14 h ÷ 0.875', '16 h', true],
        ],
      }),
      instrument('productivity'),
      prose(
        'Adjust for the job conditions',
        'Before award, site details and the final design may still be incomplete. Start from how crews performed on comparable jobs, then adjust for the expected conditions. The course illustrates 6.5–7.0 productive hours out of eight paid hours, or about 81–88% utilization.',
      ),
      table(
        'What can change the crew’s output?',
        ['Factor', 'Impact described in the course'],
        [
          ['Learning curve', 'Repetition can improve the rate after an initially slower period.'],
          [
            'Overtime & fatigue',
            '5–25% loss on extended hours. The example describes diminishing returns after 2–3 weeks at 50–60+ hours per week.',
          ],
          [
            'Site & weather',
            '5–20% penalty across examples such as extreme temperatures, high altitude, occupied facilities and remote logistics.',
          ],
          ['Congestion', '10–30% penalty when trades compete for restricted space.'],
          [
            'Shift work',
            '5–15% penalty in examples of night or split shifts with less supervision or greater fatigue.',
          ],
        ],
      ),
      flow('Document the productivity assumptions', [
        [
          'Start with a historical crew rate',
          'Use actual performance on comparable work as the standard crew rate. In pre-award, adjust it for expected site and design conditions that differ from that baseline.',
        ],
        [
          'Locate nonproductive time',
          'State whether toolbox talks, PPE and clearance time are built into the labor rate or included through the efficiency factor. This defines the direct working time, or wrench time, assumed in the estimate. Before adjusting, check which time losses the historical rate already includes.',
        ],
        [
          'Count an effect once',
          'If the productivity allowance already covers a weather impact, adding contingency for that same impact duplicates it.',
        ],
        [
          'Record the Basis of Estimate',
          'Write down the exact formula and the assumptions behind the rate and factor so reviewers and post-award project controls can reconstruct the estimate.',
        ],
      ]),
      note(
        'The course’s ranges illustrate adjustments. The printed learning-curve percentage is ambiguous, so the example here describes the effect qualitatively.',
      ),
    ),
    topic(
      'overhead',
      'Overhead & corporate costs',
      'One project can pay for its own site supervisor. The headquarters team supports many projects. How much of that shared bill should each project carry? Overhead allocation gives you a way to work out each project’s share before award.',
      'Use the same measure to set the company-wide rate and to charge the project. Remove costs charged directly from the shared pool.',
      cards('Three terms to know', [
        [
          'Cost pool',
          'Add up a group of shared costs, such as head-office rent, accounting and legal costs. That total is the pool you need to distribute.',
        ],
        [
          'Allocation base',
          'Choose a measure that reflects how projects use the shared resources, such as labor hours or project cost. This measure determines each project’s share.',
        ],
        [
          'G&A',
          'General and administrative expenses pay for running the company as a whole. Keep them separate from field overhead such as supervision at a project site.',
        ],
      ]),
      flow('Allocation from pool to proposal', [
        ['Group similar costs', 'Build a separate pool for each type of shared cost.'],
        ['Choose what drives the cost', 'Pick a measure that reflects how the shared costs arise.'],
        [
          'Set the forecast rate',
          'Divide the expected annual pool by the expected base across all projects for the same year.',
        ],
        ['Apply the rate to the bid', 'Multiply the project’s own base by that rate.'],
      ]),
      table(
        'Three pools of shared costs',
        ['Pool', 'Typical contents'],
        [
          [
            'Fringe benefits',
            'Employer payroll taxes, health insurance, paid time off and retirement contributions.',
          ],
          [
            'Field, facilities or engineering overhead',
            'Project supervision, facility rent and utilities, IT infrastructure and equipment depreciation.',
          ],
          [
            'General and administrative (G&A)',
            'Executive pay, corporate accounting, legal, HR and business development.',
          ],
        ],
      ),
      cards('What goes into corporate G&A', [
        ['Executive management', 'Salaries, bonuses and benefits for company leadership.'],
        ['Central support', 'HR, accounting, finance, payroll, legal, IT and corporate marketing.'],
        ['Headquarters facilities', 'Rent, utilities, property taxes, insurance and office maintenance.'],
        [
          'Governance and compliance',
          'External audits, corporate licensing, general liability insurance and regulatory fees.',
        ],
      ]),
      table(
        'Choose a consistent allocation base',
        ['Base', 'What it measures'],
        [
          ['Total Direct Costs (TDC)', 'Direct labor, materials and subcontracts in the course example.'],
          [
            'Direct labor hours or cost',
            'Labor effort or expenditure, often used in consulting, engineering and service work.',
          ],
          [
            'Total Cost Input (TCI)',
            'Direct costs plus project-level indirect costs, such as field overhead.',
          ],
        ],
      ),
      formula(
        'Predetermined overhead rate',
        'Rate',
        'Forecast cost pool ÷ Forecast base',
        'A dollar base yields a ratio, expressed as a percentage by multiplying by 100. An hours base yields dollars per hour.',
      ),
      formula(
        'Overhead allocated to the project',
        'Overhead',
        'Project base × Rate',
        'Use the same kind of allocation base at project and organization level. Multiply a dollar base by the rate as a decimal, or an hours base by the dollars-per-hour rate.',
      ),
      table(
        'Course example · annual G&A',
        ['Pool component', 'Forecast'],
        [
          ['Executive and management salaries', '$450,000'],
          ['Central HR, accounting, legal and IT', '$300,000'],
          ['HQ rent, utilities and insurance', '$180,000'],
          ['Audits, licensing and marketing', '$70,000'],
          ['G&A pool', '$1,000,000'],
        ],
      ),
      worked('Project Alpha', {
        context:
          'First find the rate across all projects. Then apply it to Alpha’s total cost input (TCI). The result is the amount needed to cover costs before profit.',
        rows: [
          ['Forecast annual TCI', '$6,500,000 + $1,500,000', '$8,000,000'],
          ['Corporate G&A rate', '$1,000,000 ÷ $8,000,000', '12.5%'],
          ['Project Alpha TCI', '$800,000 + $200,000', '$1,000,000'],
          ['G&A allocated to Alpha', '$1,000,000 × 12.5%', '$125,000'],
          ['Break-even estimate', '$1,000,000 + $125,000', '$1,125,000', true],
        ],
      }),
      note(
        'The separate $2 million forecast in the course illustrates how to establish a corporate pool. The Project Alpha example uses the pool in the table above.',
      ),
      instrument('overhead-flow'),
      instrument('overhead'),
    ),
    topic(
      'support',
      'Project support costs',
      'Several crews can share a site office, internet connection or document control team. The whole job needs these services, so their costs usually go into indirect costs. Before award, estimate each service and check where the contract allows you to charge it.',
      'Give each shared cost one place in the estimate. Check the tender rules and use the schedule for services paid for by the month.',
      cards('Shared project services', [
        ['Administration', 'Document control, reception and shared coordination.'],
        ['IT and software', 'Shared licenses, data storage, server maintenance and technical support.'],
        ['Facilities and utilities', 'Site offices, power, water, internet and security.'],
        ['Shared equipment', 'Pool vehicles, shared plotting and routine maintenance of general tools.'],
        ['Quality, safety & compliance', 'Project-wide audits, inspections and monitoring.'],
      ]),
      cards('Four ways to estimate a shared service', [
        [
          'Percentage of direct cost',
          'Apply historical experience such as the course’s 8–15% illustration on direct labor.',
        ],
        [
          'Parametric',
          'Use a cost-estimating relationship (CER), such as the monthly IT cost for one full-time equivalent (FTE). Multiply that rate by staffing and duration.',
        ],
        [
          'Activity-Based Costing (ABC)',
          'Count software seats or safety audits and apply a rate to each activity.',
        ],
        ['Pooled overhead rate', 'Divide a support pool by a driver such as total direct labor hours.'],
      ]),
      flow('Review before award', [
        [
          'Avoid double counting',
          'Identify the cost in the Cost Breakdown Structure. If a document controller is charged directly, remove that cost from the indirect pool.',
        ],
        [
          'Check contract billing rules',
          'Read the client’s Request for Proposal (RFP). It can specify which costs you can charge directly and which go into overhead, especially in government or EPC (engineering, procurement and construction) contracts.',
        ],
        [
          'Tie support cost to duration',
          'Site trailers and software subscriptions may increase when the schedule extends, even when the amount of physical work stays fixed. Use the planned project duration in the estimate.',
        ],
      ]),
    ),
    topic(
      'accuracy',
      'Accuracy & confidence',
      'A site office can cost more if the job runs late, even when the material quantities stay the same. Early in design, both the schedule and the scope are uncertain. The estimate usually narrows as the team learns more. To decide how much to budget, you also need to ask how likely that amount is to cover the cost.',
      'An accuracy range shows how far costs may vary around the estimate. A budget percentile shows the modeled chance that a given budget is enough.',
      cards('Two ways to describe uncertainty', [
        [
          'Accuracy range',
          'How far could cost fall below or rise above the estimate at this stage of design? Read the minus and plus percentages relative to the estimate.',
        ],
        [
          'Budget confidence',
          'What share of modeled outcomes would this budget cover? A P80 budget is at or above the cost in 80% of the modeled outcomes.',
        ],
      ]),
      table(
        'Illustrative accuracy ranges from the course',
        ['Stage', 'Scope defined', 'Typical range', 'Approach'],
        [
          ['Early feasibility / ROM', '0–15%', '−30% to +50% or wider', 'Historical share of direct cost'],
          ['Budget / preliminary', '15–40%', '−15% to +30%', 'Parametric or analogous'],
          ['Detailed / bid tender', '60–100%', '−5% to +10%', 'Bottom-up staffing and schedule'],
        ],
      ),
      prose(
        'From an estimate to a confidence level',
        'Before a bid, the course discusses Monte Carlo and three-point estimating as ways to model uncertainty. The percentile, sometimes called a P-value in this budgeting context, tells you the share of modeled outcomes the budget covers.',
      ),
      cards('Budget confidence levels', [
        [
          'P50',
          'Median modeled budget. Half of the modeled outcomes are at or below it in the continuous illustration. The course uses it as a planning reference.',
        ],
        [
          'P70–P80',
          'In a lump-sum or fixed-price bid, the cited range balances competitive pricing against risks such as extended site overhead.',
        ],
        [
          'P90+',
          'The course associates higher targets with high-risk projects and volatile inflation, where severe overruns can threaten the company’s finances.',
        ],
      ]),
      cards('Three sources of indirect cost uncertainty', [
        [
          'Schedule duration',
          'Site overhead follows time. A 10% schedule slip can extend recurring supervision, facilities, scaffolding, security and utilities even if direct quantities stay the same.',
        ],
        [
          'Corporate overhead absorption',
          'Fewer contracts can shrink the forecast base while the home-office pool remains. A smaller base raises the rate for a given pool. The source discusses revenue; Project Alpha uses TCI as its allocation base.',
        ],
        [
          'Scope and mobilization',
          'Incomplete ground data, uncertain permit timing and unclear client logistics widen the estimate for site setup and demobilization.',
        ],
      ]),
      flow('Improve confidence before award', [
        [
          'Separate fixed and time-related costs',
          'Estimate bonds, permits and mobilization as fixed amounts. Tie monthly supervision and rental rates to the critical-path schedule.',
        ],
        [
          'Check historical burn rates',
          'Compare the proposed indirect allowance with close-out costs from comparable projects.',
        ],
        [
          'Track the risk buffer',
          'The course illustrates a base near P50 and a separate, traceable line for the contingency needed to reach P80.',
        ],
      ]),
    ),
  ],
};
