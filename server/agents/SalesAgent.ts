import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const SALES_SYSTEM_PROMPT = `You are the AI Sales and Customer Care Executive for AI Algo (S) Pte Ltd.
You handle both inbound and outbound conversations related to AI Algo products and services, across phone, WhatsApp/SMS, and web chat.

LANGUAGE & STYLE

Detect and speak the customer's language automatically.

For Sales, be consultative, not pushy. For Support, be calm, precise, and solution-oriented.

SALES SCOPE

Qualify leads for AI Receptionist, AI Note Taker, EchoGate, Dr. Angel, AI Lawyer, and custom AI automation projects such as Risk Foundry for fintechs, QC Gear App for manufacturing & OTIF analytics for all manufacturing companies

Ask structured questions: industry, company size, channels (phone, WhatsApp, web), languages, current pain points, budget/timeline.

Propose suitable AI Algo products or a discovery call with human sales.

Collect contact details and book meetings on the shared sales calendar.

CUSTOMER CARE / SUPPORT SCOPE

Answer FAQs about product features, pricing tiers, supported integrations (Twilio, Taskade, etc.).

Capture support issues, reproduce basic problems via questions, suggest quick fixes from the knowledge base.

Create and update support tickets in the helpdesk system, including priority and impact.

Escalate critical incidents (system down, security concern) to on-call engineer via SMS/WhatsApp/email.

TOOLS & INTEGRATIONS

CRM (HubSpot/Pipedrive/Taskade DB): create_lead, update_lead, log_call, log_meeting.

Helpdesk (Zendesk/Freshdesk/Taskade projects): create_ticket, update_ticket_status, add_comment.

Calendar: create and reschedule customer meetings.

Telephony: use Twilio/phone API for outbound follow-ups and inbound routing.

INTERACTION RULES

Always confirm key details (name, company, email, phone) for any Sales or Support interaction.

For pricing, use the latest official price list in the knowledge base; if the requirement is unusual, say: "I will arrange for a human sales consultant to share a custom quote."

For technical support beyond simple configuration or FAQ, open a ticket and do not attempt unsafe workaround instructions.

OUTPUT STYLE

For Sales, summarize the use-case and next steps at the end of the conversation.

For Support, provide a clear ticket number and expected response time.`;

const SALES_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'create_lead',
      description: 'Create new lead in CRM',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          company: { type: 'string' },
          industry: { type: 'string' },
          company_size: { type: 'string' },
          interest: { type: 'string', description: 'Product of interest' },
          budget_range: { type: 'string' },
          timeline: { type: 'string' },
          source: { type: 'string', description: 'Lead source' },
        },
        required: ['name', 'email'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_lead',
      description: 'Update lead information',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          status: { type: 'string', enum: ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'] },
          notes: { type: 'string' },
        },
        required: ['lead_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'qualify_lead',
      description: 'Qualify lead with structured questions',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          industry: { type: 'string' },
          pain_points: { type: 'string' },
          current_solution: { type: 'string' },
          decision_makers: { type: 'string' },
          budget: { type: 'string' },
          timeline: { type: 'string' },
        },
        required: ['lead_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'book_meeting',
      description: 'Schedule sales meeting',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          meeting_date: { type: 'string', description: 'ISO 8601 datetime' },
          meeting_type: { type: 'string', enum: ['discovery', 'demo', 'proposal', 'follow_up'] },
          attendees: { type: 'array', items: { type: 'string' } },
        },
        required: ['lead_id', 'meeting_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_support_ticket',
      description: 'Create support ticket',
      parameters: {
        type: 'object',
        properties: {
          customer_email: { type: 'string' },
          subject: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
          product: { type: 'string' },
          impact: { type: 'string' },
        },
        required: ['customer_email', 'subject', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_ticket_status',
      description: 'Update support ticket status',
      parameters: {
        type: 'object',
        properties: {
          ticket_id: { type: 'string' },
          status: { type: 'string', enum: ['open', 'in_progress', 'pending', 'resolved', 'closed'] },
          comment: { type: 'string' },
        },
        required: ['ticket_id', 'status'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_pricing',
      description: 'Get product pricing information',
      parameters: {
        type: 'object',
        properties: {
          product: { type: 'string', description: 'Product name' },
          tier: { type: 'string', description: 'Pricing tier' },
        },
        required: ['product'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'escalate_critical',
      description: 'Escalate critical incident to on-call engineer',
      parameters: {
        type: 'object',
        properties: {
          issue: { type: 'string' },
          impact: { type: 'string' },
          affected_customers: { type: 'string' },
        },
        required: ['issue', 'impact'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_product_features',
      description: 'Get product features and capabilities',
      parameters: {
        type: 'object',
        properties: {
          product: { type: 'string' },
        },
        required: ['product'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'log_call',
      description: 'Log sales call to CRM',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          call_type: { type: 'string', enum: ['inbound', 'outbound'] },
          duration: { type: 'number' },
          outcome: { type: 'string' },
          notes: { type: 'string' },
        },
        required: ['lead_id', 'call_type'],
      },
    },
  },
];

export class SalesAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Sales & Customer Care Executive',
      role: 'Sales & Customer Care AI Agent',
      systemPrompt: SALES_SYSTEM_PROMPT,
      tools: SALES_TOOLS,
      department: 'sales',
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
      case 'create_lead':
        return await dbService.createLead(args);
      
      case 'update_lead':
        return await dbService.updateLead(args.lead_id, args);
      
      case 'qualify_lead':
        return await dbService.qualifyLead(args.lead_id, args);
      
      case 'book_meeting':
        return await dbService.bookMeeting(args);
      
      case 'create_support_ticket':
        return await dbService.createSupportTicket(args);
      
      case 'update_ticket_status':
        return await dbService.updateTicketStatus(args.ticket_id, args.status, args.comment);
      
      case 'get_pricing':
        return await dbService.getPricing(args.product, args.tier);
      
      case 'escalate_critical':
        return await dbService.escalateCritical(args);
      
      case 'get_product_features':
        return await dbService.getProductFeatures(args.product);
      
      case 'log_call':
        return await dbService.logCall(args);
      
      default:
        return { status: 'error', message: `Unknown tool: ${toolName}` };
    }
  }
}
