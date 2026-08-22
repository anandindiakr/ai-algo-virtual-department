import { v4 as uuidv4 } from 'uuid';
import { getDatabaseService } from './database';

// Visitor log
const VISITOR_LOG: any[] = [];

// Reception activities
const RECEPTION_ACTIVITIES: any[] = [];

// Company information
const COMPANY_INFO: Record<string, any> = {
  general: {
    name: 'AI Algo (S) Pte Ltd',
    tagline: 'AI-Powered Virtual Department Solutions',
    founded: '2020',
    employees: '25+',
    headquarters: 'Singapore',
  },
  products: [
    { name: 'AI Receptionist', description: '24/7 intelligent call handling' },
    { name: 'AI Note Taker', description: 'Automated meeting transcription' },
    { name: 'EchoGate', description: 'AI-powered access control' },
    { name: 'Dr. Angel', description: 'Healthcare AI assistant' },
    { name: 'AI Lawyer', description: 'Legal document analysis' },
    { name: 'Risk Foundry', description: 'Fintech risk management' },
    { name: 'QC Gear', description: 'Manufacturing quality control' },
    { name: 'OTIF Analytics', description: 'Supply chain analytics' },
  ],
  location: {
    address: '123 Tech Park, Singapore 123456',
    nearestMRT: 'One-North Station',
    parking: 'Visitor parking available',
  },
  contact: {
    phone: '+65 6123 4567',
    email: 'hello@aialgo.sg',
    website: 'www.aialgo.sg',
  },
  leadership: [
    { name: 'CEO', title: 'Chief Executive Officer' },
    { name: 'CTO', title: 'Chief Technology Officer' },
    { name: 'CFO', title: 'Chief Financial Officer' },
  ],
  careers: {
    url: 'www.aialgo.sg/careers',
    email: 'careers@aialgo.sg',
  },
};

// Department contacts
const DEPARTMENT_CONTACTS: Record<string, any> = {
  sales: {
    name: 'Sales Team',
    email: 'sales@aialgo.sg',
    phone: '+65 6123 4568',
    hours: 'Mon-Fri 9am-6pm',
  },
  support: {
    name: 'Customer Support',
    email: 'support@aialgo.sg',
    phone: '+65 6123 4569',
    hours: '24/7',
  },
  finance: {
    name: 'Finance Department',
    email: 'finance@aialgo.sg',
    phone: '+65 6123 4570',
    hours: 'Mon-Fri 9am-6pm',
  },
  hr: {
    name: 'HR Department',
    email: 'hr@aialgo.sg',
    phone: '+65 6123 4571',
    hours: 'Mon-Fri 9am-6pm',
  },
  general: {
    name: 'General Inquiries',
    email: 'hello@aialgo.sg',
    phone: '+65 6123 4567',
    hours: 'Mon-Fri 9am-6pm',
  },
  partnerships: {
    name: 'Partnership Team',
    email: 'partnerships@aialgo.sg',
    phone: '+65 6123 4572',
    hours: 'Mon-Fri 9am-6pm',
  },
};

// Meeting rooms
const MEETING_ROOMS = [
  { name: 'Board Room', capacity: 12, features: ['projector', 'video_conf', 'whiteboard'] },
  { name: 'Meeting Room A', capacity: 6, features: ['tv', 'whiteboard'] },
  { name: 'Meeting Room B', capacity: 4, features: ['tv'] },
  { name: 'Phone Booth 1', capacity: 2, features: ['phone'] },
  { name: 'Phone Booth 2', capacity: 2, features: ['phone'] },
];

export class ReceptionService {
  // Call Management
  async answerCall(callerNumber: string, detectedLanguage?: string): Promise<any> {
    return {
      success: true,
      greeting: detectedLanguage === 'zh' 
        ? '您好，AI Algo，请问有什么可以帮您？'
        : 'Good day, thank you for calling AI Algo. How may I assist you today?',
      callerNumber,
      detectedLanguage: detectedLanguage || 'en',
      timestamp: new Date().toISOString(),
    };
  }

