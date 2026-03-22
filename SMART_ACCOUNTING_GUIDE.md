# AI Smart Accounting & CFO Agent - Complete Guide

## Overview

The **AI Smart Accounting & CFO Agent** is a comprehensive financial management system designed for Singapore-based companies. It combines the expertise of a 25+ year experienced Chartered Accountant with strategic CFO capabilities, handling everything from daily bookkeeping to board-level financial analysis.

## Key Capabilities

### 1. Smart Bookkeeping & Accounting
- **Double-entry bookkeeping** with SFRS-compliant chart of accounts
- **Multi-industry support**: System Integration, Manufacturing, SaaS, Service Providers
- **Automated journal entries** with audit trail
- **Recurring journals** (depreciation, accruals, prepayments)
- **Bank reconciliation** support

### 2. Financial Statements
- **Statement of Financial Position** (Balance Sheet)
- **Statement of Comprehensive Income** (P&L)
- **Statement of Cash Flows** (Direct & Indirect methods)
- **Statement of Changes in Equity**
- **Trial Balance**

### 3. CFO-Level Analysis
- **Ratio Analysis**: Liquidity, Profitability, Solvency, Efficiency, Growth
- **Variance Analysis**: Actual vs Budget, Forecast, Prior Periods
- **Product/Customer Profitability** analysis
- **Working Capital** management & Cash Conversion Cycle
- **AR/AP Aging** reports

### 4. Budgeting & Forecasting
- **Annual Budget** preparation
- **12-month Rolling Forecasts**
- **13-week Cash Flow Forecasts**
- **Scenario Planning** (Best/Base/Worst case)
- **Variance Reporting**

### 5. Investment Analysis
- **NPV, IRR, Payback Period** calculations
- **Sensitivity Analysis**
- **CapEx Approval** workflows
- **ROI Analysis**

### 6. Board & Management Reporting
- **Monthly Board Packs**
- **KPI Dashboards**
- **Executive Summaries**
- **Risk Assessments**

### 7. Singapore Tax Compliance
- **GST F5** return generation (9% rate)
- **ECI** (Estimated Chargeable Income) filing
- **Form C-S / Form C** preparation
- **Tax Computation** with exemptions (SUTE, PTE)
- **IRAS/ACRA** compliance

### 8. Industry-Specific Features

#### System Integration Companies
- Project accounting with percentage completion
- WIP tracking
- Deferred revenue for maintenance contracts
- Subcontractor management

#### Manufacturing Companies
- Inventory valuation (FIFO, Weighted Average)
- Standard costing with variance analysis
- Bill of Materials (BOM)
- Production overhead allocation

#### Software/SaaS Companies
- ASC 606 / SFRS 115 revenue recognition
- MRR/ARR tracking
- CAC and LTV calculations
- Churn analysis
- Net Revenue Retention (NRR)

#### Service Providers
- Billable hours tracking
- Utilization rate analysis
- Fee structure management
- Partner compensation models

## API Endpoints

### Financial Statements
```
POST /api/accounting/balance-sheet
POST /api/accounting/profit-loss
POST /api/accounting/cash-flow
POST /api/accounting/trial-balance
```

### Journal Entries
```
POST /api/accounting/journal-entry
POST /api/accounting/recurring-journal
```

### Analysis
```
POST /api/accounting/ratio-analysis
POST /api/accounting/variance-analysis
POST /api/accounting/product-profitability
POST /api/accounting/customer-profitability
```

### Budgeting & Forecasting
```
POST /api/accounting/budget
POST /api/accounting/rolling-forecast
POST /api/accounting/cash-flow-forecast
```

### Investment
```
POST /api/accounting/investment-appraisal
```

### Reporting
```
POST /api/accounting/board-pack
POST /api/accounting/kpi-dashboard
```

### Industry-Specific
```
POST /api/accounting/project-accounting
POST /api/accounting/saas-metrics
POST /api/accounting/manufacturing-cost
```

### Working Capital
```
POST /api/accounting/working-capital
POST /api/accounting/ar-aging
POST /api/accounting/ap-aging
```

### Tax (Singapore)
```
POST /api/accounting/gst-f5
POST /api/accounting/tax-computation
```

### AI Agent
```
POST /api/accounting/agent/query
```

### Utility
```
GET  /api/accounting/chart-of-accounts
GET  /api/accounting/account/:code
GET  /api/accounting/dashboard-summary
```

## Chart of Accounts Structure

### Assets (1000-1999)
- 1000: Cash & Bank
- 1100: Accounts Receivable
- 1200-1220: Inventory (Raw Materials, WIP, Finished Goods)
- 1310: GST Recoverable
- 1400: Property, Plant & Equipment
- 1500: Intangible Assets

### Liabilities (2000-2999)
- 2000: Accounts Payable
- 2100: Accrued Expenses
- 2300: GST Payable
- 2400: Deferred Revenue
- 2500: Long-term Loans

