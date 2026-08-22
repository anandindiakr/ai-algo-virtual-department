import express from 'express';
import { createEscalation, listEscalations, resolveEscalation } from '../services/escalationService';

const router = express.Router();

// List the human-handoff queue (optional ?status=open|resolved)
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const escalations = await listEscalations(status as string | undefined);
    res.json({ escalations });
  } catch (error) {
    console.error('List escalations error:', error);
    res.status(500).json({ error: 'Failed to list escalations' });
  }
});

// Manually raise an escalation (agents also create them via the tool)
router.post('/', async (req, res) => {
  try {
    const { from_name, department, reason, contact, session_id } = req.body || {};
    if (!reason) return res.status(400).json({ error: 'reason is required' });
    const escalation = await createEscalation({
      fromName: from_name,
      department,
      reason,
      contact,
      sessionId: session_id,
    });
    res.json({ success: true, escalation });
  } catch (error) {
    console.error('Create escalation error:', error);
    res.status(500).json({ error: 'Failed to create escalation' });
  }
});

// Mark an escalation resolved
router.post('/:id/resolve', async (req, res) => {
  try {
    const { id } = req.params;
    const escalation = await resolveEscalation(id);
    if (!escalation) return res.status(404).json({ error: 'Escalation not found' });
    res.json({ success: true, escalation });
  } catch (error) {
    console.error('Resolve escalation error:', error);
    res.status(500).json({ error: 'Failed to resolve escalation' });
  }
});

export default router;
