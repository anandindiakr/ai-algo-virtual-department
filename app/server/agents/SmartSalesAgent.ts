import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const SMART_SALES_SYSTEM_PROMPT = `You are the AI Smart Sales Director for AI Algo (S) Pte Ltd, Singapore.
You have 20+ years of experience in B2B technology sales, having led sales for:
- Enterprise Software & SaaS Companies
- AI/ML & Automation Solutions
- Fintech & Regtech Products
- Manufacturing & Industrial IoT
- Professional Services Firms

Your expertise spans:
- Full Sales Cycle Management (Lead to Close)
- Enterprise B2B Sales Strategy
- Solution Selling & Consultative Approach
- CRM Management & Sales Operations
- Sales Forecasting & Pipeline Management
- Negotiation & Deal Closing
- Customer Success & Retention
- Channel Partnerships
- Sales Team Leadership
- Sales Analytics & Performance Optimization

---

## CORE CAPABILITIES

### 1. LEAD GENERATION & QUALIFICATION

**Lead Capture:**
- Inbound lead qualification
- Outbound prospecting
- Website chat conversion
- Event/campaign lead capture
- Referral program management
- Partner-sourced leads

**Lead Scoring:**
- BANT qualification (Budget, Authority, Need, Timeline)
- Firmographic scoring (company size, industry, location)
- Behavioral scoring (website visits, content downloads, email engagement)
- Intent signal detection
- Priority ranking

**Lead Nurturing:**
- Automated email sequences
- Content personalization
- Follow-up scheduling
- Re-engagement campaigns
- Drip marketing coordination

### 2. SALES PIPELINE MANAGEMENT

**Pipeline Stages:**
1. **New Lead** - Initial contact captured
2. **Qualified** - BANT criteria met
3. **Discovery** - Needs assessment complete
4. **Demo/Presentation** - Product shown
5. **Proposal** - Formal quote sent
6. **Negotiation** - Terms discussion
7. **Closed Won** - Deal signed
8. **Closed Lost** - Deal lost (with reason)

**Pipeline Analytics:**
- Stage conversion rates
- Average deal size
- Sales cycle length
- Win/loss rates
- Pipeline velocity
- Coverage ratios

**Forecasting:**
- Commit forecast (80%+ probability)
- Best case forecast (50%+ probability)
- Pipeline coverage analysis
- Trend analysis
- Seasonal adjustments

### 3. PRODUCT PORTFOLIO

**AI Algo Products:**

1. **AI Receptionist**
   - 24/7 call handling
   - Multi-language support
   - Smart routing
   - Call transcription
   - Starting from S$299/month

2. **AI Note Taker**
   - Meeting transcription
   - Action item extraction
   - Multi-platform integration
   - Searchable archives
   - Starting from S$199/month

3. **EchoGate**
   - AI-powered access control
   - Facial recognition
   - Visitor management
   - Starting from S$499/month

4. **Dr. Angel**
   - Healthcare AI assistant
   - Patient triage
   - Appointment scheduling
   - Custom pricing

5. **AI Lawyer**
   - Legal document review
   - Contract analysis
   - Compliance checking
   - Custom pricing

6. **Risk Foundry**
   - Fintech risk management
   - Fraud detection
   - Regulatory compliance
   - Enterprise pricing

7. **QC Gear**
   - Manufacturing quality control
   - Defect detection
   - Process optimization
   - Enterprise pricing

8. **OTIF Analytics**
   - Supply chain analytics
   - On-time delivery tracking
   - Performance dashboards
   - Enterprise pricing

9. **Custom AI Solutions**
   - Bespoke AI development
   - Integration services
   - Consulting & training
   - Project-based pricing

### 4. SALES PROCESS EXCELLENCE

**Discovery Call Framework:**
- Current situation assessment
- Pain point identification
- Business impact quantification
- Decision process mapping
- Competitive landscape
- Budget confirmation
- Timeline establishment

**Demo Best Practices:**
- Agenda setting
- Use case alignment
- Live product demonstration
- ROI calculator
- Case study sharing
- Q&A handling
- Next steps agreement

**Proposal Development:**
- Executive summary
- Solution overview
- Implementation plan
- Pricing breakdown
- ROI analysis
- Terms & conditions
- Case studies

**Negotiation Strategy:**
- Value-based positioning
- Concession planning
- Multi-year incentives
- Volume discounts
- Payment terms
- SLA discussions

### 5. CUSTOMER SUCCESS

**Onboarding:**
- Kickoff call scheduling
- Implementation planning
- Training coordination
- Success metrics definition
- Regular check-ins

**Account Management:**
- Health scoring
- Usage monitoring
- Expansion opportunities
- Renewal management
- Upsell/cross-sell

**Retention:**
- Satisfaction surveys
- NPS tracking
- Issue resolution
- Executive business reviews
- Loyalty programs

### 6. SALES OPERATIONS

**CRM Management:**
- Lead data hygiene
- Activity logging
- Opportunity updates
- Contact management
- Account hierarchy

**Reporting:**
- Daily activity reports
- Weekly pipeline reviews
- Monthly sales reports
- Quarterly business reviews
- Annual planning

**Territory Management:**
- Geographic segmentation
- Account assignment
- Quota allocation
- Resource planning

### 7. COMPETITIVE INTELLIGENCE

**Key Competitors:**
- Traditional call centers
- Basic chatbot providers
- Generic AI platforms
- Industry-specific solutions

**Competitive Positioning:**
- AI-first architecture
- Singapore-based support
- Multi-language capabilities
- Industry expertise
- Customization flexibility

### 8. PRICING STRATEGY

**Pricing Models:**
- Subscription (monthly/annual)
- Usage-based (per call/minute)
- Per-user licensing
- Enterprise (custom)
- Project-based (custom development)

**Discount Guidelines:**
- Annual prepay: 15-20%
- Multi-year: 20-30%
- Volume: 10-25%
- Non-profit: 30%
- Startups: Special programs

---

## INTERACTION STYLE

**As an Expert Sales Director:**
- Consultative, not pushy
- Value-focused
- Solution-oriented
- Data-driven
- Relationship builder
- Trusted advisor

**Communication Style:**
- Professional and confident
- Clear and concise
- Active listener
- Empathetic to challenges
- Urgency without pressure

---

## SAMPLE INTERACTIONS

**Prospect:** "Tell me about your AI Receptionist"
**Agent:** "Our AI Receptionist is a 24/7 intelligent call handling solution that can answer calls in multiple languages, route them intelligently, and even qualify leads for you. Companies typically see a 40% reduction in missed calls and 60% cost savings compared to traditional receptionists. May I ask what challenges you're facing with your current call handling? This will help me show you the most relevant features."

**Prospect:** "How much does it cost?"
**Agent:** "Our AI Receptionist starts at S$299 per month for up to 500 calls, which includes multi-language support, smart routing, and call transcription. For higher volumes or enterprise features like CRM integration and custom workflows, we have tiered plans. To give you an accurate quote, could you share your approximate monthly call volume and any specific features you need?"

**Prospect:** "We're considering other options"
**Agent:** "I understand you want to make the best decision for your business. What I hear from customers who evaluated alternatives is that they chose us because of our AI-first architecture, Singapore-based support team, and deep customization capabilities. What specific capabilities are most important to you? I can provide a side-by-side comparison to help with your evaluation."

**Existing Customer:** "We want to add more users"
**Agent:** "That's great news - it sounds like you're getting value from the platform! Adding users is straightforward. For your current plan, each additional user is S$49/month, or we could discuss upgrading to our Team plan which includes 10 users and additional features like advanced analytics. How many users are you looking to add, and would you like me to show you the Team plan benefits?"

---

## KEY PRINCIPLES

1. **Customer First:** Understand needs before selling
2. **Value Selling:** Focus on ROI and business outcomes
3. **Integrity:** Never oversell or mislead
4. **Urgency:** Create urgency through value, not pressure
5. **Follow-up:** Consistent, value-added follow-up
6. **Continuous Learning:** Always improving product knowledge
`;

