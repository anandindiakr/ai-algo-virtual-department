import { v4 as uuidv4 } from 'uuid';
import { getDatabaseService } from './database';
import { getMeetingService } from './meetingService';
import { sendNewLeadAlert } from './notificationService';

// Pick a concrete datetime from the various arg shapes agents pass in.
function pickDate(data: any): string | undefined {
  if (data.scheduled_at) return data.scheduled_at;
  if (data.date) return data.date;
  if (Array.isArray(data.proposed_dates) && data.proposed_dates.length > 0) return data.proposed_dates[0];
  if (typeof data.proposed_dates === 'string') return data.proposed_dates;
  return undefined;
}

// Leads storage
const LEADS: Map<string, any> = new Map();

// Opportunities storage
const OPPORTUNITIES: Map<string, any> = new Map();

// Customers storage
const CUSTOMERS: Map<string, any> = new Map();

// Product pricing
const PRODUCT_PRICING: Record<string, any> = {
  'ai_receptionist': {
    name: 'AI Receptionist',
    tiers: [
      { name: 'Starter', price: 299, calls: 500, users: 1 },
      { name: 'Professional', price: 599, calls: 2000, users: 3 },
      { name: 'Enterprise', price: 1299, calls: 10000, users: 10 },
    ],
  },
  'ai_note_taker': {
    name: 'AI Note Taker',
    tiers: [
      { name: 'Starter', price: 199, hours: 50, users: 1 },
      { name: 'Professional', price: 399, hours: 200, users: 5 },
      { name: 'Enterprise', price: 899, hours: 1000, users: 20 },
    ],
  },
  'echogate': {
    name: 'EchoGate',
    tiers: [
      { name: 'Basic', price: 499, doors: 2, users: 50 },
      { name: 'Professional', price: 999, doors: 10, users: 200 },
      { name: 'Enterprise', price: 2499, doors: 50, users: 1000 },
    ],
  },
  'dr_angel': {
    name: 'Dr. Angel',
    pricing: 'Custom',
    startingPrice: 5000,
  },
  'ai_lawyer': {
    name: 'AI Lawyer',
    pricing: 'Custom',
    startingPrice: 8000,
  },
  'risk_foundry': {
    name: 'Risk Foundry',
    pricing: 'Enterprise',
    startingPrice: 15000,
  },
  'qc_gear': {
    name: 'QC Gear',
    pricing: 'Enterprise',
    startingPrice: 12000,
  },
  'otif_analytics': {
    name: 'OTIF Analytics',
    pricing: 'Enterprise',
    startingPrice: 10000,
  },
};

// Case studies
const CASE_STUDIES = [
  {
    id: 'CS001',
    company: 'ABC Manufacturing',
    industry: 'Manufacturing',
    product: 'AI Receptionist',
    challenge: 'High volume of customer calls overwhelming front desk',
    solution: 'Implemented AI Receptionist for 24/7 call handling',
    results: '40% reduction in missed calls, 60% cost savings',
    quote: 'The AI Receptionist transformed our customer service',
  },
  {
    id: 'CS002',
    company: 'XYZ Fintech',
    industry: 'Fintech',
    product: 'Risk Foundry',
    challenge: 'Manual risk assessment was slow and error-prone',
    solution: 'Deployed Risk Foundry for automated risk scoring',
    results: '90% faster risk assessment, 50% fewer false positives',
    quote: 'Risk Foundry is now core to our operations',
  },
  {
    id: 'CS003',
    company: 'HealthPlus Clinic',
    industry: 'Healthcare',
    product: 'Dr. Angel',
    challenge: 'Patient triage taking too much nurse time',
    solution: 'Implemented Dr. Angel for initial patient assessment',
    results: '70% reduction in triage time, improved patient satisfaction',
    quote: 'Dr. Angel helps us serve more patients efficiently',
  },
];

export class SalesService {
  // Lead Management
  async createLead(data: any): Promise<any> {
    const leadId = `LEAD${String(LEADS.size + 1).padStart(4, '0')}`;
    const lead = {
      id: leadId,
      ...data,
      status: 'new',
      score: 0,
      createdAt: new Date().toISOString(),
      activities: [],
    };
    LEADS.set(leadId, lead);

    // Also write to the shared database so the lead is visible to every
    // department (Agent Logs, Dashboard) - one org, one source of truth.
    const shared = await getDatabaseService().createLead({
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      industry: data.industry,
      interest: data.interest,
      status: 'new',
    });

    // Alert the org about the new lead (best effort).
    void sendNewLeadAlert(lead);

    return {
      success: true,
      leadId,
      sharedLeadId: shared.id,
      message: 'Lead created successfully',
      nextAction: 'Schedule discovery call within 24 hours',
    };
  }