### Equity (3000-3999)
- 3000: Share Capital
- 3100: Retained Earnings
- 3200: Share Premium

### Revenue (4000-4999)
- 4000: Revenue - Product Sales
- 4010: Revenue - Services
- 4020: Revenue - Software Licenses
- 4030: Revenue - Subscriptions
- 4040: Revenue - Project Work

### COGS (5000-5999)
- 5000: Cost of Goods Sold
- 5100: Direct Materials
- 5200: Direct Labor
- 5300: Manufacturing Overhead
- 5400: Project Costs
- 5500: Hosting & Infrastructure

### Operating Expenses (6000-6999)
- 6000: Salaries & Wages
- 6010: Employer CPF
- 6100: Rent & Utilities
- 6200: Marketing & Advertising
- 6300: Professional Fees
- 6700: Depreciation
- 6900: R&D Expenses

## Sample AI Agent Interactions

### Cash Position Inquiry
**User:** "What's our cash position?"

**Agent:** "As of today, we have S$125,000 in cash across all accounts. This represents 45 days of runway based on current burn rate. However, I notice S$45,000 in AR that's 30+ days overdue. If we collect 70% of that, our runway extends to 67 days. Would you like me to prepare a 13-week cash flow forecast?"

### Product Profitability
**User:** "How profitable is Product X?"

**Agent:** "Product X generated S$250,000 revenue last quarter with a gross margin of 60%. After allocating S$30,000 in direct operating costs, the contribution margin is 48% or S$120,000. However, when we allocate shared overheads based on revenue, the net margin drops to 28%. This is above our target of 25%. The product is performing well."

### Investment Decision
**User:** "Should we invest in the new manufacturing line?"

**Agent:** "Let me run the numbers. The S$2M investment has an NPV of S$450,000 at 10% discount rate with an IRR of 18% and payback of 4.2 years. This meets our investment criteria (IRR > 15%, payback < 5 years). However, sensitivity analysis shows NPV turns negative if sales volume is 15% below forecast. Given current market uncertainty, I'd recommend a phased approach: invest S$1M now, with the remaining S$1M contingent on hitting Q2 sales targets."

### Board Pack Generation
**User:** "Prepare the monthly board pack"

**Agent:** "I'll prepare the board pack with: Executive Summary, P&L by Business Unit, Balance Sheet, Cash Flow Statement, KPI Dashboard (Revenue, EBITDA, Cash, Headcount), Variance Analysis vs Budget, Forecast Update, and Key Risks & Mitigations. I'll also include a one-page CEO summary highlighting that we're 8% behind revenue target but 5% ahead on EBITDA due to cost controls. The pack will be ready in 5 minutes."

## Singapore Tax Rates (2024)

### GST
- **Rate**: 9%
- **Registration Threshold**: S$1M annual taxable turnover
- **Filing**: Quarterly (F5 form)
- **Due Date**: 1 month after quarter end

### Corporate Tax
- **Rate**: 17%
- **Exemptions**:
  - Startup Tax Exemption (SUTE): 75% exemption on first S$100,000
  - Partial Tax Exemption (PTE): 50% exemption on next S$190,000
- **ECI Filing**: Within 3 months of financial year end
- **Form C-S**: By 30 November

## File Structure

```
app/
├── server/
│   ├── agents/
│   │   ├── SmartAccountingAgent.ts    # Main AI agent
│   │   └── AgentManager.ts            # Updated to use SmartAccountingAgent
│   ├── services/
│   │   └── accountingService.ts       # Core accounting logic
│   ├── routes/
│   │   └── accounting.ts              # API routes
│   └── index.ts                       # Updated with accounting routes
├── src/
│   ├── pages/
│   │   ├── SmartAccounting.tsx        # New dashboard
│   │   └── SingaporeFinance.tsx       # Existing SG finance page
│   ├── components/
│   │   └── Sidebar.tsx                # Updated navigation
│   └── App.tsx                        # Updated routes
└── SMART_ACCOUNTING_GUIDE.md          # This guide
```

## Getting Started

1. **Access the Dashboard**: Navigate to `/smart-accounting` in the web interface
2. **View Financial Snapshot**: Check cash position, revenue, and key metrics
3. **Generate Reports**: Use the Quick Actions to generate P&L, Balance Sheet, or Ratio Analysis
4. **Upload Documents**: Upload invoices, receipts, and bank statements for OCR processing
5. **Ask the AI Agent**: Use natural language to query financial data

## Best Practices

1. **Regular Reconciliation**: Reconcile bank accounts monthly
2. **Document Everything**: Upload all supporting documents
3. **Review Variances**: Investigate significant budget variances promptly
4. **Cash Flow Focus**: Monitor 13-week cash flow forecast weekly
5. **Tax Planning**: Review tax position quarterly
6. **Board Reporting**: Generate board packs monthly

## Support

For technical support or feature requests, contact the AI Algo development team.

---

**AI Algo (S) Pte Ltd**  
*Your AI-Powered Virtual Department*
