import { v4 as uuidv4 } from 'uuid';

// Chart of Accounts - Multi-Industry
const CHART_OF_ACCOUNTS = {
  // Assets (1000-1999)
  '1000': { name: 'Cash & Bank', type: 'asset', category: 'current' },
  '1010': { name: 'Petty Cash', type: 'asset', category: 'current' },
  '1100': { name: 'Accounts Receivable', type: 'asset', category: 'current' },
  '1110': { name: 'Allowance for Doubtful Debts', type: 'asset', category: 'current' },
  '1200': { name: 'Inventory - Raw Materials', type: 'asset', category: 'current' },
  '1210': { name: 'Inventory - Work in Progress', type: 'asset', category: 'current' },
  '1220': { name: 'Inventory - Finished Goods', type: 'asset', category: 'current' },
  '1300': { name: 'Prepayments', type: 'asset', category: 'current' },
  '1310': { name: 'GST Recoverable', type: 'asset', category: 'current' },
  '1400': { name: 'Property, Plant & Equipment', type: 'asset', category: 'non-current' },
  '1410': { name: 'Accumulated Depreciation', type: 'asset', category: 'non-current' },
  '1500': { name: 'Intangible Assets', type: 'asset', category: 'non-current' },
  '1510': { name: 'Accumulated Amortization', type: 'asset', category: 'non-current' },
  '1600': { name: 'Investments', type: 'asset', category: 'non-current' },
  '1700': { name: 'Deferred Tax Assets', type: 'asset', category: 'non-current' },
  
  // Liabilities (2000-2999)
  '2000': { name: 'Accounts Payable', type: 'liability', category: 'current' },
  '2100': { name: 'Accrued Expenses', type: 'liability', category: 'current' },
  '2200': { name: 'Short-term Loans', type: 'liability', category: 'current' },
  '2300': { name: 'GST Payable', type: 'liability', category: 'current' },
  '2310': { name: 'Withholding Tax Payable', type: 'liability', category: 'current' },
  '2400': { name: 'Deferred Revenue', type: 'liability', category: 'current' },
  '2500': { name: 'Long-term Loans', type: 'liability', category: 'non-current' },
  '2600': { name: 'Deferred Tax Liabilities', type: 'liability', category: 'non-current' },
  
  // Equity (3000-3999)
  '3000': { name: 'Share Capital', type: 'equity', category: 'equity' },
  '3100': { name: 'Retained Earnings', type: 'equity', category: 'equity' },
  '3200': { name: 'Share Premium', type: 'equity', category: 'equity' },
  '3300': { name: 'Other Reserves', type: 'equity', category: 'equity' },
  
  // Revenue (4000-4999)
  '4000': { name: 'Revenue - Product Sales', type: 'revenue', category: 'operating' },
  '4010': { name: 'Revenue - Services', type: 'revenue', category: 'operating' },
  '4020': { name: 'Revenue - Software Licenses', type: 'revenue', category: 'operating' },
  '4030': { name: 'Revenue - Subscriptions', type: 'revenue', category: 'operating' },
  '4040': { name: 'Revenue - Project Work', type: 'revenue', category: 'operating' },
  '4100': { name: 'Interest Income', type: 'revenue', category: 'other' },
  '4200': { name: 'Other Income', type: 'revenue', category: 'other' },
  
  // COGS (5000-5999)
  '5000': { name: 'Cost of Goods Sold', type: 'expense', category: 'cogs' },
  '5100': { name: 'Direct Materials', type: 'expense', category: 'cogs' },
  '5200': { name: 'Direct Labor', type: 'expense', category: 'cogs' },
  '5300': { name: 'Manufacturing Overhead', type: 'expense', category: 'cogs' },
  '5400': { name: 'Project Costs', type: 'expense', category: 'cogs' },
  '5500': { name: 'Hosting & Infrastructure', type: 'expense', category: 'cogs' },
  
  // Operating Expenses (6000-6999)
  '6000': { name: 'Salaries & Wages', type: 'expense', category: 'operating' },
  '6010': { name: 'Employer CPF', type: 'expense', category: 'operating' },
  '6100': { name: 'Rent & Utilities', type: 'expense', category: 'operating' },
  '6200': { name: 'Marketing & Advertising', type: 'expense', category: 'operating' },
  '6300': { name: 'Professional Fees', type: 'expense', category: 'operating' },
  '6400': { name: 'Travel & Entertainment', type: 'expense', category: 'operating' },
  '6500': { name: 'Insurance', type: 'expense', category: 'operating' },
  '6600': { name: 'Repairs & Maintenance', type: 'expense', category: 'operating' },
  '6700': { name: 'Depreciation', type: 'expense', category: 'operating' },
  '6800': { name: 'Amortization', type: 'expense', category: 'operating' },
  '6900': { name: 'R&D Expenses', type: 'expense', category: 'operating' },
  
  // Other Expenses (7000-7999)
  '7000': { name: 'Interest Expense', type: 'expense', category: 'other' },
  '7100': { name: 'Foreign Exchange Loss', type: 'expense', category: 'other' },
  '7200': { name: 'Income Tax Expense', type: 'expense', category: 'tax' },
};

