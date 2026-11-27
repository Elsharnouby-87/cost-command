import { topic, prose, cards, flow, table, note, formula, instrument, worked } from './blocks.js';
import { caseBudget, risks } from './examples.js';
import { emv, priorities } from '../scripts/math.js';
import { percent, usd } from '../scripts/visuals.js';

const riskExposureRows = risks.map(([id, , probability, impact]) => [
  `${id} · expected cost`,
  `${percent(probability)} × ${usd(impact)}`,
  usd(emv(probability, impact)),
]);

export default {
  number: 3,
  id: 'm3',
  title: 'Risk & Contingency Assessment',
  hero: ['See the', 'Uncertainty.'],
  subtitle:
    'Turn cost threats into visible exposure, compare scenarios and see what the authorized budget can absorb.',
  alt: 'Industrial decision room with a violet-lit control table and a process equipment hologram',
  scene: 'control-room',
  callouts: [
    ['Risk matrix', 'matrix'],
    ['Budget confidence', 'quantify'],
    ['Reserves', 'reserves'],
  ],
  start: 'identify',
  feature: 'riskcase',
  featureLabel: 'Open the integrated case',
  featureTitle: 'How much budget is enough?',
  featureText:
    'Follow the original ERP migration case from the risk register to the authorized budget and the downside funding gap.',
  summary:
    'Find what could push costs up and decide which risks need attention first. Estimate the dollar impact, test what happens when risks occur together, and see who can release the funds to cover them.',
  topics: [
    topic(
      'identify',
      'Risk identification',
      'A supplier’s quote may expire before you place the order. If the price then goes up, the estimate is too low. Go through the estimate line by line to find events like this and trace what each one would cost the project.',
      'Write down the event, what could cause it, how likely it is and the cost if it occurs. Keep these entries together in a risk register.',
      cards('Cost risk map', [
        [
          'Scope & estimates',
          'Vague deliverables, optimistic assumptions, estimating errors and scope creep can force rework or extra scope.',
        ],
        [
          'Schedule',
          'Each extra week can add recurring overhead. Delays can also require overtime or trigger penalties.',
        ],
        [
          'Procurement & supply',
          'Supplier price increases, shortages and shipping bottlenecks affect cost. Check how the contract assigns cost exposure under terms such as cost-plus and fixed price.',
        ],
        [
          'Resource & labor',
          'Turnover, shortages, wage inflation and reduced productivity affect effort or rates.',
        ],
        [
          'Macro & finance',
          'Currency, interest rates and taxes can increase delivered costs or financing requirements.',
        ],
        [
          'Regulation & compliance',
          'New legal mandates, permitting delays, safety standards and environmental fines can change timing and cost.',
        ],
      ]),
      cards('Where the extra cost shows up', [
        [
          'Direct impact',
          'Costs tied to deliverables or corrective work, such as rework, scrap, rush freight and subcontract change orders.',
        ],
        [
          'Indirect impact',
          'Extended rentals, storage, temporary accommodation and project office overhead when the schedule or operating arrangements change.',
        ],
      ]),
      flow('Techniques for finding risks', [
        [
          'Test assumptions',
          'Review estimate assumptions such as vendor quote expiry and people availability.',
        ],
        [
          'Review historical evidence',
          'Use close-out accounts and lessons learned to detect repeated overruns.',
        ],
        [
          'Audit contracts and scope',
          'Look for escalation clauses, uncapped liabilities, pass-through costs and unclear obligations.',
        ],
        [
          'Run a risk workshop',
          'A Risk Breakdown Structure (RBS) groups risks by source. Use those groups to guide the discussion with finance, procurement and operations.',
        ],
        [
          'Use three-point estimates',
          'Ask for optimistic, most likely and pessimistic estimates. A wide spread flags a line item for closer review.',
        ],
      ]),
    ),
    topic(
      'matrix',
      'Probability & impact',
      'Which needs attention first, a delay that happens often and costs little, or a rare delay that could be expensive? Rate how likely each event is and what it would cost if it happens. The risk matrix combines both ratings into a priority.',
      'A matrix rating prioritizes management attention. Use the dollar exposure methods in the next topic to size funding.',
      prose(
        'Agree on the scales first',
        'Probability is the chance of the event occurring. Impact is the cost if it occurs. Give each a rating from 1 to 5 so everyone on the team applies the same thresholds. The course shows how the impact brackets translate into dollars for a $500,000 budget.',
      ),
      table(
        'Rating scales · course example on a $500,000 budget',
        ['Level', 'Probability of occurrence', 'Cost impact'],
        [
          ['1', 'Rare, <10%', 'Negligible, <1% or <$5,000'],
          ['2', 'Unlikely, 10–30%', 'Minor, 1–3% or $5,000–$15,000'],
          ['3', 'Moderate, 31–50%', 'Moderate, 3–7% or $15,000–$35,000'],
          ['4', 'Likely, 51–80%', 'Major, 7–15% or $35,000–$75,000'],
          ['5', 'Almost certain, >80%', 'Severe, >15% or >$75,000'],
        ],
      ),
      formula(
        'Matrix rating',
        'Rating',
        'Likelihood × Impact',
        'Use the probability and impact ratings from the table. Their product is a score from 1 to 25 with no dollar units.',
      ),
      instrument('matrix'),
      table(
        'Priority and required response',
        ['Score', 'Priority', 'Required response'],
        [...priorities].reverse().map(({ min, max, label, action }) => [`${min}–${max}`, label, action]),
      ),
      note(
        'Some course brackets share endpoints or use whole percentages. Agree how to rate values on the boundary. The gaps between the priority bands (7, 13 and 14) are unreachable when you multiply two ratings from 1 to 5.',
      ),
    ),
    topic(
      'quantify',
      'Risk quantification',
      'A risk matrix tells you where to act first. Now ask how much the project could spend and how much money to put aside. The answer depends on whether you are pricing one event, uncertain work, a choice between contracts or the whole budget.',
      'EMV is an average of possible costs. A percentile is a funding level associated with a modeled probability.',
      table(
        'Qualitative and quantitative assessment',
        ['Comparison', 'Qualitative', 'Quantitative'],
        [
          ['Goal', 'Rank and prioritize risks', 'Estimate dollar exposure, reserves and confidence'],
          ['Outputs', 'Priority ratings and matrix colors', 'EMV, dollar ranges and P50/P80 budgets'],
          [
            'Inputs',
            'Team judgment and approximate thresholds',
            'Past costs, vendor quotes and three-point inputs',
          ],
          [
            'Where useful',
            'Quick reviews or small budgets',
            'Large projects, tight margins or executive decisions',
          ],
        ],
      ),
      prose(
        'An event that either happens or does not',
        'A fine, supplier failure or tariff adds its cost if it happens. Expected monetary value (EMV) weights that cost by how likely the event is. Add the EMVs of active risks to estimate their average combined cost. Several events occurring together can cost more than that average.',
      ),
      formula(
        'Expected monetary value',
        'EMV',
        'p × I',
        'p is the probability written as a decimal. I is the dollar impact if the event happens. The result is in dollars.',
      ),
      worked('EMV for discrete events', {
        context:
          'In each of these examples, the actual cost is either zero or the full impact. The calculation gives the average exposure.',
        rows: [
          ['Supplier price increase', '40% × $50,000', '$20,000', true],
          ['Binary loss example', '50% × $100,000', '$50,000'],
        ],
      }),
      instrument('emv'),
      prose(
        'One line item with a range of possible costs',
        'Ask for a favorable cost (optimistic), the cost you expect to see most often (most likely), and an unfavorable cost (pessimistic). The course’s three-point PERT calculation gives the most likely value four times as much weight as each of the other two.',
      ),
      formula(
        'Three-point weighted cost',
        'E',
        '(O + 4M + P) ÷ 6',
        'O is the optimistic cost, M the most likely cost and P the pessimistic cost. The weighted result is in the same currency as the inputs.',
      ),
      formula(
        'Three-point cost spread',
        'σ',
        '(P − O) ÷ 6',
        'The course uses this estimated standard deviation to indicate how much the line-item cost may vary. Its units match the input costs.',
      ),
      prose(
        'Decision Tree for branching choices',
        'Start with a choice. For each option, draw the possible outcomes as branches with their costs and chances of occurring. Add the weighted costs along each option’s branches. Below, you can pay a known premium now or face the chance of a later price spike.',
      ),
      instrument('decision'),
      prose(
        'Monte Carlo simulation',
        'Think of one run as one possible version of the project. Draw a cost for each uncertain line item using a distribution informed by its three-point estimates. Sample whether each risk happens and add its cost when it does. How risks occur together depends on how the model links them.',
        'The course describes 1,000 to 10,000+ runs. For each possible budget, count the share of runs that finish within it. Plot those shares to get the cumulative probability curve.',
        'At P50, half of the simulated costs are at or below the budget. At P80 or P85, the shares are 80% and 85%. The course uses the dollar difference between P80 and P50 as one way to size contingency above a P50 base.',
      ),
      instrument('confidence'),
      note(
        'The curve illustrates how to read a percentile. The course gives the method. To calculate a dollar budget for P80, the model also needs cost distributions and assumptions about which risks can occur together.',
      ),
    ),
    topic(
      'reserves',
      'Contingency & management reserve',
      'Suppose you have already logged a possible tariff. Set aside contingency for that risk. If a new regulation surprises the team later, management reserve is the funding leadership can authorize through a formal change.',
      'Contingency sits inside the cost baseline. Management reserve sits above the baseline within the authorized budget.',
      table(
        'Reserve governance',
        ['Attribute', 'Contingency', 'Management reserve'],
        [
          [
            'Risk covered',
            'Identified or known unknowns',
            'Unforeseen events or major approved scope changes',
          ],
          [
            'Calculation',
            'EMV sums, three-point estimates or percentile gap',
            'Set by leadership based on risk tolerance. The course cites 5–15% of the baseline as a general example, with 5–10% for standard work and 10–15%+ for novel or complex work.',
          ],
          ['Budget position', 'Inside cost baseline', 'Outside baseline, inside total budget'],
          [
            'Control',
            'Project manager draws for logged risks',
            'Sponsor or steering committee approves formal transfer into the baseline',
          ],
          [
            'Examples',
            'A flagged supplier increase, weather delay or minor rework',
            'Unexpected regulatory ban, unprecedented supply failure or newly discovered scope gap',
          ],
        ],
      ),
      formula(
        'First, set the cost baseline',
        'Baseline',
        'Base + Contingency',
        'Start with the base estimate for planned work under normal conditions. Add contingency for identified risks. This baseline is the budget used to measure project performance.',
      ),
      formula(
        'Then, set the authorized budget',
        'Budget',
        'Baseline + Reserve',
        'Add management reserve to the baseline to get the total funding leadership has authorized. Use the same currency throughout.',
      ),
      instrument('reserve'),
      flow('Access management reserve', [
        [
          'Identify the need',
          'An unforeseen event or a major approved scope change can require funding above the baseline. Leadership sets the reserve because specific unknown events cannot be estimated individually in advance.',
        ],
        [
          'Submit a formal change request',
          'The project manager presents the change and funding need to the sponsor or steering committee.',
        ],
        [
          'Transfer after approval',
          'Once approved, move the authorized amount from management reserve into the cost baseline.',
        ],
      ]),
      worked('Course example · hardware tariff', {
        context:
          'If the tariff occurs, the project manager can draw against available contingency for the logged risk without executive approval. Release unused contingency as exposure expires.',
        rows: [
          ['Expected exposure', '40% × $50,000', '$20,000'],
          ['Funds needed if the tariff occurs', '', '$50,000', true],
        ],
      }),
    ),
    topic(
      'maturity',
      'Contingency & estimate maturity',
      'At concept stage, you may know what the project must achieve while many design details are still open. Later, defined scope and firm quotes give you a firmer cost estimate. To size contingency, look at how much is still unknown and which specific risks you have already priced.',
      'Keep the base estimate free of hidden buffers, then manage the approved buffer as risks expire.',
      prose(
        'Set contingency for the project',
        'A flat 10% can leave a complex project short of funds or set aside too much for a simple one. Use the risks you have priced and how far the design has developed. The course cites AACE when discussing estimate classes.',
      ),
      table(
        'Stage-gate ranges illustrated in the course',
        ['Stage', 'Scope defined', 'Estimate basis', 'Illustrative contingency'],
        [
          ['Concept / feasibility (Class 5)', '0–2%', 'Rough order of magnitude', '30–50%+'],
          ['Preliminary / design (Class 3)', '10–40%', 'Budget authorization', '15–30%'],
          ['Detailed / pre-execution (Class 2)', '30–75%', 'Control estimate', '10–15%'],
          ['Final / bid ready (Class 1)', '65–100%', 'Firm vendor quotes', '5–10%'],
        ],
      ),
      prose(
        'Why the ranges get smaller',
        'Scope, prices and the risks left in the work become clearer as design and procurement progress. Once designs are fixed and vendor contracts are signed, fewer unknowns usually need a buffer.',
      ),
      flow('Four rules for managing contingency', [
        [
          'Audit hidden padding',
          'Ask package leads for their most likely estimate. Check whether it already includes buffers before funding the same risk separately.',
        ],
        [
          'Control scope changes',
          'Use formal change requests for scope additions. Reserve contingency for uncertainty in approved scope.',
        ],
        [
          'Release as risk expires',
          'Tie reserve portions to milestones. When a risky phase ends without incident, release unused funds and track any execution variance separately.',
        ],
        [
          'Model FX and inflation',
          'Estimate currency and local inflation explicitly for imported goods, foreign contractors or multi-year projects. Keep the assumptions visible in the estimate.',
        ],
      ]),
    ),
    topic(
      'scenario',
      'Sensitivity & scenarios',
      'First ask what happens if steel gets more expensive and everything else stays the same. Then ask what happens if a supplier delay brings overtime and rush shipping at the same time. The first question tests sensitivity. The second tests a scenario.',
      'Use sensitivity to find where mitigation matters. Use combined scenarios to test how much financial protection is available.',
      prose(
        'One variable at a time',
        'The first example tests a ±15% input change. Rank the inputs by how much they move the estimate and focus on the top three to five. In this example, consider fixing the steel price or using a three-point estimate for that cost.',
      ),
      worked('Cost increase at +15%', {
        rows: [
          ['Steel price', '', '$120,000'],
          ['Software licensing', '', '$4,000'],
        ],
      }),
      prose(
        'Read the tornado chart',
        'Each bar runs from the lower cost effect on the left to the higher cost effect on the right. The longest bar marks the largest swing. This chart uses the later ERP case with a separate ±20% test.',
      ),
      instrument('tornado'),
      prose(
        'Combine linked events',
        'A supply delay can cause overtime, urgent shipping and extra exposure to currency changes at the same time. Use sensitivity first to find the drivers with the biggest effects, then combine related events into plausible scenarios before sizing reserves.',
      ),
      cards('Combine events into scenarios', [
        ['Upside', 'Favorable delivery, stable exchange rates or no rework.'],
        ['Base', 'Normal execution plus average EMV realizations in the case.'],
        [
          'Downside',
          'The course combines a two-month permit delay, 20% currency devaluation and a key contractor default.',
        ],
      ]),
      cards('Use the downside to make a funding decision', [
        [
          'Moderate downside',
          'Compare the moderate downside budget with the expected case to test whether contingency can cover the additional exposure.',
        ],
        [
          'Severe downside',
          'Use the stress case to help leadership size management reserve or decide whether the residual exposure makes the project too risky to approve.',
        ],
      ]),
      table(
        'Risk assessment workflow',
        ['Step', 'Tool', 'Decision question', 'Output'],
        [
          [
            'Identify',
            'Risk register and breakdown structure',
            'What could go wrong?',
            'Risk events and assumptions',
          ],
          [
            'Prioritize',
            'Probability × impact matrix',
            'Which risks need urgent action?',
            'Priority-ranked risk list',
          ],
          [
            'Stress-test',
            'Sensitivity analysis',
            'Which individual inputs move cost most?',
            'Tornado chart of cost drivers',
          ],
          [
            'Combine',
            'Scenario analysis',
            'What if risks occur together?',
            'Best, expected and downside budgets',
          ],
          [
            'Fund',
            'Quantification and reserves',
            'How much budget protection is needed?',
            'Contingency for the project manager and management reserve under leadership control',
          ],
        ],
      ),
    ),
    topic(
      'riskcase',
      'Integrated risk case study',
      'The course project has a $1,000,000 estimate to move an enterprise resource planning (ERP) system to the cloud. The work is almost ready to start, and some supplier prices are fixed. Follow the four decisions that turn the cost of hardware, licenses and labor into an approved budget.',
      'Compare authorized funding to the downside as well as the expected exposure. In this case, the shortfall against the downside is $49,560.',
      instrument('risk-register'),
      worked('Add up the four risk exposures', {
        rows: [
          ...riskExposureRows,
          [
            'Expected exposure for contingency',
            riskExposureRows.map(([, , result]) => result).join(' + '),
            usd(caseBudget.contingency),
            true,
          ],
        ],
      }),
      table(
        'Step 2 · Stress-test at a ±20% input swing',
        ['Input', 'Lower cost impact', 'Higher cost impact'],
        [
          ['Consultant rates', '−$35,000', '+$55,000'],
          ['Imported hardware FX', '−$15,000', '+$90,000'],
          ['Software licensing', '−$5,000', '+$5,000'],
        ],
      ),
      note('The team prioritizes a fixed-price hardware quote.'),
      instrument('case-scenarios'),
      instrument('case-budget'),
      worked(
        'Step 4 · Reserve movement',
        {
          title: 'Month 2 · R1 triggers',
          context: 'The project manager can draw for the logged FX risk without executive approval.',
          rows: [['Contingency after the FX draw', '$93,000 − $40,000', '$53,000']],
        },
        {
          title: 'Month 4 · R2 closes',
          context:
            'The migration finishes without rework. The unused allocation for R2 returns to the company.',
          rows: [['Contingency after the release', '$53,000 − $30,000', '$23,000']],
        },
        {
          title: 'Month 5 · Regulatory change',
          context:
            'A new data-localization law requires a local server. The project manager submits a formal request for management reserve.',
          rows: [['Management reserve after transfer, if approved', '$87,440 − $65,000', '$22,440']],
        },
      ),
    ),
  ],
};
