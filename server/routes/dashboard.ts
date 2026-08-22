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
      ...calls.map((c: any) => ({
        type: 'call',
        id: c.id,
        timestamp: c.startTime,
        description: `Call from ${c.from} to ${c.department}`,
        status: c.status,
      })),
      ...tickets.slice(0, Number(limit)).map((t: any) => ({
        type: 'ticket',
        id: t.id,
        timestamp: t.createdAt,
        description: `Ticket created: ${t.title}`,
        status: t.status,
        priority: t.priority,
      })),
      ...leads.slice(0, Number(limit)).map((l: any) => ({
        type: 'lead',
        id: l.id,
        timestamp: l.createdAt,
        description: `New lead: ${l.name} (${l.company || 'Unknown'})`,
        status: l.status,
      })),
    ].sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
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
    
    const stats = departments.map((dept: any) => ({
      department: dept,
      calls: calls.filter((c: any) => c.department === dept).length,
      tickets: tickets.filter((t: any) => t.department === dept).length,
      activeCalls: callMonitor.getActiveCalls().filter((c: any) => c.department === dept).length,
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
    
    const stats = languages.map((lang: any) => ({
      language: lang,
      calls: calls.filter((c: any) => c.language === lang).length,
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
    const todayCalls = calls.filter((c: any) => c.startTime.toDateString() === today);
    
    // Group by hour
    const hourly = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      count: todayCalls.filter((c: any) => c.startTime.getHours() === i).length,
    }));
    
    res.json({ hourly });
  } catch (error) {
    console.error('Error fetching hourly volume:', error);
    res.status(500).json({ error: 'Failed to fetch hourly volume' });
  }
});

// Full analytics bundle: call volume trend, key metrics, department/language
// breakdown and hourly distribution computed from the shared call log store.
router.get('/analytics', async (req, res) => {
  const dbService = req.app.locals.dbService;
  const { range = '30d' } = req.query;

  try {
    const days = range === '24h' ? 1 : range === '7d' ? 7 : range === '90d' ? 90 : 30;
    const windowMs = days * 24 * 60 * 60 * 1000;

    const allCalls = await dbService.getCallLogs(10000, 0);
    const now = Date.now();
    const calls = allCalls.filter((c: any) => now - new Date(c.startTime).getTime() <= windowMs);
    const previousCalls = allCalls.filter((c: any) => {
      const t = new Date(c.startTime).getTime();
      return t <= now - windowMs && t > now - 2 * windowMs;
    });

    const isAnswered = (c: any) => c.status === 'completed' || c.status === 'transferred';
    const isMissed = (c: any) => ['no-answer', 'busy', 'failed', 'canceled'].includes(c.status);
    const answered = calls.filter(isAnswered).length;
    const missed = calls.filter(isMissed).length;
    const inProgress = calls.length - answered - missed;
    const finished = answered + missed;

    const avgDuration = (list: any[]) => {
      const durations = list.filter((c: any) => typeof c.duration === 'number' && c.duration > 0).map((c: any) => c.duration);
      if (durations.length === 0) return 0;
      return Math.round((durations.reduce((a: number, b: number) => a + b, 0) / durations.length) * 10) / 10;
    };

    // Call volume trend: hourly buckets for 24h, daily buckets otherwise.
    const trend: any[] = [];
    if (range === '24h') {
      for (let h = 23; h >= 0; h--) {
        const bucketStart = now - h * 60 * 60 * 1000;
        const bucketEnd = bucketStart + 60 * 60 * 1000;
        const bucket = calls.filter((c: any) => {
          const t = new Date(c.startTime).getTime();
          return t >= bucketStart && t < bucketEnd;
        });
        trend.push({
          label: new Date(bucketStart).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
          calls: bucket.length,
          answered: bucket.filter(isAnswered).length,
          missed: bucket.filter(isMissed).length,
        });
      }
    } else {
      for (let d = days - 1; d >= 0; d--) {
        const dayStart = new Date(now - d * 24 * 60 * 60 * 1000);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
        const bucket = calls.filter((c: any) => {
          const t = new Date(c.startTime).getTime();
          return t >= dayStart.getTime() && t < dayEnd.getTime();
        });
        trend.push({
          label: dayStart.toISOString().slice(0, 10),
          calls: bucket.length,
          answered: bucket.filter(isAnswered).length,
          missed: bucket.filter(isMissed).length,
        });
      }
    }

    const departmentNames = ['sales', 'support', 'finance', 'hr', 'reception'];
    const departments = departmentNames.map((name) => {
      const deptCalls = calls.filter((c: any) => c.department === name);
      return {
        name,
        calls: deptCalls.length,
        avgDuration: avgDuration(deptCalls),
      };
    });

    const languageCodes = ['en', 'zh', 'ta', 'hi', 'id', 'ms'];
    const languages = languageCodes.map((code) => ({
      code,
      name: getLanguageLabel(code),
      value: calls.filter((c: any) => c.language === code).length,
    }));

    const hourly = Array.from({ length: 24 }, (_, i) => ({
      hour: `${String(i).padStart(2, '0')}:00`,
      calls: calls.filter((c: any) => new Date(c.startTime).getHours() === i).length,
    }));

    const prevAnswered = previousCalls.filter(isAnswered).length;
    const prevFinished = prevAnswered + previousCalls.filter(isMissed).length;

    res.json({
      range,
      totalCalls: calls.length,
      answered,
      missed,
      inProgress,
      answerRate: finished > 0 ? Math.round((answered / finished) * 1000) / 10 : 0,
      avgDurationMinutes: avgDuration(calls),
      trend,
      departments,
      languages,
      hourly,
      comparison: {
        totalCalls: previousCalls.length,
        answerRate: prevFinished > 0 ? Math.round((prevAnswered / prevFinished) * 1000) / 10 : 0,
        avgDurationMinutes: avgDuration(previousCalls),
      },
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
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
