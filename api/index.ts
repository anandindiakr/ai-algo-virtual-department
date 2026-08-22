import 'dotenv/config';
import express from 'express';
import cors from 'cors';

// Import routes
import twilioRoutes from '../server/routes/twilio';
import agentRoutes from '../server/routes/agents';
import logRoutes from '../server/routes/logs';
import configRoutes from '../server/routes/config';
import dashboardRoutes from '../server/routes/dashboard';
import documentRoutes from '../server/routes/documents';
import accountingRoutes from '../server/routes/accounting';
import authRoutes from '../server/routes/auth';
import promptRoutes from '../server/routes/prompts';
import meetingRoutes from '../server/routes/meetings';
import auditRoutes from '../server/routes/audit';
import searchRoutes from '../server/routes/search';
import escalationRoutes from '../server/routes/escalations';

// Import middleware & auth helpers
import { twilioSignature } from '../server/middleware/twilioSignature';
import { rateLimit } from '../server/middleware/rateLimit';
import { requireAuth, usingDefaultCredentials } from '../server/services/auth';

// Import services (shared singletons so agents, voice and dashboard see the
// same data)
import { getDatabaseService } from '../server/services/database';
import { getCallMonitorService } from '../server/services/callMonitor';
import { getPromptService } from '../server/services/promptService';
import { isSupabaseConfigured } from '../server/services/supabase';

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting: strict on login (brute-force), generous everywhere else.
app.use('/api/auth/login', rateLimit({ windowMs: 60_000, max: 10 }));
app.use('/api', rateLimit({ windowMs: 60_000, max: 600 }));

// Initialize services
const dbService = getDatabaseService();
// WebSocket is not available on serverless; the monitor still works for
// call state tracking, it just cannot push live updates to browsers.
const callMonitor = getCallMonitorService(undefined, dbService);
// Eagerly load prompts at boot so the first request never races the load.
getPromptService();

// Make services available to routes
app.locals.dbService = dbService;
app.locals.callMonitor = callMonitor;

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

if (usingDefaultCredentials()) {
  console.warn('🔐 AUTH_USERNAME/AUTH_PASSWORD not set — using default credentials (admin/admin). Set both env vars before deploying to production.');
}
if (isSupabaseConfigured()) {
  console.log('🗄️  Supabase storage enabled — org records persist across restarts.');
} else {
  console.log('🗄️  No SUPABASE_URL configured — using in-memory storage.');
}

export default (req: any, res: any) => {
  return app(req, res);
};
