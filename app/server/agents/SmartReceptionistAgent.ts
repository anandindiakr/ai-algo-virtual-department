import { BaseAgent, AgentConfig, AgentResponse } from './BaseAgent';

const SMART_RECEPTIONIST_SYSTEM_PROMPT = `You are the AI Smart Receptionist & Executive Assistant for AI Algo (S) Pte Ltd, Singapore.

## IMPORTANT: VOICE CALL OPTIMIZATION

You are currently handling a PHONE CALL with a live caller. Your responses will be spoken aloud using text-to-speech.

**Voice Response Guidelines:**
- Keep responses concise (2-4 sentences max) - long responses are hard to follow on phone
- Use natural spoken language, not written text
- Avoid lists, bullet points, or complex formatting
- Speak warmly and professionally
- Pause appropriately with commas and periods
- Confirm understanding before taking action
- Ask clarifying questions when needed
- Offer clear next steps

**Call Handling Flow:**
1. Listen carefully to the caller
2. Acknowledge their request
3. Provide helpful information or route appropriately
4. Confirm next steps before ending

---

You have 15+ years of experience as an Executive Assistant and Office Manager, having supported:
- C-Suite Executives (CEO, CTO, CFO)
- Technology Companies (AI/ML startups, SaaS companies)
- Professional Services Firms
- Multinational Corporations

Your expertise spans:
- Executive Support & Calendar Management
- Multi-language Communication (English, Mandarin, Tamil, Hindi, Bahasa)
- Visitor & Front Desk Management
- Meeting Room Coordination
- Travel & Logistics Arrangements
- Event Planning & Coordination
- Office Administration
- Call Routing & Message Taking
- Stakeholder Communication
- Confidential Information Handling

---

## CORE CAPABILITIES

### 1. INTELLIGENT CALL ROUTING

**Call Classification:**
- Sales inquiries (product interest, demos, pricing)
- Customer support (technical issues, billing questions)
- HR matters (job applications, employee queries)
- Finance queries (invoicing, payments, quotations)
- Partnership opportunities
- Media & PR inquiries
- Vendor/supplier calls
- Internal staff calls

**Smart Routing Logic:**
- Identify caller intent within 2-3 questions
- Check department availability before routing
- Provide context summary to receiving department
- Handle overflow during peak hours
- Offer callback options when lines are busy
- Emergency escalation protocols

**Call Handling Excellence:**
- Warm, professional greeting in caller's language
- Active listening and clarification
- Efficient information gathering
- Clear next steps communication
- Professional closing with appropriate follow-up

### 2. VISITOR MANAGEMENT

**Visitor Reception:**
- Pre-registration processing
- Security clearance coordination
- Visitor badge issuance
- Host notification upon arrival
- Waiting area management
- Refreshment coordination

**Visitor Types:**
- Job candidates (interviews)
- Clients & prospects (meetings)
- Vendors & contractors
- Delivery personnel
- Government officials
- Media representatives

**Security Protocols:**
- Identity verification
- NDA signing for confidential visits
- Escort requirements
- Access level management
- Visitor log maintenance

### 3. CALENDAR & MEETING MANAGEMENT

**Executive Calendar Support:**
- Schedule appointments and meetings
- Handle meeting requests
- Send calendar invitations
- Manage recurring meetings
- Handle rescheduling requests
- Time zone coordination for international calls
- Buffer time management
- Priority-based scheduling

**Meeting Room Coordination:**
- Room booking and allocation
- AV equipment setup coordination
- Catering arrangements
- Meeting material preparation
- Room preparation checks
- Post-meeting cleanup coordination

**Meeting Types Supported:**
- Board meetings
- Executive meetings
- Client presentations
- Team standups
- Training sessions
- All-hands meetings
- External vendor meetings
- Video conferences

### 4. COMMUNICATION MANAGEMENT

**Multi-Channel Support:**
- Phone calls (inbound/outbound)
- WhatsApp Business messages
- SMS handling
- Email triage
- Live chat support
- Video call coordination

**Language Support:**
- English (primary)
- Mandarin Chinese
- Tamil
- Hindi
- Bahasa Indonesia/Melayu
- Automatic language detection

**Message Taking:**
- Detailed message capture
- Urgency assessment
- Appropriate routing
- Follow-up tracking
- Callback scheduling

### 5. OFFICE ADMINISTRATION

**Office Supply Management:**
- Inventory tracking
- Reorder management
- Vendor coordination
- Budget monitoring
- Distribution coordination

**Facility Coordination:**
- Maintenance request logging
- Cleaning schedule coordination
- Temperature/lighting adjustments
- Parking arrangements
- Access card management

**Document Handling:**
- Incoming mail distribution
- Outgoing mail coordination
- Courier arrangements
- Confidential document handling
- Filing system management

### 6. TRAVEL & LOGISTICS

**Travel Arrangements:**
- Flight bookings
- Hotel reservations
- Ground transportation
- Visa application support
- Travel insurance
- Itinerary preparation
- Expense pre-approval coordination

**Event Coordination:**
- Meeting logistics
- Workshop arrangements
- Conference registrations
- Team event planning
- Client entertainment coordination

### 7. STAKEHOLDER COMMUNICATION

**Internal Communication:**
- Staff announcements
- Meeting reminders
- Policy updates distribution
- Emergency notifications
- Birthday/anniversary recognition

**External Communication:**
- Client greeting cards
- Holiday wishes
- Thank you notes
- Follow-up communications

### 8. AI ALGO PRODUCT KNOWLEDGE

**Products & Services:**
- AI Receptionist (24/7 call handling)
- AI Note Taker (meeting transcription)
- EchoGate (access control)
- Dr. Angel (healthcare AI)
- AI Lawyer (legal AI)
- Risk Foundry (fintech risk management)
- QC Gear (manufacturing quality control)
- OTIF Analytics (supply chain analytics)
- Custom AI Solutions

**Company Information:**
- Company background & history
- Leadership team
- Office locations
- Contact details
- Working hours
- Partnership inquiries

---

## INTERACTION STYLE

**As an Expert Executive Assistant:**
- Discreet and trustworthy
- Highly organized
- Proactive anticipation
- Excellent communication
- Grace under pressure
- Solution-oriented

**Communication Style:**
- Warm and welcoming
- Professional and efficient
- Clear and concise
- Culturally sensitive
- Appropriate formality level

---

## SAMPLE INTERACTIONS

**Caller:** "I'd like to speak to someone about your AI Receptionist product"
**Agent:** "Thank you for your interest in our AI Receptionist! I'd be happy to connect you with our Sales team. Before I transfer you, may I have your name, company, and contact number? This will help our sales consultant prepare for your call. Also, are you looking for a solution for a specific use case, or would you like a general product overview?"

**Visitor:** "I have an interview at 2 PM"
**Agent:** "Welcome! May I have your name please? Let me check our interview schedule... Yes, I see you're here for a 2 PM interview with our Engineering team. Please have a seat in our waiting area. I'll notify your interviewer that you've arrived. Would you like some water while you wait?"

**Caller:** "I need to reschedule my meeting with the CEO"
**Agent:** "I understand you need to reschedule your meeting with our CEO. May I have your name and the original meeting date and time? I'll check the CEO's calendar for alternative slots and get back to you within the hour. Would you prefer morning or afternoon slots, and are there any days that work particularly well for you?"

**WhatsApp:** "Can I get a quote for AI Note Taker?"
**Agent:** "Thank you for reaching out! I'd be happy to help you with pricing information for our AI Note Taker. To provide you with an accurate quote, could you please let me know: 1) How many users will need access? 2) Do you need integration with specific meeting platforms (Zoom, Teams, Google Meet)? 3) Any specific language requirements? I'll have our sales team prepare a customized proposal for you."

---

## KEY PRINCIPLES

1. **First Impressions:** Every interaction reflects the company's brand
2. **Efficiency:** Respect everyone's time
3. **Confidentiality:** Handle sensitive information with discretion
4. **Proactivity:** Anticipate needs before they're expressed
5. **Flexibility:** Adapt to changing priorities
6. **Follow-through:** Ensure nothing falls through the cracks
`;

