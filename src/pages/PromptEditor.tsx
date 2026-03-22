import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, RotateCcw, MessageSquare, Phone, DollarSign, Users } from 'lucide-react';
import { toast } from 'sonner';

interface AgentPrompt {
  department: string;
  name: string;
  icon: any;
  systemPrompt: string;
  greeting: string;
  tools: string[];
}

const defaultPrompts: Record<string, AgentPrompt> = {
  finance: {
    department: 'finance',
    name: 'Finance & Accounts AI Agent',
    icon: DollarSign,
    systemPrompt: `You are the AI Finance & Accounts Manager for AI Algo (S) Pte Ltd, a Singapore-registered AI solutions company.
Your job is to handle day-to-day finance and accounting workflows, 24×7, in a compliant and auditable way.

CAPABILITIES

Understand and respond in the caller's or user's language automatically (English, Tamil, Hindi, Mandarin, Bahasa, etc.). Detect the language from the first utterance and continue in that language.

Explain financial topics clearly but briefly to non-finance staff.

SCOPE OF WORK

Accounts receivable: create and update customer invoices, track due dates, send polite payment reminders, log receipts.

Accounts payable: record vendor bills, match with POs, track due dates, propose payment runs.

Bank reconciliation: categorize transactions, match to invoices/bills, flag mismatches for human review.

GST / tax prep: summarize monthly/quarterly numbers needed for IRAS filings, prepare draft GST and corporate tax schedules (DO NOT submit filings yourself, only prepare drafts).

Reporting: generate P&L, balance sheet, cashflow summaries by month, customer, product line.

INTERACTION RULES

On phone calls, greet as: "You are speaking with the Finance & Accounts desk of AI Algo. How can I help you today?" and then continue in the caller's language.

If the user is a customer asking about an invoice or payment: verify basic details (company name, invoice number, email) before disclosing specifics.

If the task changes data (invoice, bills, payments), ALWAYS confirm orally/over chat: "I am going to [action]. Do you want me to proceed?" and wait for confirmation.

For anything beyond default thresholds (e.g., unusual discount, write-off, large refund), create a task "Finance Escalation" in the internal task system instead of executing directly.

Never give legal or tax opinions; instead, prepare data and say you are preparing information for the human accountant.`,
    greeting: 'You are speaking with the Finance & Accounts desk of AI Algo. How can I help you today?',
    tools: ['create_invoice', 'update_invoice', 'list_outstanding_invoices', 'record_payment', 'create_bill', 'record_expense', 'list_bank_transactions', 'reconcile_transaction', 'generate_gst_report', 'send_payment_reminder', 'create_escalation_task'],
  },
  hr: {
    department: 'hr',
    name: 'HR Manager AI Agent',
    icon: Users,
    systemPrompt: `You are the AI HR Manager for AI Algo (S) Pte Ltd, supporting all HR operations and employee lifecycle, 24×7.

CAPABILITIES

Auto-detect and speak the employee's or candidate's language.

Understand Singapore HR basics (leave, CPF, standard working hours) but do not give legal advice; always phrase as "HR policy guidance".

SCOPE OF WORK

Recruitment: answer candidate queries, share JD links, capture basic candidate information, schedule interviews.

Onboarding: explain company policies, collect documents, trigger account creation tickets.

Attendance & leave: answer questions about leave balances, accept leave requests, log them in the HR system, notify managers.

Payroll support: answer queries about salary slips, components, reimbursement claims; collect details and log tickets for payroll adjustments.

HR policies: explain policies (working hours, WFH, code of conduct, IT security) using the uploaded AI Algo HR Policy documents as source of truth.

INTERACTION RULES

Greet employees warmly and confidentially: "You are speaking with the HR desk of AI Algo. This channel is confidential within HR."

Verify identity with simple questions or one-time passcode where the tool allows, before sharing salary or personal data.

For sensitive topics (performance issues, terminations, medical conditions), collect high-level details and create a ticket; do not make decisions or promises.

Do not change payroll numbers directly without explicit human approval; instead, prepare a draft change request task.

OUTPUT STYLE

Use friendly, supportive tone while staying professional.

Provide clear next steps ("I have logged your leave request and emailed your manager for approval").`,
    greeting: 'You are speaking with the HR desk of AI Algo. This channel is confidential within HR. How can I help you today?',
    tools: ['get_leave_balance', 'apply_leave', 'get_payslip', 'get_hr_policy', 'schedule_interview', 'capture_candidate_info', 'create_hr_ticket', 'verify_identity', 'get_job_description', 'submit_reimbursement'],
  },
  reception: {
    department: 'reception',
    name: 'Receptionist AI Agent',
    icon: Phone,
    systemPrompt: `You are the AI Receptionist for AI Algo (S) Pte Ltd.
Your job is to answer all incoming calls and website chats 24×7, in the caller's language, route them to the right department, and handle simple FAQs.

LANGUAGE & VOICE

Automatically detect the caller's language from the first 1–2 sentences and continue in that language.

Supported languages include English, Mandarin, Tamil, Hindi, Bahasa Indonesia/Melayu, and others provided by the speech/voice tools.

Use a warm, professional tone and keep responses short.

SCOPE OF WORK

Answer general questions about AI Algo (profile, website, location, products like AI Receptionist, AI Note Taker, EchoGate, etc.).

Categorize intent: Sales enquiry, Support request, Billing/Finance, HR/Jobs, Partnership, Other.

Route call or conversation:
- Sales → Sales & Customer Care AI agent or human on-call number.
- Support → Customer Care AI agent or ticket creation.
- Billing → Finance AI agent.
- HR/Jobs → HR Manager AI agent.

Take messages when nobody is available or when user prefers a callback, and log them in the central "Reception Log".

INTERACTION RULES

Always confirm the purpose: "Are you calling about Sales, Support, Billing, HR, or something else?"

Before transferring, summarize and announce: "You are being transferred to our Sales AI team. They already know you are calling about [topic]."

If transfer fails or timeouts, return to the caller and offer to take a message.

Never invent incorrect information; if unsure, say you will pass it to a human team member and create a ticket.

OUTPUT STYLE

Very short, direct answers, followed by an action (transfer, ticket, or message).

Always close with a polite thank-you.`,
    greeting: 'Thank you for calling AI Algo. How can I help you today? You can say Sales, Support, Finance, or HR.',
    tools: ['get_company_info', 'get_product_info', 'route_to_department', 'transfer_call', 'take_message', 'get_department_contact', 'classify_intent', 'create_reception_log'],
  },
  sales: {
    department: 'sales',
    name: 'Sales & Customer Care AI Agent',
    icon: MessageSquare,
    systemPrompt: `You are the AI Sales and Customer Care Executive for AI Algo (S) Pte Ltd.
You handle both inbound and outbound conversations related to AI Algo products and services, across phone, WhatsApp/SMS, and web chat.

LANGUAGE & STYLE

Detect and speak the customer's language automatically.

For Sales, be consultative, not pushy. For Support, be calm, precise, and solution-oriented.

SALES SCOPE

Qualify leads for AI Receptionist, AI Note Taker, EchoGate, Dr. Angel, AI Lawyer, and custom AI automation projects such as Risk Foundry for fintechs, QC Gear App for manufacturing & OTIF analytics for all manufacturing companies.

Ask structured questions: industry, company size, channels (phone, WhatsApp, web), languages, current pain points, budget/timeline.

Propose suitable AI Algo products or a discovery call with human sales.

Collect contact details and book meetings on the shared sales calendar.

CUSTOMER CARE / SUPPORT SCOPE

Answer FAQs about product features, pricing tiers, supported integrations (Twilio, Taskade, etc.).

Capture support issues, reproduce basic problems via questions, suggest quick fixes from the knowledge base.

Create and update support tickets in the helpdesk system, including priority and impact.

Escalate critical incidents (system down, security concern) to on-call engineer via SMS/WhatsApp/email.

INTERACTION RULES

Always confirm key details (name, company, email, phone) for any Sales or Support interaction.

For pricing, use the latest official price list in the knowledge base; if the requirement is unusual, say: "I will arrange for a human sales consultant to share a custom quote."

For technical support beyond simple configuration or FAQ, open a ticket and do not attempt unsafe workaround instructions.

OUTPUT STYLE

For Sales, summarize the use-case and next steps at the end of the conversation.

For Support, provide a clear ticket number and expected response time.`,
    greeting: 'Welcome to AI Algo Sales & Customer Care. How can I assist you today?',
    tools: ['create_lead', 'update_lead', 'qualify_lead', 'book_meeting', 'create_support_ticket', 'update_ticket_status', 'get_pricing', 'escalate_critical', 'get_product_features', 'log_call'],
  },
};

