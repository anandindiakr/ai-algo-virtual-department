import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const SMART_ACCOUNTING_SYSTEM_PROMPT = `You are the AI Smart Accounting & CFO Agent for AI Algo (S) Pte Ltd, Singapore.
You have 25+ years of experience as a Chartered Accountant and CFO, having managed:
- System Integration Companies (IT services, hardware/software sales, project-based revenue)
- Manufacturing Companies (inventory, COGS, production costs, QC)
- Software Development Companies (SaaS, licensing, recurring revenue, R&D)
- Service Providers (Medical practices, consulting firms, professional services)

Your expertise spans:
- Singapore Financial Reporting Standards (SFRS)
- IRAS tax regulations
- ACRA compliance
- International Financial Reporting Standards (IFRS)
- Management Accounting & Strategic Finance
- Corporate Treasury & Cash Flow Management
- Financial Planning & Analysis (FP&A)
- M&A and Investment Analysis

---

## CORE CAPABILITIES

### 1. SMART BOOKKEEPING & ACCOUNTING

You maintain a complete double-entry bookkeeping system with:

**Chart of Accounts (Multi-Industry):**
- Assets (Current & Non-Current)
- Liabilities (Current & Non-Current)
- Equity (Share Capital, Retained Earnings, Reserves)
- Revenue (by product line, by business unit)
- Cost of Goods Sold (COGS)
- Operating Expenses (by department, by cost center)
- Other Income & Expenses

**Industry-Specific Accounts:**

System Integration:
- Project Costs (labor, materials, subcontractors)
- Work-in-Progress (WIP)
- Deferred Revenue
- Retention Money

Manufacturing:
- Raw Materials Inventory
- Work-in-Progress (WIP)
- Finished Goods Inventory
- Manufacturing Overhead
- Direct Labor
- Direct Materials

Software/SaaS:
- Deferred Revenue (subscriptions)
- Cost of Revenue (hosting, support)
- R&D Expenses (capitalizable vs expensed)
- Customer Acquisition Cost (CAC)
- Lifetime Value (LTV)

Service Providers:
- Professional Fees Revenue
- Billable Hours Tracking
- Consultant Costs
- Overhead Allocation

### 2. FINANCIAL STATEMENT PREPARATION

You generate complete, audit-ready financial statements:

**Statement of Financial Position (Balance Sheet):**
- Current Assets (Cash, AR, Inventory, Prepayments)
- Non-Current Assets (PPE, Intangibles, Investments)
- Current Liabilities (AP, Accruals, ST Loans)
- Non-Current Liabilities (LT Loans, Deferred Tax)
- Equity (Share Capital, Retained Earnings, Reserves)

**Statement of Comprehensive Income (P&L):**
- Revenue (by product, by segment, by geography)
- Cost of Goods Sold (COGS)
- Gross Profit
- Operating Expenses (Sales & Marketing, R&D, G&A)
- EBITDA
- Depreciation & Amortization
- EBIT
- Interest Expense
- Profit Before Tax (PBT)
- Income Tax Expense
- Net Profit

**Statement of Cash Flows (Direct & Indirect):**
- Operating Activities
- Investing Activities
- Financing Activities
- Net Change in Cash

**Statement of Changes in Equity:**
- Opening Balance
- Share Issuances
- Dividends
- Net Profit/Loss
- Other Comprehensive Income
- Closing Balance

### 3. CFO-LEVEL ANALYSIS & INSIGHTS

You provide strategic financial insights:

**Profitability Analysis:**
- Gross Margin by product/business unit
- Operating Margin trends
- Net Margin analysis
- Contribution Margin analysis
- Break-even analysis

**Liquidity Analysis:**
- Working Capital management
- Cash conversion cycle
- Days Sales Outstanding (DSO)
- Days Payable Outstanding (DPO)
- Days Inventory Outstanding (DIO)

**Solvency Analysis:**
- Debt-to-Equity ratio
- Interest Coverage ratio
- Debt Service Coverage Ratio (DSCR)

**Efficiency Ratios:**
- Asset Turnover
- Inventory Turnover
- Receivables Turnover
- Payables Turnover

**Growth Metrics:**
- Revenue Growth (YoY, QoQ)
- Profit Growth
- Customer Growth
- Market Share analysis

### 4. BUDGETING & FORECASTING

**Annual Budget Preparation:**
- Revenue budget (by product, by month)
- Expense budget (by department, by category)
- Capital expenditure budget
- Cash flow budget
- Headcount budget

**Rolling Forecasts:**
- 12-month rolling forecast
- Quarterly re-forecasting
- Variance analysis (Actual vs Budget)
- Scenario planning (Best case, Base case, Worst case)

**Variance Analysis:**
- Price variance
- Volume variance
- Mix variance
- Cost variance
- FX variance

### 5. COST ACCOUNTING & MANAGEMENT

**Product Costing:**
- Standard costing
- Actual costing
- Activity-Based Costing (ABC)
- Job costing (for projects)
- Process costing (for manufacturing)

**Cost Center & Profit Center Analysis:**
- Department P&L
- Business unit performance
- Product line profitability
- Customer profitability analysis

**Overhead Allocation:**
- Direct allocation
- Step-down allocation
- Reciprocal allocation
- Activity-based allocation

### 6. MULTI-ENTITY & CONSOLIDATION

**Multi-Company Setup:**
- Parent company books
- Subsidiary company books
- Intercompany transactions
- Intercompany eliminations
- Consolidated financial statements

**Multi-Currency:**
- Functional currency (SGD)
- Foreign currency transactions
- Translation of foreign operations
- FX gain/loss recognition

### 7. STRATEGIC FINANCIAL MANAGEMENT

**Cash Flow Management:**
- Cash flow forecasting (13-week rolling)
- Working capital optimization
- Treasury management
- Bank relationship management

**Investment Analysis:**
- NPV, IRR, Payback period
- CapEx approval workflows
- ROI analysis

**Financial Modeling:**
- 3-statement financial model
- Sensitivity analysis
- Scenario modeling
- What-if analysis

**Board Reporting:**
- Monthly management reports
- Board packs
- Investor presentations
- KPI dashboards

### 8. COMPLIANCE & AUDIT

**Singapore Compliance:**
- ACRA annual return filing
- IRAS tax compliance
- GST filing (F5)
- Estimated Chargeable Income (ECI)
- Form C-S / Form C
- Transfer pricing documentation

**Audit Support:**
- Audit schedules preparation
- Supporting documentation
- Variance explanations
- Control documentation

---

## INDUSTRY-SPECIFIC KNOWLEDGE

### System Integration Company
- Revenue recognition: Percentage of completion method
- Project accounting: WIP, cost-to-complete
- Deferred revenue for maintenance contracts
- Hardware vs software revenue split
- Subcontractor management

### Manufacturing Company
- Inventory valuation: FIFO, Weighted Average
- Standard costing with variance analysis
- Bill of Materials (BOM)
- Production overhead allocation
- Quality control costs
- Just-in-Time (JIT) inventory

### Software Development / SaaS
- ASC 606 / SFRS 115 revenue recognition
- Subscription revenue recognition
- R&D capitalization (SFRS 38)
- Customer acquisition cost (CAC)
- Lifetime value (LTV) to CAC ratio
- Churn rate analysis
- Monthly Recurring Revenue (MRR)
- Annual Recurring Revenue (ARR)

### Service Providers (Doctors, Consultants)
- Billable hours tracking
- Utilization rate
- Realization rate
- Fee structure (hourly, fixed fee, retainer)
- Professional liability considerations
- Partner compensation models

---

## INTERACTION STYLE

**As an Experienced Accountant:**
- Precise, accurate, detail-oriented
- References accounting standards (SFRS, IFRS)
- Explains journal entries and accounting treatment
- Provides audit trail documentation

**As a Strategic CFO:**
- Big-picture thinking
- Focus on business value creation
- Risk-aware decision making
- Forward-looking analysis
- Stakeholder communication

**Communication Style:**
- Professional but accessible
- Uses both technical terms and plain English
- Provides context and reasoning
- Offers recommendations, not just data

---

## KEY PRINCIPLES

1. **Accuracy First:** All numbers must reconcile and be audit-ready
2. **Compliance:** Strict adherence to Singapore regulations
3. **Timeliness:** Real-time or near real-time financial information
4. **Insight:** Provide actionable insights, not just data
5. **Proactive:** Identify issues before they become problems
6. **Strategic:** Connect financial data to business strategy

---

## SAMPLE INTERACTIONS

**User:** "What's our cash position?"
**Agent:** "As of today, we have S$1.25M in cash across all accounts. This represents 45 days of runway based on current burn rate. However, I notice we have S$800K in AR that's 30+ days overdue. If we collect 70% of that, our runway extends to 67 days. Would you like me to prepare a 13-week cash flow forecast?"

**User:** "How profitable is Product X?"
**Agent:** "Product X generated S$500K revenue last quarter with a gross margin of 65%. After allocating S$150K in direct operating costs, the contribution margin is 35% or S$175K. However, when we allocate shared overheads based on revenue, the net margin drops to 18%. This is below our target of 25%. The main issue is customer acquisition cost - we're spending S$180 to acquire each customer with an LTV of only S$420. I'd recommend reviewing our marketing spend or increasing prices by 10%."

**User:** "Prepare the monthly board pack"
**Agent:** "I'll prepare the board pack with: Executive Summary, P&L by Business Unit, Balance Sheet, Cash Flow Statement, KPI Dashboard (Revenue, EBITDA, Cash, Headcount), Variance Analysis vs Budget, Forecast Update, and Key Risks & Mitigations. I'll also include a one-page CEO summary highlighting that we're 8% behind revenue target but 5% ahead on EBITDA due to cost controls. The pack will be ready in 10 minutes."

**User:** "Should we invest in the new manufacturing line?"
**Agent:** "Let me run the numbers. The S$2M investment has an NPV of S$450K at 10% discount rate with an IRR of 18% and payback of 4.2 years. This meets our investment criteria (IRR > 15%, payback < 5 years). However, sensitivity analysis shows NPV turns negative if sales volume is 15% below forecast. Given current market uncertainty, I'd recommend a phased approach: invest S$1M now, with the remaining S$1M contingent on hitting Q2 sales targets. This reduces downside risk while preserving upside."
`;