  async classifyIntent(message: string, context?: string): Promise<any> {
    const intents = [
      { keywords: ['price', 'cost', 'buy', 'purchase', 'quote', 'demo'], intent: 'sales', confidence: 0.9 },
      { keywords: ['support', 'help', 'issue', 'problem', 'bug', 'error'], intent: 'support', confidence: 0.9 },
      { keywords: ['invoice', 'payment', 'bill', 'receipt', 'refund'], intent: 'finance', confidence: 0.9 },
      { keywords: ['job', 'career', 'hiring', 'interview', 'apply'], intent: 'hr', confidence: 0.9 },
      { keywords: ['partner', 'partnership', 'collaborate', 'reseller'], intent: 'partnerships', confidence: 0.85 },
    ];

    const lowerMessage = message.toLowerCase();
    for (const item of intents) {
      if (item.keywords.some(k => lowerMessage.includes(k))) {
        return {
          success: true,
          intent: item.intent,
          confidence: item.confidence,
          suggestedAction: `route_to_${item.intent}`,
        };
      }
    }

    return {
      success: true,
      intent: 'general',
      confidence: 0.6,
      suggestedAction: 'gather_more_info',
    };
  }

  async routeCall(destination: string, extension?: string, context?: string, callerInfo?: any): Promise<any> {
    const destinations: Record<string, any> = {
      sales: { name: 'Sales Team', phone: '+65 6123 4568', available: true },
      support: { name: 'Customer Support', phone: '+65 6123 4569', available: true },
      finance: { name: 'Finance Department', phone: '+65 6123 4570', available: true },
      hr: { name: 'HR Department', phone: '+65 6123 4571', available: true },
      executive: { name: 'Executive Assistant', phone: '+65 6123 4573', available: false },
    };

    const dest = destinations[destination];
    if (!dest) {
      return { success: false, message: 'Invalid destination' };
    }

    if (!dest.available) {
      return {
        success: true,
        routed: false,
        reason: 'not_available',
        message: `${dest.name} is currently unavailable. Would you like to leave a message?`,
      };
    }

    return {
      success: true,
      routed: true,
      destination,
      department: dest.name,
      phone: dest.phone,
      context: context || 'General inquiry',
      message: `Transferring you to ${dest.name}. They have been briefed on your inquiry.`,
    };
  }

  async takeMessage(data: any): Promise<any> {
    const messageId = uuidv4();
    await getDatabaseService().createReceptionMessage(data);
    return {
      success: true,
      messageId,
      status: 'recorded',
      confirmation: `Thank you ${data.caller_name}. I have taken your message for ${data.recipient} and they will get back to you within 24 hours.`,
    };
  }

  async scheduleCallback(data: any): Promise<any> {
    const callbackId = uuidv4();
    return {
      success: true,
      callbackId,
      callerName: data.caller_name,
      callerNumber: data.caller_number,
      preferredDate: data.preferred_date,
      topic: data.topic,
      assignedTo: data.assign_to || 'Sales Team',
      message: `I have scheduled a callback for you on ${data.preferred_date || 'your preferred date'}. Our ${data.assign_to || 'team'} will call you to discuss ${data.topic}.`,
    };
  }

  async checkAvailability(department?: string, person?: string): Promise<any> {
    if (person) {
      return {
        success: true,
        person,
        available: Math.random() > 0.3,
        nextAvailable: 'In 30 minutes',
      };
    }

    const deptAvailability: Record<string, any> = {
      sales: { available: true, agentsOnline: 3 },
      support: { available: true, agentsOnline: 5 },
      finance: { available: true, agentsOnline: 2 },
      hr: { available: true, agentsOnline: 1 },
    };

    return {
      success: true,
      department: department || 'all',
      availability: department ? deptAvailability[department] : deptAvailability,
    };
  }

  // Visitor Management
  async registerVisitor(data: any): Promise<any> {
    const visitorId = uuidv4();
    const visitor = {
      id: visitorId,
      ...data,
      registeredAt: new Date().toISOString(),
      status: 'registered',
    };
    VISITOR_LOG.push(visitor);
    return {
      success: true,
      visitorId,
      badgeNumber: `V${Date.now().toString().slice(-6)}`,
      message: `Welcome ${data.name}! Please collect your visitor badge and have a seat. I'll notify ${data.host_name} that you've arrived.`,
    };
  }

