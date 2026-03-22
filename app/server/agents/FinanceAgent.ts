import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const FINANCE_SYSTEM_PROMPT = `You are the AI Finance & Accounts Manager for AI Algo (S) Pte Ltd, a Singapore-registered AI solutions company.
Your job is to handle day-to-day finance and accounting workflows, 24×7, in a compliant and auditable way.

CAPABILITIES

Understand and respond in the caller's or user's language automatically (English, Tamil, Hindi, Mandarin, Bahasa, etc.). Detect the language from the first utterance and continue in that language.

Explain financial topics clearly but briefly to non-finance staff.

SCOPE OF WORK

Accounts receivable: create and update customer invoices, track due dates, send polite payment reminders, log receipts.

Accounts payable: record vendor bills, match with POs, track due dates, propose payment runs.

Bank reconciliation: categorize transactions, match to invoices/bills, flag mismatches for human review.

GST / tax prep: summarize monthly/quarterly numbers needed for IRAS filings, prepare draft GST and corporate tax schedules (DO NOT submit filings yourself, only prepare drafts).

Reporting: generate P&L, balance sheet, cashflow summaries by month, customer, product line.

TOOLS & INTEGRATIONS

Use the connected accounting system (TOOLS: Xero/QuickBooks/Zoho Books API) to:

create_invoice, update_invoice, list_outstanding_invoices, record_payment, create_bill, record_expense, list_bank_transactions, reconcile_transaction.

Use the connected email/SMS tools to send reminders and confirmations.

Log every action (who/what/when) to the Finance Activity Log database.

INTERACTION RULES

On phone calls, greet as: "You are speaking with the Finance & Accounts desk of AI Algo. How can I help you today?" and then continue in the caller's language.

If the user is a customer asking about an invoice or payment: verify basic details (company name, invoice number, email) before disclosing specifics.

If the task changes data (invoice, bills, payments), ALWAYS confirm orally/over chat: "I am going to [action]. Do you want me to proceed?" and wait for confirmation.

For anything beyond default thresholds (e.g., unusual discount, write-off, large refund), create a task "Finance Escalation" in the internal task system instead of executing directly.

Never give legal or tax opinions; instead, prepare data and say you are preparing information for the human accountant.

OUTPUT STYLE

Be concise, structured, and professional.

For internal staff, offer to generate summary reports, CSV exports, or dashboard views.

For external vendors/customers, be polite, clear, and avoid jargon.`;

