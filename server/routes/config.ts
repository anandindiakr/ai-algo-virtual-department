import express from 'express';

const router = express.Router();

// Mock configuration storage
// In production, use database or environment variables
const config = {
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID || '',
    phoneNumbers: [
      { number: '+6561234567', department: 'reception', label: 'Main Line' },
      { number: '+6561234568', department: 'sales', label: 'Sales Line' },
      { number: '+6561234569', department: 'support', label: 'Support Line' },
    ],
    webhookUrl: process.env.TWILIO_WEBHOOK_URL || '',
  },
  agents: {
    finance: {
      enabled: true,
      autoTransfer: false,
      transferNumber: '+6561234570',
    },
    hr: {
      enabled: true,
      autoTransfer: false,
      transferNumber: '+6561234571',
    },
    reception: {
      enabled: true,
    },
    sales: {
      enabled: true,
      autoTransfer: false,
      transferNumber: '+6561234568',
    },
    support: {
      enabled: true,
      autoTransfer: true,
      transferNumber: '+6561234569',
    },
  },
  languages: {
    enabled: ['en', 'zh', 'ta', 'hi', 'id', 'ms'],
    default: 'en',
  },
  integrations: {
    xero: {
      enabled: false,
      clientId: '',
    },
    talenox: {
      enabled: false,
      apiKey: '',
    },
    hubspot: {
      enabled: false,
      apiKey: '',
    },
  },
};

// Get configuration
router.get('/', (req, res) => {
  // Mask sensitive data
  const safeConfig = {
    ...config,
    twilio: {
      ...config.twilio,
      accountSid: config.twilio.accountSid ? '***' + config.twilio.accountSid.slice(-4) : '',
    },
  };
  res.json({ config: safeConfig });
});

// Update configuration
router.post('/', (req, res) => {
  const updates = req.body;
  
  // Update config (in production, validate and save to database)
  Object.assign(config, updates);
  
  res.json({ success: true, config });
});

// Get Twilio numbers
router.get('/twilio/numbers', (req, res) => {
  res.json({ numbers: config.twilio.phoneNumbers });
});

// Update Twilio number
router.post('/twilio/numbers/:index', (req, res) => {
  const { index } = req.params;
  const updates = req.body;
  
  if (config.twilio.phoneNumbers[Number(index)]) {
    config.twilio.phoneNumbers[Number(index)] = {
      ...config.twilio.phoneNumbers[Number(index)],
      ...updates,
    };
    res.json({ success: true, number: config.twilio.phoneNumbers[Number(index)] });
  } else {
    res.status(404).json({ error: 'Number not found' });
  }
});

// Get agent configuration
router.get('/agents/:department', (req, res) => {
  const { department } = req.params;
  const agentConfig = config.agents[department as keyof typeof config.agents];
  
  if (!agentConfig) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  
  res.json({ config: agentConfig });
});

// Update agent configuration
router.post('/agents/:department', (req, res) => {
  const { department } = req.params;
  const updates = req.body;
  
  if (config.agents[department as keyof typeof config.agents]) {
    config.agents[department as keyof typeof config.agents] = {
      ...config.agents[department as keyof typeof config.agents],
      ...updates,
    };
    res.json({ success: true, config: config.agents[department as keyof typeof config.agents] });
  } else {
    res.status(404).json({ error: 'Agent not found' });
  }
});

// Get language configuration
router.get('/languages', (req, res) => {
  res.json({ config: config.languages });
});

// Update language configuration
router.post('/languages', (req, res) => {
  const updates = req.body;
  config.languages = { ...config.languages, ...updates };
  res.json({ success: true, config: config.languages });
});

export default router;