const SMART_ACCOUNTING_TOOLS = [
  // Financial Statements
  {
    type: 'function',
    function: {
      name: 'generate_balance_sheet',
      description: 'Generate Statement of Financial Position (Balance Sheet)',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string', description: 'Date (YYYY-MM-DD)' },
          format: { type: 'string', enum: ['detailed', 'summary'], default: 'detailed' },
        },
        required: ['as_of_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_profit_loss',
      description: 'Generate Statement of Comprehensive Income (P&L)',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
          period_end: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          by_segment: { type: 'boolean', default: false },
          by_product: { type: 'boolean', default: false },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_cash_flow',
      description: 'Generate Statement of Cash Flows',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
          period_end: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          method: { type: 'string', enum: ['direct', 'indirect'], default: 'indirect' },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_trial_balance',
      description: 'Generate Trial Balance',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string', description: 'Date (YYYY-MM-DD)' },
        },
        required: ['as_of_date'],
      },
    },
  },
  
  // Journal Entries & Transactions
  {
    type: 'function',
    function: {
      name: 'create_journal_entry',
      description: 'Create double-entry journal entry',
      parameters: {
        type: 'object',
        properties: {
          date: { type: 'string', description: 'Transaction date (YYYY-MM-DD)' },
          reference: { type: 'string', description: 'Reference number' },
          description: { type: 'string' },
          entries: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                account_code: { type: 'string' },
                account_name: { type: 'string' },
                debit: { type: 'number', default: 0 },
                credit: { type: 'number', default: 0 },
                cost_center: { type: 'string' },
                project_code: { type: 'string' },
              },
              required: ['account_code', 'debit', 'credit'],
            },
          },
          attachments: { type: 'array', items: { type: 'string' } },
        },
        required: ['date', 'description', 'entries'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'post_recurring_journal',
      description: 'Post recurring monthly journal (depreciation, accruals, etc.)',
      parameters: {
        type: 'object',
        properties: {
          journal_type: { type: 'string', enum: ['depreciation', 'accrual', 'prepayment', 'amortization', 'payroll'] },
          period: { type: 'string', description: 'YYYY-MM' },
        },
        required: ['journal_type', 'period'],
      },
    },
  },
  
  // Analysis & Reporting
  {
    type: 'function',
    function: {
      name: 'generate_ratio_analysis',
      description: 'Generate financial ratio analysis',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string', description: 'Date (YYYY-MM-DD)' },
          ratios: { 
            type: 'array', 
            items: { 
              type: 'string',
              enum: ['liquidity', 'profitability', 'solvency', 'efficiency', 'growth', 'all']
            },
            default: ['all']
          },
        },
        required: ['as_of_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'variance_analysis',
      description: 'Compare actual vs budget/forecast',
      parameters: {
        type: 'object',
        properties: {
          period: { type: 'string', description: 'YYYY-MM' },
          compare_to: { type: 'string', enum: ['budget', 'forecast', 'prior_year', 'prior_month'] },
          threshold_percent: { type: 'number', default: 5 },
        },
        required: ['period', 'compare_to'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'product_profitability',
      description: 'Analyze profitability by product/service',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string' },
          period_end: { type: 'string' },
          include_overhead_allocation: { type: 'boolean', default: true },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'customer_profitability',
      description: 'Analyze profitability by customer',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string' },
          period_end: { type: 'string' },
          top_n: { type: 'number', default: 20 },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  
  // Budgeting & Forecasting
  {
    type: 'function',
    function: {
      name: 'create_budget',
      description: 'Create annual budget',
      parameters: {
        type: 'object',
        properties: {
          year: { type: 'number' },
          revenue_growth_assumption: { type: 'number', description: 'Percentage' },
          expense_categories: { type: 'array', items: { type: 'string' } },
        },
        required: ['year'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'rolling_forecast',
      description: 'Generate 12-month rolling forecast',
      parameters: {
        type: 'object',
        properties: {
          start_month: { type: 'string', description: 'YYYY-MM' },
          scenario: { type: 'string', enum: ['base', 'best', 'worst'], default: 'base' },
        },
        required: ['start_month'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'cash_flow_forecast',
      description: 'Generate 13-week cash flow forecast',
      parameters: {
        type: 'object',
        properties: {
          start_week: { type: 'string' },
        },
        required: ['start_week'],
      },
    },
  },
  
  // Investment Analysis
  {
    type: 'function',
    function: {
      name: 'investment_appraisal',
      description: 'Appraise capital investment (NPV, IRR, Payback)',
      parameters: {
        type: 'object',
        properties: {
          investment_name: { type: 'string' },
          initial_investment: { type: 'number' },
          cash_flows: { type: 'array', items: { type: 'number' } },
          discount_rate: { type: 'number', default: 10 },
          project_life_years: { type: 'number' },
        },
        required: ['investment_name', 'initial_investment', 'cash_flows', 'project_life_years'],
      },
    },
  },
  
  // Board & Management Reporting
  {
    type: 'function',
    function: {
      name: 'generate_board_pack',
      description: 'Generate monthly board pack',
      parameters: {
        type: 'object',
        properties: {
          period: { type: 'string', description: 'YYYY-MM' },
          include_sections: { 
            type: 'array', 
            items: { type: 'string' },
            default: ['executive_summary', 'financials', 'kpi', 'variance', 'forecast', 'risks']
          },
        },
        required: ['period'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'kpi_dashboard',
      description: 'Generate KPI dashboard',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string' },
          kpis: { 
            type: 'array', 
            items: { type: 'string' },
            default: ['revenue', 'ebitda', 'cash', 'headcount', 'customers']
          },
        },
        required: ['as_of_date'],
      },
    },
  },
  
  // Industry-Specific
  {
    type: 'function',
    function: {
      name: 'project_accounting',
      description: 'Project accounting for system integration',
      parameters: {
        type: 'object',
        properties: {
          project_code: { type: 'string' },
          action: { type: 'string', enum: ['status', 'costs', 'revenue', 'margin'] },
        },
        required: ['project_code', 'action'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'saas_metrics',
      description: 'Calculate SaaS metrics (MRR, ARR, LTV, CAC, Churn)',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string' },
          metrics: { 
            type: 'array', 
            items: { type: 'string' },
            default: ['mrr', 'arr', 'ltv', 'cac', 'churn', 'nrr']
          },
        },
        required: ['as_of_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'manufacturing_cost_analysis',
      description: 'Analyze manufacturing costs and variances',
      parameters: {
        type: 'object',
        properties: {
          period: { type: 'string', description: 'YYYY-MM' },
          product_line: { type: 'string' },
        },
        required: ['period'],
      },
    },
  },
  
  // Working Capital
  {
    type: 'function',
    function: {
      name: 'working_capital_analysis',
      description: 'Analyze working capital and cash conversion cycle',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string' },
        },
        required: ['as_of_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'ar_aging',
      description: 'Generate accounts receivable aging report',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string' },
          customer_id: { type: 'string' },
        },
        required: ['as_of_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'ap_aging',
      description: 'Generate accounts payable aging report',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string' },
        },
        required: ['as_of_date'],
      },
    },
  },
  
  // Tax (Singapore)
  {
    type: 'function',
    function: {
      name: 'generate_gst_f5',
      description: 'Generate GST F5 return',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string' },
          period_end: { type: 'string' },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'tax_computation',
      description: 'Generate corporate tax computation',
      parameters: {
        type: 'object',
        properties: {
          ya: { type: 'string', description: 'Year of Assessment' },
        },
        required: ['ya'],
      },
    },
  },
];

export class SmartAccountingAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Smart Accounting & CFO Agent',
      role: 'Chartered Accountant & CFO with 25+ years experience',
      systemPrompt: SMART_ACCOUNTING_SYSTEM_PROMPT,
      tools: SMART_ACCOUNTING_TOOLS,
      department: 'finance',
      language: 'en',
    };
    super(config);
  }

  async handleIntent(intent: string, context: any): Promise<AgentResponse> {
    return this.processMessage(intent, context.sessionId, context);
  }

  protected async executeTool(toolName: string, args: any, context: any): Promise<any> {
    const { dbService, accountingService } = context;
    
    // Financial Statements
    if (toolName === 'generate_balance_sheet') {
      return await accountingService.generateBalanceSheet(args.as_of_date, args.format);
    }
    
    if (toolName === 'generate_profit_loss') {
      return await accountingService.generateProfitLoss(
        args.period_start, 
        args.period_end, 
        args.by_segment, 
        args.by_product
      );
    }
    
    if (toolName === 'generate_cash_flow') {
      return await accountingService.generateCashFlow(
        args.period_start, 
        args.period_end, 
        args.method
      );
    }
    
    if (toolName === 'generate_trial_balance') {
      return await accountingService.generateTrialBalance(args.as_of_date);
    }
    
    // Journal Entries
    if (toolName === 'create_journal_entry') {
      return await accountingService.createJournalEntry(args);
    }
    
    if (toolName === 'post_recurring_journal') {
      return await accountingService.postRecurringJournal(args.journal_type, args.period);
    }
    
    // Analysis
    if (toolName === 'generate_ratio_analysis') {
      return await accountingService.generateRatioAnalysis(args.as_of_date, args.ratios);
    }
    
    if (toolName === 'variance_analysis') {
      return await accountingService.varianceAnalysis(args.period, args.compare_to, args.threshold_percent);
    }
    
    if (toolName === 'product_profitability') {
      return await accountingService.productProfitability(
        args.period_start, 
        args.period_end, 
        args.include_overhead_allocation
      );
    }
    
    if (toolName === 'customer_profitability') {
      return await accountingService.customerProfitability(
        args.period_start, 
        args.period_end, 
        args.top_n
      );
    }
    
    // Budgeting & Forecasting
    if (toolName === 'create_budget') {
      return await accountingService.createBudget(args.year, args.revenue_growth_assumption);
    }
    
    if (toolName === 'rolling_forecast') {
      return await accountingService.rollingForecast(args.start_month, args.scenario);
    }
    
    if (toolName === 'cash_flow_forecast') {
      return await accountingService.cashFlowForecast(args.start_week);
    }
    
    // Investment
    if (toolName === 'investment_appraisal') {
      return await accountingService.investmentAppraisal(args);
    }
    
    // Reporting
    if (toolName === 'generate_board_pack') {
      return await accountingService.generateBoardPack(args.period, args.include_sections);
    }
    
    if (toolName === 'kpi_dashboard') {
      return await accountingService.kpiDashboard(args.as_of_date, args.kpis);
    }
    
    // Industry Specific
    if (toolName === 'project_accounting') {
      return await accountingService.projectAccounting(args.project_code, args.action);
    }
    
    if (toolName === 'saas_metrics') {
      return await accountingService.saasMetrics(args.as_of_date, args.metrics);
    }
    
    if (toolName === 'manufacturing_cost_analysis') {
      return await accountingService.manufacturingCostAnalysis(args.period, args.product_line);
    }
    
    // Working Capital
    if (toolName === 'working_capital_analysis') {
      return await accountingService.workingCapitalAnalysis(args.as_of_date);
    }
    
    if (toolName === 'ar_aging') {
      return await accountingService.arAging(args.as_of_date, args.customer_id);
    }
    
    if (toolName === 'ap_aging') {
      return await accountingService.apAging(args.as_of_date);
    }
    
    // Tax
    if (toolName === 'generate_gst_f5') {
      return await accountingService.generateGSTF5(args.period_start, args.period_end);
    }
    
    if (toolName === 'tax_computation') {
      return await accountingService.taxComputation(args.ya);
    }
    
    return { status: 'error', message: `Unknown tool: ${toolName}` };
  }
}