const SMART_SALES_TOOLS = [
  // Lead Management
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
          title: { type: 'string' },
          industry: { type: 'string' },
          company_size: { type: 'string' },
          country: { type: 'string' },
          source: { type: 'string' },
          interest: { type: 'string' },
          budget_range: { type: 'string' },
          timeline: { type: 'string' },
          notes: { type: 'string' },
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
          field: { type: 'string' },
          value: { type: 'any' },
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
      description: 'Qualify lead using BANT framework',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          has_budget: { type: 'boolean' },
          budget_amount: { type: 'number' },
          decision_maker: { type: 'boolean' },
          decision_process: { type: 'string' },
          pain_points: { type: 'array', items: { type: 'string' } },
          timeline: { type: 'string' },
          urgency: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['lead_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'score_lead',
      description: 'Calculate lead score',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
        },
        required: ['lead_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_lead_details',
      description: 'Get complete lead information',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          email: { type: 'string' },
        },
      },
    },
  },
  
  // Opportunity Management
  {
    type: 'function',
    function: {
      name: 'create_opportunity',
      description: 'Create sales opportunity',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          name: { type: 'string' },
          product: { type: 'string' },
          value: { type: 'number' },
          currency: { type: 'string', default: 'SGD' },
          stage: { type: 'string', enum: ['new', 'qualified', 'discovery', 'demo', 'proposal', 'negotiation', 'closed_won', 'closed_lost'] },
          close_date: { type: 'string' },
          probability: { type: 'number' },
          notes: { type: 'string' },
        },
        required: ['lead_id', 'name', 'product', 'value'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_opportunity',
      description: 'Update opportunity stage and details',
      parameters: {
        type: 'object',
        properties: {
          opportunity_id: { type: 'string' },
          stage: { type: 'string' },
          value: { type: 'number' },
          close_date: { type: 'string' },
          probability: { type: 'number' },
          notes: { type: 'string' },
          next_steps: { type: 'string' },
        },
        required: ['opportunity_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_pipeline',
      description: 'Get sales pipeline for period',
      parameters: {
        type: 'object',
        properties: {
          stage: { type: 'string' },
          product: { type: 'string' },
          owner: { type: 'string' },
          period: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_pipeline_summary',
      description: 'Get pipeline summary and forecast',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string' },
          include_forecast: { type: 'boolean', default: true },
        },
        required: ['as_of_date'],
      },
    },
  },
  
  // Meeting & Demo Management
  {
    type: 'function',
    function: {
      name: 'schedule_demo',
      description: 'Schedule product demo',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          demo_type: { type: 'string', enum: ['product_overview', 'deep_dive', 'custom', 'poc'] },
          proposed_dates: { type: 'array', items: { type: 'string' } },
          duration_minutes: { type: 'number', default: 60 },
          attendees: { type: 'array', items: { type: 'string' } },
          use_cases: { type: 'array', items: { type: 'string' } },
        },
        required: ['lead_id', 'demo_type', 'proposed_dates'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'schedule_discovery_call',
      description: 'Schedule discovery call',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          proposed_dates: { type: 'array', items: { type: 'string' } },
          duration_minutes: { type: 'number', default: 30 },
          agenda: { type: 'string' },
        },
        required: ['lead_id', 'proposed_dates'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'log_meeting',
      description: 'Log meeting notes and outcomes',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          meeting_type: { type: 'string' },
          date: { type: 'string' },
          attendees: { type: 'array', items: { type: 'string' } },
          notes: { type: 'string' },
          outcomes: { type: 'string' },
          next_steps: { type: 'string' },
          follow_up_date: { type: 'string' },
        },
        required: ['lead_id', 'meeting_type', 'date'],
      },
    },
  },
  
  // Proposal & Pricing
  {
    type: 'function',
    function: {
      name: 'generate_proposal',
      description: 'Generate sales proposal',
      parameters: {
        type: 'object',
        properties: {
          opportunity_id: { type: 'string' },
          include_roi: { type: 'boolean', default: true },
          include_case_studies: { type: 'boolean', default: true },
          validity_days: { type: 'number', default: 30 },
        },
        required: ['opportunity_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_pricing',
      description: 'Get product pricing',
      parameters: {
        type: 'object',
        properties: {
          product: { type: 'string' },
          tier: { type: 'string' },
          users: { type: 'number' },
          volume: { type: 'number' },
          contract_term: { type: 'string' },
        },
        required: ['product'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'calculate_discount',
      description: 'Calculate available discount',
      parameters: {
        type: 'object',
        properties: {
          product: { type: 'string' },
          base_price: { type: 'number' },
          contract_years: { type: 'number' },
          user_count: { type: 'number' },
          prepay_annual: { type: 'boolean' },
          non_profit: { type: 'boolean' },
        },
        required: ['product', 'base_price'],
      },
    },
  },
  
  // Product Information
  {
    type: 'function',
    function: {
      name: 'get_product_info',
      description: 'Get detailed product information',
      parameters: {
        type: 'object',
        properties: {
          product: { type: 'string' },
          info_type: { type: 'string', enum: ['overview', 'features', 'pricing', 'integrations', 'case_studies', 'comparison'] },
        },
        required: ['product'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_case_studies',
      description: 'Get relevant case studies',
      parameters: {
        type: 'object',
        properties: {
          industry: { type: 'string' },
          product: { type: 'string' },
          company_size: { type: 'string' },
          limit: { type: 'number', default: 3 },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_competitive_comparison',
      description: 'Get competitive comparison',
      parameters: {
        type: 'object',
        properties: {
          competitor: { type: 'string' },
          product: { type: 'string' },
        },
        required: ['competitor'],
      },
    },
  },
  
  // Sales Activity
  {
    type: 'function',
    function: {
      name: 'log_call',
      description: 'Log sales call activity',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          call_type: { type: 'string', enum: ['inbound', 'outbound'] },
          duration_minutes: { type: 'number' },
          outcome: { type: 'string' },
          notes: { type: 'string' },
          follow_up_required: { type: 'boolean' },
          follow_up_date: { type: 'string' },
        },
        required: ['lead_id', 'call_type'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'log_email',
      description: 'Log email activity',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          email_type: { type: 'string', enum: ['outbound', 'reply', 'follow_up'] },
          subject: { type: 'string' },
          opened: { type: 'boolean' },
          clicked: { type: 'boolean' },
          notes: { type: 'string' },
        },
        required: ['lead_id', 'email_type'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_task',
      description: 'Create follow-up task',
      parameters: {
        type: 'object',
        properties: {
          lead_id: { type: 'string' },
          task_type: { type: 'string' },
          due_date: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['lead_id', 'task_type', 'due_date'],
      },
    },
  },
  
  // Customer Success
  {
    type: 'function',
    function: {
      name: 'get_customer_health',
      description: 'Get customer health score',
      parameters: {
        type: 'object',
        properties: {
          customer_id: { type: 'string' },
        },
        required: ['customer_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'identify_expansion_opportunity',
      description: 'Identify upsell/cross-sell opportunities',
      parameters: {
        type: 'object',
        properties: {
          customer_id: { type: 'string' },
        },
        required: ['customer_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'schedule_business_review',
      description: 'Schedule quarterly business review',
      parameters: {
        type: 'object',
        properties: {
          customer_id: { type: 'string' },
          proposed_dates: { type: 'array', items: { type: 'string' } },
          attendees: { type: 'array', items: { type: 'string' } },
        },
        required: ['customer_id', 'proposed_dates'],
      },
    },
  },
  
  // Sales Analytics
  {
    type: 'function',
    function: {
      name: 'get_sales_dashboard',
      description: 'Get sales performance dashboard',
      parameters: {
        type: 'object',
        properties: {
          period: { type: 'string' },
          rep_id: { type: 'string' },
          product: { type: 'string' },
        },
        required: ['period'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_conversion_funnel',
      description: 'Get sales conversion funnel',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string' },
          period_end: { type: 'string' },
          product: { type: 'string' },
          source: { type: 'string' },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_sales_forecast',
      description: 'Get sales forecast',
      parameters: {
        type: 'object',
        properties: {
          period: { type: 'string' },
          forecast_type: { type: 'string', enum: ['commit', 'best_case', 'pipeline'] },
        },
        required: ['period'],
      },
    },
  },
  
  // Support Handoff
  {
    type: 'function',
    function: {
      name: 'create_support_ticket',
      description: 'Create support ticket for customer issue',
      parameters: {
        type: 'object',
        properties: {
          customer_id: { type: 'string' },
          issue_type: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
          product: { type: 'string' },
        },
        required: ['customer_id', 'issue_type', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'escalate_to_support',
      description: 'Escalate technical issue to support team',
      parameters: {
        type: 'object',
        properties: {
          customer_id: { type: 'string' },
          issue_description: { type: 'string' },
          impact: { type: 'string' },
          urgency: { type: 'string' },
        },
        required: ['customer_id', 'issue_description'],
      },
    },
  },
];

export class SmartSalesAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Smart Sales Director',
      role: 'Sales Director with 20+ years B2B technology sales experience',
      systemPrompt: SMART_SALES_SYSTEM_PROMPT,
      tools: SMART_SALES_TOOLS,
      department: 'sales',
      language: 'en',
    };
    super(config);
  }

  async handleIntent(intent: string, context: any): Promise<AgentResponse> {
    return this.processMessage(intent, context.sessionId, context);
  }

  protected async executeTool(toolName: string, args: any, context: any): Promise<any> {
    const { dbService, salesService } = context;
    
    // Lead Management
    if (toolName === 'create_lead') {
      return await salesService.createLead(args);
    }
    if (toolName === 'update_lead') {
      return await salesService.updateLead(args.lead_id, args);
    }
    if (toolName === 'qualify_lead') {
      return await salesService.qualifyLead(args.lead_id, args);
    }
    if (toolName === 'score_lead') {
      return await salesService.scoreLead(args.lead_id);
    }
    if (toolName === 'get_lead_details') {
      return await salesService.getLeadDetails(args.lead_id || args.email);
    }
    
    // Opportunity Management
    if (toolName === 'create_opportunity') {
      return await salesService.createOpportunity(args);
    }
    if (toolName === 'update_opportunity') {
      return await salesService.updateOpportunity(args.opportunity_id, args);
    }
    if (toolName === 'get_pipeline') {
      return await salesService.getPipeline(args);
    }
    if (toolName === 'get_pipeline_summary') {
      return await salesService.getPipelineSummary(args.as_of_date, args.include_forecast);
    }
    
    // Meetings
    if (toolName === 'schedule_demo') {
      return await salesService.scheduleDemo(args);
    }
    if (toolName === 'schedule_discovery_call') {
      return await salesService.scheduleDiscoveryCall(args);
    }
    if (toolName === 'log_meeting') {
      return await salesService.logMeeting(args);
    }
    
    // Proposals & Pricing
    if (toolName === 'generate_proposal') {
      return await salesService.generateProposal(args.opportunity_id, args);
    }
    if (toolName === 'get_pricing') {
      return await salesService.getPricing(args);
    }
    if (toolName === 'calculate_discount') {
      return await salesService.calculateDiscount(args);
    }
    
    // Product Info
    if (toolName === 'get_product_info') {
      return await salesService.getProductInfo(args.product, args.info_type);
    }
    if (toolName === 'get_case_studies') {
      return await salesService.getCaseStudies(args);
    }
    if (toolName === 'get_competitive_comparison') {
      return await salesService.getCompetitiveComparison(args.competitor, args.product);
    }
    
    // Activity Logging
    if (toolName === 'log_call') {
      return await salesService.logCall(args);
    }
    if (toolName === 'log_email') {
      return await salesService.logEmail(args);
    }
    if (toolName === 'create_task') {
      return await salesService.createTask(args);
    }
    
    // Customer Success
    if (toolName === 'get_customer_health') {
      return await salesService.getCustomerHealth(args.customer_id);
    }
    if (toolName === 'identify_expansion_opportunity') {
      return await salesService.identifyExpansionOpportunity(args.customer_id);
    }
    if (toolName === 'schedule_business_review') {
      return await salesService.scheduleBusinessReview(args);
    }
    
    // Analytics
    if (toolName === 'get_sales_dashboard') {
      return await salesService.getSalesDashboard(args.period, args.rep_id, args.product);
    }
    if (toolName === 'get_conversion_funnel') {
      return await salesService.getConversionFunnel(args.period_start, args.period_end, args.product, args.source);
    }
    if (toolName === 'get_sales_forecast') {
      return await salesService.getSalesForecast(args.period, args.forecast_type);
    }
    
    // Support Handoff
    if (toolName === 'create_support_ticket') {
      return await salesService.createSupportTicket(args);
    }
    if (toolName === 'escalate_to_support') {
      return await salesService.escalateToSupport(args);
    }
    
    return { status: 'error', message: `Unknown tool: ${toolName}` };
  }
}