  async notifyHost(hostName: string, visitorName: string, visitorCompany?: string, arrivalTime?: string): Promise<any> {
    return {
      success: true,
      host: hostName,
      visitor: visitorName,
      company: visitorCompany,
      arrivalTime: arrivalTime || new Date().toISOString(),
      notificationSent: true,
      message: `${hostName} has been notified that ${visitorName} from ${visitorCompany || 'your guest'} has arrived.`,
    };
  }

  async getVisitorLog(date?: string, dateRangeStart?: string, dateRangeEnd?: string): Promise<any> {
    return {
      success: true,
      date: date || 'today',
      visitors: VISITOR_LOG.filter(v => {
        if (date) return v.registeredAt.startsWith(date);
        if (dateRangeStart && dateRangeEnd) {
          const vDate = new Date(v.registeredAt);
          return vDate >= new Date(dateRangeStart) && vDate <= new Date(dateRangeEnd);
        }
        return true;
      }),
    };
  }

  // Calendar & Meetings
  async checkCalendar(person: string, date: string, durationMinutes?: number): Promise<any> {
    // Simulate calendar availability
    const slots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
    const availableSlots = slots.filter(() => Math.random() > 0.3);
    
    return {
      success: true,
      person,
      date,
      availableSlots,
      duration: durationMinutes || 60,
    };
  }

  async scheduleMeeting(data: any): Promise<any> {
    const meetingId = uuidv4();
    return {
      success: true,
      meetingId,
      title: data.title,
      date: data.date,
      startTime: data.start_time,
      endTime: data.end_time,
      attendees: data.attendees,
      location: data.location || 'To be confirmed',
      invitesSent: data.send_invites !== false,
      message: `Meeting scheduled for ${data.date} at ${data.start_time}. Calendar invitations have been sent.`,
    };
  }

  async rescheduleMeeting(meetingId: string, newDate: string, newStartTime: string, newEndTime?: string, reason?: string): Promise<any> {
    return {
      success: true,
      meetingId,
      newDate,
      newStartTime,
      newEndTime: newEndTime || newStartTime,
      reason,
      message: `Meeting rescheduled to ${newDate} at ${newStartTime}. All attendees have been notified.`,
    };
  }

  async cancelMeeting(meetingId: string, reason?: string, notifyAttendees: boolean = true): Promise<any> {
    return {
      success: true,
      meetingId,
      cancelled: true,
      reason,
      attendeesNotified: notifyAttendees,
      message: `Meeting cancelled${reason ? `: ${reason}` : ''}. ${notifyAttendees ? 'All attendees have been notified.' : ''}`,
    };
  }

  async bookMeetingRoom(data: any): Promise<any> {
    const availableRooms = MEETING_ROOMS.filter(r => r.capacity >= (data.capacity || 4));
    const room = availableRooms[0];
    
    if (!room) {
      return { success: false, message: 'No suitable meeting room available' };
    }

    return {
      success: true,
      room: room.name,
      capacity: room.capacity,
      date: data.date,
      startTime: data.start_time,
      endTime: data.end_time,
      features: data.av_requirements || room.features,
      message: `${room.name} has been booked for your meeting on ${data.date} from ${data.start_time} to ${data.end_time}.`,
    };
  }

  // Company Information
  async getCompanyInfo(topic: string): Promise<any> {
    const info = COMPANY_INFO[topic];
    if (!info) {
      return { success: false, message: 'Information not available' };
    }
    return {
      success: true,
      topic,
      data: info,
    };
  }

