import express from 'express';

const router = express.Router();

// Get call logs
router.get('/calls', async (req, res) => {
  const dbService = req.app.locals.dbService;
  const { limit = 100, offset = 0 } = req.query;
  
  try {
    const logs = await dbService.getCallLogs(Number(limit), Number(offset));
    res.json({ logs });
  } catch (error) {
    console.error('Error fetching call logs:', error);
    res.status(500).json({ error: 'Failed to fetch call logs' });
  }
});

// Get active calls
router.get('/calls/active', (req, res) => {
  const callMonitor = req.app.locals.callMonitor;
  const calls = callMonitor.getActiveCalls();
  res.json({ calls });
});

// Get specific call log
router.get('/calls/:id', async (req, res) => {
  const { id } = req.params;
  const dbService = req.app.locals.dbService;
  
  try {
    const logs = await dbService.getCallLogs(1000, 0);
    const log = logs.find((l: any) => l.id === id || l.callSid === id);
    
    if (!log) {
      return res.status(404).json({ error: 'Call log not found' });
    }
    
    res.json({ log });
  } catch (error) {
    console.error('Error fetching call log:', error);
    res.status(500).json({ error: 'Failed to fetch call log' });
  }
});

// Get tickets
router.get('/tickets', async (req, res) => {
  const dbService = req.app.locals.dbService;
  const { department } = req.query;
  
  try {
    const tickets = await dbService.getTickets(department as string);
    res.json({ tickets });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// Get leads
router.get('/leads', async (req, res) => {
  const dbService = req.app.locals.dbService;
  
  try {
    const leads = await dbService.getLeads();
    res.json({ leads });
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

export default router;
