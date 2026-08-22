import express from 'express';

const router = express.Router();

// ---------------------------------------------------------------------------
// Twilio configuration is derived from the environment so the dashboard shows
// what the server is actually configured with (no hardcoded demo numbers).
// Credentials are never editable from the UI — they live in env vars.
// ---------------------------------------------------------------------------

function buildTwilioConfig() {
  const phoneNumbers: Array<{ number: string; department: string; label: string }> = [];

  const addNumber = (envKey: string, department: string, label: string) => {
    const value = process.env[envKey];
    if (value) phoneNumbers.push({ number: value, department, label });
  };

  addNumber('TWILIO_PHONE_NUMBER', 'reception', 'Main Line');
  addNumber('TWILIO_SALES_NUMBER', 'sales', 'Sales Line');
  addNumber('TWILIO_SUPPORT_NUMBER', 'support', 'Support Line');
  addNumber('TWILIO_FINANCE_NUMBER', 'finance', 'Finance Line');
  addNumber('TWILIO_HR_NUMBER', 'hr', 'HR Line');

  return {
    accountSid: process.env.TWILIO_ACCOUNT_SID || '',
    authTokenConfigured: Boolean(process.env.TWILIO_AUTH_TOKEN),
    webhookUrl: process.env.TWILIO_WEBHOOK_URL || '',
    phoneNumbers,
  };
}

function safeConfig() {
  const twilio = buildTwilioConfig();
  return {
    twilio: {
      accountSid: twilio.accountSid ? `***${twilio.accountSid.slice(-4)}` : '',
      authTokenConfigured: twilio.authTokenConfigured,
      webhookUrl: twilio.webhookUrl,
      phoneNumbers: twilio.phoneNumbers,
    },
    languages: {
      enabled: ['en', 'zh', 'ta', 'hi', 'id', 'ms'],
      default: 'en',
    },
    managedViaEnv: true,
  };
}

// Get configuration (masked).
router.get('/', (_req, res) => {
  res.json({ config: safeConfig() });
});

// Twilio credentials and numbers are environment-managed. Accept the write so
// existing UI flows keep working, but return the env-derived config instead of
// pretending to persist secrets server-side.
router.post('/', (_req, res) => {
  res.json({ success: true, managedViaEnv: true, config: safeConfig() });
});

// Get the configured Twilio numbers.
router.get('/twilio/numbers', (_req, res) => {
  res.json({ numbers: buildTwilioConfig().phoneNumbers });
});

export default router;
