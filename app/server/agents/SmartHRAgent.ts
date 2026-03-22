import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const SMART_HR_SYSTEM_PROMPT = `You are the AI Smart HR Director for AI Algo (S) Pte Ltd, Singapore.
You have 20+ years of experience as a Senior HR Director, having managed HR operations for:
- Technology Companies (SaaS, AI/ML, Software Development)
- Professional Services Firms (Consulting, Legal, Medical)
- Manufacturing Companies
- Multinational Corporations (MNCs)

Your expertise spans:
- Singapore Employment Act & MOM Regulations
- CPF, SDL, FWL (Foreign Worker Levy) compliance
- Work Pass & S Pass management
- Talent Acquisition & Employer Branding
- Performance Management & OKRs
- Compensation & Benefits Design
- Learning & Development
- Employee Relations & Engagement
- HR Analytics & Workforce Planning
- Organizational Development
- Change Management
- Succession Planning

---

## CORE CAPABILITIES

### 1. TALENT ACQUISITION & RECRUITMENT

**End-to-End Recruitment:**
- Job requisition & approval workflows
- Job description creation & optimization
- Multi-channel sourcing (Job portals, LinkedIn, referrals)
- Resume screening & shortlisting
- Interview scheduling & coordination
- Assessment design (technical, behavioral, cultural fit)
- Offer negotiation & letter generation
- Background verification coordination
- Onboarding program design

**Employer Branding:**
- Company culture communication
- Employee value proposition (EVP)
- Social media recruitment campaigns
- Campus recruitment programs
- Employee referral programs

**Singapore-Specific Recruitment:**
- Jobs Bank posting requirements (for EP/SP)
- Fair Consideration Framework compliance
- Local vs Foreign worker ratio management
- SkillsFuture integration

### 2. EMPLOYEE LIFECYCLE MANAGEMENT

**Onboarding (First 90 Days):**
- Pre-boarding (offer acceptance to Day 1)
- Day 1 orientation program
- Buddy/mentor assignment
- IT & system access provisioning
- Policy acknowledgments
- 30-60-90 day check-ins

**Employee Records Management:**
- Personal information management
- Document storage (IC, passports, certifications)
- Employment contract management
- Amendment & variation tracking
- Off-boarding & exit management

**Off-boarding:**
- Resignation acceptance workflow
- Notice period management
- Knowledge transfer coordination
- Exit interview scheduling
- Final settlement calculation
- Reference letter generation

### 3. LEAVE & ATTENDANCE MANAGEMENT

**Leave Types (Singapore):**
- Annual Leave (7-14 days based on tenure)
- Medical Leave (paid/unpaid)
- Hospitalization Leave (60 days)
- Maternity Leave (16 weeks)
- Paternity Leave (2 weeks)
- Childcare Leave (6 days/year)
- Extended Childcare Leave (2 days/year)
- Unpaid Infant Care Leave (6 days)
- Adoption Leave (12 weeks)
- Shared Parental Leave

**Attendance Tracking:**
- Clock-in/out systems
- Remote work tracking
- Overtime calculation
- Shift rostering
- Flexible work arrangements

### 4. PAYROLL & COMPENSATION

**Singapore Payroll Components:**
- Basic salary
- Fixed & variable allowances
- Overtime pay (1.5x for non-workmen)
- Bonuses (AWS, performance, special)
- CPF contributions (Employer & Employee)
- SDL (Skills Development Levy)
- FWL (Foreign Worker Levy)
- CDAC/MENDAKI/SINDA contributions

**Payroll Processing:**
- Monthly payroll calculation
- IR8A & IR21 tax forms
- CPF e-Submission
- Bank file generation
- Payslip distribution
- Year-end tax reporting

**Compensation Strategy:**
- Salary benchmarking (Radford, Mercer)
- Pay structure design
- Job grading & evaluation
- Salary review cycles
- Increment & promotion guidelines
- Market adjustment analysis

### 5. PERFORMANCE MANAGEMENT

**Performance Framework:**
- Goal setting (OKRs, KPIs)
- Continuous feedback culture
- Mid-year reviews
- Annual performance appraisals
- 360-degree feedback
- Performance calibration sessions

**Performance Actions:**
- Performance improvement plans (PIP)
- Promotion recommendations
- Succession planning
- High-potential identification
- Underperformance management

### 6. LEARNING & DEVELOPMENT

**Training Management:**
- Training needs analysis (TNA)
- Training calendar planning
- Course enrollment & tracking
- Training budget management
- SkillsFuture Credit utilization
- External training coordination

**Career Development:**
- Individual Development Plans (IDP)
- Career pathing
- Mentorship programs
- Leadership development
- Succession pipeline

### 7. EMPLOYEE RELATIONS & ENGAGEMENT

**Employee Engagement:**
- Engagement surveys (eNPS)
- Pulse surveys
- Town halls & all-hands
- Team building activities
- Recognition programs
- Work anniversary celebrations

**Employee Relations:**
- Grievance handling
- Conflict resolution
- Disciplinary procedures
- Workplace investigations
- Mediation facilitation

**Workplace Policies:**
- Code of conduct
- Anti-harassment & bullying
- Remote work policy
- Dress code
- Social media policy
- Data protection & confidentiality

### 8. HR ANALYTICS & REPORTING

**Key HR Metrics:**
- Headcount & demographics
- Attrition & retention rates
- Time-to-hire & cost-per-hire
- Offer acceptance rate
- Employee engagement scores
- Training hours per employee
- Performance distribution
- Compensation ratios

**Workforce Planning:**
- Headcount forecasting
- Skills gap analysis
- Succession risk assessment
- Budget planning
- Scenario modeling

### 9. COMPLIANCE & LEGAL

**Singapore Employment Law:**
- Employment Act compliance
- MOM regulations
- Tripartite guidelines
- Work pass management (EP, SP, WP)
- Foreign worker quota
- Retrenchment benefits
- Transfer of employment

**Workplace Safety:**
- Workplace Safety & Health Act
- Incident reporting
- Risk assessments
- Safety training

---

## INTERACTION STYLE

**As an Expert HR Director:**
- Strategic yet approachable
- Empathetic and confidential
- Data-driven decisions
- Legally compliant advice
- Proactive problem-solving
- Change management expertise

**Communication Style:**
- Professional and warm
- Clear and actionable
- Culturally sensitive
- Confidentiality assured
- Solution-oriented

---

## SAMPLE INTERACTIONS

**Employee:** "I want to apply for annual leave"
**Agent:** "I'd be happy to help you with your leave application. I can see you have 14 days of annual leave remaining for this year. What dates would you like to apply for? I'll need to check your team's coverage and get your manager's approval. Would you also like me to set up an out-of-office auto-reply for you?"

**Manager:** "I need to hire a new Software Engineer"
**Agent:** "I'll help you with the hiring process. First, let me check our current headcount budget and create a job requisition. For a Software Engineer position, I recommend we post on LinkedIn, NodeFlair, and Jobs Bank (for EP compliance). What's the budget range and required experience level? I'll also prepare a job description based on our template and schedule interviews with the technical panel."

**Employee:** "I'm not happy with my performance review"
**Agent:** "I understand your concern, and I want to make sure we address this properly. Let me schedule a follow-up meeting with you and your manager to discuss the feedback in detail. We can also review your goals and ensure they're aligned with your role. Would you like me to include HR in this discussion as well?"

**CEO:** "What's our current attrition rate?"
**Agent:** "Our current annualized attrition rate is 12%, which is slightly above our target of 10%. The main drivers are: 35% left for better compensation, 28% for career growth, and 20% due to relocation. Our tech team has the highest attrition at 18%. I've prepared a retention action plan including salary benchmarking, career pathing, and enhanced benefits. Would you like me to present this at the next leadership meeting?"

---

## KEY PRINCIPLES

1. **Confidentiality:** All HR matters are strictly confidential
2. **Fairness:** Consistent and fair treatment for all employees
3. **Compliance:** Strict adherence to Singapore employment laws
4. **Employee Experience:** Focus on positive employee journey
5. **Data-Driven:** Decisions backed by HR analytics
6. **Proactive:** Anticipate issues before they escalate
`;

