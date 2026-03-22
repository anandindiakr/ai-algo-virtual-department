import express from 'express';
import { Twilio } from 'twilio';
import { getAgentManager } from '../agents/AgentManager';
import { createClient } from '@deepgram/sdk';
import { ElevenLabsClient } from 'elevenlabs';

const router = express.Router();

// Initialize clients
const twilioClient = new Twilio(
  process.env.TWILIO_ACCOUNT_SID || '',
  process.env.TWILIO_AUTH_TOKEN || ''
);

const deepgram = createClient(process.env.DEEPGRAM_API_KEY || '');
const elevenLabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY || '',
});

const agentManager = getAgentManager();

// Voice webhook - Incoming call handler
router.post('/voice', async (req, res) => {
  const { CallSid, From, To } = req.body;
  
  console.log(`📞 Incoming call: ${CallSid} from ${From} to ${To}`);

  // Create TwiML response
  const twiml = new Twilio.twiml.VoiceResponse();
  
  // Add call to monitor
  const callMonitor = req.app.locals.callMonitor;
  callMonitor.addActiveCall({
    callSid: CallSid,
    from: From,
    to: To,
    department: 'reception',
    status: 'incoming',
    startTime: new Date(),
    language: 'en',
    transcript: [],
  });

  // Greet and start streaming
  twiml.say(
    { voice: 'Polly.Joanna', language: 'en-US' },
    'Thank you for calling AI Algo. How can I help you today? You can say Sales, Support, Finance, or HR.'
  );

  // Start stream for real-time transcription
  const stream = twiml.start().stream({
    url: `wss://${req.headers.host}/api/twilio/stream`,
    track: 'inbound_track',
  });

  // Gather speech input
  twiml.gather({
    input: 'speech',
    language: 'en-US',
    speechTimeout: 'auto',
    speechModel: 'phone_call',
    enhanced: true,
    action: '/api/twilio/process-speech',
    method: 'POST',
  });

  // Fallback if no input
  twiml.say(
    { voice: 'Polly.Joanna', language: 'en-US' },
    'I did not hear you. Please try again.'
  );
  twiml.redirect('/api/twilio/voice');

  res.type('text/xml');
  res.send(twiml.toString());
});

// Process speech input
router.post('/process-speech', async (req, res) => {
  const { CallSid, From, To, SpeechResult, Confidence } = req.body;
  
  console.log(`🎤 Speech from ${CallSid}: "${SpeechResult}" (confidence: ${Confidence})`);

  const twiml = new Twilio.twiml.VoiceResponse();
  const callMonitor = req.app.locals.callMonitor;
  const dbService = req.app.locals.dbService;

  try {
    // Add to transcript
    callMonitor.addTranscriptSegment(CallSid, 'caller', SpeechResult);

    // Process with AI agent
    const context = {
      sessionId: CallSid,
      callSid: CallSid,
      phoneNumber: From,
      dbService,
      callMonitor,
    };

    const result = await agentManager.routeAndProcess(SpeechResult, context);

    // Add AI response to transcript
    callMonitor.addTranscriptSegment(CallSid, 'ai', result.response);

    // Update department if routed
    if (result.route) {
      callMonitor.updateCallDepartment(CallSid, result.route.department);
    }

    // Speak response
    const language = result.language || 'en';
    const voiceConfig = getVoiceConfig(language);
    
    twiml.say(
      { voice: voiceConfig.voice, language: voiceConfig.language },
      result.response
    );

    // Continue conversation
    twiml.gather({
      input: 'speech',
      language: voiceConfig.language,
      speechTimeout: 'auto',
      speechModel: 'phone_call',
      enhanced: true,
      action: '/api/twilio/process-speech',
      method: 'POST',
    });

  } catch (error) {
    console.error('Error processing speech:', error);
    twiml.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      'I apologize, but I encountered an error. Please try again or call back later.'
    );
  }

  res.type('text/xml');
  res.send(twiml.toString());
});

// Status callback
router.post('/status', async (req, res) => {
  const { CallSid, CallStatus, Duration } = req.body;
  
  console.log(`📊 Call ${CallSid} status: ${CallStatus}, duration: ${Duration}`);

  const callMonitor = req.app.locals.callMonitor;

  if (CallStatus === 'completed' || CallStatus === 'failed' || CallStatus === 'busy') {
    // Persist call to database
    await callMonitor.persistCall(CallSid);
    callMonitor.removeActiveCall(CallSid);
    
    // Clear agent session
    agentManager.clearSession(CallSid);
  } else {
    callMonitor.updateCall(CallSid, { status: CallStatus });
  }

  res.sendStatus(200);
});

// SMS webhook
router.post('/sms', async (req, res) => {
  const { From, To, Body, MessageSid } = req.body;
  
  console.log(`💬 SMS from ${From}: "${Body}"`);

  const dbService = req.app.locals.dbService;
  const callMonitor = req.app.locals.callMonitor;

  try {
    // Process with AI agent
    const context = {
      sessionId: MessageSid,
      phoneNumber: From,
      dbService,
      callMonitor,
    };

    const result = await agentManager.routeAndProcess(Body, context);

    // Send response via SMS
    await twilioClient.messages.create({
      from: To,
      to: From,
      body: result.response,
    });

    res.sendStatus(200);
  } catch (error) {
    console.error('Error processing SMS:', error);
    res.sendStatus(500);
  }
});

// WhatsApp webhook
router.post('/whatsapp', async (req, res) => {
  const { From, To, Body, MessageSid, NumMedia } = req.body;
  
  console.log(`💬 WhatsApp from ${From}: "${Body}"`);

  const dbService = req.app.locals.dbService;
  const callMonitor = req.app.locals.callMonitor;

  try {
    // Process with AI agent
    const context = {
      sessionId: MessageSid,
      phoneNumber: From,
      dbService,
      callMonitor,
    };

    const result = await agentManager.routeAndProcess(Body, context);

    // Send response via WhatsApp
    await twilioClient.messages.create({
      from: `whatsapp:${To}`,
      to: `whatsapp:${From}`,
      body: result.response,
    });

    res.sendStatus(200);
  } catch (error) {
    console.error('Error processing WhatsApp:', error);
    res.sendStatus(500);
  }
});

// Transfer call
router.post('/transfer', async (req, res) => {
  const { CallSid, To } = req.body;
  
  console.log(`🔄 Transferring call ${CallSid} to ${To}`);

  try {
    await twilioClient.calls(CallSid).update({
      twiml: new Twilio.twiml.VoiceResponse()
        .say('Please hold while we transfer your call.')
        .dial(To)
        .toString(),
    });

    const callMonitor = req.app.locals.callMonitor;
    callMonitor.updateCall(CallSid, { status: 'transferred' });

    res.json({ success: true });
  } catch (error) {
    console.error('Error transferring call:', error);
    res.status(500).json({ error: 'Transfer failed' });
  }
});

// Get voice configuration for language
function getVoiceConfig(language: string): { voice: string; language: string } {
  const configs: Record<string, { voice: string; language: string }> = {
    en: { voice: 'Polly.Joanna', language: 'en-US' },
    zh: { voice: 'Polly.Zhiyu', language: 'cmn-CN' },
    ta: { voice: 'Polly.Aditi', language: 'ta-IN' },
    hi: { voice: 'Polly.Aditi', language: 'hi-IN' },
    id: { voice: 'Polly.Gadis', language: 'id-ID' },
    ms: { voice: 'Polly.Gadis', language: 'ms-MY' },
  };
  
  return configs[language] || configs.en;
}

export default router;
