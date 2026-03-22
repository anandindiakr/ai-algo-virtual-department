import type { VercelRequest, VercelResponse } from '@vercel/node';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Import routes
import twilioRoutes from '../server/routes/twilio';
import agentRoutes from '../server/routes/agents';
import logRoutes from '../server/routes/logs';
import configRoutes from '../server/routes/config';
import dashboardRoutes from '../server/routes/dashboard';

// Import services
import { DatabaseService } from '../server/services/database';

dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize services
const dbService = new DatabaseService();

// Make services available to routes
app.locals.dbService = dbService;

// API Routes
app.use('/api/twilio', twilioRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/config', configRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Export for Vercel serverless
export default (req: VercelRequest, res: VercelResponse) => {
  return app(req, res);
};