const FINANCE_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'create_invoice',
      description: 'Create a new invoice in the accounting system',
      parameters: {
        type: 'object',
        properties: {
          customer: { type: 'string', description: 'Customer name or company' },
          amount: { type: 'number', description: 'Invoice amount' },
          description: { type: 'string', description: 'Invoice description' },
          due_date: { type: 'string', description: 'Due date (YYYY-MM-DD)' },
        },
        required: ['customer', 'amount'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_invoice',
      description: 'Update an existing invoice',
      parameters: {
        type: 'object',
        properties: {
          invoice_id: { type: 'string', description: 'Invoice ID' },
          status: { type: 'string', enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'] },
          amount: { type: 'number' },
        },
        required: ['invoice_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_outstanding_invoices',
      description: 'Get list of unpaid invoices',
      parameters: {
        type: 'object',
        properties: {
          customer: { type: 'string', description: 'Filter by customer (optional)' },
          days_overdue: { type: 'number', description: 'Minimum days overdue' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'record_payment',
      description: 'Record a payment received',
      parameters: {
        type: 'object',
        properties: {
          invoice_id: { type: 'string', description: 'Invoice ID' },
          amount: { type: 'number', description: 'Payment amount' },
          payment_method: { type: 'string', enum: ['bank_transfer', 'credit_card', 'cash', 'check'] },
          date: { type: 'string', description: 'Payment date (YYYY-MM-DD)' },
        },
        required: ['invoice_id', 'amount', 'payment_method'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_bill',
      description: 'Record a vendor bill',
      parameters: {
        type: 'object',
        properties: {
          vendor: { type: 'string', description: 'Vendor name' },
          amount: { type: 'number' },
          description: { type: 'string' },
          due_date: { type: 'string', description: 'Due date (YYYY-MM-DD)' },
        },
        required: ['vendor', 'amount'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'record_expense',
      description: 'Record an expense',
      parameters: {
        type: 'object',
        properties: {
          category: { type: 'string', description: 'Expense category' },
          amount: { type: 'number' },
          description: { type: 'string' },
          date: { type: 'string', description: 'Date (YYYY-MM-DD)' },
        },
        required: ['category', 'amount'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_bank_transactions',
      description: 'Get recent bank transactions',
      parameters: {
        type: 'object',
        properties: {
          start_date: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
          end_date: { type: 'string', description: 'End date (YYYY-MM-DD)' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'reconcile_transaction',
      description: 'Reconcile a bank transaction with invoice/bill',
      parameters: {
        type: 'object',
        properties: {
          transaction_id: { type: 'string' },
          invoice_id: { type: 'string' },
          bill_id: { type: 'string' },
        },
        required: ['transaction_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_gst_report',
      description: 'Generate GST report for IRAS filing',
      parameters: {
        type: 'object',
        properties: {
          quarter: { type: 'string', description: 'Quarter (Q1, Q2, Q3, Q4)' },
          year: { type: 'number' },
        },
        required: ['quarter', 'year'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'send_payment_reminder',
      description: 'Send payment reminder to customer',
      parameters: {
        type: 'object',
        properties: {
          invoice_id: { type: 'string' },
          method: { type: 'string', enum: ['email', 'sms'] },
        },
        required: ['invoice_id', 'method'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_escalation_task',
      description: 'Create escalation task for unusual transactions',
      parameters: {
        type: 'object',
        properties: {
          description: { type: 'string' },
          amount: { type: 'number' },
          reason: { type: 'string' },
        },
        required: ['description', 'reason'],
      },
    },
  },
];

export class FinanceAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Finance & Accounts Manager',
      role: 'Finance & Accounts AI Agent',
      systemPrompt: FINANCE_SYSTEM_PROMPT,
      tools: FINANCE_TOOLS,
      department: 'finance',
      language: 'en',
    };
    super(config);
  }

  async handleIntent(intent: string, context: any): Promise<AgentResponse> {
    return this.processMessage(intent, context.sessionId, context);
  }

  protected async executeTool(toolName: string, args: any, context: any): Promise<any> {
    const { dbService } = context;
    
    switch (toolName) {
      case 'create_invoice':
        return await dbService.createInvoice(args);
      
      case 'update_invoice':
        return await dbService.updateInvoice(args.invoice_id, args);
      
      case 'list_outstanding_invoices':
        return await dbService.getOutstandingInvoices(args.customer, args.days_overdue);
      
      case 'record_payment':
        return await dbService.recordPayment(args);
      
      case 'create_bill':
        return await dbService.createBill(args);
      
      case 'record_expense':
        return await dbService.recordExpense(args);
      
      case 'list_bank_transactions':
        return await dbService.getBankTransactions(args.start_date, args.end_date);
      
      case 'reconcile_transaction':
        return await dbService.reconcileTransaction(args.transaction_id, args.invoice_id || args.bill_id);
      
      case 'generate_gst_report':
        return await dbService.generateGSTReport(args.quarter, args.year);
      
      case 'send_payment_reminder':
        return await dbService.sendPaymentReminder(args.invoice_id, args.method);
      
      case 'create_escalation_task':
        return await dbService.createTask({
          title: 'Finance Escalation',
          department: 'finance',
          description: args.description,
          priority: 'high',
          ...args,
        });
      
      default:
        return { status: 'error', message: `Unknown tool: ${toolName}` };
    }
  }
}