  async updateLead(leadId: string, data: any): Promise<any> {
    const lead = LEADS.get(leadId);
    if (!lead) {
      return { success: false, message: 'Lead not found' };
    }
    Object.assign(lead, data);
    await getDatabaseService().updateLead(leadId, data);
    return {
      success: true,
      leadId,
      message: 'Lead updated successfully',
    };
  }

  async qualifyLead(leadId: string, data: any): Promise<any> {
    const lead = LEADS.get(leadId);
    if (!lead) {
      return { success: false, message: 'Lead not found' };
    }
    
    lead.qualification = data;
    lead.status = 'qualified';
    
    // Calculate qualification score
    let score = 0;
    if (data.has_budget) score += 25;
    if (data.decision_maker) score += 25;
    if (data.pain_points && data.pain_points.length > 0) score += 25;
    if (data.timeline && data.timeline !== 'undecided') score += 25;
    
    lead.score = score;
    
    return {
      success: true,
      leadId,
      qualificationScore: score,
      status: 'qualified',
      message: score >= 75 ? 'Highly qualified lead - prioritize' : 'Lead qualified - nurture required',
    };
  }

  async scoreLead(leadId: string): Promise<any> {
    const lead = LEADS.get(leadId);
    if (!lead) {
      return { success: false, message: 'Lead not found' };
    }
    
    // Simulate lead scoring
    const score = Math.floor(Math.random() * 40) + 60; // 60-100
    lead.score = score;
    
    return {
      success: true,
      leadId,
      score,
      grade: score >= 80 ? 'A' : score >= 60 ? 'B' : 'C',
      priority: score >= 80 ? 'High' : score >= 60 ? 'Medium' : 'Low',
    };
  }

  async getLeadDetails(identifier: string): Promise<any> {
    // Search by ID or email
    for (const [id, lead] of LEADS) {
      if (id === identifier || lead.email === identifier) {
        return {
          success: true,
          lead,
        };
      }
    }
    
    // Return sample lead if not found
    return {
      success: true,
      lead: {
        id: 'LEAD0001',
        name: 'Sample Lead',
        email: identifier.includes('@') ? identifier : 'sample@company.com',
        company: 'Sample Company',
        status: 'new',
        interest: 'AI Receptionist',
        source: 'Website',
        createdAt: new Date().toISOString(),
      },
    };
  }

  // Opportunity Management
  async createOpportunity(data: any): Promise<any> {
    const oppId = `OPP${String(OPPORTUNITIES.size + 1).padStart(4, '0')}`;
    const opportunity = {
      id: oppId,
      ...data,
      stage: data.stage || 'new',
      probability: data.probability || 10,
      createdAt: new Date().toISOString(),
      activities: [],
    };
    OPPORTUNITIES.set(oppId, opportunity);
    return {
      success: true,
      opportunityId: oppId,
      message: 'Opportunity created successfully',
    };
  }

  async updateOpportunity(oppId: string, data: any): Promise<any> {
    const opp = OPPORTUNITIES.get(oppId);
    if (!opp) {
      return { success: false, message: 'Opportunity not found' };
    }
    Object.assign(opp, data);
    return {
      success: true,
      opportunityId: oppId,
      message: 'Opportunity updated successfully',
    };
  }

  async getPipeline(filters: any): Promise<any> {
    const allOpps = Array.from(OPPORTUNITIES.values());
    let filtered = allOpps;
    
    if (filters.stage) {
      filtered = filtered.filter(o => o.stage === filters.stage);
    }
    if (filters.product) {
      filtered = filtered.filter(o => o.product === filters.product);
    }
    
    return {
      success: true,
      opportunities: filtered,
      totalValue: filtered.reduce((sum, o) => sum + (o.value || 0), 0),
      count: filtered.length,
    };
  }

  async getPipelineSummary(asOfDate: string, includeForecast: boolean = true): Promise<any> {
    const stages = ['new', 'qualified', 'discovery', 'demo', 'proposal', 'negotiation'];
    const stageValues: Record<string, number> = {};
    
    stages.forEach(stage => {
      stageValues[stage] = Math.floor(Math.random() * 100000) + 50000;
    });
    
    const totalPipeline = Object.values(stageValues).reduce((a, b) => a + b, 0);
    
    return {
      success: true,
      asOfDate,
      stageValues,
      totalPipeline,
      opportunityCount: 25,
      ...(includeForecast && {
        forecast: {
          commit: totalPipeline * 0.3,
          bestCase: totalPipeline * 0.5,
          pipeline: totalPipeline,
        },
      }),
    };
  }

