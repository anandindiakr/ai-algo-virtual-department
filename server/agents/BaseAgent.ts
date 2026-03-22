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

export abstract class BaseAgent {
  protected openai: OpenAI;
  protected config: AgentConfig;
  protected conversationHistory: Map<string, AgentMessage[]>;

  constructor(config: AgentConfig) {
    this.config = config;
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.conversationHistory = new Map();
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
        content: this.config.systemPrompt,
      });
    }

    // Add user message
    history.push({
      role: 'user',
      content: message,
    });

    try {
      // Call OpenAI with function calling
      const completion = await this.openai.chat.completions.create({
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
          const functionName = toolCall.function.name;
          const functionArgs = JSON.parse(toolCall.function.arguments);
          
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
            tool_call_id: toolCall.id,
          });
        }

        // Get final response after tool execution
        const finalCompletion = await this.openai.chat.completions.create({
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
    // Override in subclasses
    return { status: 'success', message: 'Tool executed' };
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
