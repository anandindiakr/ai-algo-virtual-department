# AI Algo Virtual Department

A comprehensive 24/7 multilingual AI phone and chat agent system for AI Algo (S) Pte Ltd, a Singapore-based AI startup. The system handles calls and messages across Finance, HR, Reception, and Sales/Customer Care departments using Twilio, Deepgram STT, OpenAI LLM, and ElevenLabs TTS.

## Features

### AI Agents
- **Router Agent**: Intelligently routes calls to the appropriate department
- **Finance Agent**: Handles invoices, bills, bank reconciliation, GST/IRAS preparation
- **HR Agent**: Manages leave queries, payroll, policies, recruitment
- **Receptionist**: Routes calls, answers FAQs, takes messages
- **Sales/Care Agent**: Lead qualification, support tickets, product inquiries

### Multilingual Support
- Auto-detects caller language
- Supports English, Mandarin (中文), Tamil (தமிழ்), Hindi (हिंदी), Bahasa Indonesia/Melayu
- Real-time language switching

### Dashboard
- Real-time call monitoring with live transcripts
- Agent logs and analytics
- Prompt editor for customizing AI behavior
- Twilio number configuration
- Department and language statistics

### Integrations
- **Twilio**: Voice calls, SMS, WhatsApp
- **Deepgram**: Speech-to-text with language detection
- **OpenAI**: GPT-4o for AI agent reasoning
- **ElevenLabs**: Multilingual text-to-speech
- **Optional**: Xero, Talenox, HubSpot, Zendesk

## Tech Stack

### Frontend
- React 19 + TypeScript
- Vite 7
- Tailwind CSS 3.4
- shadcn/ui components
- Recharts for analytics
- WebSocket for real-time updates

### Backend
- Node.js + Express
- TypeScript
- Twilio SDK
- OpenAI SDK
- Deepgram SDK
- ElevenLabs SDK
- WebSocket (ws)

## Quick Start

### Prerequisites
- Node.js 20+
- npm or yarn
- Twilio account
- OpenAI API key
- Deepgram API key
- ElevenLabs API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/ai-algo-virtual-department.git
cd ai-algo-virtual-department
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` with your API keys:
```env
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
OPENAI_API_KEY=sk-your-openai-api-key
DEEPGRAM_API_KEY=your_deepgram_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

5. Start development server:
```bash
npm run dev
```

This starts both the frontend (port 3000) and backend (port 3001) servers.

### Access the Application

- **Dashboard**: http://localhost:3000
- **API**: http://localhost:3001/api
- **WebSocket**: ws://localhost:3001/ws

## Deployment

### Deploy to Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Set environment variables in Vercel dashboard.

### Deploy to Railway/Render

1. Push code to GitHub
2. Connect repository to Railway/Render
3. Set environment variables
4. Deploy

### Twilio Webhook Configuration

1. Go to Twilio Console → Phone Numbers → Manage → Active Numbers
2. Click on your phone number
3. Configure webhooks:
   - **Voice & Fax**: 
     - Accept incoming: Webhook
     - URL: `https://your-domain.com/api/twilio/voice`
     - Method: HTTP POST
   - **Messaging**:
     - Configure with: Webhooks
     - URL: `https://your-domain.com/api/twilio/sms`
   - **Status Callback**: `https://your-domain.com/api/twilio/status`

## API Endpoints

### Twilio Webhooks
- `POST /api/twilio/voice` - Incoming voice call handler
- `POST /api/twilio/process-speech` - Process speech input
- `POST /api/twilio/status` - Call status callback
- `POST /api/twilio/sms` - Incoming SMS handler
- `POST /api/twilio/whatsapp` - Incoming WhatsApp handler
- `POST /api/twilio/transfer` - Transfer call

### Agent API
- `GET /api/agents` - List all agents
- `GET /api/agents/:department` - Get agent details
- `POST /api/agents/:department/process` - Process message with agent
- `POST /api/agents/route` - Route and process message

### Logs API
- `GET /api/logs/calls` - Get call logs
- `GET /api/logs/calls/active` - Get active calls
- `GET /api/logs/tickets` - Get support tickets
- `GET /api/logs/leads` - Get leads

### Dashboard API
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/active-calls` - Get active calls with stats
- `GET /api/dashboard/activity` - Get recent activity
- `GET /api/dashboard/departments` - Get department statistics
- `GET /api/dashboard/languages` - Get language statistics
- `GET /api/dashboard/hourly-volume` - Get hourly call volume

### Config API
- `GET /api/config` - Get configuration
- `POST /api/config` - Update configuration

## Database Schema

### Call Logs
```typescript
interface CallLog {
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
}
```

### Tickets
```typescript
interface Ticket {
  id: string;
  title: string;
  department: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}
```

### Leads
```typescript
interface Lead {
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
```

## Agent System Prompts

The system includes pre-configured prompts for each department agent:

### Finance Agent
Handles accounts receivable/payable, bank reconciliation, GST/tax preparation, and financial reporting.

### HR Agent
Manages recruitment, onboarding, leave requests, payroll queries, and HR policies.

### Receptionist
Routes calls, answers FAQs about AI Algo, takes messages, and provides company information.

### Sales/Care Agent
Qualifies leads, answers product questions, creates support tickets, and books meetings.

## Customization

### Editing Agent Prompts
1. Go to Dashboard → Prompt Editor
2. Select the department
3. Edit the system prompt
4. Save changes

### Adding New Languages
1. Update `src/contexts/LanguageContext.tsx`
2. Add translations
3. Update voice configuration in `server/routes/twilio.ts`

### Adding New Tools
1. Define tool schema in agent file
2. Implement tool execution in `executeTool` method
3. Add to database service

## Monitoring & Analytics

The dashboard provides:
- Real-time active calls with live transcripts
- Call volume trends
- Department performance metrics
- Language distribution
- Hourly call patterns
- Agent activity logs

## Security

- API key authentication for webhooks (optional)
- Clerk authentication for dashboard (optional)
- Environment variable management
- No sensitive data in logs

## Troubleshooting

### Common Issues

1. **WebSocket not connecting**
   - Check WebSocket URL in `src/contexts/WebSocketContext.tsx`
   - Ensure server is running on correct port

2. **Twilio webhooks not working**
   - Verify webhook URLs are publicly accessible
   - Check Twilio signature validation

3. **AI agents not responding**
   - Verify OpenAI API key
   - Check server logs for errors

### Logs

View server logs:
```bash
npm run server:dev
```

## License

MIT License - AI Algo (S) Pte Ltd

## Support

For support, contact:
- Email: support@aialgo.com.sg
- Phone: +65 6123 4567