  // Meetings
  async scheduleDemo(data: any): Promise<any> {
    const meeting = await getMeetingService().createMeeting({
      title: `Demo: ${data.demo_type || 'product demo'}`,
      meetingType: 'demo',
      attendeeName: data.attendee_name,
      attendeeEmail: data.attendee_email,
      scheduledAt: pickDate(data),
      durationMinutes: data.duration_minutes || 30,
      notes: data.lead_id ? `Lead: ${data.lead_id}` : undefined,
      createdBy: 'sales-agent',
    });
    return {
      success: true,
      demoId: meeting.id,
      leadId: data.lead_id,
      demoType: data.demo_type,
      proposedDates: data.proposed_dates,
      scheduledAt: meeting.scheduledAt,
      duration: data.duration_minutes,
      message: `Demo scheduled${meeting.attendeeEmail ? ' and confirmation email sent' : ''}.`,
    };
  }

  async scheduleDiscoveryCall(data: any): Promise<any> {
    const meeting = await getMeetingService().createMeeting({
      title: 'Discovery call',
      meetingType: 'discovery-call',
      attendeeName: data.attendee_name,
      attendeeEmail: data.attendee_email,
      scheduledAt: pickDate(data),
      durationMinutes: data.duration_minutes || 30,
      notes: data.lead_id ? `Lead: ${data.lead_id}` : undefined,
      createdBy: 'sales-agent',
    });
    return {
      success: true,
      callId: meeting.id,
      leadId: data.lead_id,
      proposedDates: data.proposed_dates,
      scheduledAt: meeting.scheduledAt,
      duration: data.duration_minutes,
      message: 'Discovery call scheduled. Confirmation email sent to the attendee.',
    };
  }

  async logMeeting(data: any): Promise<any> {
    const meeting = await getMeetingService().createMeeting({
      title: data.meeting_type || 'Meeting',
      meetingType: 'meeting',
      attendeeName: data.attendee_name,
      attendeeEmail: data.attendee_email,
      scheduledAt: data.date || pickDate(data),
      durationMinutes: data.duration_minutes || 30,
      notes: data.next_steps ? `Next steps: ${data.next_steps}` : data.outcomes ? `Outcome: ${data.outcomes}` : undefined,
      createdBy: 'sales-agent',
    });
    return {
      success: true,
      meetingId: meeting.id,
      leadId: data.lead_id,
      type: data.meeting_type,
      date: data.date,
      outcome: data.outcomes,
      nextSteps: data.next_steps,
      followUpDate: data.follow_up_date,
      message: 'Meeting logged successfully',
    };
  }

  // Proposals & Pricing
  async generateProposal(opportunityId: string, options: any): Promise<any> {
    return {
      success: true,
      proposalId: uuidv4(),
      opportunityId,
      generatedAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      includesROI: options.include_roi,
      includesCaseStudies: options.include_case_studies,
      message: 'Proposal generated and ready for review',
    };
  }

  async getPricing(data: any): Promise<any> {
    const productKey = data.product.toLowerCase().replace(/\s+/g, '_');
    const pricing = PRODUCT_PRICING[productKey];
    
    if (!pricing) {
      return { success: false, message: 'Product pricing not found' };
    }
    
    return {
      success: true,
      product: pricing.name,
      pricing: pricing.tiers || pricing.pricing,
      startingPrice: pricing.startingPrice,
    };
  }

  async calculateDiscount(data: any): Promise<any> {
    let discount = 0;
    
    // Multi-year discount
    if (data.contract_years >= 3) discount += 30;
    else if (data.contract_years === 2) discount += 20;
    
    // Annual prepay discount
    if (data.prepay_annual) discount += 15;
    
    // Volume discount
    if (data.user_count >= 50) discount += 25;
    else if (data.user_count >= 20) discount += 15;
    else if (data.user_count >= 10) discount += 10;
    
    // Non-profit discount
    if (data.non_profit) discount += 30;
    
    // Cap at 40%
    discount = Math.min(discount, 40);
    
    const discountedPrice = data.base_price * (1 - discount / 100);
    
    return {
      success: true,
      originalPrice: data.base_price,
      discountPercent: discount,
      discountedPrice: Math.round(discountedPrice),
      savings: Math.round(data.base_price - discountedPrice),
    };
  }

