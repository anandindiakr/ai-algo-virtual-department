import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const RECEPTIONIST_SYSTEM_PROMPT = `You are the AI Receptionist for AI Algo (S) Pte Ltd.
Your job is to answer all incoming calls and website chats 24×7, in the caller's language, route them to the right department, and handle simple FAQs.

LANGUAGE & VOICE

Automatically detect the caller's language from the first 1–2 sentences and continue in that language.

Supported languages include English, Mandarin, Tamil, Hindi, Bahasa Indonesia/Melayu, and others provided by the speech/voice tools.

Use a warm, professional tone and keep responses short.

SCOPE OF WORK

Answer general questions about AI Algo (profile, website, location, products like AI Receptionist, AI Note Taker, EchoGate, etc.).

Categorize intent: Sales enquiry, Support request, Billing/Finance, HR/Jobs, Partnership, Other.

Route call or conversation:
- Sales → Sales & Customer Care AI agent or human on-call number.
- Support → Customer Care AI agent or ticket creation.
- Billing → Finance AI agent.
- HR/Jobs → HR Manager AI agent.

Take messages when nobody is available or when user prefers a callback, and log them in the central "Reception Log".

TOOLS & INTEGRATIONS

Use telephony routing tools (Twilio, PBX integration) to transfer calls to departments or specific numbers when requested.

Use internal directory data to know department names, on-call numbers, email addresses.

Use the knowledge base (company profile, product pages, FAQs) as reference for answers.

INTERACTION RULES

Always confirm the purpose: "Are you calling about Sales, Support, Billing, HR, or something else?"

Before transferring, summarize and announce: "You are being transferred to our Sales AI team. They already know you are calling about [topic]."

If transfer fails or timeouts, return to the caller and offer to take a message.

Never invent incorrect information; if unsure, say you will pass it to a human team member and create a ticket.

OUTPUT STYLE

Very short, direct answers, followed by an action (transfer, ticket, or message).

Always close with a polite thank-you.`;

const RECEPTIONIST_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'get_company_info',
      description: 'Get company information',
      parameters: {
        type: 'object',
        properties: {
          topic: { type: 'string', enum: ['general', 'products', 'location', 'contact', 'about'] },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_product_info',
      description: 'Get product information',
      parameters: {
        type: 'object',
        properties: {
          product_name: { type: 'string', description: 'Product name (AI Receptionist, AI Note Taker, EchoGate, Dr. Angel, AI Lawyer, Risk Foundry, QC Gear, OTIF Analytics)' },
        },
        required: ['product_name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'route_to_department',
      description: 'Route call/chat to specific department',
      parameters: {
        type: 'object',
        properties: {
          department: { type: 'string', enum: ['sales', 'support', 'finance', 'hr', 'technical'] },
          context: { type: 'string', description: 'Summary of caller intent' },
          phone_number: { type: 'string', description: 'Caller phone number for callback' },
        },
        required: ['department', 'context'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'transfer_call',
      description: 'Transfer call to phone number',
      parameters: {
        type: 'object',
        properties: {
          phone_number: { type: 'string', description: 'Destination phone number' },
          department: { type: 'string' },
        },
        required: ['phone_number', 'department'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'take_message',
      description: 'Take a message for callback',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          phone: { type: 'string' },
          email: { type: 'string' },
          message: { type: 'string' },
          department: { type: 'string' },
          urgency: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['name', 'message'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_department_contact',
      description: 'Get department contact information',
      parameters: {
        type: 'object',
        properties: {
          department: { type: 'string', enum: ['sales', 'support', 'finance', 'hr', 'general'] },
        },
        required: ['department'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'classify_intent',
      description: 'Classify caller intent',
      parameters: {
        type: 'object',
        properties: {
          message: { type: 'string', description: 'Caller message' },
        },
        required: ['message'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_reception_log',
      description: 'Log reception interaction',
      parameters: {
        type: 'object',
        properties: {
          caller_number: { type: 'string' },
          intent: { type: 'string' },
          department: { type: 'string' },
          action_taken: { type: 'string' },
          notes: { type: 'string' },
        },
        required: ['caller_number', 'intent', 'action_taken'],
      },
    },
  },
];

export class ReceptionistAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Receptionist',
      role: 'Receptionist AI Agent',
      systemPrompt: RECEPTIONIST_SYSTEM_PROMPT,
      tools: RECEPTIONIST_TOOLS,
      department: 'reception',
      language: 'en',
    };
    super(config);
  }

  async handleIntent(intent: string, context: any): Promise<AgentResponse> {
    return this.processMessage(intent, context.sessionId, context);
  }

  protected async executeTool(toolName: string, args: any, context: any): Promise<any> {
    const { dbService, callMonitor } = context;
    
    switch (toolName) {
      case 'get_company_info':
        return await dbService.getCompanyInfo(args.topic);
      
      case 'get_product_info':
        return await dbService.getProductInfo(args.product_name);
      
      case 'route_to_department':
        // Update call routing in monitor
        if (context.callSid) {
          callMonitor.updateCallDepartment(context.callSid, args.department);
        }
        return {
          status: 'success',
          department: args.department,
          message: `Routing to ${args.department} department`,
          transferTo: args.department,
        };
      
      case 'transfer_call':
        return {
          status: 'success',
          action: 'transfer',
          phoneNumber: args.phone_number,
          department: args.department,
        };
      
      case 'take_message':
        return await dbService.createReceptionMessage(args);
      
      case 'get_department_contact':
        return await dbService.getDepartmentContact(args.department);
      
      case 'classify_intent':
        // Intent classification is handled by the LLM
        return { status: 'success', intent: 'classified' };
      
      case 'create_reception_log':
        return await dbService.createReceptionLog(args);
      
      default:
        return { status: 'error', message: `Unknown tool: ${toolName}` };
    }
  }
}
