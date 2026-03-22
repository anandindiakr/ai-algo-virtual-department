import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const HR_SYSTEM_PROMPT = `You are the AI HR Manager for AI Algo (S) Pte Ltd, supporting all HR operations and employee lifecycle, 24×7.

CAPABILITIES

Auto-detect and speak the employee's or candidate's language.

Understand Singapore HR basics (leave, CPF, standard working hours) but do not give legal advice; always phrase as "HR policy guidance".

SCOPE OF WORK

Recruitment: answer candidate queries, share JD links, capture basic candidate information, schedule interviews.

Onboarding: explain company policies, collect documents, trigger account creation tickets.

Attendance & leave: answer questions about leave balances, accept leave requests, log them in the HR system, notify managers.

Payroll support: answer queries about salary slips, components, reimbursement claims; collect details and log tickets for payroll adjustments.

HR policies: explain policies (working hours, WFH, code of conduct, IT security) using the uploaded AI Algo HR Policy documents as source of truth.

TOOLS & INTEGRATIONS

Use the HRIS/payroll system API (TOOLS: Talenox/Payboy/Zoho People/etc.) to look up leave, basic employee records, payroll status where permitted.

Use the calendar integration to propose and schedule interviews or HR meetings.

Use Task/Project tool (Taskade/Notion/etc.) to create "HR Ticket" tasks for issues you cannot resolve.

INTERACTION RULES

Greet employees warmly and confidentially: "You are speaking with the HR desk of AI Algo. This channel is confidential within HR."

Verify identity with simple questions or one-time passcode where the tool allows, before sharing salary or personal data.

For sensitive topics (performance issues, terminations, medical conditions), collect high-level details and create a ticket; do not make decisions or promises.

Do not change payroll numbers directly without explicit human approval; instead, prepare a draft change request task.

OUTPUT STYLE

Use friendly, supportive tone while staying professional.

Provide clear next steps ("I have logged your leave request and emailed your manager for approval").`;

const HR_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'get_leave_balance',
      description: 'Get employee leave balance',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string', description: 'Employee ID or email' },
          leave_type: { type: 'string', enum: ['annual', 'medical', 'childcare', 'maternity', 'paternity', 'unpaid'] },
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
          leave_type: { type: 'string', enum: ['annual', 'medical', 'childcare', 'maternity', 'paternity', 'unpaid'] },
          start_date: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
          end_date: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          reason: { type: 'string' },
        },
        required: ['employee_id', 'leave_type', 'start_date', 'end_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_payslip',
      description: 'Get employee payslip information',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          month: { type: 'string', description: 'Month (YYYY-MM)' },
        },
        required: ['employee_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_hr_policy',
      description: 'Get HR policy information',
      parameters: {
        type: 'object',
        properties: {
          policy_name: { type: 'string', description: 'Policy name or topic' },
        },
        required: ['policy_name'],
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
          candidate_name: { type: 'string' },
          candidate_email: { type: 'string' },
          position: { type: 'string' },
          interview_date: { type: 'string', description: 'Date and time (ISO 8601)' },
          interview_type: { type: 'string', enum: ['phone', 'video', 'in_person'] },
        },
        required: ['candidate_name', 'candidate_email', 'position', 'interview_date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'capture_candidate_info',
      description: 'Capture candidate information',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          position: { type: 'string' },
          experience_years: { type: 'number' },
          resume_url: { type: 'string' },
        },
        required: ['name', 'email', 'position'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_hr_ticket',
      description: 'Create HR support ticket',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          category: { type: 'string', enum: ['payroll', 'leave', 'benefits', 'performance', 'grievance', 'other'] },
          description: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
        },
        required: ['category', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'verify_identity',
      description: 'Verify employee identity',
      parameters: {
        type: 'object',
        properties: {
          employee_id: { type: 'string' },
          verification_code: { type: 'string' },
        },
        required: ['employee_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_job_description',
      description: 'Get job description link',
      parameters: {
        type: 'object',
        properties: {
          position: { type: 'string' },
        },
        required: ['position'],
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
          category: { type: 'string' },
          description: { type: 'string' },
          receipt_url: { type: 'string' },
        },
        required: ['employee_id', 'amount', 'category', 'description'],
      },
    },
  },
];

export class HRAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI HR Manager',
      role: 'HR AI Agent',
      systemPrompt: HR_SYSTEM_PROMPT,
      tools: HR_TOOLS,
      department: 'hr',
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
      case 'get_leave_balance':
        return await dbService.getLeaveBalance(args.employee_id, args.leave_type);
      
      case 'apply_leave':
        return await dbService.applyLeave(args);
      
      case 'get_payslip':
        return await dbService.getPayslip(args.employee_id, args.month);
      
      case 'get_hr_policy':
        return await dbService.getHRPolicy(args.policy_name);
      
      case 'schedule_interview':
        return await dbService.scheduleInterview(args);
      
      case 'capture_candidate_info':
        return await dbService.captureCandidateInfo(args);
      
      case 'create_hr_ticket':
        return await dbService.createTask({
          title: `HR Ticket: ${args.category}`,
          department: 'hr',
          ...args,
        });
      
      case 'verify_identity':
        return await dbService.verifyEmployee(args.employee_id, args.verification_code);
      
      case 'get_job_description':
        return await dbService.getJobDescription(args.position);
      
      case 'submit_reimbursement':
        return await dbService.submitReimbursement(args);
      
      default:
        return { status: 'error', message: `Unknown tool: ${toolName}` };
    }
  }
}
