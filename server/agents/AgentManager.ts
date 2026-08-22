import { SmartAccountingAgent } from './SmartAccountingAgent';
import { SmartHRAgent } from './SmartHRAgent';
import { SmartReceptionistAgent } from './SmartReceptionistAgent';
import { SmartSalesAgent } from './SmartSalesAgent';
import { RouterAgent, RouteResult } from './RouterAgent';
import { BaseAgent, AgentResponse } from './BaseAgent';

export type Department = 'finance' | 'hr' | 'reception' | 'sales' | 'support' | 'router';

export interface AgentContext {
  sessionId: string;
  callSid?: string;
  phoneNumber?: string;
  language?: string;
  dbService: any;
  callMonitor: any;
}

export class AgentManager {
  private agents: Map<Department, BaseAgent>;
  private router: RouterAgent;

  constructor() {
    this.agents = new Map();
    this.router = new RouterAgent();
    
    // Initialize all department agents (Smart variants share the same
    // singleton services, so records they create are visible org-wide)
    this.agents.set('finance', new SmartAccountingAgent());
    this.agents.set('hr', new SmartHRAgent());
    this.agents.set('reception', new SmartReceptionistAgent());
    this.agents.set('sales', new SmartSalesAgent());
    this.agents.set('support', new SmartSalesAgent()); // Support uses same agent as sales
  }

  async routeAndProcess(
    message: string,
    context: AgentContext
  ): Promise<AgentResponse & { route?: RouteResult }> {
    // First, use router to classify intent
    const routeResult = await this.router.handleIntent(message, context);
    
    if (routeResult.route) {
      const department = routeResult.route.department;
      const agent = this.agents.get(department);
      
      if (agent) {
        // Update context with routed department
        context.language = routeResult.route.language;
        
        // Share the router's understanding with the receiving department so
        // the departments work as one org instead of starting from scratch.
        const routingContext = routeResult.route.summary && routeResult.route.summary !== 'General inquiry'
          ? `[Context passed from reception: the caller's request was summarized as "${routeResult.route.summary}". Address it directly.]\n`
          : '';
        
        // Process with the appropriate agent
        const agentResponse = await agent.handleIntent(routingContext + message, context);
        
        return {
          ...agentResponse,
          route: routeResult.route,
        };
      }
    }
    
    // Fallback to receptionist if routing fails
    const receptionist = this.agents.get('reception');
    if (receptionist) {
      const fallbackResponse = await receptionist.handleIntent(message, context);
      return {
        ...fallbackResponse,
        route: {
          department: 'reception',
          confidence: 0.5,
          summary: 'Fallback to reception',
          language: context.language || 'en',
          greeting: 'How can I help you?',
        },
      };
    }
    
    return {
      response: 'I apologize, but I am unable to process your request at this time. Please try again later.',
      actions: [],
      language: 'en',
    };
  }

  async processWithAgent(
    department: Department,
    message: string,
    context: AgentContext
  ): Promise<AgentResponse> {
    const agent = this.agents.get(department);
    
    if (!agent) {
      return {
        response: 'I apologize, but that department is not available. Please try again.',
        actions: [],
        language: context.language || 'en',
      };
    }
    
    return await agent.handleIntent(message, context);
  }

  getAgent(department: Department): BaseAgent | undefined {
    return this.agents.get(department);
  }

  /**
   * Apply a custom system prompt to a department agent. Applied live so
   * Prompt Editor changes take effect immediately, even mid-conversation
   * (new conversations pick up the prompt when their history starts).
   */
  setSystemPrompt(department: Department, systemPrompt: string | null): void {
    const agent = this.agents.get(department);
    if (agent) {
      agent.setSystemPrompt(systemPrompt);
      // Support shares the Sales agent, so it inherits the same prompt.
      if (department === 'sales') {
        const support = this.agents.get('support');
        if (support) support.setSystemPrompt(systemPrompt);
      }
    }
  }

  /** The system prompt currently in use for a department. */
  getSystemPrompt(department: Department): string | null {
    const agent = this.agents.get(department);
    return agent ? agent.getEffectiveSystemPrompt() : null;
  }

  /** The built-in system prompt for a department (before any customization). */
  getDefaultSystemPrompt(department: Department): string | null {
    const agent = this.agents.get(department);
    return agent ? agent.getDefaultSystemPrompt() : null;
  }

  getAllAgents(): Array<{ department: string; name: string; role: string }> {
    return Array.from(this.agents.entries()).map(([dept, agent]) => ({
      department: dept,
      name: agent.getName(),
      role: this.getAgentRole(dept),
    }));
  }

  private getAgentRole(department: string): string {
    const roles: Record<string, string> = {
      finance: 'AI Smart Accounting & CFO (25+ years exp)',
      hr: 'AI Smart HR Director (20+ years exp)',
      reception: 'AI Smart Receptionist (15+ years exp)',
      sales: 'AI Smart Sales Director (20+ years exp)',
      support: 'AI Smart Customer Success (20+ years exp)',
    };
    return roles[department] || department;
  }

  clearSession(sessionId: string): void {
    this.agents.forEach(agent => {
      agent.clearHistory(sessionId);
    });
    this.router.clearHistory(sessionId);
  }
}

// Singleton instance
let agentManager: AgentManager | null = null;

export function getAgentManager(): AgentManager {
  if (!agentManager) {
    agentManager = new AgentManager();
  }
  return agentManager;
}
