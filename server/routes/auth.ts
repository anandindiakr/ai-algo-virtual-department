import express from 'express';
import { createToken, getCredentials, requireAuth } from '../services/auth';
import { logAudit } from '../services/auditService';

const router = express.Router();

// Login: validates credentials and returns a signed session token.
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const creds = getCredentials();
  if (username === creds.username && password === creds.password) {
    const token = createToken(username);
    void logAudit({ actor: username, action: 'login', entityType: 'auth' });
    res.json({ success: true, token, username });
  } else {
    void logAudit({ actor: username || 'unknown', action: 'login_failed', entityType: 'auth' });
    res.status(401).json({ error: 'Invalid username or password' });
  }
});

// Validate the current token and return the signed-in user.
router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, username: (req as any).user });
});

// Client-side logout (token is discarded by the client).
router.post('/logout', (req, res) => {
  res.json({ success: true });
});

export default router;