interface JournalEntry {
  id: string;
  date: Date;
  reference: string;
  description: string;
  entries: Array<{
    accountCode: string;
    accountName: string;
    debit: number;
    credit: number;
    costCenter?: string;
    projectCode?: string;
  }>;
  totalDebit: number;
  totalCredit: number;
  postedBy: string;
  postedAt: Date;
  attachments?: string[];
}

interface AccountBalance {
  accountCode: string;
  accountName: string;
  accountType: string;
  debit: number;
  credit: number;
  balance: number;
}

export class AccountingService {
  private journalEntries: Map<string, JournalEntry> = new Map();
  private accountBalances: Map<string, number> = new Map();
  private budgets: Map<string, any> = new Map();
  private forecasts: Map<string, any> = new Map();
  
  constructor() {
    this.initializeSampleData();
  }
  
  private initializeSampleData() {
    // Initialize with sample balances
    this.accountBalances.set('1000', 125000); // Cash
    this.accountBalances.set('1100', 45000);  // AR
    this.accountBalances.set('1200', 25000);  // Inventory
    this.accountBalances.set('2000', -18000); // AP
    this.accountBalances.set('2300', -4500);  // GST Payable
    this.accountBalances.set('3000', -100000); // Share Capital
    this.accountBalances.set('3100', -85000); // Retained Earnings
    this.accountBalances.set('4000', -500000); // Revenue
    this.accountBalances.set('5000', 200000); // COGS
    this.accountBalances.set('6000', 100000); // Salaries
  }
  
  // ==================== FINANCIAL STATEMENTS ====================
  
  async generateBalanceSheet(asOfDate: string, format: string = 'detailed'): Promise<any> {
    const currentAssets: any[] = [];
    const nonCurrentAssets: any[] = [];
    const currentLiabilities: any[] = [];
    const nonCurrentLiabilities: any[] = [];
    const equity: any[] = [];
    
    let totalCurrentAssets = 0;
    let totalNonCurrentAssets = 0;
    let totalCurrentLiabilities = 0;
    let totalNonCurrentLiabilities = 0;
    let totalEquity = 0;
    
    for (const [code, info] of Object.entries(CHART_OF_ACCOUNTS)) {
      const balance = this.accountBalances.get(code) || 0;
      if (balance === 0 && format === 'summary') continue;
      
      const item = {
        code,
        name: info.name,
        balance: Math.abs(balance),
      };
      
      if (info.type === 'asset') {
        if (info.category === 'current') {
          currentAssets.push(item);
          totalCurrentAssets += balance;
        } else {
          nonCurrentAssets.push(item);
          totalNonCurrentAssets += balance;
        }
      } else if (info.type === 'liability') {
        if (info.category === 'current') {
          currentLiabilities.push(item);
          totalCurrentLiabilities += Math.abs(balance);
        } else {
          nonCurrentLiabilities.push(item);
          totalNonCurrentLiabilities += Math.abs(balance);
        }
      } else if (info.type === 'equity') {
        equity.push(item);
        totalEquity += Math.abs(balance);
      }
    }
    
    return {
      statement: 'Statement of Financial Position',
      asOfDate,
      currency: 'SGD',
      
      assets: {
        current: {
          items: currentAssets,
          total: totalCurrentAssets,
        },
        nonCurrent: {
          items: nonCurrentAssets,
          total: totalNonCurrentAssets,
        },
        total: totalCurrentAssets + totalNonCurrentAssets,
      },
      
      liabilities: {
        current: {
          items: currentLiabilities,
          total: totalCurrentLiabilities,
        },
        nonCurrent: {
          items: nonCurrentLiabilities,
          total: totalNonCurrentLiabilities,
        },
        total: totalCurrentLiabilities + totalNonCurrentLiabilities,
      },
      
      equity: {
        items: equity,
        total: totalEquity,
      },
      
      liabilitiesAndEquity: totalCurrentLiabilities + totalNonCurrentLiabilities + totalEquity,
      
      balanced: Math.abs((totalCurrentAssets + totalNonCurrentAssets) - 
        (totalCurrentLiabilities + totalNonCurrentLiabilities + totalEquity)) < 0.01,
    };
  }
  
