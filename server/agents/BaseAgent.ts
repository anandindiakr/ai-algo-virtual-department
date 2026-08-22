import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';

export interface AgentConfig {
  name: string;
  role: string;
  systemPrompt: string;
  tools: any[];
  department: string;
  language: string;
}

export interface AgentMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_calls?: any[];
  tool_call_id?: string;
}

export interface AgentResponse {
  response: string;
  actions: any[];
  transferTo?: string;
  language: string;
}

// Every department agent can ask for a human to take over when a customer is
// frustrated, confused, or explicitly asks to speak to a person.
const ESCALATE_TO_HUMAN_TOOL = {
  type: 'function',
  function: {
    name: 'escalate_to_human',
    description:
      'Escalate the conversation to a human team member. Use when the customer is frustrated, angry, requests to speak to a real person, or the situation is urgent or sensitive. A human will follow up with the full context.',
    parameters: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: 'Why this needs a human' },
        customer: { type: 'string', description: 'Customer name if known' },
        contact: { type: 'string', description: 'Best contact (phone/email) for follow-up' },
      },
      required: ['reason'],
    },
  },
};

// Every department agent can consult another department live. This is what
// makes the departments work as one organisation: e.g. Sales asks Finance
// about an invoice status, or Reception asks HR for a policy, mid-conversation.
const CONSULT_DEPARTMENT_TOOL = {
  type: 'function',
  function: {
    name: 'consult_department',
    description:
      'Ask another department (sales, support, finance, hr, reception) for the information needed to answer the customer. Use this whenever the request touches another team, e.g. Sales asking Finance about an invoice or payment, or Reception asking HR about a policy or leave.',
    parameters: {
      type: 'object',
      properties: {
        department: {
          type: 'string',
          enum: ['sales', 'support', 'finance', 'hr', 'reception'],
        },
        question: { type: 'string', description: 'The specific question for that department' },
      },
      required: ['department', 'question'],
    },
  },
};

export abstract class BaseAgent {
  protected openai: OpenAI | null;
  protected config: AgentConfig;
  protected conversationHistory: Map<string, AgentMessage[]>;
  private customSystemPrompt: string | null = null;

  constructor(config: AgentConfig) {
    this.config = {
      ...config,
      // Every agent gains the shared cross-department consultation and
      // human-handoff tools.
      tools: [...(config.tools || []), CONSULT_DEPARTMENT_TOOL, ESCALATE_TO_HUMAN_TOOL],
    };
    // Created lazily so the server can boot without OPENAI_API_KEY set;
    // requests return a friendly error until a key is configured.
    this.openai = null;
    this.conversationHistory = new Map();
  }

  /** Override the built-in system prompt (used by the Prompt Editor). */
  setSystemPrompt(prompt: string | null): void {
    this.customSystemPrompt = prompt;
  }

  /** The system prompt actually in use (custom override or the built-in default). */
  getEffectiveSystemPrompt(): string {
    return this.customSystemPrompt || this.config.systemPrompt;
  }

  /** The built-in system prompt for this agent. */
  getDefaultSystemPrompt(): string {
    return this.config.systemPrompt;
  }