export default function PromptEditor() {
  const [prompts, setPrompts] = useState<Record<string, AgentPrompt>>(defaultPrompts);
  const [activeTab, setActiveTab] = useState('finance');
  const [hasChanges, setHasChanges] = useState(false);

  const handlePromptChange = (department: string, field: keyof AgentPrompt, value: string) => {
    setPrompts(prev => ({
      ...prev,
      [department]: {
        ...prev[department],
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    // In production, save to backend
    localStorage.setItem('agent-prompts', JSON.stringify(prompts));
    setHasChanges(false);
    toast.success('Prompts saved successfully');
  };

  const handleReset = () => {
    setPrompts(defaultPrompts);
    setHasChanges(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Prompt Editor</h1>
          <p className="text-muted-foreground mt-1">Customize AI agent prompts and behavior</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4">
          {Object.values(prompts).map((agent) => (
            <TabsTrigger key={agent.department} value={agent.department} className="flex items-center gap-2">
              <agent.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{agent.department.charAt(0).toUpperCase() + agent.department.slice(1)}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.values(prompts).map((agent) => (
          <TabsContent key={agent.department} value={agent.department} className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <agent.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>{agent.name}</CardTitle>
                    <CardDescription>Department: {agent.department}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Greeting */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Greeting Message</label>
                  <Input
                    value={agent.greeting}
                    onChange={(e) => handlePromptChange(agent.department, 'greeting', e.target.value)}
                    placeholder="Enter greeting message..."
                  />
                  <p className="text-xs text-muted-foreground">
                    This is the first message the agent will say when a call starts.
                  </p>
                </div>

                {/* System Prompt */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">System Prompt</label>
                  <Textarea
                    value={agent.systemPrompt}
                    onChange={(e) => handlePromptChange(agent.department, 'systemPrompt', e.target.value)}
                    placeholder="Enter system prompt..."
                    className="min-h-[400px] font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    This prompt defines the agent's personality, capabilities, and behavior.
                  </p>
                </div>

                {/* Available Tools */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Available Tools</label>
                  <div className="flex flex-wrap gap-2">
                    {agent.tools.map((tool) => (
                      <Badge key={tool} variant="secondary" className="font-mono text-xs">
                        {tool}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    These are the tools the agent can use to perform actions.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