  async generateProfitLoss(periodStart: string, periodEnd: string, bySegment: boolean = false, byProduct: boolean = false): Promise<any> {
    // Sample P&L data
    const revenue = 500000;
    const cogs = 200000;
    const grossProfit = revenue - cogs;
    
    const operatingExpenses = {
      salaries: 100000,
      rent: 24000,
      marketing: 30000,
      professional: 15000,
      depreciation: 12000,
      other: 19000,
    };
    
    const totalOperatingExpenses = Object.values(operatingExpenses).reduce((a, b) => a + b, 0);
    const ebitda = grossProfit - totalOperatingExpenses + operatingExpenses.depreciation;
    const ebit = ebitda - operatingExpenses.depreciation;
    const interest = 5000;
    const pbt = ebit - interest;
    const tax = pbt * 0.17;
    const netProfit = pbt - tax;
    
    return {
      statement: 'Statement of Comprehensive Income',
      period: `${periodStart} to ${periodEnd}`,
      currency: 'SGD',
      
      revenue: {
        total: revenue,
        byProduct: byProduct ? {
          'Product A': 250000,
          'Product B': 150000,
          'Services': 100000,
        } : undefined,
        bySegment: bySegment ? {
          'Singapore': 400000,
          'Malaysia': 100000,
        } : undefined,
      },
      
      cogs: {
        total: cogs,
        breakdown: {
          'Direct Materials': 80000,
          'Direct Labor': 70000,
          'Manufacturing Overhead': 50000,
        },
      },
      
      grossProfit: {
        amount: grossProfit,
        margin: (grossProfit / revenue * 100).toFixed(2) + '%',
      },
      
      operatingExpenses: {
        ...operatingExpenses,
        total: totalOperatingExpenses,
      },
      
      ebitda: {
        amount: ebitda,
        margin: (ebitda / revenue * 100).toFixed(2) + '%',
      },
      
      depreciation: operatingExpenses.depreciation,
      ebit: {
        amount: ebit,
        margin: (ebit / revenue * 100).toFixed(2) + '%',
      },
      
      interestExpense: interest,
      pbt: {
        amount: pbt,
        margin: (pbt / revenue * 100).toFixed(2) + '%',
      },
      
      incomeTax: {
        amount: tax,
        effectiveRate: (tax / pbt * 100).toFixed(2) + '%',
      },
      
      netProfit: {
        amount: netProfit,
        margin: (netProfit / revenue * 100).toFixed(2) + '%',
      },
    };
  }
  
  async generateCashFlow(periodStart: string, periodEnd: string, method: string = 'indirect'): Promise<any> {
    const netProfit = 161500;
    const depreciation = 12000;
    const changesInWorkingCapital = {
      accountsReceivable: -5000,
      inventory: -3000,
      accountsPayable: 2000,
    };
    
    const operatingCashFlow = netProfit + depreciation + 
      Object.values(changesInWorkingCapital).reduce((a, b) => a + b, 0);
    
    const investingCashFlow = -25000; // Capex
    const financingCashFlow = -50000; // Dividends + Loan repayment
    
    const netChange = operatingCashFlow + investingCashFlow + financingCashFlow;
    const openingCash = 100000;
    const closingCash = openingCash + netChange;
    
    return {
      statement: 'Statement of Cash Flows',
      method,
      period: `${periodStart} to ${periodEnd}`,
      currency: 'SGD',
      
      operatingActivities: {
        netProfit,
        adjustments: {
          depreciation,
          ...changesInWorkingCapital,
        },
        netCashFromOperations: operatingCashFlow,
      },
      
      investingActivities: {
        purchaseOfPPE: -25000,
        netCashFromInvesting: investingCashFlow,
      },
      
      financingActivities: {
        dividendPaid: -30000,
        loanRepayment: -20000,
        netCashFromFinancing: financingCashFlow,
      },
      
      netChangeInCash: netChange,
      cashAtBeginning: openingCash,
      cashAtEnd: closingCash,
    };
  }
  
  async generateTrialBalance(asOfDate: string): Promise<any> {
    const accounts: AccountBalance[] = [];
    
    for (const [code, info] of Object.entries(CHART_OF_ACCOUNTS)) {
      const balance = this.accountBalances.get(code) || 0;
      
      accounts.push({
        accountCode: code,
        accountName: info.name,
        accountType: info.type,
        debit: balance > 0 ? balance : 0,
        credit: balance < 0 ? Math.abs(balance) : 0,
        balance,
      });
    }
    
    const totalDebit = accounts.reduce((sum, a) => sum + a.debit, 0);
    const totalCredit = accounts.reduce((sum, a) => sum + a.credit, 0);
    
    return {
      asOfDate,
      accounts: accounts.filter(a => a.balance !== 0),
      totalDebit,
      totalCredit,
      balanced: Math.abs(totalDebit - totalCredit) < 0.01,
    };
  }
  
  // ==================== JOURNAL ENTRIES ====================
  
  async createJournalEntry(data: any): Promise<any> {
    const id = uuidv4();
    
    const totalDebit = data.entries.reduce((sum: number, e: any) => sum + (e.debit || 0), 0);
    const totalCredit = data.entries.reduce((sum: number, e: any) => sum + (e.credit || 0), 0);
    
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new Error('Journal entry is not balanced');
    }
    
    const entry: JournalEntry = {
      id,
      date: new Date(data.date),
      reference: data.reference || `JE-${Date.now()}`,
      description: data.description,
      entries: data.entries.map((e: any) => ({
        accountCode: e.account_code,
        accountName: CHART_OF_ACCOUNTS[e.account_code as keyof typeof CHART_OF_ACCOUNTS]?.name || 'Unknown',
        debit: e.debit || 0,
        credit: e.credit || 0,
        costCenter: e.cost_center,
        projectCode: e.project_code,
      })),
      totalDebit,
      totalCredit,
      postedBy: data.posted_by || 'system',
      postedAt: new Date(),
      attachments: data.attachments,
    };
    
