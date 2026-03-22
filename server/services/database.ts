import { v4 as uuidv4 } from 'uuid';

// Mock database for demo purposes
// In production, replace with Supabase/Airtable integration

export interface CallLog {
  id: string;
  callSid: string;
  from: string;
  to: string;
  department: string;
  status: 'incoming' | 'active' | 'completed' | 'failed' | 'transferred';
  startTime: Date;
  endTime?: Date;
  duration?: number;
  transcript: Array<{ speaker: string; text: string; timestamp: Date }>;
  language: string;
  actions: any[];
  notes?: string;
}

export interface Ticket {
  id: string;
  title: string;
  department: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed';
  createdAt: Date;
  updatedAt: Date;
  assignedTo?: string;
  customerEmail?: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  industry?: string;
  interest?: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
  createdAt: Date;
  updatedAt: Date;
}

export class DatabaseService {
  private callLogs: Map<string, CallLog> = new Map();
  private tickets: Map<string, Ticket> = new Map();
  private leads: Map<string, Lead> = new Map();
  private invoices: Map<string, any> = new Map();
  private employees: Map<string, any> = new Map();
  private messages: Map<string, any> = new Map();

  // Call Log Operations
  async createCallLog(data: Partial<CallLog>): Promise<CallLog> {
    const id = uuidv4();
    const callLog: CallLog = {
      id,
      callSid: data.callSid || '',
      from: data.from || '',
      to: data.to || '',
      department: data.department || 'reception',
      status: data.status || 'incoming',
      startTime: new Date(),
      transcript: data.transcript || [],
      language: data.language || 'en',
      actions: data.actions || [],
      ...data,
    };
    this.callLogs.set(id, callLog);
    return callLog;
  }

  async updateCallLog(id: string, data: Partial<CallLog>): Promise<CallLog | null> {
    const existing = this.callLogs.get(id);
    if (!existing) return null;
    
    const updated = { ...existing, ...data, updatedAt: new Date() };
    this.callLogs.set(id, updated);
    return updated;
  }

  async getCallLogBySid(callSid: string): Promise<CallLog | undefined> {
    return Array.from(this.callLogs.values()).find(log => log.callSid === callSid);
  }

  async getCallLogs(limit: number = 100, offset: number = 0): Promise<CallLog[]> {
    const logs = Array.from(this.callLogs.values())
      .sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
    return logs.slice(offset, offset + limit);
  }

  async getActiveCalls(): Promise<CallLog[]> {
    return Array.from(this.callLogs.values())
      .filter(log => log.status === 'active' || log.status === 'incoming')
      .sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
  }

  // Ticket Operations
  async createTicket(data: Partial<Ticket>): Promise<Ticket> {
    const id = uuidv4();
    const ticket: Ticket = {
      id,
      title: data.title || '',
      department: data.department || 'general',
      description: data.description || '',
      priority: data.priority || 'medium',
      status: 'open',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data,
    };
    this.tickets.set(id, ticket);
    return ticket;
  }

  async getTickets(department?: string): Promise<Ticket[]> {
    const tickets = Array.from(this.tickets.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    if (department) {
      return tickets.filter(t => t.department === department);
    }
    return tickets;
  }

  async updateTicket(id: string, data: Partial<Ticket>): Promise<Ticket | null> {
    const existing = this.tickets.get(id);
    if (!existing) return null;
    
    const updated = { ...existing, ...data, updatedAt: new Date() };
    this.tickets.set(id, updated);
    return updated;
  }

  // Lead Operations
  async createLead(data: Partial<Lead>): Promise<Lead> {
    const id = uuidv4();
    const lead: Lead = {
      id,
      name: data.name || '',
      email: data.email || '',
      status: 'new',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data,
    };
    this.leads.set(id, lead);
    return lead;
  }

  async updateLead(id: string, data: Partial<Lead>): Promise<Lead | null> {
    const existing = this.leads.get(id);
    if (!existing) return null;
    
    const updated = { ...existing, ...data, updatedAt: new Date() };
    this.leads.set(id, updated);
    return updated;
  }

  async getLeads(): Promise<Lead[]> {
    return Array.from(this.leads.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Finance Operations
  async createInvoice(data: any): Promise<any> {
    const id = uuidv4();
    const invoice = {
      id,
      invoice_number: `INV-${Date.now()}`,
      status: 'draft',
      created_at: new Date(),
      ...data,
    };
    this.invoices.set(id, invoice);
    return invoice;
  }

  async updateInvoice(id: string, data: any): Promise<any | null> {
    const existing = this.invoices.get(id);
    if (!existing) return null;
    
    const updated = { ...existing, ...data, updated_at: new Date() };
    this.invoices.set(id, updated);
    return updated;
  }

  async getOutstandingInvoices(customer?: string, daysOverdue?: number): Promise<any[]> {
    const invoices = Array.from(this.invoices.values())
      .filter(inv => inv.status !== 'paid');
    
    if (customer) {
      return invoices.filter(inv => inv.customer === customer);
    }
    return invoices;
  }

  async recordPayment(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'recorded',
      recorded_at: new Date(),
      ...data,
    };
  }

  async createBill(data: any): Promise<any> {
    return {
      id: uuidv4(),
      bill_number: `BILL-${Date.now()}`,
      status: 'recorded',
      created_at: new Date(),
      ...data,
    };
  }

  async recordExpense(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'recorded',
      created_at: new Date(),
      ...data,
    };
  }

  async getBankTransactions(startDate?: string, endDate?: string): Promise<any[]> {
    return [
      { id: '1', date: '2024-01-15', description: 'Customer Payment', amount: 5000, type: 'credit' },
      { id: '2', date: '2024-01-14', description: 'Vendor Payment', amount: -2500, type: 'debit' },
    ];
  }

  async reconcileTransaction(transactionId: string, documentId: string): Promise<any> {
    return {
      status: 'success',
      transaction_id: transactionId,
      reconciled_with: documentId,
      reconciled_at: new Date(),
    };
  }

  async generateGSTReport(quarter: string, year: number): Promise<any> {
    return {
      quarter,
      year,
      total_sales: 150000,
      total_purchases: 75000,
      gst_collected: 10500,
      gst_paid: 5250,
      net_gst: 5250,
      status: 'draft',
      generated_at: new Date(),
    };
  }

  async sendPaymentReminder(invoiceId: string, method: string): Promise<any> {
    return {
      status: 'sent',
      invoice_id: invoiceId,
      method,
      sent_at: new Date(),
    };
  }

  // HR Operations
  async getLeaveBalance(employeeId: string, leaveType?: string): Promise<any> {
    return {
      employee_id: employeeId,
      annual_leave: { total: 21, used: 8, remaining: 13 },
      medical_leave: { total: 14, used: 2, remaining: 12 },
      childcare_leave: { total: 6, used: 0, remaining: 6 },
    };
  }

  async applyLeave(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'pending_approval',
      applied_at: new Date(),
      ...data,
    };
  }

