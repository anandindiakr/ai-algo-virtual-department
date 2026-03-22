import express from 'express';

const router = express.Router();

// Get dashboard stats
router.get('/stats', async (req, res) => {
  const dbService = req.app.locals.dbService;
  const callMonitor = req.app.locals.callMonitor;
  
  try {
    const dbStats = await dbService.getStats();
    const activeStats = callMonitor.getStats();
    
    res.json({
      stats: {
        ...dbStats,
        ...activeStats,
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get active calls
router.get('/active-calls', (req, res) => {
  const callMonitor = req.app.locals.callMonitor;
  const calls = callMonitor.getActiveCalls();
  const stats = callMonitor.getStats();
  
  res.json({ calls, stats });
});

// Get recent activity
router.get('/activity', async (req, res) => {
  const dbService = req.app.locals.dbService;
  const { limit = 20 } = req.query;
  
  try {
    const [calls, tickets, leads] = await Promise.all([
      dbService.getCallLogs(Number(limit), 0),
      dbService.getTickets(),
      dbService.getLeads(),
    ]);
    
    // Combine and sort by date
    const activities = [
      ...calls.map(c => ({
        type: 'call',
        id: c.id,
        timestamp: c.startTime,
        description: `Call from ${c.from} to ${c.department}`,
        status: c.status,
      })),
      ...tickets.slice(0, Number(limit)).map(t => ({
        type: 'ticket',
        id: t.id,
        timestamp: t.createdAt,
        description: `Ticket created: ${t.title}`,
        status: t.status,
        priority: t.priority,
      })),
      ...leads.slice(0, Number(limit)).map(l => ({
        type: 'lead',
        id: l.id,
        timestamp: l.createdAt,
        description: `New lead: ${l.name} (${l.company || 'Unknown'})`,
        status: l.status,
      })),
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
     .slice(0, Number(limit));
    
    res.json({ activities });
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

// Get department stats
router.get('/departments', async (req, res) => {
  const dbService = req.app.locals.dbService;
  const callMonitor = req.app.locals.callMonitor;
  
  try {
    const calls = await dbService.getCallLogs(1000, 0);
    const tickets = await dbService.getTickets();
    
    const departments = ['sales', 'support', 'finance', 'hr', 'reception'];
    
    const stats = departments.map(dept => ({
      department: dept,
      calls: calls.filter(c => c.department === dept).length,
      tickets: tickets.filter(t => t.department === dept).length,
      activeCalls: callMonitor.getActiveCalls().filter(c => c.department === dept).length,
    }));
    
    res.json({ departments: stats });
  } catch (error) {
    console.error('Error fetching department stats:', error);
    res.status(500).json({ error: 'Failed to fetch department stats' });
  }
});

// Get language stats
router.get('/languages', async (req, res) => {
  const dbService = req.app.locals.dbService;
  
  try {
    const calls = await dbService.getCallLogs(1000, 0);
    
    const languages = ['en', 'zh', 'ta', 'hi', 'id', 'ms'];
    
    const stats = languages.map(lang => ({
      language: lang,
      calls: calls.filter(c => c.language === lang).length,
      label: getLanguageLabel(lang),
    }));
    
    res.json({ languages: stats });
  } catch (error) {
    console.error('Error fetching language stats:', error);
    res.status(500).json({ error: 'Failed to fetch language stats' });
  }
});

// Get hourly call volume
router.get('/hourly-volume', async (req, res) => {
  const dbService = req.app.locals.dbService;
  
  try {
    const calls = await dbService.getCallLogs(1000, 0);
    const today = new Date().toDateString();
    const todayCalls = calls.filter(c => c.startTime.toDateString() === today);
    
    // Group by hour
    const hourly = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      count: todayCalls.filter(c => c.startTime.getHours() === i).length,
    }));
    
    res.json({ hourly });
  } catch (error) {
    console.error('Error fetching hourly volume:', error);
    res.status(500).json({ error: 'Failed to fetch hourly volume' });
  }
});

function getLanguageLabel(code: string): string {
  const labels: Record<string, string> = {
    en: 'English',
    zh: '中文',
    ta: 'தமிழ்',
    hi: 'हिंदी',
    id: 'Bahasa Indonesia',
    ms: 'Bahasa Melayu',
  };
  return labels[code] || code;
}

export default router;
