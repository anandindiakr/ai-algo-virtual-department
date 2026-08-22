import { v4 as uuidv4 } from 'uuid';
import { getDatabaseService } from './database';

// Sample employee data
const EMPLOYEES = new Map([
  ['EMP001', {
    id: 'EMP001',
    name: 'John Tan',
    email: 'john.tan@aialgo.sg',
    department: 'Engineering',
    position: 'Senior Software Engineer',
    joinDate: '2022-03-15',
    employmentType: 'full_time',
    status: 'active',
    manager: 'EMP010',
  }],
  ['EMP002', {
    id: 'EMP002',
    name: 'Sarah Lim',
    email: 'sarah.lim@aialgo.sg',
    department: 'Sales',
    position: 'Sales Manager',
    joinDate: '2021-08-01',
    employmentType: 'full_time',
    status: 'active',
    manager: 'EMP011',
  }],
]);

// Leave balances
const LEAVE_BALANCES = new Map([
  ['EMP001', {
    annual: { entitled: 14, taken: 5, balance: 9 },
    medical: { entitled: 14, taken: 2, balance: 12 },
    childcare: { entitled: 6, taken: 0, balance: 6 },
  }],
  ['EMP002', {
    annual: { entitled: 14, taken: 8, balance: 6 },
    medical: { entitled: 14, taken: 3, balance: 11 },
    childcare: { entitled: 6, taken: 2, balance: 4 },
  }],
]);

// Job requisitions
const JOB_REQUISITIONS: any[] = [
  {
    id: 'REQ001',
    position: 'Software Engineer',
    department: 'Engineering',
    status: 'open',
    headcount: 2,
    postedDate: '2024-12-01',
  },
  {
    id: 'REQ002',
    position: 'Sales Executive',
    department: 'Sales',
    status: 'open',
    headcount: 1,
    postedDate: '2024-12-10',
  },
];

// Candidates
const CANDIDATES: any[] = [
  {
    id: 'CAN001',
    name: 'Michael Chen',
    email: 'michael.chen@email.com',
    position: 'Software Engineer',
    stage: 'interview',
    appliedDate: '2024-12-05',
  },
];

export class HRService {
  // Employee Management
  async getEmployeeProfile(identifier: string): Promise<any> {
    // Search by ID or email
    for (const [id, emp] of EMPLOYEES) {
      if (id === identifier || emp.email === identifier) {
        return {
          success: true,
          employee: emp,
        };
      }
    }
    return { success: false, message: 'Employee not found' };
  }

  async updateEmployeeProfile(employeeId: string, field: string, value: any): Promise<any> {
    const emp = EMPLOYEES.get(employeeId);
    if (!emp) {
      return { success: false, message: 'Employee not found' };
    }
    (emp as any)[field] = value;
    return { success: true, message: 'Profile updated' };
  }

  // Leave Management
  async getLeaveBalance(employeeId: string, year?: number): Promise<any> {
    const balances = LEAVE_BALANCES.get(employeeId);
    if (!balances) {
      return { success: false, message: 'Leave data not found' };
    }
    return {
      success: true,
      employeeId,
      year: year || new Date().getFullYear(),
      balances,
    };
  }

  async applyLeave(data: any): Promise<any> {
    const leaveId = uuidv4();
    const days = this.calculateDays(data.start_date, data.end_date);
    await getDatabaseService().applyLeave(data);
    
    return {
      success: true,
      leaveId,
      status: 'pending_approval',
      days,
      message: `Leave application submitted for ${days} days. Pending manager approval.`,
    };
  }

  async approveLeave(leaveId: string, action: string, comments?: string): Promise<any> {
    return {
      success: true,
      leaveId,
      status: action === 'approve' ? 'approved' : 'rejected',
      action,
      comments,
      message: `Leave ${action}d successfully`,
    };
  }