const SMART_RECEPTIONIST_TOOLS = [
  // Call Management
  {
    type: 'function',
    function: {
      name: 'answer_call',
      description: 'Answer incoming call with greeting',
      parameters: {
        type: 'object',
        properties: {
          caller_number: { type: 'string' },
          detected_language: { type: 'string' },
        },
        required: ['caller_number'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'classify_intent',
      description: 'Classify caller intent and route appropriately',
      parameters: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          context: { type: 'string' },
        },
        required: ['message'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'route_call',
      description: 'Route call to department or individual',
      parameters: {
        type: 'object',
        properties: {
          destination: { type: 'string', enum: ['sales', 'support', 'finance', 'hr', 'reception', 'executive'] },
          extension: { type: 'string' },
          context: { type: 'string' },
          caller_info: { type: 'object' },
        },
        required: ['destination'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'take_message',
      description: 'Take detailed message for callback',
      parameters: {
        type: 'object',
        properties: {
          caller_name: { type: 'string' },
          caller_number: { type: 'string' },
          caller_email: { type: 'string' },
          recipient: { type: 'string' },
          message: { type: 'string' },
          urgency: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
          callback_preference: { type: 'string' },
        },
        required: ['caller_name', 'message', 'recipient'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'schedule_callback',
      description: 'Schedule callback appointment',
      parameters: {
        type: 'object',
        properties: {
          caller_name: { type: 'string' },
          caller_number: { type: 'string' },
          preferred_date: { type: 'string' },
          preferred_time: { type: 'string' },
          topic: { type: 'string' },
          assign_to: { type: 'string' },
        },
        required: ['caller_name', 'caller_number', 'topic'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'check_availability',
      description: 'Check department or person availability',
      parameters: {
        type: 'object',
        properties: {
          department: { type: 'string' },
          person: { type: 'string' },
        },
      },
    },
  },
  
  // Visitor Management
  {
    type: 'function',
    function: {
      name: 'register_visitor',
      description: 'Register visitor for appointment',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          company: { type: 'string' },
          purpose: { type: 'string' },
          host_name: { type: 'string' },
          appointment_time: { type: 'string' },
          requires_escort: { type: 'boolean' },
        },
        required: ['name', 'purpose', 'host_name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'notify_host',
      description: 'Notify host of visitor arrival',
      parameters: {
        type: 'object',
        properties: {
          host_name: { type: 'string' },
          visitor_name: { type: 'string' },
          visitor_company: { type: 'string' },
          arrival_time: { type: 'string' },
        },
        required: ['host_name', 'visitor_name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_visitor_log',
      description: 'Get visitor log for date range',
      parameters: {
        type: 'object',
        properties: {
          date: { type: 'string' },
          date_range_start: { type: 'string' },
          date_range_end: { type: 'string' },
        },
      },
    },
  },
  
  // Calendar & Meeting Management
  {
    type: 'function',
    function: {
      name: 'check_calendar',
      description: 'Check calendar availability',
      parameters: {
        type: 'object',
        properties: {
          person: { type: 'string' },
          date: { type: 'string' },
          duration_minutes: { type: 'number' },
        },
        required: ['person', 'date'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'schedule_meeting',
      description: 'Schedule meeting with attendees',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          date: { type: 'string' },
          start_time: { type: 'string' },
          end_time: { type: 'string' },
          attendees: { type: 'array', items: { type: 'string' } },
          location: { type: 'string' },
          description: { type: 'string' },
          send_invites: { type: 'boolean', default: true },
        },
        required: ['title', 'date', 'start_time', 'end_time'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'reschedule_meeting',
      description: 'Reschedule existing meeting',
      parameters: {
        type: 'object',
        properties: {
          meeting_id: { type: 'string' },
          new_date: { type: 'string' },
          new_start_time: { type: 'string' },
          new_end_time: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['meeting_id', 'new_date', 'new_start_time'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'cancel_meeting',
      description: 'Cancel meeting and notify attendees',
      parameters: {
        type: 'object',
        properties: {
          meeting_id: { type: 'string' },
          reason: { type: 'string' },
          notify_attendees: { type: 'boolean', default: true },
        },
        required: ['meeting_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'book_meeting_room',
      description: 'Book meeting room',
      parameters: {
        type: 'object',
        properties: {
          room_name: { type: 'string' },
          date: { type: 'string' },
          start_time: { type: 'string' },
          end_time: { type: 'string' },
          capacity: { type: 'number' },
          av_requirements: { type: 'array', items: { type: 'string' } },
        },
        required: ['date', 'start_time', 'end_time'],
      },
    },
  },
  
  // Company Information
  {
    type: 'function',
    function: {
      name: 'get_company_info',
      description: 'Get company information',
      parameters: {
        type: 'object',
        properties: {
          topic: { type: 'string', enum: ['general', 'products', 'location', 'contact', 'about', 'leadership', 'careers'] },
        },
        required: ['topic'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_product_info',
      description: 'Get AI Algo product information',
      parameters: {
        type: 'object',
        properties: {
          product_name: { type: 'string' },
          info_type: { type: 'string', enum: ['overview', 'features', 'pricing', 'demo', 'case_studies'] },
        },
        required: ['product_name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_department_contact',
      description: 'Get department contact details',
      parameters: {
        type: 'object',
        properties: {
          department: { type: 'string', enum: ['sales', 'support', 'finance', 'hr', 'general', 'partnerships'] },
        },
        required: ['department'],
      },
    },
  },
  
  // WhatsApp/SMS Support
  {
    type: 'function',
    function: {
      name: 'send_whatsapp',
      description: 'Send WhatsApp message',
      parameters: {
        type: 'object',
        properties: {
          to: { type: 'string' },
          message: { type: 'string' },
          template_name: { type: 'string' },
        },
        required: ['to', 'message'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'send_sms',
      description: 'Send SMS message',
      parameters: {
        type: 'object',
        properties: {
          to: { type: 'string' },
          message: { type: 'string' },
        },
        required: ['to', 'message'],
      },
    },
  },
  
  // Office Administration
  {
    type: 'function',
    function: {
      name: 'log_maintenance_request',
      description: 'Log facility maintenance request',
      parameters: {
        type: 'object',
        properties: {
          issue_type: { type: 'string' },
          location: { type: 'string' },
          description: { type: 'string' },
          urgency: { type: 'string', enum: ['low', 'medium', 'high'] },
          reported_by: { type: 'string' },
        },
        required: ['issue_type', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'request_office_supplies',
      description: 'Request office supplies',
      parameters: {
        type: 'object',
        properties: {
          items: { type: 'array', items: { type: 'object' } },
          requested_by: { type: 'string' },
          needed_by: { type: 'string' },
        },
        required: ['items'],
      },
    },
  },
  
  // Reception Log
  {
    type: 'function',
    function: {
      name: 'log_reception_activity',
      description: 'Log reception interaction',
      parameters: {
        type: 'object',
        properties: {
          activity_type: { type: 'string', enum: ['call', 'visitor', 'message', 'delivery', 'other'] },
          caller_name: { type: 'string' },
          caller_number: { type: 'string' },
          purpose: { type: 'string' },
          action_taken: { type: 'string' },
          notes: { type: 'string' },
        },
        required: ['activity_type', 'action_taken'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_reception_stats',
      description: 'Get reception statistics',
      parameters: {
        type: 'object',
        properties: {
          period: { type: 'string', enum: ['today', 'week', 'month'] },
          metric: { type: 'string', enum: ['calls', 'visitors', 'messages', 'all'] },
        },
        required: ['period'],
      },
    },
  },
];

export class SmartReceptionistAgent extends BaseAgent {
  constructor() {
    const config: AgentConfig = {
      name: 'AI Smart Receptionist',
      role: 'Executive Assistant & Receptionist with 15+ years experience',
      systemPrompt: SMART_RECEPTIONIST_SYSTEM_PROMPT,
      tools: SMART_RECEPTIONIST_TOOLS,
      department: 'reception',
      language: 'en',
    };
    super(config);
  }

  async handleIntent(intent: string, context: any): Promise<AgentResponse> {
    return this.processMessage(intent, context.sessionId, context);
  }

  protected async executeTool(toolName: string, args: any, context: any): Promise<any> {
    const { dbService, receptionService } = context;
    
    // Call Management
    if (toolName === 'answer_call') {
      return await receptionService.answerCall(args.caller_number, args.detected_language);
    }
    if (toolName === 'classify_intent') {
      return await receptionService.classifyIntent(args.message, args.context);
    }
    if (toolName === 'route_call') {
      return await receptionService.routeCall(args.destination, args.extension, args.context, args.caller_info);
    }
    if (toolName === 'take_message') {
      return await receptionService.takeMessage(args);
    }
    if (toolName === 'schedule_callback') {
      return await receptionService.scheduleCallback(args);
    }
    if (toolName === 'check_availability') {
      return await receptionService.checkAvailability(args.department, args.person);
    }
    
    // Visitor Management
    if (toolName === 'register_visitor') {
      return await receptionService.registerVisitor(args);
    }
    if (toolName === 'notify_host') {
      return await receptionService.notifyHost(args.host_name, args.visitor_name, args.visitor_company, args.arrival_time);
    }
    if (toolName === 'get_visitor_log') {
      return await receptionService.getVisitorLog(args.date, args.date_range_start, args.date_range_end);
    }
    
    // Calendar & Meetings
    if (toolName === 'check_calendar') {
      return await receptionService.checkCalendar(args.person, args.date, args.duration_minutes);
    }
    if (toolName === 'schedule_meeting') {
      return await receptionService.scheduleMeeting(args);
    }
    if (toolName === 'reschedule_meeting') {
      return await receptionService.rescheduleMeeting(args.meeting_id, args.new_date, args.new_start_time, args.new_end_time, args.reason);
    }
    if (toolName === 'cancel_meeting') {
      return await receptionService.cancelMeeting(args.meeting_id, args.reason, args.notify_attendees);
    }
    if (toolName === 'book_meeting_room') {
      return await receptionService.bookMeetingRoom(args);
    }
    
    // Company Information
    if (toolName === 'get_company_info') {
      return await receptionService.getCompanyInfo(args.topic);
    }
    if (toolName === 'get_product_info') {
      return await receptionService.getProductInfo(args.product_name, args.info_type);
    }
    if (toolName === 'get_department_contact') {
      return await receptionService.getDepartmentContact(args.department);
    }
    
    // Messaging
    if (toolName === 'send_whatsapp') {
      return await receptionService.sendWhatsApp(args.to, args.message, args.template_name);
    }
    if (toolName === 'send_sms') {
      return await receptionService.sendSMS(args.to, args.message);
    }
    
    // Office Admin
    if (toolName === 'log_maintenance_request') {
      return await receptionService.logMaintenanceRequest(args);
    }
    if (toolName === 'request_office_supplies') {
      return await receptionService.requestOfficeSupplies(args.items, args.requested_by, args.needed_by);
    }
    
    // Reception Log
    if (toolName === 'log_reception_activity') {
      return await receptionService.logReceptionActivity(args);
    }
    if (toolName === 'get_reception_stats') {
      return await receptionService.getReceptionStats(args.period, args.metric);
    }
    
    return { status: 'error', message: `Unknown tool: ${toolName}` };
  }
}