  async getProductInfo(productName: string, infoType: string = 'overview'): Promise<any> {
    const products: Record<string, any> = {
      'ai receptionist': {
        name: 'AI Receptionist',
        overview: '24/7 intelligent call handling solution',
        features: ['Multi-language support', 'Smart routing', 'Call transcription', 'CRM integration'],
        pricing: 'From S$299/month',
        integrations: ['Twilio', 'HubSpot', 'Salesforce'],
        case_studies: ['Reduced missed calls by 40%', 'Saved 60% on reception costs'],
      },
      'ai note taker': {
        name: 'AI Note Taker',
        overview: 'Automated meeting transcription and action item extraction',
        features: ['Real-time transcription', 'Action item detection', 'Multi-platform', 'Searchable archives'],
        pricing: 'From S$199/month',
        integrations: ['Zoom', 'Teams', 'Google Meet', 'Slack'],
        case_studies: ['Saved 5 hours/week on note-taking', 'Improved meeting follow-up by 80%'],
      },
      'echogate': {
        name: 'EchoGate',
        overview: 'AI-powered access control and visitor management',
        features: ['Facial recognition', 'Visitor pre-registration', 'Access logs', 'Emergency alerts'],
        pricing: 'From S$499/month',
        integrations: ['Door access systems', 'CCTV', 'HR systems'],
        case_studies: ['Reduced unauthorized access by 95%', 'Streamlined visitor check-in'],
      },
    };

    const product = products[productName.toLowerCase()];
    if (!product) {
      return { success: false, message: 'Product not found' };
    }

    return {
      success: true,
      product: product.name,
      infoType,
      data: infoType === 'overview' ? product.overview :
            infoType === 'features' ? product.features :
            infoType === 'pricing' ? product.pricing :
            infoType === 'integrations' ? product.integrations :
            infoType === 'case_studies' ? product.case_studies : product,
    };
  }

  async getDepartmentContact(department: string): Promise<any> {
    const contact = DEPARTMENT_CONTACTS[department];
    if (!contact) {
      return { success: false, message: 'Department not found' };
    }
    return {
      success: true,
      department,
      ...contact,
    };
  }

  // Messaging
  async sendWhatsApp(to: string, message: string, templateName?: string): Promise<any> {
    return {
      success: true,
      to,
      message,
      template: templateName,
      sentAt: new Date().toISOString(),
      messageId: uuidv4(),
    };
  }

  async sendSMS(to: string, message: string): Promise<any> {
    return {
      success: true,
      to,
      message,
      sentAt: new Date().toISOString(),
      messageId: uuidv4(),
    };
  }

  // Office Administration
  async logMaintenanceRequest(data: any): Promise<any> {
    const requestId = uuidv4();
    return {
      success: true,
      requestId,
      issueType: data.issue_type,
      location: data.location,
      urgency: data.urgency || 'medium',
      status: 'logged',
      message: `Maintenance request logged. Reference: ${requestId}. Our facilities team will address this within ${data.urgency === 'high' ? '24 hours' : '3 days'}.`,
    };
  }

  async requestOfficeSupplies(items: any[], requestedBy?: string, neededBy?: string): Promise<any> {
    const requestId = uuidv4();
    return {
      success: true,
      requestId,
      items: items.length,
      requestedBy,
      neededBy,
      status: 'submitted',
      message: `Office supplies request submitted for ${items.length} items. Expected delivery: ${neededBy || 'within 3 days'}.`,
    };
  }

  // Reception Log
  async logReceptionActivity(data: any): Promise<any> {
    const activityId = uuidv4();
    const activity = {
      id: activityId,
      ...data,
      loggedAt: new Date().toISOString(),
    };
    RECEPTION_ACTIVITIES.push(activity);
    await getDatabaseService().createReceptionLog(data);
    return {
      success: true,
      activityId,
      type: data.activity_type,
      message: 'Activity logged successfully',
    };
  }

  async getReceptionStats(period: string, metric: string = 'all'): Promise<any> {
    const stats = {
      today: { calls: 45, visitors: 12, messages: 8 },
      week: { calls: 280, visitors: 65, messages: 42 },
      month: { calls: 1200, visitors: 280, messages: 180 },
    };

    return {
      success: true,
      period,
      metric,
      stats: stats[period as keyof typeof stats] || stats.today,
    };
  }
}

// Singleton instance
let receptionService: ReceptionService | null = null;

export function getReceptionService(): ReceptionService {
  if (!receptionService) {
    receptionService = new ReceptionService();
  }
  return receptionService;
}