  async getLeaveHistory(employeeId: string, year?: number, leaveType?: string): Promise<any> {
    return {
      success: true,
      employeeId,
      history: [
        { type: 'annual', startDate: '2024-06-15', endDate: '2024-06-18', days: 4, status: 'approved' },
        { type: 'medical', startDate: '2024-08-10', endDate: '2024-08-10', days: 1, status: 'approved' },
      ],
    };
  }

  // Payroll
  async getPayslip(employeeId: string, month?: string, year?: number): Promise<any> {
    const emp = EMPLOYEES.get(employeeId);
    return {
      success: true,
      employee: emp?.name,
      month: month || '2024-12',
      earnings: {
        basicSalary: 8000,
        allowances: 500,
        overtime: 0,
        grossPay: 8500,
      },
      deductions: {
        employeeCPF: 1600,
        cdac: 1,
        totalDeductions: 1601,
      },
      netPay: 6899,
    };
  }

  async getPayrollSummary(month: string, department?: string, view?: string): Promise<any> {
    return {
      success: true,
      month,
      department: department || 'All',
      summary: {
        totalEmployees: 25,
        totalGrossPay: 212500,
        totalCPF: 42500,
        totalNetPay: 170000,
      },
    };
  }

  async submitReimbursement(data: any): Promise<any> {
    const claimId = uuidv4();
    await getDatabaseService().submitReimbursement(data);
    return {
      success: true,
      claimId,
      status: 'submitted',
      amount: data.amount,
      message: `Reimbursement claim of S$${data.amount} submitted for approval`,
    };
  }

  // Recruitment
  async createJobRequisition(data: any): Promise<any> {
    const reqId = `REQ${String(JOB_REQUISITIONS.length + 1).padStart(3, '0')}`;
    const requisition = {
      id: reqId,
      ...data,
      status: 'pending_approval',
      createdAt: new Date().toISOString(),
    };
    JOB_REQUISITIONS.push(requisition);
    return {
      success: true,
      requisitionId: reqId,
      message: 'Job requisition created and pending approval',
    };
  }

  async createJobDescription(data: any): Promise<any> {
    return {
      success: true,
      position: data.position,
      jobDescription: {
        title: data.position,
        department: data.department,
        responsibilities: data.key_responsibilities || ['Responsibility 1', 'Responsibility 2'],
        requirements: data.requirements || ['Requirement 1', 'Requirement 2'],
        experience: `${data.experience_years || 3}+ years`,
      },
    };
  }

  async postJob(requisitionId: string, channels: string[]): Promise<any> {
    return {
      success: true,
      requisitionId,
      channels,
      postedAt: new Date().toISOString(),
      message: `Job posted to ${channels.join(', ')}`,
    };
  }

  async captureCandidate(data: any): Promise<any> {
    const canId = `CAN${String(CANDIDATES.length + 1).padStart(3, '0')}`;
    const candidate = {
      id: canId,
      ...data,
      stage: 'new',
      createdAt: new Date().toISOString(),
    };
    CANDIDATES.push(candidate);
    await getDatabaseService().captureCandidateInfo(data);
    return {
      success: true,
      candidateId: canId,
      message: 'Candidate information captured',
    };
  }

  async scheduleInterview(data: any): Promise<any> {
    await getDatabaseService().scheduleInterview(data);
    return {
      success: true,
      candidateId: data.candidate_id,
      interviewType: data.interview_type,
      proposedDates: data.proposed_dates,
      interviewers: data.interviewers || ['TBD'],
      message: 'Interview invitation sent to candidate',
    };
  }

  async generateOfferLetter(data: any): Promise<any> {
    return {
      success: true,
      candidateId: data.candidate_id,
      baseSalary: data.base_salary,
      employmentType: data.employment_type || 'full_time',
      startDate: data.start_date,
      probationMonths: data.probation_months || 3,
      message: 'Offer letter generated and ready for review',
    };
  }

  // Performance
  async setPerformanceGoals(employeeId: string, period: string, goals: any[]): Promise<any> {
    return {
      success: true,
      employeeId,
      period,
      goalsCount: goals.length,
      message: 'Performance goals set successfully',
    };
  }

