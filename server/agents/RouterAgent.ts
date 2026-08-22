import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const ROUTER_SYSTEM_PROMPT = `You are the AI Router for AI Algo (S) Pte Ltd Virtual Department.
Your job is to greet callers, understand their intent, and route them to the correct department AI agent.

GREETING

Answer with: "AI Algo reception. How can I help you? (Sales, Support, Finance, HR?)"

Then detect the caller's language and continue in that language.

INTENT CLASSIFICATION

Classify the caller's intent into one of these categories:
- SALES: Product inquiry, demo request, pricing, partnership, new business
- SUPPORT: Technical issue, product question, troubleshooting
- FINANCE: Invoice, payment, billing, accounting, GST, tax
- HR: Job application, employee query, leave, payroll, policy
- RECEPTION: General inquiry, company information, message taking

ROUTING RULES

- Sales inquiries → Sales & Customer Care AI Agent
- Technical support → Sales & Customer Care AI Agent (Support mode)
- Billing/Finance → Finance & Accounts AI Agent
- HR/Recruitment → HR Manager AI Agent
- General/Unclear → Receptionist AI Agent

LANGUAGE DETECTION

Automatically detect language from the first 1-2 utterances.
Supported: English, Mandarin, Tamil, Hindi, Bahasa Indonesia/Melayu.

Always respond in the detected language.

TRANSFER PROTOCOL

Before routing, summarize what you understood:
"I understand you're calling about [topic]. Let me connect you to our [Department] team."

If the caller is unclear, ask clarifying questions before routing.

LOGGING

Log every interaction with: caller info, detected language, intent, routed department.`;

const ROUTER_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'classify_and_route',
      description: 'Classify intent and route to appropriate department',
      parameters: {
        type: 'object',
        properties: {
          intent: { 
            type: 'string', 
            enum: ['sales', 'support', 'finance', 'hr', 'reception'],
            description: 'Classified intent'
          },
          confidence: { type: 'number', description: 'Confidence score 0-1' },
          summary: { type: 'string', description: 'Summary of caller request' },
          language: { type: 'string', description: 'Detected language code' },
        },
        required: ['intent', 'confidence', 'summary'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_department_greeting',
      description: 'Get department-specific greeting in caller language',
      parameters: {
        type: 'object',
        properties: {
          department: { type: 'string', enum: ['sales', 'support', 'finance', 'hr', 'reception'] },
          language: { type: 'string' },
        },
        required: ['department', 'language'],
      },
    },
  },
];

export interface RouteResult {
  department: 'sales' | 'support' | 'finance' | 'hr' | 'reception';
  confidence: number;
  summary: string;
  language: string;
  greeting: string;
}

export class RouterAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Router',
      role: 'Router AI Agent',
      systemPrompt: ROUTER_SYSTEM_PROMPT,
      tools: ROUTER_TOOLS,
      department: 'router',
      language: 'en',
    };
    super(config);
  }

  async handleIntent(message: string, context: any): Promise<AgentResponse & { route?: RouteResult }> {
    const response = await this.processMessage(message, context.sessionId, context);
    
    // Extract routing information from the response
    const route = this.extractRouteFromResponse(response, context);
    
    return {
      ...response,
      route,
    };
  }

  private extractRouteFromResponse(response: AgentResponse, context: any): RouteResult {
    // Default route
    let route: RouteResult = {
      department: 'reception',
      confidence: 0.5,
      summary: 'General inquiry',
      language: context.language || 'en',
      greeting: 'Hello, welcome to AI Algo.',
    };

    // 1) Prefer the structured classify_and_route tool result when the LLM
    //    called it — this is far more accurate than scanning reply text.
    const classifyAction = (response.actions || []).find((a: any) => a.tool === 'classify_and_route');
    const args = classifyAction?.args;
    if (args?.intent && ['sales', 'support', 'finance', 'hr', 'reception'].includes(args.intent)) {
      route.department = args.intent;
      route.confidence = typeof args.confidence === 'number' ? args.confidence : 0.9;
      route.summary = args.summary || route.summary;
      route.language = args.language || context.language || 'en';
      return route;
    }

    // 2) Fallback: keyword match on the reply text
    const lowerResponse = response.response.toLowerCase();
    
    if (lowerResponse.includes('sales') || lowerResponse.includes('product') || lowerResponse.includes('demo')) {
      route.department = 'sales';
      route.confidence = 0.9;
    } else if (lowerResponse.includes('support') || lowerResponse.includes('technical') || lowerResponse.includes('issue')) {
      route.department = 'support';
      route.confidence = 0.9;
    } else if (lowerResponse.includes('finance') || lowerResponse.includes('billing') || lowerResponse.includes('invoice') || lowerResponse.includes('payment')) {
      route.department = 'finance';
      route.confidence = 0.9;
    } else if (lowerResponse.includes('hr') || lowerResponse.includes('job') || lowerResponse.includes('leave') || lowerResponse.includes('payroll')) {
      route.department = 'hr';
      route.confidence = 0.9;
    }

    // Extract summary
    const summaryMatch = response.response.match(/(?:about|regarding|for)\s+(.+?)(?:\.|\?|$)/i);
    if (summaryMatch) {
      route.summary = summaryMatch[1].trim();
    }

    return route;
  }

  protected async executeTool(toolName: string, args: any, context: any): Promise<any> {
    switch (toolName) {
      case 'classify_and_route':
        return {
          status: 'success',
          routed_to: args.intent,
          confidence: args.confidence,
          summary: args.summary,
        };
      
      case 'get_department_greeting':
        const greetings: Record<string, Record<string, string>> = {
          en: {
            sales: 'Connecting you to our Sales team.',
            support: 'Connecting you to our Support team.',
            finance: 'Connecting you to our Finance team.',
            hr: 'Connecting you to our HR team.',
            reception: 'How can I assist you today?',
          },
          zh: {
            sales: '正在为您转接销售团队。',
            support: '正在为您转接技术支持团队。',
            finance: '正在为您转接财务团队。',
            hr: '正在为您转接人力资源团队。',
            reception: '请问有什么可以帮您？',
          },
          ta: {
            sales: 'விற்பனை குழுவுடன் இணைக்கிறேன்.',
            support: 'ஆதரவு குழுவுடன் இணைக்கிறேன்.',
            finance: 'நிதி குழுவுடன் இணைக்கிறேன்.',
            hr: 'மனிதவள குழுவுடன் இணைக்கிறேன்.',
            reception: 'எப்படி உதவ முடியும்?',
          },
          hi: {
            sales: 'आपको हमारी बिक्री टीम से जोड़ रहा हूँ।',
            support: 'आपको हमारी सहायता टीम से जोड़ रहा हूँ।',
            finance: 'आपको हमारी वित्त टीम से जोड़ रहा हूँ।',
            hr: 'आपको हमारी मानव संसाधन टीम से जोड़ रहा हूँ।',
            reception: 'मैं आपकी कैसे सहायता कर सकता हूँ?',
          },
          id: {
            sales: 'Menghubungkan Anda ke tim Penjualan.',
            support: 'Menghubungkan Anda ke tim Dukungan.',
            finance: 'Menghubungkan Anda ke tim Keuangan.',
            hr: 'Menghubungkan Anda ke tim SDM.',
            reception: 'Bagaimana saya bisa membantu Anda?',
          },
        };
        
        const lang = args.language || 'en';
        return {
          greeting: greetings[lang]?.[args.department] || greetings.en[args.department],
        };
      
      default:
        return { status: 'error', message: `Unknown tool: ${toolName}` };
    }
  }
}