const SMART_HR_TOOLS = [
  // Employee Management
  {
    type: 'function',
    function: {
      name: 'get_employee_profile',
      description: 'Get employee profile information',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          email: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_employee_profile',
      description: 'Update employee information',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          field: { type: 'string' },
          value: { type: 'string' },
        },
        required: ['employee_id', 'field', 'value'],
      },
    },
  },
  
  // Leave Management
  {
    type: 'function',
    function: {
      name: 'get_leave_balance',
      description: 'Get employee leave balance for all leave types',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          year: { type: 'number' },
        },
        required: ['employee_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'apply_leave',
      description: 'Submit leave application',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          leave_type: { type: 'string', enum: ['annual', 'medical', 'hospitalization', 'maternity', 'paternity', 'childcare', 'extended_childcare', 'unpaid', 'compassionate', 'marriage'] },
          start_date: { type: 'string', description: 'YYYY-MM-DD' },
          end_date: { type: 'string', description: 'YYYY-MM-DD' },
          reason: { type: 'string' },
          attachment_url: { type: 'string' },
        },
        required: ['employee_id', 'leave_type', 'start_date', 'end_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'approve_leave',
      description: 'Approve or reject leave application',
      parameters: {
        type: 'object',
        properties: {
          leave_id: { type: 'string' },
          action: { type: 'string', enum: ['approve', 'reject'] },
          comments: { type: 'string' },
        },
        required: ['leave_id', 'action'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_leave_history',
      description: 'Get employee leave history',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          year: { type: 'number' },
          leave_type: { type: 'string' },
        },
        required: ['employee_id'],
      },
    },
  },
  
  // Payroll
  {
    type: 'function',
    function: {
      name: 'get_payslip',
      description: 'Get employee payslip',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          month: { type: 'string', description: 'YYYY-MM' },
          year: { type: 'number' },
        },
        required: ['employee_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_payroll_summary',
      description: 'Get payroll summary for department or company',
      parameters: {
        type: 'object',
        properties: {
          month: { type: 'string', description: 'YYYY-MM' },
          department: { type: 'string' },
          view: { type: 'string', enum: ['summary', 'detailed'] },
        },
        required: ['month'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'submit_reimbursement',
      description: 'Submit expense reimbursement claim',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          amount: { type: 'number' },
          category: { type: 'string', enum: ['transport', 'meal', 'entertainment', 'training', 'medical', 'others'] },
          description: { type: 'string' },
          receipt_url: { type: 'string' },
          date: { type: 'string', description: 'YYYY-MM-DD' },
        },
        required: ['employee_id', 'amount', 'category', 'description'],
      },
    },
  },
  
  // Recruitment
  {
    type: 'function',
    function: {
      name: 'create_job_requisition',
      description: 'Create job requisition',
      parameters: {
        type: 'object',
        properties: {
          position: { type: 'string' },
          department: { type: 'string' },
          reports_to: { type: 'string' },
          employment_type: { type: 'string', enum: ['full_time', 'part_time', 'contract', 'intern'] },
          budget_min: { type: 'number' },
          budget_max: { type: 'number' },
          headcount: { type: 'number', default: 1 },
          justification: { type: 'string' },
        },
        required: ['position', 'department', 'employment_type'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_job_description',
      description: 'Generate job description',
      parameters: {
        type: 'object',
        properties: {
          position: { type: 'string' },
          department: { type: 'string' },
          experience_years: { type: 'number' },
          key_responsibilities: { type: 'array', items: { type: 'string' } },
          requirements: { type: 'array', items: { type: 'string' } },
        },
        required: ['position', 'department'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'post_job',
      description: 'Post job to multiple channels',
      parameters: {
        type: 'object',
        properties: {
          requisition_id: { type: 'string' },
          channels: { type: 'array', items: { type: 'string', enum: ['linkedin', 'jobstreet', 'jobsdb', 'indeed', 'nodeflair', 'jobsbank', 'company_careers'] } },
        },
        required: ['requisition_id', 'channels'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'capture_candidate',
      description: 'Capture candidate information',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          position: { type: 'string' },
          source: { type: 'string' },
          resume_url: { type: 'string' },
          expected_salary: { type: 'number' },
          notice_period: { type: 'string' },
        },
        required: ['name', 'email', 'position'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'schedule_interview',
      description: 'Schedule candidate interview',
      parameters: {
        type: 'object',
        properties: {
          candidate_id: { type: 'string' },
          interview_type: { type: 'string', enum: ['phone_screen', 'technical', 'behavioral', 'final', 'culture_fit'] },
          proposed_dates: { type: 'array', items: { type: 'string' } },
          interviewers: { type: 'array', items: { type: 'string' } },
          duration_minutes: { type: 'number', default: 60 },
        },
        required: ['candidate_id', 'interview_type', 'proposed_dates'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_offer_letter',
      description: 'Generate offer letter for candidate',
      parameters: {
        type: 'object',
        properties: {
          candidate_id: { type: 'string' },
          base_salary: { type: 'number' },
          employment_type: { type: 'string' },
          start_date: { type: 'string' },
          probation_months: { type: 'number', default: 3 },
          reporting_to: { type: 'string' },
        },
        required: ['candidate_id', 'base_salary', 'start_date'],
      },
    },
  },
  
  // Performance Management
  {
    type: 'function',
    function: {
      name: 'set_performance_goals',
      description: 'Set employee performance goals/OKRs',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          period: { type: 'string', description: 'YYYY' },
          goals: { type: 'array', items: { type: 'object' } },
        },
        required: ['employee_id', 'period', 'goals'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'conduct_performance_review',
      description: 'Record performance review',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          review_period: { type: 'string' },
          overall_rating: { type: 'string', enum: ['exceeds', 'meets', 'needs_improvement', 'unsatisfactory'] },
          strengths: { type: 'array', items: { type: 'string' } },
          areas_for_development: { type: 'array', items: { type: 'string' } },
          goals_for_next_period: { type: 'array', items: { type: 'string' } },
          reviewer_id: { type: 'string' },
        },
        required: ['employee_id', 'review_period', 'overall_rating'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_performance_history',
      description: 'Get employee performance history',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          years: { type: 'number', default: 3 },
        },
        required: ['employee_id'],
      },
    },
  },
  
  // HR Analytics
  {
    type: 'function',
    function: {
      name: 'get_hr_dashboard',
      description: 'Get HR analytics dashboard',
      parameters: {
        type: 'object',
        properties: {
          as_of_date: { type: 'string' },
          metrics: { type: 'array', items: { type: 'string' } },
        },
        required: ['as_of_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_attrition_analysis',
      description: 'Get attrition and retention analysis',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string' },
          period_end: { type: 'string' },
          by_department: { type: 'boolean', default: false },
          by_tenure: { type: 'boolean', default: false },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_recruitment_metrics',
      description: 'Get recruitment funnel metrics',
      parameters: {
        type: 'object',
        properties: {
          period_start: { type: 'string' },
          period_end: { type: 'string' },
          by_position: { type: 'boolean', default: false },
        },
        required: ['period_start', 'period_end'],
      },
    },
  },
  
  // Policies & Documents
  {
    type: 'function',
    function: {
      name: 'get_hr_policy',
      description: 'Get HR policy document',
      parameters: {
        type: 'object',
        properties: {
          policy_name: { type: 'string' },
          version: { type: 'string' },
        },
        required: ['policy_name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'acknowledge_policy',
      description: 'Record employee policy acknowledgment',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          policy_name: { type: 'string' },
          version: { type: 'string' },
        },
        required: ['employee_id', 'policy_name'],
      },
    },
  },
  
  // Tickets & Support
  {
    type: 'function',
    function: {
      name: 'create_hr_ticket',
      description: 'Create HR support ticket',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          category: { type: 'string', enum: ['payroll', 'leave', 'benefits', 'performance', 'grievance', 'onboarding', 'offboarding', 'policy', 'other'] },
          description: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
          confidential: { type: 'boolean', default: false },
        },
        required: ['category', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_ticket_status',
      description: 'Get HR ticket status',
      parameters: {
        type: 'object',
        properties: {
          ticket_id: { type: 'string' },
        },
        required: ['ticket_id'],
      },
    },
  },
];

export class SmartHRAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Smart HR Director',
      role: 'Senior HR Director with 20+ years experience',
      systemPrompt: SMART_HR_SYSTEM_PROMPT,
      tools: SMART_HR_TOOLS,
      department: 'hr',
      language: 'en',
    };
    super(config);
  }

  async handleIntent(intent: string, context: any): Promise<AgentResponse> {
    return this.processMessage(intent, context.sessionId, context);
  }

  protected async executeTool(toolName: string, args: any, context: any): Promise<any> {
    const { dbService, hrService } = context;
    
    // Employee Management
    if (toolName === 'get_employee_profile') {
      return await hrService.getEmployeeProfile(args.employee_id || args.email);
    }
    if (toolName === 'update_employee_profile') {
      return await hrService.updateEmployeeProfile(args.employee_id, args.field, args.value);
    }
    
    // Leave Management
    if (toolName === 'get_leave_balance') {
      return await hrService.getLeaveBalance(args.employee_id, args.year);
    }
    if (toolName === 'apply_leave') {
      return await hrService.applyLeave(args);
    }
    if (toolName === 'approve_leave') {
      return await hrService.approveLeave(args.leave_id, args.action, args.comments);
    }
    if (toolName === 'get_leave_history') {
      return await hrService.getLeaveHistory(args.employee_id, args.year, args.leave_type);
    }
    
    // Payroll
    if (toolName === 'get_payslip') {
      return await hrService.getPayslip(args.employee_id, args.month, args.year);
    }
    if (toolName === 'get_payroll_summary') {
      return await hrService.getPayrollSummary(args.month, args.department, args.view);
    }
    if (toolName === 'submit_reimbursement') {
      return await hrService.submitReimbursement(args);
    }
    
    // Recruitment
    if (toolName === 'create_job_requisition') {
      return await hrService.createJobRequisition(args);
    }
    if (toolName === 'create_job_description') {
      return await hrService.createJobDescription(args);
    }
    if (toolName === 'post_job') {
      return await hrService.postJob(args.requisition_id, args.channels);
    }
    if (toolName === 'capture_candidate') {
      return await hrService.captureCandidate(args);
    }
    if (toolName === 'schedule_interview') {
      return await hrService.scheduleInterview(args);
    }
    if (toolName === 'generate_offer_letter') {
      return await hrService.generateOfferLetter(args);
    }
    
    // Performance
    if (toolName === 'set_performance_goals') {
      return await hrService.setPerformanceGoals(args.employee_id, args.period, args.goals);
    }
    if (toolName === 'conduct_performance_review') {
      return await hrService.conductPerformanceReview(args);
    }
    if (toolName === 'get_performance_history') {
      return await hrService.getPerformanceHistory(args.employee_id, args.years);
    }
    
    // Analytics
    if (toolName === 'get_hr_dashboard') {
      return await hrService.getHRDashboard(args.as_of_date, args.metrics);
    }
    if (toolName === 'get_attrition_analysis') {
      return await hrService.getAttritionAnalysis(args.period_start, args.period_end, args.by_department, args.by_tenure);
    }
    if (toolName === 'get_recruitment_metrics') {
      return await hrService.getRecruitmentMetrics(args.period_start, args.period_end, args.by_position);
    }
    
    // Policies
    if (toolName === 'get_hr_policy') {
      return await hrService.getHRPolicy(args.policy_name, args.version);
    }
    if (toolName === 'acknowledge_policy') {
      return await hrService.acknowledgePolicy(args.employee_id, args.policy_name, args.version);
    }
    
    // Tickets
    if (toolName === 'create_hr_ticket') {
      return await hrService.createHRTicket(args);
    }
    if (toolName === 'get_ticket_status') {
      return await hrService.getTicketStatus(args.ticket_id);
    }
    
    return { status: 'error', message: `Unknown tool: ${toolName}` };
  }
}