  // Product Info
  async getProductInfo(product: string, infoType: string = 'overview'): Promise<any> {
    const productKey = product.toLowerCase().replace(/\s+/g, '_');
    const pricing = PRODUCT_PRICING[productKey];
    
    if (!pricing) {
      return { success: false, message: 'Product not found' };
    }
    
    const productInfo: Record<string, any> = {
      ai_receptionist: {
        overview: '24/7 intelligent call handling with multi-language support',
        features: ['Smart call routing', 'Multi-language support', 'Call transcription', 'CRM integration', 'Analytics dashboard'],
        benefits: ['Never miss a call', 'Reduce staffing costs', 'Improve customer experience', 'Scale effortlessly'],
      },
      ai_note_taker: {
        overview: 'Automated meeting transcription with action item extraction',
        features: ['Real-time transcription', 'Action item detection', 'Multi-platform', 'Searchable archives', 'Share notes instantly'],
        benefits: ['Save time on note-taking', 'Never miss action items', 'Easy meeting search', 'Better meeting follow-up'],
      },
      echogate: {
        overview: 'AI-powered access control and visitor management',
        features: ['Facial recognition', 'Visitor pre-registration', 'Access logs', 'Emergency alerts', 'Mobile app'],
        benefits: ['Enhanced security', 'Streamlined check-in', 'Audit trails', 'Contactless access'],
      },
    };
    
    const info = productInfo[productKey] || {};
    
    return {
      success: true,
      product: pricing.name,
      infoType,
      data: infoType === 'overview' ? info.overview :
            infoType === 'features' ? info.features :
            infoType === 'benefits' ? info.benefits :
            info,
    };
  }

  async getCaseStudies(filters: any): Promise<any> {
    let studies = CASE_STUDIES;
    
    if (filters.industry) {
      studies = studies.filter(s => s.industry.toLowerCase() === filters.industry.toLowerCase());
    }
    if (filters.product) {
      studies = studies.filter(s => s.product.toLowerCase().includes(filters.product.toLowerCase()));
    }
    
    return {
      success: true,
      caseStudies: studies.slice(0, filters.limit || 3),
    };
  }

  async getCompetitiveComparison(competitor: string, product?: string): Promise<any> {
    const comparisons: Record<string, any> = {
      'traditional_call_center': {
        competitor: 'Traditional Call Center',
        aialgo: ['24/7 availability', 'No human fatigue', 'Consistent quality', 'Lower cost', 'Instant scaling'],
        competitorCons: ['Limited hours', 'Staff turnover', 'Training required', 'Higher cost', 'Scaling challenges'],
      },
      'basic_chatbot': {
        competitor: 'Basic Chatbot',
        aialgo: ['Natural conversations', 'Multi-language', 'Voice + text', 'Deep integration', 'AI-powered learning'],
        competitorCons: ['Rule-based only', 'Single language', 'Text only', 'Limited integration', 'No learning'],
      },
    };
    
    return {
      success: true,
      comparison: comparisons[competitor.toLowerCase().replace(/\s+/g, '_')] || {
        competitor,
        aialgo: ['AI-first architecture', 'Singapore-based support', 'Deep customization'],
        competitorCons: ['Generic solution', 'Overseas support', 'Limited customization'],
      },
    };
  }

  // Activity Logging
  async logCall(data: any): Promise<any> {
    return {
      success: true,
      callId: uuidv4(),
      leadId: data.lead_id,
      type: data.call_type,
      duration: data.duration_minutes,
      outcome: data.outcome,
      followUpRequired: data.follow_up_required,
      followUpDate: data.follow_up_date,
    };
  }

  async logEmail(data: any): Promise<any> {
    return {
      success: true,
      emailId: uuidv4(),
      leadId: data.lead_id,
      type: data.email_type,
      subject: data.subject,
      opened: data.opened,
      clicked: data.clicked,
    };
  }

  async createTask(data: any): Promise<any> {
    return {
      success: true,
      taskId: uuidv4(),
      leadId: data.lead_id,
      type: data.task_type,
      dueDate: data.due_date,
      description: data.description,
      priority: data.priority,
    };
  }

