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
import documentRoutes from './routes/documents';
import accountingRoutes from './routes/accounting';

// Import services
import { CallMonitorService } from './services/callMonitor';
import { DatabaseService } from './services/database';
import { getDocumentService } from './services/documentService';
import { getAccountingService } from './services/accountingService';
import { getHRService } from './services/hrService';
import { getReceptionService } from './services/receptionService';
import { getSalesService } from './services/salesService';
import { getVoiceService } from './services/voiceService';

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
const documentService = getDocumentService();
const accountingService = getAccountingService();
const hrService = getHRService();
const receptionService = getReceptionService();
const salesService = getSalesService();
const voiceService = getVoiceService();

// Make services available to routes
app.locals.callMonitor = callMonitor;
app.locals.dbService = dbService;
app.locals.documentService = documentService;
app.locals.accountingService = accountingService;
app.locals.hrService = hrService;
app.locals.receptionService = receptionService;
app.locals.salesService = salesService;
app.locals.voiceService = voiceService;

// API Routes
app.use('/api/twilio', twilioRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/config', configRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/accounting', accountingRoutes);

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
          voiceService.handleStreamConnection(ws, callSid);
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
  
  // Dashboard client connection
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
