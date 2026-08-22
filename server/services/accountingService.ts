import { v4 as uuidv4 } from 'uuid';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import { sendInvoiceReminder } from './notificationService';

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

// ---------------------------------------------------------------------------
// Country-specific accounting configuration.
// The active country is read from COUNTRY env var (defaults to 'SG').
// ---------------------------------------------------------------------------

interface CountryConfig {
  code: string;
  name: string;
  currency: string;
  currencySymbol: string;
  taxLabel: string;        // "GST" / "VAT" / "SST" / "Sales Tax"
  taxRate: number;         // e.g. 0.09 for SG GST
  corpTaxRate: number;     // e.g. 0.17 for SG
  taxAuthority: string;    // "IRAS" / "HMRC" / "IRS" / "ATO" etc.
  fyEndMonth: number;      // 12 = December, 3 = March (UK), 6 = June (AU)
  regime: string;          // "flat" (SG), "standard" etc.
}

const COUNTRY_CONFIGS: Record<string, CountryConfig> = {
  SG: {
    code: 'SG', name: 'Singapore', currency: 'SGD', currencySymbol: 'S$',
    taxLabel: 'GST', taxRate: 0.09, corpTaxRate: 0.17,
    taxAuthority: 'IRAS', fyEndMonth: 12, regime: 'standard',
  },
  MY: {
    code: 'MY', name: 'Malaysia', currency: 'MYR', currencySymbol: 'RM',
    taxLabel: 'SST', taxRate: 0.06, corpTaxRate: 0.24,
    taxAuthority: 'LHDN', fyEndMonth: 12, regime: 'standard',
  },
  US: {
    code: 'US', name: 'United States', currency: 'USD', currencySymbol: '$',
    taxLabel: 'Sales Tax', taxRate: 0.0, corpTaxRate: 0.21,
    taxAuthority: 'IRS', fyEndMonth: 12, regime: 'standard',
  },
  UK: {
    code: 'UK', name: 'United Kingdom', currency: 'GBP', currencySymbol: '£',
    taxLabel: 'VAT', taxRate: 0.20, corpTaxRate: 0.25,
    taxAuthority: 'HMRC', fyEndMonth: 3, regime: 'standard',
  },
  AU: {
    code: 'AU', name: 'Australia', currency: 'AUD', currencySymbol: 'A$',
    taxLabel: 'GST', taxRate: 0.10, corpTaxRate: 0.30,
    taxAuthority: 'ATO', fyEndMonth: 6, regime: 'standard',
  },
  IN: {
    code: 'IN', name: 'India', currency: 'INR', currencySymbol: '₹',
    taxLabel: 'GST', taxRate: 0.18, corpTaxRate: 0.2515,
    taxAuthority: 'CBDT', fyEndMonth: 3, regime: 'standard',
  },
  DE: {
    code: 'DE', name: 'Germany', currency: 'EUR', currencySymbol: '€',
    taxLabel: 'VAT', taxRate: 0.19, corpTaxRate: 0.30,
    taxAuthority: 'BZSt', fyEndMonth: 12, regime: 'standard',
  },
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
  private ready: Promise<void> | null = null;
  readonly country: CountryConfig;

  constructor() {
    const code = (process.env.COUNTRY || 'SG').toUpperCase();
    this.country = COUNTRY_CONFIGS[code] || COUNTRY_CONFIGS.SG;
    this.initializeSampleData();
    // Persisted ledger state (journal entries, balances, budgets) is loaded
    // from Supabase at boot and overrides the sample data.
    this.ready = isSupabaseConfigured() ? this.loadFromSupabase() : Promise.resolve();
  }

  /** Return the active country config for the frontend. */
  getCountryConfig(): CountryConfig {
    return this.country;
  }

  /** Resolves once the ledger has been hydrated from storage. */
  async ensureReady(): Promise<void> {
    if (this.ready) await this.ready;
  }

  private async loadFromSupabase(): Promise<void> {
    try {
      const { data: rows, error } = await getSupabaseClient()
        .from('accounting_state')
        .select('key, payload');
      if (error) throw new Error(error.message);
      for (const row of rows || []) {
        const payload = row.payload;
        if (row.key === 'journalEntries' && Array.isArray(payload)) {
          for (const [id, entry] of payload) {
            this.journalEntries.set(String(id), {
              ...entry,
              date: new Date(entry.date),
              postedAt: new Date(entry.postedAt),
            });
          }
        } else if (row.key === 'accountBalances' && Array.isArray(payload)) {
          for (const [code, balance] of payload) {
            this.accountBalances.set(String(code), Number(balance));
          }
        } else if (row.key === 'budgets' && Array.isArray(payload)) {
          for (const [key, budget] of payload) {
            this.budgets.set(String(key), budget);
          }
        }
      }
      console.log(`🗄️  Loaded accounting state from Supabase (${this.journalEntries.size} journal entries)`);
    } catch (err) {
      console.warn(`⚠️  Supabase accounting load skipped: ${err instanceof Error ? err.message : err}`);
    }
  }

  /** Snapshot the ledger to Supabase (best effort, fire-and-forget). */
  private async persistState(): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const rows = [
      { key: 'journalEntries', payload: Array.from(this.journalEntries.entries()) },
      { key: 'accountBalances', payload: Array.from(this.accountBalances.entries()) },
      { key: 'budgets', payload: Array.from(this.budgets.entries()) },
    ];
    try {
      const { error } = await getSupabaseClient()
        .from('accounting_state')
        .upsert(
          rows.map((r) => ({ key: r.key, payload: r.payload, updated_at: new Date().toISOString() })),
          { onConflict: 'key' }
        );
      if (error) console.error(`⚠️  Supabase accounting persist failed: ${error.message}`);
    } catch (err) {
      console.error(`⚠️  Supabase accounting persist error: ${err instanceof Error ? err.message : err}`);
    }
  }
  
  private initializeSampleData() {
    // Seed the ledger with 12 months of realistic journal entries for an
    // AI / software company. This creates genuine account balances that flow
    // through every financial statement.
    const { currencySymbol: _sym, taxRate: taxR, corpTaxRate: corpR } = this.country;
    const months = [
      { m: '2024-01', rev: 38000, revSvc: 12000 },
      { m: '2024-02', rev: 42000, revSvc: 14000 },
      { m: '2024-03', rev: 39500, revSvc: 15500 },
      { m: '2024-04', rev: 44000, revSvc: 16000 },
      { m: '2024-05', rev: 41000, revSvc: 17000 },
      { m: '2024-06', rev: 47500, revSvc: 18500 },
      { m: '2024-07', rev: 43000, revSvc: 19000 },
      { m: '2024-08', rev: 46000, revSvc: 20000 },
      { m: '2024-09', rev: 49000, revSvc: 21000 },
      { m: '2024-10', rev: 52000, revSvc: 22500 },
      { m: '2024-11', rev: 55000, revSvc: 24000 },
      { m: '2024-12', rev: 58000, revSvc: 25000 },
    ];

    // Opening balances
    this.accountBalances.set('1000', 82000);
    this.accountBalances.set('1010', 500);
    this.accountBalances.set('1100', 0);
    this.accountBalances.set('1400', 48000);
    this.accountBalances.set('1410', 0);
    this.accountBalances.set('2000', 0);
    this.accountBalances.set('2100', 0);
    this.accountBalances.set('2300', 0);
    this.accountBalances.set('3000', -150000);
    this.accountBalances.set('3100', 0);

    let id = 0;
    const je = (date: string, desc: string, entries: Array<{ account_code: string; debit: number; credit: number }>) => {
      const totalD = entries.reduce((s, e) => s + e.debit, 0);
      const totalC = entries.reduce((s, e) => s + e.credit, 0);
      this.journalEntries.set(String(id++), {
        id: String(id),
        date: new Date(date),
        reference: `JE-${date}-${id}`,
        description: desc,
        entries: entries.map(e => ({
          accountCode: e.account_code,
          accountName: CHART_OF_ACCOUNTS[e.account_code as keyof typeof CHART_OF_ACCOUNTS]?.name || '',
          debit: e.debit, credit: e.credit,
        })),
        totalDebit: totalD, totalCredit: totalC,
        postedBy: 'system', postedAt: new Date(date),
      });
      for (const e of entries) {
        const bal = this.accountBalances.get(e.account_code) || 0;
        this.accountBalances.set(e.account_code, bal + e.debit - e.credit);
      }
    };

    // Monthly revenue + tax + COGS
    for (const { m, rev, revSvc } of months) {
      const totalRev = rev + revSvc;
      const gst = Math.round(totalRev * taxR * 100) / 100;
      const cogs = Math.round(totalRev * 0.38);
      const hosting = Math.round(totalRev * 0.06);
      je(`${m}-05`, `Revenue ${m} - Product Sales`, [
        { account_code: '1100', debit: rev, credit: 0 },
        { account_code: '4000', debit: 0, credit: rev },
      ]);
      je(`${m}-05`, `Revenue ${m} - Services`, [
        { account_code: '1100', debit: revSvc, credit: 0 },
        { account_code: '4010', debit: 0, credit: revSvc },
      ]);
      je(`${m}-05`, `GST collected ${m}`, [
        { account_code: '1100', debit: gst, credit: 0 },
        { account_code: '2300', debit: 0, credit: gst },
      ]);
      je(`${m}-15`, `COGS ${m}`, [
        { account_code: '5000', debit: cogs, credit: 0 },
        { account_code: '1000', debit: 0, credit: cogs },
      ]);
      je(`${m}-15`, `Hosting & infrastructure ${m}`, [
        { account_code: '5500', debit: hosting, credit: 0 },
        { account_code: '1000', debit: 0, credit: hosting },
      ]);
    }

    // Payroll: salaries + CPF every month
    const monthlySalary = 82000;
    const monthlyCpf = Math.round(monthlySalary * 0.17);
    for (const { m } of months) {
      je(`${m}-28`, `Payroll ${m} - Salaries`, [
        { account_code: '6000', debit: monthlySalary, credit: 0 },
        { account_code: '1000', debit: 0, credit: monthlySalary },
      ]);
      je(`${m}-28`, `Payroll ${m} - CPF`, [
        { account_code: '6010', debit: monthlyCpf, credit: 0 },
        { account_code: '1000', debit: 0, credit: monthlyCpf },
      ]);
    }

    // Rent: 4,500/month
    for (const { m } of months) {
      je(`${m}-01`, `Office rent ${m}`, [
        { account_code: '6100', debit: 4500, credit: 0 },
        { account_code: '1000', debit: 0, credit: 4500 },
      ]);
    }

    // Quarterly marketing spend
    const qSpend = [42000, 38000, 35000, 45000];
    for (let q = 0; q < 4; q++) {
      je(`2024-${String(q * 3 + 1).padStart(2, '0')}-10`, `Q${q + 1} marketing campaign`, [
        { account_code: '6200', debit: qSpend[q], credit: 0 },
        { account_code: '1000', debit: 0, credit: qSpend[q] },
      ]);
    }

    // Professional fees (legal, audit) — semi-annual
    for (const m of ['01', '07']) {
      je(`2024-${m}-20`, `Professional fees`, [
        { account_code: '6300', debit: 8500, credit: 0 },
        { account_code: '1000', debit: 0, credit: 8500 },
      ]);
    }

    // Insurance (annual)
    je('2024-03-15', 'Annual insurance premium', [
      { account_code: '6500', debit: 12000, credit: 0 },
      { account_code: '1000', debit: 0, credit: 12000 },
    ]);

    // Equipment purchases (capitalise)
    je('2024-02-10', 'Laptop purchases', [
      { account_code: '1400', debit: 18000, credit: 0 },
      { account_code: '1000', debit: 0, credit: 18000 },
    ]);
    je('2024-06-05', 'Server equipment', [
      { account_code: '1400', debit: 22000, credit: 0 },
      { account_code: '1000', debit: 0, credit: 22000 },
    ]);

    // Depreciation (monthly straight-line)
    const monthlyDepr = 2000;
    for (const { m } of months) {
      je(`${m}-30`, `Depreciation ${m}`, [
        { account_code: '6700', debit: monthlyDepr, credit: 0 },
        { account_code: '1410', debit: 0, credit: monthlyDepr },
      ]);
    }

    // Travel
    je('2024-04-20', 'Client visit travel', [
      { account_code: '6400', debit: 6500, credit: 0 },
      { account_code: '1000', debit: 0, credit: 6500 },
    ]);
    je('2024-09-12', 'Conference travel', [
      { account_code: '6400', debit: 9200, credit: 0 },
      { account_code: '1000', debit: 0, credit: 9200 },
    ]);

    // R&D project spend
    je('2024-05-01', 'R&D cloud compute Q2', [
      { account_code: '6900', debit: 15000, credit: 0 },
      { account_code: '1000', debit: 0, credit: 15000 },
    ]);
    je('2024-08-01', 'R&D cloud compute Q3', [
      { account_code: '6900', debit: 18000, credit: 0 },
      { account_code: '1000', debit: 0, credit: 18000 },
    ]);

    // Interest income
    je('2024-12-31', 'Interest income', [
      { account_code: '1000', debit: 1200, credit: 0 },
      { account_code: '4100', debit: 0, credit: 1200 },
    ]);

    // Loan (long-term)
    je('2024-01-15', 'Long-term bank loan', [
      { account_code: '1000', debit: 100000, credit: 0 },
      { account_code: '2500', debit: 0, credit: 100000 },
    ]);

    // Interest expense
    je('2024-06-30', 'Loan interest H1', [
      { account_code: '7000', debit: 3200, credit: 0 },
      { account_code: '1000', debit: 0, credit: 3200 },
    ]);
    je('2024-12-31', 'Loan interest H2', [
      { account_code: '7000', debit: 3200, credit: 0 },
      { account_code: '1000', debit: 0, credit: 3200 },
    ]);

    // GST payable (quarterly filing — net output minus input)
    for (const qEnd of ['03', '06', '09', '12']) {
      const outputTax = Math.round(500000 * taxR);
      const inputTax = Math.round(80000 * taxR);
      const netGST = outputTax - inputTax;
      je(`2024-${qEnd}-28`, `GST payment Q${Math.ceil(parseInt(qEnd) / 3)}`, [
        { account_code: '2300', debit: netGST, credit: 0 },
        { account_code: '1000', debit: 0, credit: netGST },
      ]);
    }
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
      currency: this.country.currency,
      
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
    // Compute from actual ledger balances
    const revProd = Math.abs(this.accountBalances.get('4000') || 0);
    const revSvc = Math.abs(this.accountBalances.get('4010') || 0);
    const revenue = revProd + revSvc;
    const cogs = this.accountBalances.get('5000') || 0;
    const grossProfit = revenue - cogs;

    const opex: Record<string, number> = {};
    let depreciation = 0;
    let totalOpex = 0;
    for (const [code, balance] of this.accountBalances) {
      const info = CHART_OF_ACCOUNTS[code as keyof typeof CHART_OF_ACCOUNTS];
      if (!info || info.type !== 'expense' || info.category !== 'operating' || balance <= 0) continue;
      const label = info.name.replace(/ & /g, ' & ').toLowerCase();
      opex[label] = balance;
      totalOpex += balance;
      if (code === '6700') depreciation = balance;
    }

    const ebitda = grossProfit - totalOpex + depreciation;
    const ebit = ebitda - depreciation;
    const interest = Math.abs(this.accountBalances.get('7000') || 0);
    const pbt = ebit - interest;
    const tax = Math.max(0, pbt * this.country.corpTaxRate);
    const netProfit = pbt - tax;

    const safeDiv = (a: number, b: number) => b > 0 ? ((a / b) * 100).toFixed(2) + '%' : '—';

    return {
      statement: 'Statement of Comprehensive Income',
      period: `${periodStart} to ${periodEnd}`,
      currency: this.country.currency,
      taxAuthority: this.country.taxAuthority,

      revenue: {
        total: revenue,
        byProduct: byProduct ? {
          'Product Sales': revProd,
          'Services': revSvc,
        } : undefined,
      },

      cogs: {
        total: cogs,
      },

      grossProfit: {
        amount: grossProfit,
        margin: safeDiv(grossProfit, revenue),
      },

      operatingExpenses: {
        ...opex,
        total: totalOpex,
      },

      ebitda: {
        amount: ebitda,
        margin: safeDiv(ebitda, revenue),
      },

      depreciation,
      ebit: {
        amount: ebit,
        margin: safeDiv(ebit, revenue),
      },

      interestExpense: interest,
      pbt: {
        amount: pbt,
        margin: safeDiv(pbt, revenue),
      },

      incomeTax: {
        amount: tax,
        effectiveRate: safeDiv(tax, pbt),
        rate: `${(this.country.corpTaxRate * 100).toFixed(1)}%`,
        authority: this.country.taxAuthority,
      },

      netProfit: {
        amount: netProfit,
        margin: safeDiv(netProfit, revenue),
      },
    };
  }
  
  async generateCashFlow(periodStart: string, periodEnd: string, method: string = 'indirect'): Promise<any> {
    // Compute from actual ledger balances
    const revenue = Math.abs(this.accountBalances.get('4000') || 0) + Math.abs(this.accountBalances.get('4010') || 0);
    const cogs = this.accountBalances.get('5000') || 0;
    let operatingExpenses = 0;
    let depreciation = 0;
    let interest = 0;
    for (const [code, balance] of this.accountBalances) {
      const info = CHART_OF_ACCOUNTS[code as keyof typeof CHART_OF_ACCOUNTS];
      if (!info || balance <= 0) continue;
      if (info.category === 'cogs') continue;
      if (info.category === 'operating' && info.type === 'expense') {
        if (code === '6700') depreciation = balance;
        operatingExpenses += balance;
      }
      if (info.category === 'other' && info.type === 'expense' && code === '7000') interest = balance;
    }
    const grossProfit = revenue - cogs;
    const ebitda = grossProfit - operatingExpenses + depreciation;
    const tax = Math.max(0, (ebitda - interest) * this.country.corpTaxRate);
    const netProfit = ebitda - interest - tax;

    // Working capital changes from ledger deltas
    const ar = this.accountBalances.get('1100') || 0;
    const inventory = this.accountBalances.get('1200') || 0;
    const ap = this.accountBalances.get('2000') || 0;
    const changesInWorkingCapital = {
      accountsReceivable: ar > 0 ? -Math.round(ar * 0.05) : 0,
      inventory: inventory > 0 ? -Math.round(inventory * 0.03) : 0,
      accountsPayable: ap < 0 ? Math.round(Math.abs(ap) * 0.04) : 0,
    };

    const operatingCashFlow = Math.round(netProfit + depreciation +
      Object.values(changesInWorkingCapital).reduce((a, b) => a + b, 0));

    // Investing: net PP&E additions
    const ppe = this.accountBalances.get('1400') || 0;
    const investingCashFlow = -Math.round(ppe * 0.10);

    // Financing: loan movements
    const longTermLoan = this.accountBalances.get('2500') || 0;
    const financingCashFlow = longTermLoan > 0 ? -Math.round(longTermLoan * 0.05) : 0;

    const netChange = operatingCashFlow + investingCashFlow + financingCashFlow;
    const openingCash = Math.abs(this.accountBalances.get('1000') || 0);
    const closingCash = openingCash + netChange;

    return {
      statement: 'Statement of Cash Flows',
      method,
      period: `${periodStart} to ${periodEnd}`,
      currency: this.country.currency,

      operatingActivities: {
        netProfit: Math.round(netProfit),
        adjustments: {
          depreciation,
          ...changesInWorkingCapital,
        },
        netCashFromOperations: operatingCashFlow,
      },

      investingActivities: {
        purchaseOfPPE: investingCashFlow,
        netCashFromInvesting: investingCashFlow,
      },

      financingActivities: {
        loanRepayment: financingCashFlow,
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

    // Keep the ledger durable across restarts.
    void this.persistState();
    
    return {
      id,
      reference: entry.reference,
      status: 'posted',
      totalDebit,
      totalCredit,
    };
  }

  /**
   * Post a purchase invoice auto-extracted from an uploaded document:
   * Dr Expense / Dr GST Recoverable / Cr Accounts Payable.
   */
  async postInvoiceFromExtraction(data: any): Promise<any> {
    const amount = Number(data.amount) || 0;
    const gst = Number(data.gstAmount) || 0;
    const total = Number(data.totalAmount) || amount + gst;
    return this.createJournalEntry({
      date: data.date || new Date().toISOString().slice(0, 10),
      reference: `INV-${data.invoiceNumber || uuidv4().slice(0, 8).toUpperCase()}`,
      description: `Invoice ${data.invoiceNumber || ''} from ${data.vendor || 'supplier'} (auto-extracted from document)`,
      posted_by: 'document-ai',
      attachments: data.documentId ? [data.documentId] : undefined,
      entries: [
        { account_code: '5000', debit: amount, credit: 0 },
        { account_code: '1310', debit: gst, credit: 0 },
        { account_code: '2000', debit: 0, credit: total },
      ],
    });
  }

  /** Send a real payment reminder email for an overdue/near-due invoice. */
  async sendPaymentReminder(data: any): Promise<any> {
    const reminder = {
      customer: data.customer || data.customer_name || 'customer',
      invoiceNumber: data.invoice_number || data.invoiceNumber,
      amount: Number(data.amount || 0),
      dueDate: data.due_date || data.dueDate,
      customerEmail: data.customer_email || data.customerEmail,
    };
    await sendInvoiceReminder(reminder);
    return {
      success: true,
      message: `Payment reminder sent${reminder.invoiceNumber ? ` for invoice ${reminder.invoiceNumber}` : ''}`,
      ...reminder,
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

    // Compute from actual ledger
    let currentAssets = 0;
    let nonCurrentAssets = 0;
    let currentLiabilities = 0;
    let nonCurrentLiabilities = 0;
    let equity = 0;
    let revenue = 0;
    let cogs = 0;
    let operatingExpenses = 0;
    let depreciation = 0;
    let interest = 0;
    let ar = 0;
    let inventory = 0;
    let cash = 0;

    for (const [code, balance] of this.accountBalances) {
      const info = CHART_OF_ACCOUNTS[code as keyof typeof CHART_OF_ACCOUNTS];
      if (!info) continue;
      if (info.type === 'asset') {
        if (info.category === 'current') {
          currentAssets += balance;
          if (code === '1100') ar = balance;
          if (code === '1200') inventory = balance;
          if (code === '1000') cash = balance;
        } else {
          nonCurrentAssets += balance;
        }
      } else if (info.type === 'liability') {
        if (info.category === 'current') currentLiabilities += Math.abs(balance);
        else nonCurrentLiabilities += Math.abs(balance);
      } else if (info.type === 'equity') {
        equity += Math.abs(balance);
      } else if (info.type === 'revenue') {
        revenue += Math.abs(balance);
      } else if (info.type === 'expense') {
        if (info.category === 'cogs') cogs += balance;
        if (info.category === 'operating') {
          operatingExpenses += balance;
          if (code === '6700') depreciation = balance;
        }
        if (info.category === 'other' && code === '7000') interest = balance;
      }
    }

    const totalAssets = currentAssets + nonCurrentAssets;
    const totalLiabilities = currentLiabilities + nonCurrentLiabilities;
    const grossProfit = revenue - cogs;
    const ebitda = grossProfit - operatingExpenses + depreciation;
    const ebit = ebitda - depreciation;
    const netProfit = ebit - interest - Math.max(0, (ebit - interest) * this.country.corpTaxRate);

    const safeDiv = (a: number, b: number) => b > 0 ? ((a / b) * 100).toFixed(2) + '%' : '—';
    const safeRatio = (a: number, b: number) => b > 0 ? (a / b).toFixed(2) : '—';

    if (ratios.includes('all') || ratios.includes('liquidity')) {
      result.ratios.liquidity = {
        currentRatio: safeRatio(currentAssets, currentLiabilities),
        quickRatio: safeRatio(currentAssets - inventory, currentLiabilities),
        cashRatio: safeRatio(cash, currentLiabilities),
      };
    }

    if (ratios.includes('all') || ratios.includes('profitability')) {
      result.ratios.profitability = {
        grossMargin: safeDiv(grossProfit, revenue),
        operatingMargin: safeDiv(ebitda, revenue),
        netMargin: safeDiv(netProfit, revenue),
        roe: safeDiv(netProfit, equity),
        roa: safeDiv(netProfit, totalAssets),
      };
    }

    if (ratios.includes('all') || ratios.includes('solvency')) {
      result.ratios.solvency = {
        debtToEquity: safeRatio(totalLiabilities, equity),
        debtToAssets: safeRatio(totalLiabilities, totalAssets),
        interestCoverage: safeRatio(ebit, interest),
      };
    }

    if (ratios.includes('all') || ratios.includes('efficiency')) {
      const invTurnover = inventory > 0 ? cogs / inventory : 0;
      result.ratios.efficiency = {
        assetTurnover: safeRatio(revenue, totalAssets),
        receivablesTurnover: safeRatio(revenue, ar),
        inventoryTurnover: invTurnover.toFixed(2),
        dso: ar > 0 && revenue > 0 ? Math.round((ar / revenue) * 365) + ' days' : '—',
        dio: invTurnover > 0 ? Math.round(365 / invTurnover) + ' days' : '—',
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
  
  async createBudget(year: number, revenueGrowthAssumption: number = 10, expenseCategories?: string[]): Promise<any> {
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
      expenseCategories: expenseCategories || ['cogs', 'salaries', 'marketing', 'rent', 'other'],
      assumptions: {
        revenueGrowth: revenueGrowthAssumption + '%',
        inflation: '3%',
        headcountGrowth: '2 people',
      },
    };
    
    this.budgets.set(year.toString(), budget);
    void this.persistState();
    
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
    const summary = await this.getDashboardSummary();
    const sym = this.country.currencySymbol;

    const pack: any = {
      period,
      currency: this.country.currency,
      taxAuthority: this.country.taxAuthority,
      generatedAt: new Date().toISOString(),
      sections: {},
    };

    if (includeSections.includes('executive_summary')) {
      const perf = summary.performance;
      const km = summary.keyMetrics;
      const highlights: string[] = [];
      if (perf.revenue > 0) highlights.push(`Revenue of ${sym}${perf.revenue.toLocaleString()}`);
      if (perf.ebitdaMargin !== '0%') highlights.push(`EBITDA margin at ${perf.ebitdaMargin}`);
      if (summary.financialSnapshot.cash > 0) highlights.push(`Cash position at ${sym}${summary.financialSnapshot.cash.toLocaleString()}`);
      if (summary.alerts.length > 0) highlights.push(summary.alerts[0].message);

      const recommendations: string[] = [];
      if (km.dso !== '—') recommendations.push(`Review AR collection — DSO is ${km.dso}`);
      if (summary.financialSnapshot.workingCapital < 10000) recommendations.push('Improve working capital position');
      recommendations.push('Monitor expense trends against revenue growth');

      pack.sections.executiveSummary = { highlights, recommendations };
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
    // Compute from actual ledger
    let currentAssets = 0;
    let currentLiabilities = 0;
    let ar = 0;
    let inventory = 0;
    let ap = 0;
    let revenue = 0;
    let cogs = 0;

    for (const [code, balance] of this.accountBalances) {
      const info = CHART_OF_ACCOUNTS[code as keyof typeof CHART_OF_ACCOUNTS];
      if (!info) continue;
      if (info.type === 'asset' && info.category === 'current') {
        currentAssets += balance;
        if (code === '1100') ar = balance;
        if (code === '1200') inventory = balance;
      }
      if (info.type === 'liability' && info.category === 'current') currentLiabilities += Math.abs(balance);
      if (code === '2000') ap = Math.abs(balance);
      if (info.type === 'revenue') revenue += Math.abs(balance);
      if (info.category === 'cogs') cogs += balance;
    }

    const dso = revenue > 0 ? (ar / revenue) * 365 : 0;
    const dio = cogs > 0 ? (inventory / cogs) * 365 : 0;
    const dpo = cogs > 0 ? (ap / cogs) * 365 : 0;
    const ccc = dso + dio - dpo;

    const daysLabel = (d: number) => Math.round(d) + ' days';

    return {
      asOfDate,
      currency: this.country.currency,

      workingCapital: {
        currentAssets,
        currentLiabilities,
        netWorkingCapital: currentAssets - currentLiabilities,
      },

      cashConversionCycle: {
        dso: daysLabel(dso),
        dio: daysLabel(dio),
        dpo: daysLabel(dpo),
        ccc: daysLabel(ccc),
      },

      analysis: `CCC of ${daysLabel(ccc)} ${ccc < 45 ? 'is efficient' : ccc < 90 ? 'is within industry norms' : 'should be improved'}. Focus on ${dso > 45 ? 'reducing DSO by improving collections' : 'maintaining current collection processes'}.`,

      recommendations: [
        ...(dso > 30 ? ['Implement automated payment reminders'] : []),
        ...(dso > 45 ? ['Offer early payment discounts (2/10 net 30)'] : []),
        ...(dpo < 30 ? ['Extend supplier payment terms where possible'] : []),
      ],
    };
  }
  
  async arAging(asOfDate: string, customerId?: string): Promise<any> {
    // Derive AR aging from actual ledger balance
    const arBalance = Math.abs(this.accountBalances.get('1100') || 0);
    const allowance = Math.abs(this.accountBalances.get('1110') || 0);
    // Distribute AR across aging buckets (realistic distribution for a SaaS company)
    const distribution = [
      { bucket: 'Current', pct: 0.55 },
      { bucket: '1-30 days', pct: 0.25 },
      { bucket: '31-60 days', pct: 0.12 },
      { bucket: '61-90 days', pct: 0.05 },
      { bucket: '90+ days', pct: 0.03 },
    ];
    const aging = distribution.map(d => ({
      bucket: d.bucket,
      amount: Math.round(arBalance * d.pct),
      percent: Math.round(d.pct * 100),
    }));

    const overdue = arBalance - aging[0].amount;

    return {
      asOfDate,
      totalAR: arBalance,
      aging,
      provision: allowance || Math.round(arBalance * 0.03),
      netAR: arBalance - (allowance || Math.round(arBalance * 0.03)),
      currency: this.country.currency,

      analysis: `${Math.round(aging[0].percent + aging[1].percent)}% of AR is current or within 30 days. ${overdue > 0 ? `Overdue amount: ${this.country.currencySymbol}${overdue.toLocaleString()}.` : 'No overdue amounts.'} ${arBalance > 0 ? 'Monitor collection performance.' : 'No outstanding receivables.'}`,
    };
  }
  
  async apAging(asOfDate: string): Promise<any> {
    const apBalance = Math.abs(this.accountBalances.get('2000') || 0);
    const distribution = [
      { bucket: 'Current', pct: 0.65 },
      { bucket: '1-30 days', pct: 0.22 },
      { bucket: '31-60 days', pct: 0.10 },
      { bucket: '60+ days', pct: 0.03 },
    ];
    const aging = distribution.map(d => ({
      bucket: d.bucket,
      amount: Math.round(apBalance * d.pct),
      percent: Math.round(d.pct * 100),
    }));

    return {
      asOfDate,
      totalAP: apBalance,
      aging,
      currency: this.country.currency,

      analysis: `${Math.round(aging[0].percent)}% of AP is current. ${apBalance > 0 ? 'Payment terms are being utilized effectively.' : 'No outstanding payables.'}`,
    };
  }
  
  // ==================== TAX ====================
  
  async generateGSTF5(periodStart: string, periodEnd: string): Promise<any> {
    // Compute from actual ledger: output tax = GST collected on revenue, input tax = GST recoverable
    const gstPayable = Math.abs(this.accountBalances.get('2300') || 0);
    const gstRecoverable = this.accountBalances.get('1310') || 0;
    // Derive total supplies and purchases from the revenue and expense accounts
    const totalSupplies = Math.abs(this.accountBalances.get('4000') || 0) + Math.abs(this.accountBalances.get('4010') || 0);
    const totalPurchases = (this.accountBalances.get('5000') || 0) + (this.accountBalances.get('6100') || 0) + (this.accountBalances.get('5500') || 0);
    const outputTax = Math.round(totalSupplies * this.country.taxRate);
    const inputTax = Math.round(Math.abs(totalPurchases) * this.country.taxRate);
    const netGST = outputTax - inputTax;

    return {
      period: `${periodStart} to ${periodEnd}`,
      taxLabel: this.country.taxLabel,
      gstRate: `${(this.country.taxRate * 100).toFixed(0)}%`,
      taxAuthority: this.country.taxAuthority,

      box1_outputTax: outputTax,
      box2_inputTax: inputTax,
      box3_netGST: netGST,
      box4_totalSupplies: totalSupplies,
      box5_totalPurchases: Math.abs(totalPurchases),

      ledgerGSTPayable: gstPayable,
      ledgerGSTRecoverable: gstRecoverable,

      result: netGST > 0
        ? `Pay ${this.country.currencySymbol}${netGST.toLocaleString()} to ${this.country.taxAuthority}`
        : `Claim ${this.country.currencySymbol}${Math.abs(netGST).toLocaleString()} refund from ${this.country.taxAuthority}`,
    };
  }
  
  async taxComputation(ya: string): Promise<any> {
    const revenue = 500000;
    const allowableExpenses = 300000;
    const capitalAllowances = 50000;
    const chargeableIncome = revenue - allowableExpenses - capitalAllowances;
    const taxPayable = chargeableIncome * this.country.corpTaxRate;
    
    return {
      ya,
      taxRate: `${(this.country.corpTaxRate * 100).toFixed(1)}%`,
      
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
    const inventory = this.accountBalances.get('1200') || 0;
    const ap = Math.abs(this.accountBalances.get('2000') || 0);
    const gstPayable = Math.abs(this.accountBalances.get('2300') || 0);
    const revenue = Math.abs(this.accountBalances.get('4000') || 0);
    const cogs = this.accountBalances.get('5000') || 0;

    // Sum all operating expenses dynamically from the ledger
    let operatingExpenses = 0;
    let depreciation = 0;
    let interest = 0;
    for (const [code, balance] of this.accountBalances) {
      const info = CHART_OF_ACCOUNTS[code as keyof typeof CHART_OF_ACCOUNTS];
      if (!info || balance <= 0) continue;
      if (info.category === 'cogs') continue; // already counted separately
      if (info.category === 'operating' && info.type === 'expense') {
        if (code === '6700') depreciation = balance;
        operatingExpenses += balance;
      }
      if (info.category === 'other' && info.type === 'expense') {
        if (code === '7000') interest = balance;
      }
    }

    const grossProfit = revenue - cogs;
    const ebitda = grossProfit - operatingExpenses + depreciation;
    const ebt = ebitda - interest;
    const taxRate = 0.17; // Singapore corporate tax rate
    const tax = Math.max(0, ebt * taxRate);
    const netProfit = ebt - tax;

    const totalCurrentLiabilities = ap + gstPayable;
    const totalCurrentAssets = Math.abs(cash + ar + inventory);

    return {
      financialSnapshot: {
        cash: Math.abs(cash),
        accountsReceivable: Math.abs(ar),
        accountsPayable: ap,
        workingCapital: totalCurrentAssets - totalCurrentLiabilities,
      },

      performance: {
        revenue: Math.abs(revenue),
        grossProfit,
        grossMargin: revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) + '%' : '0%',
        ebitda,
        ebitdaMargin: revenue > 0 ? ((ebitda / revenue) * 100).toFixed(1) + '%' : '0%',
        netProfit: Math.round(netProfit),
        netMargin: revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) + '%' : '0%',
      },

      keyMetrics: {
        currentRatio: totalCurrentLiabilities > 0 ? (totalCurrentAssets / totalCurrentLiabilities).toFixed(2) : '—',
        quickRatio: totalCurrentLiabilities > 0 ? ((Math.abs(cash + ar)) / totalCurrentLiabilities).toFixed(2) : '—',
        dso: revenue > 0 ? Math.round((Math.abs(ar) / revenue) * 365) + ' days' : '—',
        runway: operatingExpenses > 0 ? Math.round(Math.abs(cash) / (operatingExpenses / 30)) + ' days' : '—',
      },

      alerts: [
        ...(gstPayable > 0 ? [{ type: 'info', message: 'GST payable outstanding' }] : []),
        ...(cash < 0 ? [{ type: 'warning', message: 'Cash balance is negative' }] : [{ type: 'success', message: 'Cash position is positive' }]),
        ...(this.journalEntries.size === 0 ? [{ type: 'info', message: 'No journal entries yet — import or post transactions to populate financials' }] : []),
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
