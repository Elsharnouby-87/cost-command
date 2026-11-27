import { topic, prose, cards, flow, table, note, formula, instrument, worked } from './blocks.js';

export default {
  number: 1,
  id: 'home',
  title: 'Cost Management Fundamentals',
  hero: ['The Cost', 'Anatomy.'],
  subtitle: 'Understand where costs come from, how to classify them, and why they move as activity changes.',
  alt: 'Isometric refinery with process towers, storage tanks and connected utility pipe racks',
  scene: 'refinery',
  callouts: [
    ['Direct costs', 'dna'],
    ['Cost drivers', 'drivers'],
    ['Cost behavior', 'lab'],
  ],
  start: 'foundation',
  feature: 'regression',
  featureLabel: 'Open the regression lab',
  featureTitle: 'What moves overhead?',
  featureText:
    'Use the original ten months of labor and overhead data to compare a two-point estimate with a line fitted to every observation.',
  summary:
    'Start with what a cost pays for and how to classify it. Then see what makes costs rise or fall, estimate the fixed and variable portions, and work out what that means for profit.',
  topics: [
    topic(
      'foundation',
      'Principles & lifecycle',
      'Before a refinery upgrade begins, the team needs to know what the work should cost and how it will spot overspending. Cost management starts with that first estimate and continues as the team compares actual spending with the approved plan.',
      'Estimate the work, agree the budget, then use the approved budget to track performance. Keep managing costs through operation and disposal.',
      flow('From resources to control', [
        ['Plan the resources', 'List the equipment, people and materials the work needs.'],
        [
          'Estimate what they cost',
          'Use past cost records or an estimating method to price those resources.',
        ],
        [
          'Set the budget',
          'Assign costs to tasks, periods or departments. Set aside contingency for uncertainty. The approved budget is the cost baseline.',
        ],
        [
          'Control spending',
          'Compare actual spending with the baseline. Investigate the differences, called variances, and take action.',
        ],
      ]),
      prose(
        'Why it matters',
        'Spending less than planned or catching an overrun early helps protect profitability. Management accounting gives the team the forecasts and spending reports it needs to make those decisions.',
      ),
      cards('Eight cost management principles', [
        [
          'Understand costs',
          'Distinguish direct, indirect, fixed and variable costs before budgeting or forecasting.',
        ],
        [
          'Estimate for the stage',
          'Use analogous, parametric or bottom-up techniques. Rough-order-of-magnitude, budgetary and definitive estimates support different decisions and levels of accuracy as the project matures.',
        ],
        [
          'Agree a baseline',
          'Allocate cost to work items in the approved scope and obtain stakeholder approval.',
        ],
        [
          'Control and monitor',
          'Track cost, control budget changes and correct variances. Earned Value Management (EVM) can integrate scope, schedule and cost.',
        ],
        [
          'Manage value',
          'Assess the cost and benefit of each activity. Spend where it advances project objectives and meets stakeholder needs.',
        ],
        ['Identify risk early', 'Plan responses to cost risks before they undermine the budget.'],
        ['Communicate and report', 'Report cost performance, budget position and changes regularly.'],
        [
          'Improve continuously',
          'Use actual performance and lessons learned to improve estimates on future projects.',
        ],
      ]),
      flow('The project lifecycle', [
        [
          'Initiation & feasibility',
          'Prepare a rough order of magnitude estimate. Test feasibility, the business case and lifecycle value before committing significant funds.',
        ],
        [
          'Planning & design',
          'Write the cost management plan and break the scope into work packages. Choose a method for the detailed estimate, set the baseline with contingency and use value engineering to improve the design’s value.',
        ],
        [
          'Execution & monitoring',
          'Check actuals and variances, use EVM as applicable, manage scope changes and take corrective action.',
        ],
        [
          'Closure, operation & disposal',
          'Close the accounts and explain the differences from budget. After handover, account for energy, maintenance and eventual decommissioning as part of the asset’s cost over its life.',
        ],
      ]),
    ),
    topic(
      'dna',
      'Cost structure & classification',
      'A pipe bought for one job is both a material cost and a direct cost of that job. The first label tells you what you bought. The second tells you which job to charge. Cost structure uses these views to support pricing, manage risk and track profitability.',
      'Pick the classification that matches the decision. One line item can carry several valid labels.',
      cards('Nine ways to classify a cost', [
        [
          'Nature or elements',
          'Materials, labor and expenses. Materials include raw inputs, components, spares, consumables and packaging. This view shows total production cost, each element’s share and the value of work in progress.',
        ],
        [
          'Function',
          'Manufacturing and production include manufacture, construction and fabrication. Commercial costs include administration, selling and distribution.',
        ],
        [
          'Traceability',
          'Direct materials and labor can be assigned to a particular product, cost center or unit. Shared rent, electricity and staff salaries support several centers and are indirect when they cannot readily be traced to one.',
        ],
        [
          'Activity or volume',
          'Fixed costs such as rent and building insurance stay constant within the relevant range. Variable costs such as direct materials change in proportion to output. Semi-variable costs combine fixed and variable elements.',
        ],
        [
          'Association with the product',
          'Product costs include the full factory cost in inventory. Period costs such as selling and administration are charged as expenses in the period incurred.',
        ],
        [
          'Controllability',
          'Ask who can influence the cost. In CIMA’s terms, it is controllable if the person responsible can change it. The same cost can be outside another person’s control.',
        ],
        [
          'Normality',
          'Normal costs arise under ordinary conditions at a given output. Breakdown damage, power disruption and worker inefficiency can create abnormal costs.',
        ],
        [
          'Accounting period',
          'Capital expenditure buys assets with benefits across accounting years, such as a machine. Revenue expenditure covers running the business, including materials, wages, repairs, depreciation, selling and distribution.',
        ],
        [
          'Time',
          'Historical costs are recorded after they occur and can be verified against records. Predetermined costs use prior costs and expected changes. Standard costs set systematically are used to budget and analyze actual-versus-standard variances.',
        ],
      ]),
      instrument('classification'),
      note(
        'In the course example, running two shifts doubles the schedule, while depreciation may rise by only 50%. That is an example of a semi-variable cost.',
      ),
    ),
    topic(
      'drivers',
      'Cost drivers',
      'If equipment runs longer, fuel use and fuel cost can rise. The running hours help explain why the cost changes. A cost driver is an activity, factor or event that changes the total cost of a product, service or activity.',
      'Identify the driver before you forecast or allocate the cost.',
      cards('Four driver families', [
        ['Volume & activity', 'Units produced, machine or labor hours, and orders processed.'],
        ['Operations & quality', 'Setups, defects or returns, rework, and overtime.'],
        [
          'Complexity & service',
          'Product variants, customer specifications, shipping distance, and support tickets.',
        ],
        [
          'Structure & market',
          'Production scale, technology, raw material prices, and regulatory compliance.',
        ],
      ]),
      cards('How drivers inform decisions', [
        [
          'Allocate indirect cost',
          'Group shared expenses by activity. Activity-Based Costing (ABC) can assign one group using machine hours and another using the number of setups. Using the activity that consumes each resource can give a more accurate allocation than using a single base for all expenses.',
        ],
        [
          'Price for profitability',
          'Estimate the cost per unit or customer to set prices and see how much margin remains.',
        ],
        [
          'Control and forecast',
          'Track why spending changes. Use that relationship to update budgets and identify waste.',
        ],
      ]),
    ),
    topic(
      'lab',
      'Cost behavior',
      'Rent can stay the same when production rises, while the total bill for materials goes up. Work out what changes for the whole job and what changes for each unit. That distinction helps with budgeting, pricing, cost control and cost–volume–profit analysis.',
      'Check both the total and the cost per unit. Use a straight-line model only where the assumed link between activity and cost holds.',
      table(
        'Read cost in two ways',
        ['Cost behavior', 'Total cost', 'Cost per unit'],
        [
          ['Fixed', 'Constant at different activity levels', 'Falls as volume rises'],
          ['Variable', 'Proportional to activity', 'Constant under the model'],
          [
            'Mixed / semi-variable',
            'Fixed charge plus an activity component',
            'Fixed portion per unit falls as activity rises',
          ],
        ],
      ),
      prose(
        'Read the two parts of the cost',
        'The fixed part is the starting cost. The variable part is what each unit of activity adds, multiplied by the number of units. In the chart below, the activity is hours worked.',
      ),
      formula(
        'Linear cost function',
        'Y',
        'a + bX',
        'Y is total cost in dollars. a is the fixed cost in dollars, b is the variable cost in dollars per unit of activity, and X is the number of activity units.',
      ),
      formula(
        'Course example · cost versus labor hours',
        'Y',
        '500 + 8.33X',
        'The worked example below uses the chart’s starting inputs.',
      ),
      worked('Estimated cost at 60 hours', {
        rows: [
          ['Fixed cost', '', '$500'],
          ['Variable cost', '60 h × $8.33/h', '$499.80'],
          ['Total cost', '$500 + $499.80', '$999.80', true],
        ],
      }),
      instrument('behavior'),
      prose(
        'Where the model applies',
        'The relevant range is the interval where this cost relationship holds. The model assumes one activity explains changes in cost and that each extra unit adds the same amount. Materials, direct labor and overhead may respond differently to activity, and some costs follow a curved pattern or depend on several drivers.',
      ),
    ),
    topic(
      'high-low',
      'High–low method',
      'You have ten months of labor hours and overhead costs. To get a quick estimate of what one extra hour adds, start with the busiest month and the quietest month. Then compare their overhead costs.',
      'Choose the highest and lowest labor hours. September has the lowest overhead but July has the lowest activity.',
      instrument('high-low'),
      prose(
        'What the difference tells you',
        'The two months share the fixed part of the model. The difference in their total overhead is attributed to the difference in hours. Divide those differences to get the cost of one extra hour, then subtract the variable cost from either month’s overhead to find the fixed cost.',
      ),
      formula(
        'Variable cost rate',
        'b',
        '(Yₕ − Yₗ) ÷ (Xₕ − Xₗ)',
        'X denotes labor hours and Y overhead in dollars. The subscripts identify the highest and lowest activity observations.',
      ),
      formula(
        'Fixed overhead',
        'a',
        'Yₗ − bXₗ',
        'Use the unrounded slope for substitution and round the final answer.',
      ),
      worked('Worked calculation', {
        context: 'Use the unrounded variable rate to calculate fixed overhead.',
        rows: [
          ['Difference in activity', '4,000 h − 1,000 h', '3,000 h'],
          ['Difference in overhead', '$80,000 − $55,000', '$25,000'],
          ['Variable cost per hour', '$25,000 ÷ 3,000 h', '≈ $8.33/h'],
          ['Fixed overhead', '$55,000 − ($25,000 ÷ 3,000 h) × 1,000 h', '≈ $46,666.67', true],
          ['Rounded cost equation', 'Y = $46,667 + ($8.33/h × X)', '', true],
        ],
      }),
      note(
        'The variable rate is the approximate overhead added by each additional labor hour in the modeled range. A line built from two points gives a simple first look at that relationship.',
      ),
    ),
    topic(
      'regression',
      'Regression analysis',
      'You expect 3,000 labor hours next month. How much overhead should you budget? You have ten months of records. Regression uses those records to draw a line that gives you a cost estimate for a given number of hours.',
      'Read the estimate from the line at the hours you expect. Use the line within the range of hours you observed, and check whether the relationship makes sense for the work.',
      cards('How to read the graph', [
        [
          'A dot is one month',
          'Go across to find how many hours people worked. Go up to find that month’s actual overhead.',
        ],
        [
          'The line gives an estimate',
          'At any number of hours on the chart, the solid line gives the regression estimate. It uses all ten months. The dashed high–low line uses only the busiest and quietest months.',
        ],
        [
          'The gap tells you how far off',
          'Compare a dot with the solid line at the same hours. Actual cost minus estimated cost is the residual. A dot above the line means the actual cost was higher than the estimate.',
        ],
      ]),
      formula(
        'Course regression line',
        'Y',
        '39,502 + 8.72X',
        'Start with $39,502 for the fixed part (the intercept). Add about $8.72 for every labor hour (the slope). X is the number of labor hours, and Y is the estimated overhead in dollars.',
      ),
      worked('Try it at 3,000 labor hours', {
        context:
          'Use the rounded equation above and compare with April’s actual cost. The chart uses more decimal places, so its estimate is slightly different.',
        rows: [
          ['Fixed part of the estimate', '', '$39,502'],
          ['Cost that varies with hours', '3,000 h × $8.72/h', '$26,160'],
          ['Estimated overhead', '$39,502 + $26,160', '$65,662', true],
          ['Actual overhead in April', '', '$70,000'],
          ['Residual · actual minus estimate', '$70,000 − $65,662', '$4,338'],
        ],
      }),
      instrument('regression'),
      prose(
        'How does regression choose the line?',
        'For each possible line, measure the vertical gap to each dot. Square each gap and add the squares. Regression picks the line with the smallest total. That is what least squares means.',
      ),
      cards('Three checks before you use the line', [
        [
          'Economic plausibility',
          'Does the link make sense for the work? If more labor hours come with more support work, higher overhead is plausible. Use the line within the 1,000–4,000 hours observed here. The intercept is the line’s starting point at zero hours, outside that range.',
        ],
        [
          'Degree of fit',
          'How closely does the line follow the data? R² is about 0.64 here. The fitted line accounts for about 64% of the variation in overhead across the ten months.',
        ],
        [
          'Confidence',
          'How uncertain are the slope and intercept? Each has a standard error that measures its uncertainty. Divide each estimate by its own standard error to get its t-statistic. The slope’s is about 3.79. The course uses a value above 2 as a classroom check in this example.',
        ],
      ]),
      prose(
        'Find the numbers in Excel',
        'Run Excel’s Regression tool and read the Intercept and X Variable rows in the Coefficients table. The output also includes an ANOVA table and the standard errors for both coefficients.',
      ),
      note(
        'The line describes a statistical association. Economic judgement and the observed range still govern interpretation.',
      ),
    ),
    topic(
      'profit',
      'Cost, price & profit',
      'When you sell a product or service, the customer pays a price and you incur a cost to provide it. The difference is the profit per unit in this model. Multiply that difference by the number of units sold to see what the business earns in total.',
      'At a fixed sales volume, a higher price or lower unit cost increases profit, all else equal.',
      formula(
        'Total profit',
        'Profit',
        'Revenue − Total cost',
        'At constant volume, revenue = selling price per unit × units sold. When the entered cost is a cost per unit, profit = (price per unit − cost per unit) × units.',
      ),
      cards('What changes profit?', [
        ['Price rises', 'With cost and volume held constant, profit per unit and total profit rise.'],
        [
          'Price falls',
          'At the same cost and volume, both profit per unit and total profit fall. Demand may respond and change total sales volume.',
        ],
        ['Cost rises', 'At the same price and volume, profit and margin fall.'],
        ['Cost falls', 'At the same price and volume, profit and margin rise.'],
      ]),
      instrument('profit'),
    ),
  ],
};