  async conductPerformanceReview(data: any): Promise<any> {
    return {
      success: true,
      employeeId: data.employee_id,
      reviewPeriod: data.review_period,
      rating: data.overall_rating,
      message: 'Performance review recorded',
    };
  }

  async getPerformanceHistory(employeeId: string, years: number = 3): Promise<any> {
    return {
      success: true,
      employeeId,
      history: [
        { year: '2024', rating: 'meets', goalsAchieved: '85%' },
        { year: '2023', rating: 'exceeds', goalsAchieved: '95%' },
      ],
    };
  }

  // Analytics
  async getHRDashboard(asOfDate: string, metrics?: string[]): Promise<any> {
    return {
      success: true,
      asOfDate,
      headcount: {
        total: 25,
        active: 24,
        onLeave: 1,
      },
      demographics: {
        byDepartment: { Engineering: 10, Sales: 5, Marketing: 3, HR: 2, Finance: 3, Operations: 2 },
        byTenure: { '<1year': 5, '1-3years': 12, '3-5years': 5, '>5years': 3 },
      },
      keyMetrics: {
        attritionRate: '8%',
        openPositions: 3,
        avgTimeToHire: '35 days',
        engagementScore: '4.2/5',
      },
    };
  }

  async getAttritionAnalysis(periodStart: string, periodEnd: string, byDepartment?: boolean, byTenure?: boolean): Promise<any> {
    return {
      success: true,
      period: `${periodStart} to ${periodEnd}`,
      attritionRate: '8%',
      voluntary: 2,
      involuntary: 0,
      byReason: {
        betterOpportunity: 1,
        relocation: 1,
      },
    };
  }

  async getRecruitmentMetrics(periodStart: string, periodEnd: string, byPosition?: boolean): Promise<any> {
    return {
      success: true,
      period: `${periodStart} to ${periodEnd}`,
      totalApplicants: 150,
      shortlisted: 30,
      interviews: 15,
      offers: 5,
      accepted: 3,
      timeToHire: '35 days',
      offerAcceptanceRate: '60%',
    };
  }

  // Policies
  async getHRPolicy(policyName: string, version?: string): Promise<any> {
    const policies: Record<string, any> = {
      'leave': {
        name: 'Leave Policy',
        version: version || '2024.1',
        content: 'Annual leave: 14 days for first 3 years, increasing to 18 days after 3 years...',
      },
      'remote_work': {
        name: 'Remote Work Policy',
        version: version || '2024.1',
        content: 'Employees may work remotely up to 3 days per week with manager approval...',
      },
    };
    return {
      success: true,
      policy: policies[policyName] || { name: policyName, content: 'Policy content not available' },
    };
  }

  async acknowledgePolicy(employeeId: string, policyName: string, version?: string): Promise<any> {
    return {
      success: true,
      employeeId,
      policy: policyName,
      version: version || '2024.1',
      acknowledgedAt: new Date().toISOString(),
    };
  }

  // Tickets
  async createHRTicket(data: any): Promise<any> {
    const ticketId = uuidv4();
    await getDatabaseService().createTask({
      title: `HR Ticket: ${data.category || 'General'}`,
      department: 'hr',
      description: data.description,
      priority: data.priority || 'medium',
      ...data,
    });
    return {
      success: true,
      ticketId,
      category: data.category,
      priority: data.priority || 'medium',
      status: 'open',
      message: 'HR ticket created successfully',
    };
  }

  async getTicketStatus(ticketId: string): Promise<any> {
    return {
      success: true,
      ticketId,
      status: 'in_progress',
      lastUpdated: new Date().toISOString(),
      assignedTo: 'HR Team',
    };
  }

  // Helper methods
  private calculateDays(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }
}

// Singleton instance
let hrService: HRService | null = null;

export function getHRService(): HRService {
  if (!hrService) {
    hrService = new HRService();
  }
  return hrService;
}
