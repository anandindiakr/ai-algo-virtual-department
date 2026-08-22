import { Router } from 'express';
import { getAccountingService } from '../services/accountingService';
import { getAgentManager } from '../agents/AgentManager';

const router = Router();

// Initialize services
const accountingService = getAccountingService();
const agentManager = getAgentManager();

// Wait for the ledger to hydrate from Supabase before serving any read/write
// so the first request never sees stale sample data.
router.use(async (req, res, next) => {
  try {
    await accountingService.ensureReady();
  } catch {
    // keep going — in-memory data is still usable
  }
  next();
});

// Middleware to attach services
router.use((req, res, next) => {
  (req as any).accountingService = accountingService;
  next();
});

// ==================== FINANCIAL STATEMENTS ====================

// Generate Balance Sheet
router.post('/balance-sheet', async (req, res) => {
  try {
    const { as_of_date, format = 'detailed' } = req.body;
    
    if (!as_of_date) {
      return res.status(400).json({ error: 'as_of_date is required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.generateBalanceSheet(as_of_date, format);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating balance sheet:', error);
    res.status(500).json({ error: 'Failed to generate balance sheet' });
  }
});

// Generate Profit & Loss
router.post('/profit-loss', async (req, res) => {
  try {
    const { period_start, period_end, by_segment = false, by_product = false } = req.body;
    
    if (!period_start || !period_end) {
      return res.status(400).json({ error: 'period_start and period_end are required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.generateProfitLoss(period_start, period_end, by_segment, by_product);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating P&L:', error);
    res.status(500).json({ error: 'Failed to generate profit & loss statement' });
  }
});

// Generate Cash Flow Statement
router.post('/cash-flow', async (req, res) => {
  try {
    const { period_start, period_end, method = 'indirect' } = req.body;
    
    if (!period_start || !period_end) {
      return res.status(400).json({ error: 'period_start and period_end are required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.generateCashFlow(period_start, period_end, method);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating cash flow:', error);
    res.status(500).json({ error: 'Failed to generate cash flow statement' });
  }
});

// Generate Trial Balance
router.post('/trial-balance', async (req, res) => {
  try {
    const { as_of_date } = req.body;
    
    if (!as_of_date) {
      return res.status(400).json({ error: 'as_of_date is required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.generateTrialBalance(as_of_date);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating trial balance:', error);
    res.status(500).json({ error: 'Failed to generate trial balance' });
  }
});

// ==================== JOURNAL ENTRIES ====================

// Create Journal Entry
router.post('/journal-entry', async (req, res) => {
  try {
    const { date, reference, description, entries, attachments } = req.body;
    
    if (!date || !description || !entries || !Array.isArray(entries)) {
      return res.status(400).json({ error: 'date, description, and entries array are required' });
    }
    
    // Validate debits equal credits
    const totalDebits = entries.reduce((sum, e) => sum + (e.debit || 0), 0);
    const totalCredits = entries.reduce((sum, e) => sum + (e.credit || 0), 0);
    
    if (Math.abs(totalDebits - totalCredits) > 0.01) {
      return res.status(400).json({ 
        error: 'Debits must equal credits', 
        total_debits: totalDebits, 
        total_credits: totalCredits 
      });
    }
    
    const result = await accountingService.createJournalEntry({ date, reference, description, entries, attachments });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error creating journal entry:', error);
    res.status(500).json({ error: 'Failed to create journal entry' });
  }
});

// Post Recurring Journal
router.post('/recurring-journal', async (req, res) => {
  try {
    const { journal_type, period } = req.body;
    
    if (!journal_type || !period) {
      return res.status(400).json({ error: 'journal_type and period are required' });
    }
    
    const result = await accountingService.postRecurringJournal(journal_type, period);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error posting recurring journal:', error);
    res.status(500).json({ error: 'Failed to post recurring journal' });
  }
});

// ==================== ANALYSIS & REPORTING ====================

// Generate Ratio Analysis
router.post('/ratio-analysis', async (req, res) => {
  try {
    const { as_of_date, ratios = ['all'] } = req.body;
    
    if (!as_of_date) {
      return res.status(400).json({ error: 'as_of_date is required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.generateRatioAnalysis(as_of_date, ratios);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating ratio analysis:', error);
    res.status(500).json({ error: 'Failed to generate ratio analysis' });
  }
});

// Variance Analysis
router.post('/variance-analysis', async (req, res) => {
  try {
    const { period, compare_to, threshold_percent = 5 } = req.body;
    
    if (!period || !compare_to) {
      return res.status(400).json({ error: 'period and compare_to are required' });
    }
    
    const result = await accountingService.varianceAnalysis(period, compare_to, threshold_percent);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating variance analysis:', error);
    res.status(500).json({ error: 'Failed to generate variance analysis' });
  }
});

// Product Profitability
router.post('/product-profitability', async (req, res) => {
  try {
    const { period_start, period_end, include_overhead_allocation = true } = req.body;
    
    if (!period_start || !period_end) {
      return res.status(400).json({ error: 'period_start and period_end are required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.productProfitability(period_start, period_end, include_overhead_allocation);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error analyzing product profitability:', error);
    res.status(500).json({ error: 'Failed to analyze product profitability' });
  }
});

// Customer Profitability
router.post('/customer-profitability', async (req, res) => {
  try {
    const { period_start, period_end, top_n = 20 } = req.body;
    
    if (!period_start || !period_end) {
      return res.status(400).json({ error: 'period_start and period_end are required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.customerProfitability(period_start, period_end, top_n);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error analyzing customer profitability:', error);
    res.status(500).json({ error: 'Failed to analyze customer profitability' });
  }
});

// ==================== BUDGETING & FORECASTING ====================

// Create Budget
router.post('/budget', async (req, res) => {
  try {
    const { year, revenue_growth_assumption, expense_categories } = req.body;
    
    if (!year) {
      return res.status(400).json({ error: 'year is required' });
    }
    
    const result = await accountingService.createBudget(year, revenue_growth_assumption, expense_categories);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error creating budget:', error);
    res.status(500).json({ error: 'Failed to create budget' });
  }
});

// Rolling Forecast
router.post('/rolling-forecast', async (req, res) => {
  try {
    const { start_month, scenario = 'base' } = req.body;
    
    if (!start_month) {
      return res.status(400).json({ error: 'start_month is required (YYYY-MM)' });
    }
    
    const result = await accountingService.rollingForecast(start_month, scenario);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating rolling forecast:', error);
    res.status(500).json({ error: 'Failed to generate rolling forecast' });
  }
});

// Cash Flow Forecast (13-week)
router.post('/cash-flow-forecast', async (req, res) => {
  try {
    const { start_week } = req.body;
    
    if (!start_week) {
      return res.status(400).json({ error: 'start_week is required' });
    }
    
    const result = await accountingService.cashFlowForecast(start_week);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating cash flow forecast:', error);
    res.status(500).json({ error: 'Failed to generate cash flow forecast' });
  }
});

// ==================== INVESTMENT ANALYSIS ====================

// Investment Appraisal (NPV, IRR, Payback)
router.post('/investment-appraisal', async (req, res) => {
  try {
    const { investment_name, initial_investment, cash_flows, discount_rate = 10, project_life_years } = req.body;
    
    if (!investment_name || initial_investment === undefined || !cash_flows || !project_life_years) {
      return res.status(400).json({ 
        error: 'investment_name, initial_investment, cash_flows array, and project_life_years are required' 
      });
    }
    
    const result = await accountingService.investmentAppraisal({
      investment_name,
      initial_investment,
      cash_flows,
      discount_rate,
      project_life_years
    });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error performing investment appraisal:', error);
    res.status(500).json({ error: 'Failed to perform investment appraisal' });
  }
});

// ==================== BOARD & MANAGEMENT REPORTING ====================

// Generate Board Pack
router.post('/board-pack', async (req, res) => {
  try {
    const { period, include_sections = ['executive_summary', 'financials', 'kpi', 'variance', 'forecast', 'risks'] } = req.body;
    
    if (!period) {
      return res.status(400).json({ error: 'period is required (YYYY-MM)' });
    }
    
    const result = await accountingService.generateBoardPack(period, include_sections);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating board pack:', error);
    res.status(500).json({ error: 'Failed to generate board pack' });
  }
});

// KPI Dashboard
router.post('/kpi-dashboard', async (req, res) => {
  try {
    const { as_of_date, kpis = ['revenue', 'ebitda', 'cash', 'headcount', 'customers'] } = req.body;
    
    if (!as_of_date) {
      return res.status(400).json({ error: 'as_of_date is required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.kpiDashboard(as_of_date, kpis);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating KPI dashboard:', error);
    res.status(500).json({ error: 'Failed to generate KPI dashboard' });
  }
});

// ==================== INDUSTRY-SPECIFIC ====================

// Project Accounting (System Integration)
router.post('/project-accounting', async (req, res) => {
  try {
    const { project_code, action } = req.body;
    
    if (!project_code || !action) {
      return res.status(400).json({ error: 'project_code and action are required' });
    }
    
    const result = await accountingService.projectAccounting(project_code, action);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error in project accounting:', error);
    res.status(500).json({ error: 'Failed to retrieve project accounting data' });
  }
});

// SaaS Metrics
router.post('/saas-metrics', async (req, res) => {
  try {
    const { as_of_date, metrics = ['mrr', 'arr', 'ltv', 'cac', 'churn', 'nrr'] } = req.body;
    
    if (!as_of_date) {
      return res.status(400).json({ error: 'as_of_date is required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.saasMetrics(as_of_date, metrics);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error calculating SaaS metrics:', error);
    res.status(500).json({ error: 'Failed to calculate SaaS metrics' });
  }
});

// Manufacturing Cost Analysis
router.post('/manufacturing-cost', async (req, res) => {
  try {
    const { period, product_line } = req.body;
    
    if (!period) {
      return res.status(400).json({ error: 'period is required (YYYY-MM)' });
    }
    
    const result = await accountingService.manufacturingCostAnalysis(period, product_line);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error analyzing manufacturing costs:', error);
    res.status(500).json({ error: 'Failed to analyze manufacturing costs' });
  }
});

// ==================== WORKING CAPITAL ====================

// Working Capital Analysis
router.post('/working-capital', async (req, res) => {
  try {
    const { as_of_date } = req.body;
    
    if (!as_of_date) {
      return res.status(400).json({ error: 'as_of_date is required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.workingCapitalAnalysis(as_of_date);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error analyzing working capital:', error);
    res.status(500).json({ error: 'Failed to analyze working capital' });
  }
});

// AR Aging
router.post('/ar-aging', async (req, res) => {
  try {
    const { as_of_date, customer_id } = req.body;
    
    if (!as_of_date) {
      return res.status(400).json({ error: 'as_of_date is required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.arAging(as_of_date, customer_id);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating AR aging:', error);
    res.status(500).json({ error: 'Failed to generate AR aging report' });
  }
});

// AP Aging
router.post('/ap-aging', async (req, res) => {
  try {
    const { as_of_date } = req.body;
    
    if (!as_of_date) {
      return res.status(400).json({ error: 'as_of_date is required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.apAging(as_of_date);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating AP aging:', error);
    res.status(500).json({ error: 'Failed to generate AP aging report' });
  }
});

// ==================== TAX (SINGAPORE) ====================

// Generate GST F5
router.post('/gst-f5', async (req, res) => {
  try {
    const { period_start, period_end } = req.body;
    
    if (!period_start || !period_end) {
      return res.status(400).json({ error: 'period_start and period_end are required (YYYY-MM-DD)' });
    }
    
    const result = await accountingService.generateGSTF5(period_start, period_end);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating GST F5:', error);
    res.status(500).json({ error: 'Failed to generate GST F5' });
  }
});

// Tax Computation
router.post('/tax-computation', async (req, res) => {
  try {
    const { ya } = req.body;
    
    if (!ya) {
      return res.status(400).json({ error: 'ya (Year of Assessment) is required' });
    }
    
    const result = await accountingService.taxComputation(ya);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error generating tax computation:', error);
    res.status(500).json({ error: 'Failed to generate tax computation' });
  }
});

// ==================== AI AGENT ENDPOINTS ====================

// Process natural language query with Smart Accounting Agent
router.post('/agent/query', async (req, res) => {
  try {
    const { query, session_id = 'default' } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'query is required' });
    }
    
    const financeAgent = agentManager.getAgent('finance');
    
    if (!financeAgent) {
      return res.status(500).json({ error: 'Finance agent not available' });
    }
    
    const response = await financeAgent.handleIntent(query, {
      sessionId: session_id,
      accountingService,
      dbService: req.app.locals.dbService,
    });
    
    res.json({ 
      success: true, 
      data: {
        response: response.response,
        actions: response.actions,
        language: response.language
      }
    });
  } catch (error) {
    console.error('Error processing accounting query:', error);
    res.status(500).json({ error: 'Failed to process query' });
  }
});

// ==================== CHART OF ACCOUNTS ====================

// Get Chart of Accounts
router.get('/chart-of-accounts', async (req, res) => {
  try {
    const result = await accountingService.getChartOfAccounts();
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error getting chart of accounts:', error);
    res.status(500).json({ error: 'Failed to get chart of accounts' });
  }
});

// Get Account Details
router.get('/account/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const result = await accountingService.getAccountDetails(code);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error getting account details:', error);
    res.status(500).json({ error: 'Failed to get account details' });
  }
});

// ==================== DASHBOARD DATA ====================

// Get Finance Dashboard Summary
router.get('/dashboard-summary', async (req, res) => {
  try {
    const result = await accountingService.getDashboardSummary();
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error getting dashboard summary:', error);
    res.status(500).json({ error: 'Failed to get dashboard summary' });
  }
});

export default router;