    this.journalEntries.set(id, entry);
    
    // Update account balances
    for (const e of data.entries) {
      const currentBalance = this.accountBalances.get(e.account_code) || 0;
      const newBalance = currentBalance + (e.debit || 0) - (e.credit || 0);
      this.accountBalances.set(e.account_code, newBalance);
    }
    
    return {
      id,
      reference: entry.reference,
      status: 'posted',
      totalDebit,
      totalCredit,
    };
  }
  
  async postRecurringJournal(journalType: string, period: string): Promise<any> {
    const recurringJournals: Record<string, any> = {
      depreciation: {
        description: `Monthly depreciation for ${period}`,
        entries: [
          { account_code: '6700', debit: 1000, credit: 0 },
          { account_code: '1410', debit: 0, credit: 1000 },
        ],
      },
      accrual: {
        description: `Monthly accruals for ${period}`,
        entries: [
          { account_code: '6100', debit: 2000, credit: 0 },
          { account_code: '2100', debit: 0, credit: 2000 },
        ],
      },
    };
    
    const template = recurringJournals[journalType];
    if (!template) {
      throw new Error(`Unknown recurring journal type: ${journalType}`);
    }
    
    return this.createJournalEntry({
      date: `${period}-01`,
      reference: `${journalType.toUpperCase()}-${period}`,
      ...template,
    });
  }
  
  // ==================== ANALYSIS & REPORTING ====================
  
  async generateRatioAnalysis(asOfDate: string, ratios: string[]): Promise<any> {
    const result: any = {
      asOfDate,
      ratios: {},
    };
    
    const currentAssets = 195000;
    const currentLiabilities = 22500;
    const totalAssets = 220000;
    const totalLiabilities = 22500;
    const equity = 197500;
    const revenue = 500000;
    const netProfit = 161500;
    const ebit = 171500;
    const interest = 5000;
    
    if (ratios.includes('all') || ratios.includes('liquidity')) {
      result.ratios.liquidity = {
        currentRatio: (currentAssets / currentLiabilities).toFixed(2),
        quickRatio: ((currentAssets - 25000) / currentLiabilities).toFixed(2),
        cashRatio: (125000 / currentLiabilities).toFixed(2),
      };
    }
    
    if (ratios.includes('all') || ratios.includes('profitability')) {
      result.ratios.profitability = {
        grossMargin: ((revenue - 200000) / revenue * 100).toFixed(2) + '%',
        operatingMargin: (ebit / revenue * 100).toFixed(2) + '%',
        netMargin: (netProfit / revenue * 100).toFixed(2) + '%',
        roe: (netProfit / equity * 100).toFixed(2) + '%',
        roa: (netProfit / totalAssets * 100).toFixed(2) + '%',
      };
    }
    
    if (ratios.includes('all') || ratios.includes('solvency')) {
      result.ratios.solvency = {
        debtToEquity: (totalLiabilities / equity).toFixed(2),
        debtToAssets: (totalLiabilities / totalAssets).toFixed(2),
        interestCoverage: (ebit / interest).toFixed(2),
      };
    }
    
    if (ratios.includes('all') || ratios.includes('efficiency')) {
      result.ratios.efficiency = {
        assetTurnover: (revenue / totalAssets).toFixed(2),
        receivablesTurnover: (revenue / 45000).toFixed(2),
        inventoryTurnover: (200000 / 25000).toFixed(2),
        dso: ((45000 / revenue) * 365).toFixed(0) + ' days',
        dio: ((25000 / 200000) * 365).toFixed(0) + ' days',
      };
    }
    
    return result;
  }
  
  async varianceAnalysis(period: string, compareTo: string, thresholdPercent: number): Promise<any> {
    // Sample variance data
    const variances = [
      { item: 'Revenue', actual: 500000, budget: 480000, variance: 20000, variancePercent: 4.2 },
      { item: 'COGS', actual: 200000, budget: 190000, variance: -10000, variancePercent: -5.3 },
      { item: 'Salaries', actual: 100000, budget: 95000, variance: -5000, variancePercent: -5.3 },
      { item: 'Marketing', actual: 30000, budget: 25000, variance: -5000, variancePercent: -20.0 },
    ];
    
    return {
      period,
      compareTo,
      thresholdPercent,
      variances: variances.filter(v => Math.abs(v.variancePercent) >= thresholdPercent),
      summary: {
        favorable: variances.filter(v => v.variance > 0).length,
        unfavorable: variances.filter(v => v.variance < 0).length,
        totalVariance: variances.reduce((sum, v) => sum + v.variance, 0),
      },
    };
  }
  
  async productProfitability(periodStart: string, periodEnd: string, includeOverheadAllocation: boolean): Promise<any> {
    const products = [
      { name: 'Product A', revenue: 250000, cogs: 100000, directCosts: 30000, overhead: includeOverheadAllocation ? 25000 : 0 },
      { name: 'Product B', revenue: 150000, cogs: 60000, directCosts: 20000, overhead: includeOverheadAllocation ? 15000 : 0 },
      { name: 'Service Package', revenue: 100000, cogs: 40000, directCosts: 15000, overhead: includeOverheadAllocation ? 10000 : 0 },
    ];
    
    return {
      period: `${periodStart} to ${periodEnd}`,
      includeOverheadAllocation,
      products: products.map(p => ({
        ...p,
        grossProfit: p.revenue - p.cogs,
        grossMargin: ((p.revenue - p.cogs) / p.revenue * 100).toFixed(2) + '%',
        contributionMargin: p.revenue - p.cogs - p.directCosts,
        netProfit: p.revenue - p.cogs - p.directCosts - p.overhead,
        netMargin: ((p.revenue - p.cogs - p.directCosts - p.overhead) / p.revenue * 100).toFixed(2) + '%',
      })),
    };
  }
  
  async customerProfitability(periodStart: string, periodEnd: string, topN: number): Promise<any> {
    const customers = [
      { name: 'Customer A', revenue: 150000, cogs: 60000, allocatedCosts: 20000 },
      { name: 'Customer B', revenue: 120000, cogs: 48000, allocatedCosts: 16000 },
      { name: 'Customer C', revenue: 100000, cogs: 40000, allocatedCosts: 13000 },
      { name: 'Customer D', revenue: 80000, cogs: 32000, allocatedCosts: 10000 },
      { name: 'Customer E', revenue: 50000, cogs: 20000, allocatedCosts: 6000 },
    ].slice(0, topN);
    
    return {
      period: `${periodStart} to ${periodEnd}`,
      customers: customers.map(c => ({
        ...c,
        grossProfit: c.revenue - c.cogs,
        netProfit: c.revenue - c.cogs - c.allocatedCosts,
        profitMargin: ((c.revenue - c.cogs - c.allocatedCosts) / c.revenue * 100).toFixed(2) + '%',
      })),
    };
  }
  
  // ==================== BUDGETING & FORECASTING ====================
  
  async createBudget(year: number, revenueGrowthAssumption: number = 10): Promise<any> {
    const baseRevenue = 500000;
    const budgetedRevenue = baseRevenue * (1 + revenueGrowthAssumption / 100);
    
    const budget = {
      year,
      revenue: {
        total: budgetedRevenue,
        byQuarter: [
          budgetedRevenue * 0.22,
          budgetedRevenue * 0.25,
          budgetedRevenue * 0.26,
          budgetedRevenue * 0.27,
        ],
      },
      expenses: {
        cogs: budgetedRevenue * 0.40,
        salaries: 110000,
        marketing: 35000,
        rent: 26000,
        other: 40000,
      },
      assumptions: {
        revenueGrowth: revenueGrowthAssumption + '%',
        inflation: '3%',
        headcountGrowth: '2 people',
      },
    };
    
    this.budgets.set(year.toString(), budget);
    
    return budget;
  }
  
  async rollingForecast(startMonth: string, scenario: string = 'base'): Promise<any> {
    const scenarios: Record<string, number> = {
      best: 1.15,
      base: 1.0,
      worst: 0.85,
    };
    
    const multiplier = scenarios[scenario] || 1.0;
    const baseRevenue = 500000 / 12;
    
    const months = [];
    for (let i = 0; i < 12; i++) {
      const month = new Date(startMonth + '-01');
      month.setMonth(month.getMonth() + i);
      
      months.push({
        month: month.toISOString().slice(0, 7),
        revenue: Math.round(baseRevenue * multiplier * (1 + i * 0.02)),
        expenses: Math.round(baseRevenue * 0.7 * multiplier),
      });
    }
    
    return {
      scenario,
      startMonth,
      months,
      totalRevenue: months.reduce((sum, m) => sum + m.revenue, 0),
      totalExpenses: months.reduce((sum, m) => sum + m.expenses, 0),
    };
  }
  
  async cashFlowForecast(startWeek: string): Promise<any> {
    const weeks = [];
    let cash = 125000;
    
    for (let i = 0; i < 13; i++) {
      const inflow = 40000 + Math.random() * 10000;
      const outflow = 35000 + Math.random() * 8000;
      cash = cash + inflow - outflow;
      
      weeks.push({
        week: `W${i + 1}`,
        openingBalance: Math.round(cash - inflow + outflow),
        cashInflow: Math.round(inflow),
        cashOutflow: Math.round(outflow),
        netCashFlow: Math.round(inflow - outflow),
        closingBalance: Math.round(cash),
      });
    }
    
    return {
      startWeek,
      weeks,
      minimumBalance: Math.min(...weeks.map(w => w.closingBalance)),
      averageBalance: Math.round(weeks.reduce((sum, w) => sum + w.closingBalance, 0) / 13),
    };
  }
  
  // ==================== INVESTMENT ANALYSIS ====================
  
  async investmentAppraisal(data: any): Promise<any> {
    const { initial_investment, cash_flows, discount_rate = 10, project_life_years } = data;
    
    // NPV Calculation
    let npv = -initial_investment;
    for (let i = 0; i < cash_flows.length; i++) {
      npv += cash_flows[i] / Math.pow(1 + discount_rate / 100, i + 1);
    }
    
    // IRR (simplified - would use numerical method in production)
    const irr = 18; // Placeholder
    
    // Payback Period
    let cumulative = -initial_investment;
    let payback = 0;
    for (let i = 0; i < cash_flows.length; i++) {
      cumulative += cash_flows[i];
      if (cumulative >= 0 && payback === 0) {
        payback = i + 1 + (cumulative - cash_flows[i]) / cash_flows[i];
      }
    }
    
    return {
      investmentName: data.investment_name,
      initialInvestment: initial_investment,
      projectLife: project_life_years,
      discountRate: discount_rate + '%',
      
      npv: {
        amount: Math.round(npv),
        decision: npv > 0 ? 'ACCEPT' : 'REJECT',
      },
      
      irr: {
        rate: irr + '%',
        decision: irr > discount_rate ? 'ACCEPT' : 'REJECT',
      },
      
      payback: {
        years: payback.toFixed(2),
        decision: payback < 5 ? 'ACCEPT' : 'REVIEW',
      },
      
      recommendation: npv > 0 && irr > discount_rate && payback < 5 
        ? 'PROCEED - Investment meets all criteria'
        : 'REVIEW - Investment does not meet all criteria',
    };
  }
  
  // ==================== BOARD REPORTING ====================
  
  async generateBoardPack(period: string, includeSections: string[]): Promise<any> {
    const pack: any = {
      period,
      generatedAt: new Date().toISOString(),
      sections: {},
    };
    
    if (includeSections.includes('executive_summary')) {
      pack.sections.executiveSummary = {
        highlights: [
          'Revenue of S$500K, 4% above budget',
          'EBITDA margin improved to 37%',
          'Cash position strong at S$125K',
          'Key risk: AR aging increasing',
        ],
        recommendations: [
          'Accelerate collections on overdue AR',
          'Review marketing spend efficiency',
          'Consider price increase for Product B',
        ],
      };
    }
    
    if (includeSections.includes('financials')) {
      pack.sections.financials = {
        pnl: await this.generateProfitLoss(`${period}-01`, `${period}-28`, false, false),
        balanceSheet: await this.generateBalanceSheet(`${period}-28`, 'summary'),
        cashFlow: await this.generateCashFlow(`${period}-01`, `${period}-28`, 'indirect'),
      };
    }
    
    if (includeSections.includes('kpi')) {
      pack.sections.kpi = await this.kpiDashboard(`${period}-28`, ['revenue', 'ebitda', 'cash', 'headcount']);
    }
    
    if (includeSections.includes('variance')) {
      pack.sections.variance = await this.varianceAnalysis(period, 'budget', 5);
    }
    
    return pack;
  }
  
  async kpiDashboard(asOfDate: string, kpis: string[]): Promise<any> {
    const result: any = {
      asOfDate,
      kpis: {},
    };
    
    if (kpis.includes('revenue')) {
      result.kpis.revenue = {
        mtd: 500000,
        ytd: 1500000,
        vsBudget: '+4%',
        vsPriorYear: '+12%',
        trend: 'up',
      };
    }
    
    if (kpis.includes('ebitda')) {
      result.kpis.ebitda = {
        amount: 185000,
        margin: '37%',
        vsBudget: '+2%',
        trend: 'up',
      };
    }
    
    if (kpis.includes('cash')) {
      result.kpis.cash = {
        balance: 125000,
        runway: '45 days',
        vsPriorMonth: '+15%',
        trend: 'stable',
      };
    }
    
    if (kpis.includes('headcount')) {
      result.kpis.headcount = {
        total: 25,
        newHires: 2,
        attrition: '4%',
        costPerHead: 60000,
      };
    }
    
    return result;
  }
  
  // ==================== INDUSTRY SPECIFIC ====================
  
  async projectAccounting(projectCode: string, action: string): Promise<any> {
    const projects: Record<string, any> = {
      'PROJ-001': {
        name: 'Enterprise System Implementation',
        customer: 'ABC Corp',
        contractValue: 250000,
        costsToDate: 120000,
        revenueRecognized: 150000,
        percentComplete: 60,
        status: 'on_track',
      },
    };
    
    const project = projects[projectCode];
    if (!project) {
      throw new Error(`Project ${projectCode} not found`);
    }
    
    if (action === 'status') {
      return {
        ...project,
        margin: ((project.revenueRecognized - project.costsToDate) / project.revenueRecognized * 100).toFixed(2) + '%',
        projectedFinalMargin: ((project.contractValue - project.costsToDate / project.percentComplete * 100) / project.contractValue * 100).toFixed(2) + '%',
      };
    }
    
    if (action === 'margin') {
      return {
        currentMargin: project.revenueRecognized - project.costsToDate,
        marginPercent: ((project.revenueRecognized - project.costsToDate) / project.revenueRecognized * 100).toFixed(2) + '%',
      };
    }
    
    return project;
  }
  
  async saasMetrics(asOfDate: string, metrics: string[]): Promise<any> {
    const result: any = {
      asOfDate,
      metrics: {},
    };
    
    if (metrics.includes('mrr')) {
      result.metrics.mrr = {
        value: 45000,
        growth: '+8%',
        new: 5000,
        expansion: 2000,
        contraction: -1000,
        churn: -500,
      };
    }
    
    if (metrics.includes('arr')) {
      result.metrics.arr = {
        value: 540000,
        growth: '+12%',
      };
    }
    
    if (metrics.includes('ltv')) {
      result.metrics.ltv = {
        value: 2400,
        calculation: 'ARPU x Gross Margin / Churn Rate',
      };
    }
    
    if (metrics.includes('cac')) {
      result.metrics.cac = {
        value: 180,
        payback: '4.5 months',
      };
    }
    
    if (metrics.includes('churn')) {
      result.metrics.churn = {
        monthly: '1.2%',
        annual: '14%',
        revenueChurn: '0.8%',
      };
    }
    
    if (metrics.includes('nrr')) {
      result.metrics.nrr = {
        value: '108%',
        interpretation: 'Strong expansion revenue',
      };
    }
    
    return result;
  }
  
  async manufacturingCostAnalysis(period: string, productLine?: string): Promise<any> {
    return {
      period,
      productLine: productLine || 'All Products',
      
      standardCosts: {
        directMaterials: 35,
        directLabor: 25,
        overhead: 20,
        total: 80,
      },
      
      actualCosts: {
        directMaterials: 37,
        directLabor: 24,
        overhead: 21,
        total: 82,
      },
      
      variances: {
        materialPrice: -2,
        materialUsage: 0,
        laborRate: 1,
        laborEfficiency: 0,
        overhead: -1,
        total: -2,
      },
      
      analysis: 'Material price variance unfavorable due to supplier price increase. Labor rate variance favorable due to lower overtime.',
    };
  }
  
  // ==================== WORKING CAPITAL ====================
  
  async workingCapitalAnalysis(asOfDate: string): Promise<any> {
    const ar = 45000;
    const inventory = 25000;
    const ap = 18000;
    const revenue = 500000;
    const cogs = 200000;
    
    const dso = (ar / revenue) * 365;
    const dio = (inventory / cogs) * 365;
    const dpo = (ap / cogs) * 365;
    const ccc = dso + dio - dpo;
    
    return {
      asOfDate,
      
      workingCapital: {
        currentAssets: 195000,
        currentLiabilities: 22500,
        netWorkingCapital: 172500,
      },
      
      cashConversionCycle: {
        dso: dso.toFixed(0) + ' days',
        dio: dio.toFixed(0) + ' days',
        dpo: dpo.toFixed(0) + ' days',
        ccc: ccc.toFixed(0) + ' days',
      },
      
      analysis: 'CCC of 58 days is within industry norms. Focus on reducing DSO by improving collections process.',
      
      recommendations: [
        'Implement automated payment reminders',
        'Offer early payment discounts (2/10 net 30)',
        'Review credit terms for slow-paying customers',
      ],
    };
  }
  
  async arAging(asOfDate: string, customerId?: string): Promise<any> {
    const aging = [
      { bucket: 'Current', amount: 25000, percent: 56 },
      { bucket: '1-30 days', amount: 12000, percent: 27 },
      { bucket: '31-60 days', amount: 5000, percent: 11 },
      { bucket: '61-90 days', amount: 2000, percent: 4 },
      { bucket: '90+ days', amount: 1000, percent: 2 },
    ];
    
    return {
      asOfDate,
      totalAR: 45000,
      aging,
      provision: 1500,
      netAR: 43500,
      
      analysis: '89% of AR is current or within 30 days. Only 2% is over 90 days. Collection performance is good.',
    };
  }
  
  async apAging(asOfDate: string): Promise<any> {
    return {
      asOfDate,
      totalAP: 18000,
      aging: [
        { bucket: 'Current', amount: 12000, percent: 67 },
        { bucket: '1-30 days', amount: 4000, percent: 22 },
        { bucket: '31-60 days', amount: 1500, percent: 8 },
        { bucket: '60+ days', amount: 500, percent: 3 },
      ],
      
      analysis: 'Payment terms being utilized effectively. No late payments that would affect supplier relationships.',
    };
  }
  
  // ==================== TAX ====================
  
  async generateGSTF5(periodStart: string, periodEnd: string): Promise<any> {
    const outputTax = 9000;
    const inputTax = 4500;
    const netGST = outputTax - inputTax;
    
    return {
      period: `${periodStart} to ${periodEnd}`,
      gstRate: '9%',
      
      box1_outputTax: outputTax,
      box2_inputTax: inputTax,
      box3_netGST: netGST,
      box4_totalSupplies: 100000,
      box5_totalPurchases: 50000,
      
      result: netGST > 0 
        ? `Pay S$${netGST} to IRAS`
        : `Claim S$${Math.abs(netTax)} refund from IRAS`,
    };
  }
  
  async taxComputation(ya: string): Promise<any> {
    const revenue = 500000;
    const allowableExpenses = 300000;
    const capitalAllowances = 50000;
    const chargeableIncome = revenue - allowableExpenses - capitalAllowances;
    const taxPayable = chargeableIncome * 0.17;
    
    return {
      ya,
      taxRate: '17%',
      
      computation: {
        revenue,
        less_allowableExpenses: allowableExpenses,
        less_capitalAllowances: capitalAllowances,
        chargeableIncome,
        taxAt17Percent: taxPayable,
        less_taxExemptions: 42500, // SUTE + PTE
        taxPayable: taxPayable - 42500,
      },
      
      effectiveTaxRate: ((taxPayable - 42500) / revenue * 100).toFixed(2) + '%',
    };
  }
  
  // ==================== UTILITY METHODS ====================
  
  async getChartOfAccounts(): Promise<any> {
    const accounts = Object.entries(CHART_OF_ACCOUNTS).map(([code, info]) => ({
      code,
      name: info.name,
      type: info.type,
      category: info.category,
      balance: this.accountBalances.get(code) || 0,
    }));
    
    return {
      accounts,
      summary: {
        totalAssets: accounts.filter(a => a.type === 'asset').length,
        totalLiabilities: accounts.filter(a => a.type === 'liability').length,
        totalEquity: accounts.filter(a => a.type === 'equity').length,
        totalRevenue: accounts.filter(a => a.type === 'revenue').length,
        totalExpenses: accounts.filter(a => a.type === 'expense').length,
      },
    };
  }
  
  async getAccountDetails(code: string): Promise<any> {
    const account = CHART_OF_ACCOUNTS[code as keyof typeof CHART_OF_ACCOUNTS];
    if (!account) {
      throw new Error(`Account ${code} not found`);
    }
    
    const balance = this.accountBalances.get(code) || 0;
    
    // Get transactions for this account
    const transactions = Array.from(this.journalEntries.values())
      .flatMap(je => 
        je.entries
          .filter(e => e.accountCode === code)
          .map(e => ({
            date: je.date,
            reference: je.reference,
            description: je.description,
            debit: e.debit,
            credit: e.credit,
          }))
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
    
    return {
      code,
      name: account.name,
      type: account.type,
      category: account.category,
      currentBalance: balance,
      transactions,
    };
  }
  
  async getDashboardSummary(): Promise<any> {
    const cash = this.accountBalances.get('1000') || 0;
    const ar = this.accountBalances.get('1100') || 0;
    const ap = Math.abs(this.accountBalances.get('2000') || 0);
    const revenue = Math.abs(this.accountBalances.get('4000') || 0);
    const cogs = this.accountBalances.get('5000') || 0;
    const salaries = this.accountBalances.get('6000') || 0;
    
    const grossProfit = revenue - cogs;
    const operatingExpenses = salaries + 24000 + 30000 + 15000 + 12000;
    const ebitda = grossProfit - operatingExpenses + 12000;
    const netProfit = ebitda - 5000 - ((ebitda - 5000) * 0.17);
    
    return {
      financialSnapshot: {
        cash: Math.abs(cash),
        accountsReceivable: Math.abs(ar),
        accountsPayable: ap,
        workingCapital: Math.abs(cash + ar - ap),
      },
      
      performance: {
        revenue: Math.abs(revenue),
        grossProfit,
        grossMargin: ((grossProfit / revenue) * 100).toFixed(1) + '%',
        ebitda,
        ebitdaMargin: ((ebitda / revenue) * 100).toFixed(1) + '%',
        netProfit: Math.round(netProfit),
        netMargin: ((netProfit / revenue) * 100).toFixed(1) + '%',
      },
      
      keyMetrics: {
        currentRatio: ((cash + ar + 25000) / (ap + 4500)).toFixed(2),
        quickRatio: ((cash + ar) / (ap + 4500)).toFixed(2),
        dso: Math.round((ar / revenue) * 365) + ' days',
        runway: Math.round(cash / (operatingExpenses / 30)) + ' days',
      },
      
      alerts: [
        { type: 'info', message: 'GST F5 due in 15 days' },
        { type: 'warning', message: '3 invoices overdue by 30+ days' },
        { type: 'success', message: 'Cash position healthy' },
      ],
      
      recentActivity: {
        journalEntries: this.journalEntries.size,
        lastTransaction: this.journalEntries.size > 0 
          ? Array.from(this.journalEntries.values()).pop()?.date 
          : null,
      },
    };
  }
}

// Singleton instance
let accountingService: AccountingService | null = null;

export function getAccountingService(): AccountingService {
  if (!accountingService) {
    accountingService = new AccountingService();
  }
  return accountingService;
}
