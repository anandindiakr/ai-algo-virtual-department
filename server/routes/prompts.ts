import express from 'express';
import { getPromptService } from '../services/promptService';
import { logAudit } from '../services/auditService';

const router = express.Router();

const VALID_DEPARTMENTS = ['finance', 'hr', 'reception', 'sales'];

// Wait for the storage load (Supabase/file) before reading prompts so the
// very first request never answers with stale defaults.
const ensureReady = () => getPromptService().ensureReady();

// Get all agent prompts (defaults + custom overrides)
router.get('/', async (req, res) => {
  await ensureReady();
  res.json({ prompts: getPromptService().getAll() });
});

// Get a single department's prompt
router.get('/:department', async (req, res) => {
  await ensureReady();
  const { department } = req.params;
  const prompt = getPromptService().getDepartment(department);
  if (!prompt) {
    return res.status(404).json({ error: `Unknown department: ${department}` });
  }
  res.json({ prompt });
});

// Save a custom prompt / greeting for a department
router.put('/:department', async (req, res) => {
  await ensureReady();
  const { department } = req.params;
  if (!VALID_DEPARTMENTS.includes(department)) {
    return res.status(400).json({ error: `Unknown department: ${department}` });
  }

  const { systemPrompt, greeting } = req.body || {};
  if (typeof systemPrompt !== 'string' && typeof greeting !== 'string') {
    return res.status(400).json({ error: 'Provide systemPrompt and/or greeting' });
  }
  if (typeof systemPrompt === 'string' && systemPrompt.length > 50000) {
    return res.status(400).json({ error: 'systemPrompt is too long (max 50,000 chars)' });
  }

  getPromptService().save(department, { systemPrompt, greeting });
  void logAudit({
    actor: (req as any).user?.username || 'admin',
    action: 'prompt_update',
    entityType: 'prompt',
    entityId: department,
  });
  res.json({ success: true, prompt: getPromptService().getDepartment(department) });
});

// Reset a department back to its built-in prompt
router.delete('/:department', async (req, res) => {
  await ensureReady();
  const { department } = req.params;
  if (!VALID_DEPARTMENTS.includes(department)) {
    return res.status(400).json({ error: `Unknown department: ${department}` });
  }
  getPromptService().reset(department);
  void logAudit({
    actor: (req as any).user?.username || 'admin',
    action: 'prompt_reset',
    entityType: 'prompt',
    entityId: department,
  });
  res.json({ success: true, prompt: getPromptService().getDepartment(department) });
});

export default router;