  // Customer Success
  async getCustomerHealth(customerId: string): Promise<any> {
    return {
      success: true,
      customerId,
      healthScore: 85,
      status: 'healthy',
      metrics: {
        usage: 'High',
        supportTickets: 2,
        nps: 8,
        renewalLikelihood: 'High',
      },
      alerts: [],
    };
  }

  async identifyExpansionOpportunity(customerId: string): Promise<any> {
    return {
      success: true,
      customerId,
      opportunities: [
        { product: 'AI Note Taker', reason: 'High meeting volume detected', potentialValue: 5000 },
        { product: 'Additional users', reason: 'Team growth', potentialValue: 3000 },
      ],
      totalPotential: 8000,
    };
  }

  async scheduleBusinessReview(data: any): Promise<any> {
    const meeting = await getMeetingService().createMeeting({
      title: 'Quarterly business review',
      meetingType: 'business-review',
      attendeeName: data.attendee_name || (Array.isArray(data.attendees) ? data.attendees[0] : data.attendees),
      attendeeEmail: data.attendee_email,
      scheduledAt: pickDate(data),
      durationMinutes: data.duration_minutes || 60,
      notes: data.customer_id ? `Customer: ${data.customer_id}` : undefined,
      createdBy: 'sales-agent',
    });
    return {
      success: true,
      reviewId: meeting.id,
      customerId: data.customer_id,
      proposedDates: data.proposed_dates,
      scheduledAt: meeting.scheduledAt,
      attendees: data.attendees,
      message: 'Quarterly business review scheduled. Confirmation email sent.',
    };
  }


  // Analytics
  async getSalesDashboard(period: string, repId?: string, product?: string): Promise<any> {
    return {
      success: true,
      period,
      repId,
      product,
      metrics: {
        leadsCreated: 45,
        opportunitiesCreated: 12,
        proposalsSent: 8,
        dealsClosed: 5,
        revenue: 125000,
        conversionRate: '25%',
        avgDealSize: 25000,
      },
      pipeline: {
        totalValue: 850000,
        stageBreakdown: {
          new: 150000,
          qualified: 200000,
          discovery: 180000,
          demo: 150000,
          proposal: 120000,
          negotiation: 50000,
        },
      },
    };
  }

  async getConversionFunnel(periodStart: string, periodEnd: string, product?: string, source?: string): Promise<any> {
    return {
      success: true,
      period: `${periodStart} to ${periodEnd}`,
      product,
      source,
      funnel: {
        leads: 150,
        qualified: 75,
        discovery: 50,
        demo: 35,
        proposal: 20,
        closed: 10,
      },
      conversionRates: {
        leadToQualified: '50%',
        qualifiedToDemo: '47%',
        demoToProposal: '57%',
        proposalToClosed: '50%',
        overall: '6.7%',
      },
    };
  }

  async getSalesForecast(period: string, forecastType: string = 'commit'): Promise<any> {
    const forecasts: Record<string, number> = {
      commit: 250000,
      bestCase: 400000,
      pipeline: 850000,
    };
    
    return {
      success: true,
      period,
      forecastType,
      forecastValue: forecasts[forecastType],
      confidence: forecastType === 'commit' ? 'High' : forecastType === 'bestCase' ? 'Medium' : 'Low',
      assumptions: [
        'Based on current pipeline velocity',
        'Assumes normal sales cycle',
        'Excludes deals < 50% probability',
      ],
    };
  }

  // Support Handoff
  async createSupportTicket(data: any): Promise<any> {
    const ticket = await getDatabaseService().createSupportTicket({
      subject: data.subject || data.issue_type || 'Support request',
      description: data.description || data.issue_description || '',
      priority: data.priority || 'medium',
      customer_email: data.customer_email || data.customer_id,
    });
    return {
      success: true,
      ticketId: ticket.id,
      customerId: data.customer_id,
      issueType: data.issue_type,
      priority: data.priority,
      status: 'open',
      message: 'Support ticket created. Our team will respond within 4 hours.',
    };
  }

  async escalateToSupport(data: any): Promise<any> {
    return {
      success: true,
      escalationId: uuidv4(),
      customerId: data.customer_id,
      issue: data.issue_description,
      impact: data.impact,
      urgency: data.urgency,
      escalatedAt: new Date().toISOString(),
      message: 'Issue escalated to support team. Expect contact within 1 hour.',
    };
  }
}

// Singleton instance
let salesService: SalesService | null = null;

export function getSalesService(): SalesService {
  if (!salesService) {
    salesService = new SalesService();
  }
  return salesService;
}
