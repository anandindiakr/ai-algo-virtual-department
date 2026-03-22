import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';

// Import routes
import twilioRoutes from './routes/twilio';
import agentRoutes from './routes/agents';
import logRoutes from './routes/logs';
import configRoutes from './routes/config';
import dashboardRoutes from './routes/dashboard';

// Import services
import { CallMonitorService } from './services/callMonitor';
import { DatabaseService } from './services/database';

dotenv.config();

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize services
const dbService = new DatabaseService();
const callMonitor = new CallMonitorService(wss, dbService);

// Make services available to routes
app.locals.callMonitor = callMonitor;
app.locals.dbService = dbService;

// API Routes
app.use('/api/twilio', twilioRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/config', configRoutes);
app.use('/api/dashboard', dashboardRoutes);

// WebSocket handling
wss.on('connection', (ws) => {
  console.log('Dashboard client connected');
  
  // Send initial active calls
  ws.send(JSON.stringify({
    type: 'init',
    data: { activeCalls: callMonitor.getActiveCalls(), stats: callMonitor.getStats() }
  }));

  ws.on('close', () => {
    console.log('Dashboard client disconnected');
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

server.listen(PORT, () => {
  console.log(`🚀 AI Algo Virtual Department Server running on port ${PORT}`);
  console.log(`📞 Twilio webhook: http://localhost:${PORT}/api/twilio/voice`);
  console.log(`📊 Dashboard API: http://localhost:${PORT}/api/dashboard`);
  console.log(`🔌 WebSocket: ws://localhost:${PORT}/ws`);
});

export { callMonitor, dbService };