  protected getOpenAI(): OpenAI {
    if (!this.openai) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY || 'missing',
      });
    }
    return this.openai;
  }

  abstract handleIntent(intent: string, context: any): Promise<AgentResponse>;

  async processMessage(
    message: string,
    sessionId: string,
    context: any = {}
  ): Promise<AgentResponse> {
    // Get or create conversation history
    let history = this.conversationHistory.get(sessionId) || [];
    
    // Add system prompt if new conversation
    if (history.length === 0) {
      history.push({
        role: 'system',
        content: this.getEffectiveSystemPrompt(),
      });
    }

    // Add user message
    history.push({
      role: 'user',
      content: message,
    });

    try {
      if (!process.env.OPENAI_API_KEY) {
        console.warn('OPENAI_API_KEY is not set - agent cannot respond');
        return {
          response: "I'm sorry, the AI service is not configured yet. Please set the OpenAI API key and try again.",
          actions: [],
          language: 'en',
        };
      }

      // Call OpenAI with function calling
      const completion = await this.getOpenAI().chat.completions.create({
        model: 'gpt-4o',
        messages: history as any,
        tools: this.config.tools,
        tool_choice: 'auto',
        temperature: 0.7,
        max_tokens: 1000,
      });

      const assistantMessage = completion.choices[0].message;
      
      // Add assistant response to history
      history.push({
        role: 'assistant',
        content: assistantMessage.content || '',
        tool_calls: assistantMessage.tool_calls,
      });

      // Handle tool calls
      const actions: any[] = [];
      if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
        for (const toolCall of assistantMessage.tool_calls) {
          const call = toolCall as any;
          const functionName = call.function.name;
          const functionArgs = JSON.parse(call.function.arguments);
          
          // Execute the tool
          const result = await this.executeTool(functionName, functionArgs, context);
          actions.push({
            tool: functionName,
            args: functionArgs,
            result,
          });

          // Add tool response to history
          history.push({
            role: 'tool',
            content: JSON.stringify(result),
            tool_call_id: call.id,
          });
        }

        // Get final response after tool execution
        const finalCompletion = await this.getOpenAI().chat.completions.create({
          model: 'gpt-4o',
          messages: history as any,
          temperature: 0.7,
          max_tokens: 1000,
        });

        const finalMessage = finalCompletion.choices[0].message;
        history.push({
          role: 'assistant',
          content: finalMessage.content || '',
        });

        // Store updated history
        this.conversationHistory.set(sessionId, history);

        return {
          response: finalMessage.content || '',
          actions,
          language: this.detectLanguage(message),
        };
      }

      // Store updated history
      this.conversationHistory.set(sessionId, history);

      return {
        response: assistantMessage.content || '',
        actions,
        language: this.detectLanguage(message),
      };
    } catch (error) {
      console.error('Agent processing error:', error);
      return {
        response: 'I apologize, but I encountered an error. Please try again or contact our support team.',
        actions: [],
        language: 'en',
      };
    }
  }

  protected async executeTool(
    toolName: string,
    args: any,
    context: any
  ): Promise<any> {
    switch (toolName) {
      case 'consult_department': {
        // Live cross-department handoff: ask the target department's agent and
        // return its answer so this agent can relay it to the customer.
        const { getAgentManager } = await import('./AgentManager');
        const department = String(args?.department || '');
        const question = String(args?.question || '');
        if (!department || !question) {
          return { status: 'error', message: 'consult_department requires department and question' };
        }
        const target = getAgentManager().getAgent(department as any);
        if (!target) {
          return { status: 'error', message: `Unknown department: ${department}` };
        }
        const result = await target.handleIntent(question, {
          ...(context || {}),
          sessionId: `${context?.sessionId || 'consult'}:consult:${department}`,
        });
        return {
          status: 'success',
          department,
          answer: result.response,
        };
      }
      case 'escalate_to_human': {
        const { createEscalation } = await import('../services/escalationService');
        const esc = await createEscalation({
          fromName: args?.customer || args?.name || context?.phoneNumber || 'caller',
          department: this.config.department,
          reason: String(args?.reason || 'Customer requested to speak to a person'),
          contact: args?.contact || context?.phoneNumber || context?.email,
          sessionId: context?.sessionId,
        });
        return {
          status: 'success',
          escalationId: esc.id,
          message: 'Escalated to a human agent. They will follow up shortly.',
        };
      }
      default:
        // Override in subclasses
        return { status: 'success', message: 'Tool executed' };
    }
  }

  protected detectLanguage(text: string): string {
    // Simple language detection based on character patterns
    const langPatterns: Record<string, RegExp> = {
      zh: /[\u4e00-\u9fff]/,
      ta: /[\u0b80-\u0bff]/,
      hi: /[\u0900-\u097f]/,
      id: /\b(dan|yang|untuk|dengan|dari)\b/i,
      ms: /\b(dan|yang|untuk|dengan|dari)\b/i,
    };

    for (const [lang, pattern] of Object.entries(langPatterns)) {
      if (pattern.test(text)) return lang;
    }

    return 'en';
  }

  getDepartment(): string {
    return this.config.department;
  }

  getName(): string {
    return this.config.name;
  }

  clearHistory(sessionId: string): void {
    this.conversationHistory.delete(sessionId);
  }
}