  async getPayslip(employeeId: string, month?: string): Promise<any> {
    return {
      employee_id: employeeId,
      month: month || '2024-01',
      basic_salary: 5000,
      allowances: 500,
      cpf_employee: 1000,
      cpf_employer: 850,
      net_pay: 4500,
    };
  }

  async getHRPolicy(policyName: string): Promise<any> {
    const policies: Record<string, string> = {
      'working hours': 'Standard working hours are 9 AM to 6 PM, Monday to Friday.',
      'wfh': 'WFH policy allows up to 2 days per week with manager approval.',
      'leave': 'Annual leave: 21 days, Medical leave: 14 days, Childcare leave: 6 days.',
      'code of conduct': 'All employees are expected to maintain professionalism and integrity.',
    };
    return {
      policy: policyName,
      content: policies[policyName.toLowerCase()] || 'Policy not found.',
    };
  }

  async scheduleInterview(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'scheduled',
      scheduled_at: new Date(),
      ...data,
    };
  }

  async captureCandidateInfo(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'captured',
      captured_at: new Date(),
      ...data,
    };
  }

  async verifyEmployee(employeeId: string, code?: string): Promise<any> {
    return {
      verified: true,
      employee_id: employeeId,
    };
  }

  async getJobDescription(position: string): Promise<any> {
    return {
      position,
      description: `Job description for ${position} position at AI Algo.`,
      link: `https://aialgo.com.sg/careers/${position.toLowerCase().replace(/\s+/g, '-')}`,
    };
  }

  async submitReimbursement(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'submitted',
      submitted_at: new Date(),
      ...data,
    };
  }

  // Sales Operations
  async qualifyLead(leadId: string, data: any): Promise<any> {
    return {
      lead_id: leadId,
      qualified: true,
      qualified_at: new Date(),
      ...data,
    };
  }

  async bookMeeting(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'booked',
      booked_at: new Date(),
      ...data,
    };
  }

  async createSupportTicket(data: any): Promise<Ticket> {
    return this.createTicket({
      title: data.subject,
      description: data.description,
      department: 'support',
      priority: data.priority || 'medium',
      customerEmail: data.customer_email,
    });
  }

  async updateTicketStatus(ticketId: string, status: string, comment?: string): Promise<any> {
    await this.updateTicket(ticketId, { status: status as any });
    return {
      ticket_id: ticketId,
      status,
      comment,
      updated_at: new Date(),
    };
  }

  async getPricing(product: string, tier?: string): Promise<any> {
    const pricing: Record<string, any> = {
      'AI Receptionist': {
        starter: { price: 299, features: ['1 phone number', '100 calls/month', 'Basic reporting'] },
        professional: { price: 599, features: ['3 phone numbers', '500 calls/month', 'Advanced analytics'] },
        enterprise: { price: 1299, features: ['Unlimited numbers', 'Unlimited calls', 'Custom integrations'] },
      },
      'AI Note Taker': {
        starter: { price: 199, features: ['50 meetings/month', 'Basic summaries'] },
        professional: { price: 399, features: ['200 meetings/month', 'Action items extraction'] },
        enterprise: { price: 799, features: ['Unlimited meetings', 'Custom workflows'] },
      },
      'EchoGate': {
        starter: { price: 499, features: ['1 location', 'Basic access control'] },
        professional: { price: 999, features: ['5 locations', 'Advanced analytics'] },
        enterprise: { price: 2499, features: ['Unlimited locations', 'Full customization'] },
      },
    };
    return pricing[product] || { message: 'Please contact sales for custom pricing.' };
  }

  async escalateCritical(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'escalated',
      escalated_at: new Date(),
      on_call_notified: true,
      ...data,
    };
  }

  async getProductFeatures(product: string): Promise<any> {
    const features: Record<string, string[]> = {
      'AI Receptionist': ['24/7 call answering', 'Multilingual support', 'Call routing', 'Appointment booking', 'Message taking'],
      'AI Note Taker': ['Meeting transcription', 'Action item extraction', 'Summary generation', 'Integration with calendars'],
      'EchoGate': ['Access control', 'Visitor management', 'Integration with existing systems', 'Real-time notifications'],
      'Dr. Angel': ['Patient scheduling', 'Medical record integration', 'Appointment reminders', 'Prescription management'],
      'AI Lawyer': ['Document review', 'Legal research', 'Contract analysis', 'Compliance checking'],
      'Risk Foundry': ['Risk assessment', 'Compliance monitoring', 'Regulatory reporting', 'Portfolio analytics'],
      'QC Gear': ['Quality control', 'Defect detection', 'Process optimization', 'Reporting dashboards'],
      'OTIF Analytics': ['On-time delivery tracking', 'Supplier performance', 'Predictive analytics', 'Custom reports'],
    };
    return {
      product,
      features: features[product] || ['Contact sales for detailed features.'],
    };
  }

  async logCall(data: any): Promise<any> {
    return {
      id: uuidv4(),
      logged_at: new Date(),
      ...data,
    };
  }

  // Reception Operations
  async getCompanyInfo(topic: string): Promise<any> {
    const info: Record<string, any> = {
      general: {
        name: 'AI Algo (S) Pte Ltd',
        description: 'Singapore-based AI solutions company specializing in voice AI, automation, and enterprise AI systems.',
        founded: '2021',
        location: 'Singapore',
      },
      products: {
        list: ['AI Receptionist', 'AI Note Taker', 'EchoGate', 'Dr. Angel', 'AI Lawyer', 'Risk Foundry', 'QC Gear', 'OTIF Analytics'],
      },
      location: {
        address: '1 Raffles Place, #44-01, Singapore 048616',
        phone: '+65 6123 4567',
        email: 'hello@aialgo.com.sg',
      },
      contact: {
        sales: 'sales@aialgo.com.sg',
        support: 'support@aialgo.com.sg',
        general: 'hello@aialgo.com.sg',
      },
    };
    return info[topic] || info.general;
  }

  async getProductInfo(productName: string): Promise<any> {
    return this.getProductFeatures(productName);
  }

  async getDepartmentContact(department: string): Promise<any> {
    const contacts: Record<string, any> = {
      sales: { email: 'sales@aialgo.com.sg', phone: '+65 6123 4568', hours: '9 AM - 6 PM SGT' },
      support: { email: 'support@aialgo.com.sg', phone: '+65 6123 4569', hours: '24/7' },
      finance: { email: 'finance@aialgo.com.sg', phone: '+65 6123 4570', hours: '9 AM - 6 PM SGT' },
      hr: { email: 'hr@aialgo.com.sg', phone: '+65 6123 4571', hours: '9 AM - 6 PM SGT' },
      general: { email: 'hello@aialgo.com.sg', phone: '+65 6123 4567', hours: '9 AM - 6 PM SGT' },
    };
    return contacts[department] || contacts.general;
  }

  async createReceptionMessage(data: any): Promise<any> {
    const id = uuidv4();
    this.messages.set(id, {
      id,
      created_at: new Date(),
      ...data,
    });
    return {
      id,
      status: 'recorded',
      message: 'Your message has been recorded. We will get back to you soon.',
    };
  }

  async createReceptionLog(data: any): Promise<any> {
    return {
      id: uuidv4(),
      logged_at: new Date(),
      ...data,
    };
  }

  // Task Operations
  async createTask(data: any): Promise<any> {
    return {
      id: uuidv4(),
      status: 'created',
      created_at: new Date(),
      ...data,
    };
  }

  // Stats
  async getStats(): Promise<any> {
    const calls = Array.from(this.callLogs.values());
    const tickets = Array.from(this.tickets.values());
    const leads = Array.from(this.leads.values());

    return {
      totalCalls: calls.length,
      activeCalls: calls.filter(c => c.status === 'active').length,
      totalTickets: tickets.length,
      openTickets: tickets.filter(t => t.status === 'open').length,
      totalLeads: leads.length,
      newLeads: leads.filter(l => l.status === 'new').length,
      callsToday: calls.filter(c => c.startTime.toDateString() === new Date().toDateString()).length,
    };
  }
}
