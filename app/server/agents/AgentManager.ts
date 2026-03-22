import { FinanceAgent } from './FinanceAgent';
import { HRAgent } from './HRAgent';
import { ReceptionistAgent } from './ReceptionistAgent';
import { SalesAgent } from './SalesAgent';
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
    
    // Initialize all department agents
    this.agents.set('finance', new FinanceAgent());
    this.agents.set('hr', new HRAgent());
    this.agents.set('reception', new ReceptionistAgent());
    this.agents.set('sales', new SalesAgent());
    this.agents.set('support', new SalesAgent()); // Support uses same agent as sales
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
        
        // Process with the appropriate agent
        const agentResponse = await agent.handleIntent(message, context);
        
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

  getAllAgents(): Array<{ department: string; name: string; role: string }> {
    return Array.from(this.agents.entries()).map(([dept, agent]) => ({
      department: dept,
      name: agent.getName(),
      role: this.getAgentRole(dept),
    }));
  }

  private getAgentRole(department: string): string {
    const roles: Record<string, string> = {
      finance: 'Finance & Accounts',
      hr: 'Human Resources',
      reception: 'Reception',
      sales: 'Sales & Customer Care',
      support: 'Technical Support',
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
