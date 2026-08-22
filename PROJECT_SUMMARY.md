# AI Algo Virtual Department - Project Summary

## Overview
A comprehensive 24/7 multilingual AI phone and chat agent system for AI Algo (S) Pte Ltd, a Singapore-based AI startup. The system handles calls and messages across Finance, HR, Reception, and Sales/Customer Care departments.

## Project Structure

```
ai-algo-virtual-department/
├── server/                    # Backend (Node.js + Express + TypeScript)
│   ├── agents/               # AI Agent System
│   │   ├── BaseAgent.ts          # Base agent class with OpenAI integration
│   │   ├── RouterAgent.ts        # Intent classification and routing
│   │   ├── SmartAccountingAgent.ts  # Finance & Accounts AI Agent
│   │   ├── SmartHRAgent.ts       # HR Manager AI Agent
│   │   ├── SmartReceptionistAgent.ts # Receptionist AI Agent
│   │   ├── SmartSalesAgent.ts    # Sales & Customer Care AI Agent (also Support)
│   │   └── AgentManager.ts       # Agent coordination and management
│   ├── routes/               # API Routes
│   │   ├── twilio.ts         # Twilio webhooks (voice, SMS, WhatsApp)
│   │   ├── agents.ts         # Agent API endpoints
│   │   ├── logs.ts           # Call logs, tickets, leads API
│   │   ├── config.ts         # Configuration API
│   │   ├── dashboard.ts      # Dashboard stats + analytics API
│   │   ├── accounting.ts     # Accounting / GST / tax API
│   │   ├── documents.ts      # Document upload API
│   │   ├── auth.ts           # Login / session API
│   │   └── prompts.ts        # Agent prompt persistence API
│   ├── services/             # Business Logic
│   │   ├── database.ts       # Shared in-memory database (single source of truth)
│   │   ├── callMonitor.ts    # Real-time call monitoring with WebSocket
│   │   ├── promptService.ts  # Custom agent prompts (persisted to data/prompts.json)
│   │   └── auth.ts           # HMAC token signing / verification
│   └── index.ts              # Main server entry point
│
├── src/                       # Frontend (React + TypeScript + Vite)
│   ├── components/           # UI Components
│   │   ├── Layout.tsx        # Main layout with sidebar
│   │   ├── Sidebar.tsx       # Navigation sidebar
│   │   ├── Header.tsx        # Top header with theme/language switcher
│   │   └── ui/               # shadcn/ui components (40+)
│   ├── contexts/             # React Contexts
│   │   ├── ThemeContext.tsx  # Dark/light mode management
│   │   ├── LanguageContext.tsx  # Multilingual support (EN/ZH/TA/HI/ID/MS)
│   │   └── WebSocketContext.tsx # Real-time WebSocket connection
│   ├── pages/                # Dashboard Pages
│   │   ├── Dashboard.tsx     # Main dashboard with stats and charts
│   │   ├── CallMonitor.tsx   # Real-time call monitoring
│   │   ├── AgentLogs.tsx     # Call logs, tickets, leads
│   │   ├── PromptEditor.tsx  # Agent prompt customization
│   │   ├── TwilioConfig.tsx  # Twilio number configuration
│   │   ├── Analytics.tsx     # Detailed analytics and reports
│   │   └── Settings.tsx      # System settings and integrations
│   ├── App.tsx               # Main app component with routing
│   └── main.tsx              # Entry point
│
├── database/                  # Database Schema
│   ├── schema.sql            # PostgreSQL/Supabase schema
│   └── airtable-schema.md    # Airtable schema documentation
│
├── scripts/                   # Deployment Scripts
│   └── deploy.sh             # Deployment helper script
│
├── .env.example              # Environment variables template
├── vercel.json               # Vercel deployment config
├── README.md                 # Comprehensive documentation
└── package.json              # Dependencies and scripts

```

## Key Features

### 1. AI Agent System
- **Router Agent**: Intelligently classifies intent and routes to appropriate department
- **Finance Agent**: Handles invoices, bills, bank reconciliation, GST/IRAS preparation
- **HR Agent**: Manages leave queries, payroll, policies, recruitment, onboarding
- **Receptionist**: Routes calls, answers FAQs, takes messages
- **Sales/Care Agent**: Lead qualification, support tickets, product inquiries

