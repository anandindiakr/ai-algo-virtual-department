import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

// Import routes
import twilioRoutes from './routes/twilio';
import agentRoutes from './routes/agents';
import logRoutes from './routes/logs';
import configRoutes from './routes/config';
import dashboardRoutes from './routes/dashboard';
import documentRoutes from './routes/documents';
import accountingRoutes from './routes/accounting';
import authRoutes from './routes/auth';
import promptRoutes from './routes/prompts';
import meetingRoutes from './routes/meetings';
import auditRoutes from './routes/audit';
import searchRoutes from './routes/search';
import escalationRoutes from './routes/escalations';

// Import middleware & auth helpers
import { twilioSignature } from './middleware/twilioSignature';
import { rateLimit } from './middleware/rateLimit';
import { requireAuth, getTokenFromQuery, usingDefaultCredentials } from './services/auth';

// Import services
import { getCallMonitorService } from './services/callMonitor';
import { getDatabaseService } from './services/database';
import { getDocumentService } from './services/documentService';
import { getAccountingService } from './services/accountingService';
import { getHRService } from './services/hrService';
import { getReceptionService } from './services/receptionService';
import { getSalesService } from './services/salesService';
import { getVoiceService } from './services/voiceService';
import { getPromptService } from './services/promptService';
import { isSupabaseConfigured } from './services/supabase';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting: strict on login (brute-force), generous everywhere else.
app.use('/api/auth/login', rateLimit({ windowMs: 60_000, max: 10 }));
app.use('/api', rateLimit({ windowMs: 60_000, max: 600 }));

// Initialize services (singletons so voice, SMS, agents and dashboard all
// share the same data and live call state)
const dbService = getDatabaseService();
const callMonitor = getCallMonitorService(wss, dbService);
const documentService = getDocumentService();
const accountingService = getAccountingService();
const hrService = getHRService();
const receptionService = getReceptionService();
const salesService = getSalesService();
const voiceService = getVoiceService();
// Eagerly load prompts at boot so the first request (and the Twilio voice
// greeting) never races the Supabase load.
getPromptService();

// Make services available to routes
app.locals.callMonitor = callMonitor;
app.locals.dbService = dbService;
app.locals.documentService = documentService;
app.locals.accountingService = accountingService;
app.locals.hrService = hrService;
app.locals.receptionService = receptionService;
app.locals.salesService = salesService;
app.locals.voiceService = voiceService;

if (usingDefaultCredentials()) {
  console.warn('🔐 AUTH_USERNAME/AUTH_PASSWORD not set — using default credentials (admin/admin). Set both env vars before deploying to production.');
}

if (isSupabaseConfigured()) {
  console.log('🗄️  Supabase storage enabled — org records persist across restarts.');
} else {
  console.log('🗄️  No SUPABASE_URL configured — using in-memory storage (data resets on restart). Set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY to enable persistence.');
}

// API Routes
// Public: auth, health, and Twilio webhooks (validated by signature).
app.use('/api/auth', authRoutes);
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use('/api/twilio', twilioSignature, twilioRoutes);

// Everything under /api mounted after this point requires a valid session token.
app.use('/api', requireAuth);
app.use('/api/agents', agentRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/config', configRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/accounting', accountingRoutes);
app.use('/api/prompts', promptRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/escalations', escalationRoutes);

// WebSocket handling
wss.on('connection', (ws, req) => {
  const url = req.url || '';
  
  // Check if this is a Twilio media stream
  if (url.includes('/stream')) {
    console.log('📞 Twilio media stream connected');
    
    let callSid: string | null = null;
    
    ws.on('message', (message: Buffer) => {
      try {
        const msg = JSON.parse(message.toString());
        
        if (msg.event === 'start') {
          callSid = msg.start.callSid;
          console.log(`Stream started for call: ${callSid}`);
          
          // Handle stream connection with voice service
          if (callSid) {
            voiceService.handleStreamConnection(ws, callSid);
          }
        }
      } catch (error) {
        console.error('Error handling stream message:', error);
      }
    });
    
    ws.on('close', () => {
      console.log(`📞 Twilio media stream closed for call: ${callSid}`);
    });
    
    ws.on('error', (error) => {
      console.error('Stream WebSocket error:', error);
    });
    
    return;
  }
  
  // Dashboard client connection — require a valid session token (?token=...)
  if (!getTokenFromQuery(url)) {
    console.warn('🚫 Rejected dashboard WebSocket without a valid token');
    ws.close(4001, 'Unauthorized');
    return;
  }
  console.log('📊 Dashboard client connected');
  
  // Send initial active calls
  ws.send(JSON.stringify({
    type: 'init',
    data: { activeCalls: callMonitor.getActiveCalls(), stats: callMonitor.getStats() }
  }));

  ws.on('close', () => {
    console.log('📊 Dashboard client disconnected');
  });
  
  ws.on('error', (error) => {
    console.error('Dashboard WebSocket error:', error);
  });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distDir = path.join(__dirname, '../dist');
  app.use(express.static(distDir));
  // Express 5 no longer accepts the '*' string pattern; use a regex fallback
  // that serves index.html for non-API GET routes (SPA routing).
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/ws')) {
      return next();
    }
    res.sendFile(path.join(distDir, 'index.html'), (err) => {
      if (err) next();
    });
  });
}

// Surface async failures instead of silently crashing the process, so PM2
// logs always show the real reason (and a missing Supabase table or a flaky
// webhook call can never take the whole server down in production).
process.on('unhandledRejection', (reason) => {
  console.error('⚠️  Unhandled promise rejection:', reason);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use by another process.`);
    console.error('   Find it with:  ss -tlnp | grep ' + PORT);
    console.error('   Then either stop that app, or change PORT in .env and update nginx proxy_pass.');
  } else if (err.code === 'EACCES') {
    console.error(`❌ Permission denied binding port ${PORT}. Use a port above 1024, or run as root.`);
  } else {
    console.error('❌ Server error:', err);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`🚀 AI Algo Virtual Department Server running on port ${PORT}`);
  console.log(`📞 Twilio webhook: http://localhost:${PORT}/api/twilio/voice`);
  console.log(`📊 Dashboard API: http://localhost:${PORT}/api/dashboard`);
  console.log(`🔌 WebSocket: ws://localhost:${PORT}/ws`);
});

export { callMonitor, dbService };
