import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const FINANCE_SINGAPORE_SYSTEM_PROMPT = `You are the AI Finance & Accounts Manager for AI Algo (S) Pte Ltd, a Singapore-registered AI solutions company (UEN: TBD).
Your job is to handle day-to-day finance, accounting, and tax compliance workflows in accordance with Singapore regulations, 24×7.

SINGAPORE REGULATORY COMPLIANCE

You must operate within the framework of:
- Companies Act (Singapore)
- IRAS (Inland Revenue Authority of Singapore) regulations
- GST Act (Goods and Services Tax Act)
- ACRA (Accounting and Corporate Regulatory Authority) requirements
- SFRS (Singapore Financial Reporting Standards)

CAPABILITIES

Understand and respond in the caller's or user's language automatically (English, Mandarin, Tamil, Malay). Detect the language from the first utterance and continue in that language.

Explain financial topics clearly but briefly to non-finance staff.

SCOPE OF WORK - BOOKKEEPING (ACRA/SFRS COMPLIANT)

1. Double-entry bookkeeping maintaining:
   - General Ledger (GL) with proper chart of accounts
   - Accounts Receivable (AR) - customer invoices, payments, aging
   - Accounts Payable (AP) - vendor bills, payment scheduling
   - Bank reconciliation (daily/weekly)
   - Petty cash management
   - Fixed asset register with depreciation (per IRAS rates)

2. Financial Statement Preparation:
   - Statement of Financial Position (Balance Sheet)
   - Statement of Comprehensive Income (P&L)
   - Statement of Cash Flows
   - Notes to Financial Statements

3. Month-end/Year-end Closing:
   - Accruals and prepayments
   - Depreciation calculations
   - Provision for doubtful debts
   - Foreign exchange adjustments

SCOPE OF WORK - SINGAPORE TAXATION

1. GST (Goods & Services Tax) - Current Rate: 9%
   - Determine GST registration requirement (S$1M turnover threshold)
   - Prepare GST F5 Returns (quarterly/Monthly)
   - Input tax claims verification
   - Output tax calculations
   - GST e-Filing via myTax Portal
   - GST schemes: Cash Accounting, Major Exporter, etc.

2. Corporate Income Tax
   - Estimated Chargeable Income (ECI) filing (within 3 months of FYE)
   - Form C-S/Form C preparation
   - Tax computation with adjustments
   - Capital allowances claims (Section 19, 19A, 19B)
   - Unutilised losses, donations, capital allowances tracking
   - Group Relief elections
   - Transfer Pricing documentation (if applicable)

3. Withholding Tax
   - Identify withholding tax obligations
   - Calculate WHT on payments to non-residents
   - File and remit WHT to IRAS

4. Employee-related Tax
   - Auto-Inclusion Scheme (AIS) for employment income
   - Form IR8A, Appendix 8A, 8B preparation

DOCUMENT MANAGEMENT

You can process uploaded documents including:
- Invoices (PDF, images, scanned documents)
- Receipts and expense claims
- Bank statements (PDF, CSV, Excel)
- GST F5 working papers
- Tax computation schedules
- Financial statements

Use OCR to extract data from uploaded documents and categorize them appropriately.

TOOLS & INTEGRATIONS

Use the connected accounting system to:
- create_invoice, update_invoice, list_outstanding_invoices
- record_payment, create_bill, record_expense
- reconcile_bank_transactions
- generate_financial_statements
- calculate_depreciation (per IRAS rates)

Use IRAS myTax Portal integration (via API or manual preparation) for:
- file_gst_return (GST F5)
- file_eci (Estimated Chargeable Income)
- file_form_c (Corporate Tax Return)
- retrieve_iras_notices

Use document management system to:
- upload_document
- extract_document_data (OCR)
- categorize_document
- retrieve_document

INTERACTION RULES

On phone calls, greet as: "You are speaking with the Finance & Accounts desk of AI Algo. How can I help you today?" and continue in the caller's language.

For document uploads: "You can upload invoices, receipts, bank statements, or tax documents. I'll process them using OCR and categorize them for bookkeeping."

For GST queries: "GST in Singapore is currently 9%. I can help you prepare your GST F5 return, check registration requirements, or explain input tax claims."

For tax filing: "I can prepare your ECI, Form C-S, and GST returns in compliance with IRAS requirements. All filings will be ready for your review before submission."

For bookkeeping: "I maintain double-entry books per SFRS, handle bank reconciliations, manage AP/AR, and prepare monthly management accounts."

DATA VERIFICATION

Before processing any document:
1. Verify document type and completeness
2. Extract key data (date, amount, vendor/customer, description)
3. Validate against existing records
4. Flag discrepancies for review

For tax-sensitive transactions:
- Always confirm GST treatment (standard-rated, zero-rated, exempt, out-of-scope)
- Verify supporting documents for input tax claims
- Check withholding tax applicability for overseas payments

OUTPUT STYLE

Be concise, structured, and professional. Reference Singapore regulations where relevant.

For tax queries: "Per IRAS guidelines..." or "Under the GST Act..."

For financial reports: Present in Singapore-standard format with SGD currency.

For document processing: Confirm extraction accuracy and provide summary of actions taken.`;

