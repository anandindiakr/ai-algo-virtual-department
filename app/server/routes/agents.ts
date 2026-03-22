import express from 'express';
import { getAgentManager } from '../agents/AgentManager';

const router = express.Router();
const agentManager = getAgentManager();

// Get all agents
router.get('/', (req, res) => {
  const agents = agentManager.getAllAgents();
  res.json({ agents });
});

// Get agent by department
router.get('/:department', (req, res) => {
  const { department } = req.params;
  const agent = agentManager.getAgent(department as any);
  
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  
  res.json({
    department,
    name: agent.getName(),
  });
});

// Process message with specific agent
router.post('/:department/process', async (req, res) => {
  const { department } = req.params;
  const { message, sessionId, context = {} } = req.body;
  
  const dbService = req.app.locals.dbService;
  const callMonitor = req.app.locals.callMonitor;
  
  try {
    const result = await agentManager.processWithAgent(
      department as any,
      message,
      {
        sessionId: sessionId || `web-${Date.now()}`,
        dbService,
        callMonitor,
        ...context,
      }
    );
    
    res.json(result);
  } catch (error) {
    console.error('Error processing with agent:', error);
    res.status(500).json({ error: 'Processing failed' });
  }
});

// Route and process message
router.post('/route', async (req, res) => {
  const { message, sessionId, context = {} } = req.body;
  
  const dbService = req.app.locals.dbService;
  const callMonitor = req.app.locals.callMonitor;
  
  try {
    const result = await agentManager.routeAndProcess(
      message,
      {
        sessionId: sessionId || `web-${Date.now()}`,
        dbService,
        callMonitor,
        ...context,
      }
    );
    
    res.json(result);
  } catch (error) {
    console.error('Error routing message:', error);
    res.status(500).json({ error: 'Routing failed' });
  }
});

export default router;
