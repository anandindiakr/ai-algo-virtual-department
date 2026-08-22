import express from 'express';
import { listAuditLogs } from '../services/auditService';

const router = express.Router();

// List audit records (optional ?action= & ?limit=)
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 100, 500);
    const action = req.query.action as string | undefined;
    const logs = await listAuditLogs(limit, action);
    res.json({ logs });
  } catch (error) {
    console.error('List audit logs error:', error);
    res.status(500).json({ error: 'Failed to list audit logs' });
  }
});

export default router;