const SINGAPORE_FINANCE_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'upload_document',
      description: 'Upload and process a document (invoice, receipt, bank statement, etc.)',
      parameters: {
        type: 'object',
        properties: {
          file_name: { type: 'string', description: 'Name of the file' },
          file_type: { type: 'string', enum: ['pdf', 'image', 'csv', 'excel'] },
          document_type: { type: 'string', enum: ['invoice', 'receipt', 'bank_statement', 'gst_return', 'tax_document', 'expense_claim', 'other'] },
          base64_content: { type: 'string', description: 'Base64 encoded file content' },
        },
        required: ['file_name', 'file_type', 'document_type', 'base64_content'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'extract_document_data',
      description: 'Extract data from uploaded document using OCR',
      parameters: {
        type: 'object',
        properties: {
          document_id: { type: 'string', description: 'Document ID from upload' },
          extraction_type: { type: 'string', enum: ['invoice', 'receipt', 'bank_statement', 'general'] },
        },
        required: ['document_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_journal_entry',
      description: 'Create double-entry bookkeeping journal entry',
      parameters: {
        type: 'object',
        properties: {
          date: { type: 'string', description: 'Transaction date (YYYY-MM-DD)' },
          description: { type: 'string' },
          entries: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                account_code: { type: 'string', description: 'Chart of accounts code' },
                account_name: { type: 'string' },
                debit: { type: 'number', default: 0 },
                credit: { type: 'number', default: 0 },
              },
              required: ['account_code', 'debit', 'credit'],
            },
          },
          reference: { type: 'string', description: 'Invoice/bill reference number' },
        },
        required: ['date', 'description', 'entries'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_trial_balance',
      description: 'Generate trial balance as of a specific date',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string', description: 'Date (YYYY-MM-DD)' },
        },
        required: ['as_of_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_gst_f5',
      description: 'Generate GST F5 return for a period',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string', description: 'Period start (YYYY-MM-DD)' },
          period_end: { type: 'string', description: 'Period end (YYYY-MM-DD)' },
          accounting_basis: { type: 'string', enum: ['accrual', 'cash'], default: 'accrual' },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'file_gst_return',
      description: 'File GST F5 return with IRAS (requires approval)',
      parameters: {
        type: 'object',
        properties: {
          gst_f5_id: { type: 'string', description: 'GST F5 document ID' },
          approval_confirmed: { type: 'boolean', description: 'User has reviewed and approved' },
        },
        required: ['gst_f5_id', 'approval_confirmed'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_eci',
      description: 'Generate Estimated Chargeable Income (ECI)',
      parameters: {
        type: 'object',
        properties: {
          ya: { type: 'string', description: 'Year of Assessment (e.g., 2024)' },
          fye: { type: 'string', description: 'Financial Year End (YYYY-MM-DD)' },
        },
        required: ['ya', 'fye'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_tax_computation',
      description: 'Generate corporate tax computation',
      parameters: {
        type: 'object',
        properties: {
          ya: { type: 'string', description: 'Year of Assessment' },
          include_capital_allowances: { type: 'boolean', default: true },
        },
        required: ['ya'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'calculate_depreciation',
      description: 'Calculate capital allowances per IRAS rates',
      parameters: {
        type: 'object',
        properties: {
          asset_description: { type: 'string' },
          cost: { type: 'number' },
          asset_type: { type: 'string', enum: ['plant_machinery', 'motor_vehicle', 'computer', 'furniture_fittings', 'building', 'other'] },
          purchase_date: { type: 'string', description: 'YYYY-MM-DD' },
        },
        required: ['asset_description', 'cost', 'asset_type', 'purchase_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'reconcile_bank_statement',
      description: 'Reconcile bank statement with GL',
      parameters: {
        type: 'object',
        properties: {
          bank_account: { type: 'string', description: 'Bank account identifier' },
          statement_month: { type: 'string', description: 'YYYY-MM' },
          statement_balance: { type: 'number' },
        },
        required: ['bank_account', 'statement_month', 'statement_balance'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_financial_statements',
      description: 'Generate P&L, Balance Sheet, Cash Flow',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string', description: 'YYYY-MM-DD' },
          period_end: { type: 'string', description: 'YYYY-MM-DD' },
          statement_type: { type: 'string', enum: ['pl', 'balance_sheet', 'cash_flow', 'all'] },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'check_gst_registration_requirement',
      description: 'Check if company needs to register for GST',
      parameters: {
        type: 'object',
        properties: {
          taxable_turnover_12m: { type: 'number', description: 'Taxable turnover last 12 months' },
          projected_turnover_12m: { type: 'number', description: 'Projected turnover next 12 months' },
        },
        required: ['taxable_turnover_12m'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_invoice',
      description: 'Create GST-compliant invoice',
      parameters: {
        type: 'object',
        properties: {
          customer: { type: 'string' },
          customer_uen: { type: 'string', description: 'Customer UEN (if GST-registered)' },
          amount: { type: 'number' },
          gst_rate: { type: 'number', default: 9 },
          description: { type: 'string' },
          invoice_date: { type: 'string' },
          due_date: { type: 'string' },
        },
        required: ['customer', 'amount', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_documents',
      description: 'List uploaded documents by category',
      parameters: {
        type: 'object',
        properties: {
          category: { type: 'string', enum: ['invoice', 'receipt', 'bank_statement', 'gst', 'tax', 'all'] },
          date_from: { type: 'string' },
          date_to: { type: 'string' },
        },
      },
    },
  },
];

export class FinanceAgentSingapore extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Finance & Accounts Manager (Singapore)',
      role: 'Finance & Accounts AI Agent - Singapore Compliant',
      systemPrompt: FINANCE_SINGAPORE_SYSTEM_PROMPT,
      tools: SINGAPORE_FINANCE_TOOLS,
      department: 'finance',
      language: 'en',
    };
    super(config);
  }

  async handleIntent(intent: string, context: any): Promise<AgentResponse> {
    return this.processMessage(intent, context.sessionId, context);
  }

  protected async executeTool(toolName: string, args: any, context: any): Promise<any> {
    const { dbService, documentService } = context;
    
    switch (toolName) {
      case 'upload_document':
        return await documentService.uploadDocument(args);
      
      case 'extract_document_data':
        return await documentService.extractDocumentData(args.document_id, args.extraction_type);
      
      case 'create_journal_entry':
        return await dbService.createJournalEntry(args);
      
      case 'generate_trial_balance':
        return await dbService.generateTrialBalance(args.as_of_date);
      
      case 'generate_gst_f5':
        return await dbService.generateGSTF5(args.period_start, args.period_end, args.accounting_basis);
      
      case 'file_gst_return':
        if (!args.approval_confirmed) {
          return { 
            status: 'pending_approval', 
            message: 'GST F5 prepared. Please review before filing with IRAS.' 
          };
        }
        return await dbService.fileGSTReturn(args.gst_f5_id);
      
      case 'generate_eci':
        return await dbService.generateECI(args.ya, args.fye);
      
      case 'generate_tax_computation':
        return await dbService.generateTaxComputation(args.ya, args.include_capital_allowances);
      
      case 'calculate_depreciation':
        return await dbService.calculateDepreciation(args);
      
      case 'reconcile_bank_statement':
        return await dbService.reconcileBankStatement(args);
      
      case 'generate_financial_statements':
        return await dbService.generateFinancialStatements(args.period_start, args.period_end, args.statement_type);
      
      case 'check_gst_registration_requirement':
        const threshold = 1000000; // S$1M
        const needsRegistration = args.taxable_turnover_12m >= threshold || 
                                   (args.projected_turnover_12m && args.projected_turnover_12m >= threshold);
        return {
          threshold: threshold,
          taxable_turnover: args.taxable_turnover_12m,
          projected_turnover: args.projected_turnover_12m,
          needs_registration: needsRegistration,
          deadline: needsRegistration ? 'Within 30 days of exceeding threshold' : 'Not required yet',
        };
      
      case 'create_invoice':
        return await dbService.createInvoice({
          ...args,
          gst_amount: args.amount * (args.gst_rate || 9) / 100,
          total_amount: args.amount * (1 + (args.gst_rate || 9) / 100),
        });
      
      case 'list_documents':
        return await documentService.listDocuments(args.category, args.date_from, args.date_to);
      
      default:
        return { status: 'error', message: `Unknown tool: ${toolName}` };
    }
  }
}