### 2. Multilingual Support
- Auto-detects caller language from first utterance
- Supports: English, Mandarin (中文), Tamil (தமிழ்), Hindi (हिंदी), Bahasa Indonesia/Melayu
- Real-time language switching with appropriate TTS voices

### 3. Communication Channels
- **Voice Calls**: Twilio Voice with real-time STT (Deepgram) and TTS (ElevenLabs)
- **SMS**: Two-way SMS messaging
- **WhatsApp**: WhatsApp Business API integration
- **Web Chat**: Embedded chat widget (future enhancement)

### 4. Dashboard Features
- Real-time call monitoring with live transcripts
- Department and language statistics
- Agent activity logs with export functionality
- Prompt editor for customizing AI behavior
- Twilio number configuration
- Analytics with charts and reports

### 5. Integrations
- **Twilio**: Voice, SMS, WhatsApp
- **Deepgram**: Speech-to-text with language detection
- **OpenAI**: GPT-4o for AI agent reasoning
- **ElevenLabs**: Multilingual text-to-speech
- **Optional**: Xero, Talenox, HubSpot, Zendesk

## Tech Stack

### Frontend
- React 19 + TypeScript
- Vite 7 (build tool)
- Tailwind CSS 3.4 (styling)
- shadcn/ui (UI components)
- Recharts (charts and analytics)
- WebSocket (real-time updates)

### Backend
- Node.js + Express
- TypeScript
- Twilio SDK
- OpenAI SDK
- Deepgram SDK
- ElevenLabs SDK
- WebSocket (ws library)

## API Endpoints

### Twilio Webhooks
- `POST /api/twilio/voice` - Incoming voice calls
- `POST /api/twilio/process-speech` - Speech processing
- `POST /api/twilio/status` - Call status callbacks
- `POST /api/twilio/sms` - Incoming SMS
- `POST /api/twilio/whatsapp` - Incoming WhatsApp
- `POST /api/twilio/transfer` - Call transfer

### Agent API
- `GET /api/agents` - List all agents
- `POST /api/agents/route` - Route message to appropriate agent
- `POST /api/agents/:department/process` - Process with specific agent

### Logs API
- `GET /api/logs/calls` - Get call logs
- `GET /api/logs/tickets` - Get support tickets
- `GET /api/logs/leads` - Get leads

### Dashboard API
- `GET /api/dashboard/stats` - Get statistics
- `GET /api/dashboard/active-calls` - Get active calls
- `GET /api/dashboard/activity` - Get recent activity
- `GET /api/dashboard/departments` - Get department stats
- `GET /api/dashboard/languages` - Get language stats

## Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# Twilio
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+6561234567

# AI Services
OPENAI_API_KEY=sk-your-key
DEEPGRAM_API_KEY=your-key
ELEVENLABS_API_KEY=your-key

# Auth
AUTH_USERNAME=admin
AUTH_PASSWORD=change-me
AUTH_SECRET=a-long-random-string-for-signing-sessions

# Database (Optional)
SUPABASE_URL=your-url
SUPABASE_KEY=your-key
```

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Deployment

### Vercel
```bash
npm i -g vercel
vercel --prod
```

### Docker
```bash
docker-compose up -d
```

### Railway/Render
1. Push to GitHub
2. Connect repository
3. Set environment variables
4. Deploy

## Database Schema

The system supports:
- **Mock Database**: In-memory (default for demo)
- **PostgreSQL**: Full SQL schema provided
- **Supabase**: Cloud PostgreSQL
- **Airtable**: No-code database

## Security Features

- Dashboard login with HMAC-signed session tokens (`AUTH_USERNAME` / `AUTH_PASSWORD` / `AUTH_SECRET`)
- Twilio webhook signature validation (`X-Twilio-Signature`) on all `/api/twilio` routes
- Environment variable management
- No sensitive data in logs

## Monitoring & Analytics

- Real-time call monitoring
- Department performance metrics
- Language distribution
- Hourly call patterns
- Agent activity tracking

## Future Enhancements

1. Web chat widget embed
2. Advanced analytics with ML
3. Sentiment analysis
4. Voice biometrics
5. Custom voice training
6. Advanced call routing rules
7. CRM integrations (Salesforce, etc.)

## License

MIT License - AI Algo (S) Pte Ltd

## Support

- Email: support@aialgo.com.sg
- Phone: +65 6123 4567
- Website: https://www.aialgo.com.sg
