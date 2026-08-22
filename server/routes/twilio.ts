import express from 'express';
import twilio from 'twilio';
import { getAgentManager } from '../agents/AgentManager';
import { getVoiceService } from '../services/voiceService';
import { getReceptionService } from '../services/receptionService';
import { getHRService } from '../services/hrService';
import { getSalesService } from '../services/salesService';
import { getAccountingService } from '../services/accountingService';
import { getPromptService } from '../services/promptService';
import { sendMissedCallAlert } from '../services/notificationService';

const router = express.Router();

// Initialize clients
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID || '',
  process.env.TWILIO_AUTH_TOKEN || ''
);

const agentManager = getAgentManager();
const voiceService = getVoiceService();

// Polly voice + language mapping per supported locale.
// Used for <Gather> speech recognition and <Say> text-to-speech so
// callers get recognized and answered in the language they actually speak.
const POLLY_VOICES: Record<string, { voice: any; language: any }> = {
  en: { voice: 'Polly.Joanna', language: 'en-US' },
  zh: { voice: 'Polly.Zhiyu', language: 'cmn-CN' },
  ta: { voice: 'Polly.Aditi', language: 'ta-IN' },
  hi: { voice: 'Polly.Aditi', language: 'hi-IN' },
  id: { voice: 'Polly.Gadis', language: 'id-ID' },
  ms: { voice: 'Polly.Gadis', language: 'ms-MY' },
};

function getPollyVoice(language?: string) {
  return POLLY_VOICES[language || 'en'] || POLLY_VOICES.en;
}

// Keypad menu: 1=Sales 2=Support 3=Finance 4=HR 0=Reception.
const DTMF_MENU: Record<string, string> = {
  '1': 'sales',
  '2': 'support',
  '3': 'finance',
  '4': 'hr',
  '0': 'reception',
};

// Hand a caller to a department: dial the real number when one is configured,
// otherwise continue the conversation with that department's AI agent so the
// call never dead-ends.
function routeToDepartment(twiml: any, department: string, language: string) {
  const voice = getPollyVoice(language);
  const targetNumber = getDepartmentNumber(department);
  if (targetNumber) {
    twiml.say(
      { voice: voice.voice, language: voice.language },
      voiceService.getTransferMessage(department, language)
    );
    twiml.play(voiceService.getHoldMusicUrl());
    twiml.dial(targetNumber);
    return;
  }
  const greeting = voiceService.getDepartmentGreeting(department, language);
  const gather = twiml.gather({
    input: ['speech', 'dtmf'],
    numDigits: 1,
    language: voice.language,
    speechTimeout: 'auto',
    speechModel: 'phone_call',
    enhanced: true,
    multiLanguage: true,
    action: `/api/twilio/process-speech?dept=${department}`,
    method: 'POST',
  } as any);
  gather.say({ voice: voice.voice, language: voice.language }, greeting);
}

// ============================================
// VOICE WEBHOOKS
// ============================================

// Main voice webhook - Incoming call handler
router.post('/voice', async (req, res) => {
  const { CallSid, From, To, CallStatus } = req.body;
  
  console.log(`📞 Incoming call: ${CallSid} from ${From} to ${To}`);

  try {
    // Initialize call session
    await voiceService.initializeCall(CallSid, From, To);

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

    // Create TwiML response
    const twiml = new twilio.twiml.VoiceResponse();
    
    // Professional greeting with gather. multiLanguage lets Twilio recognise
    // English/Mandarin/Tamil/Hindi/Indonesian/Malay on the FIRST utterance
    // (instead of assuming en-US), and DTMF gives callers a keypad fallback
    // when speech recognition is uncertain or the line is noisy.
    const gather = twiml.gather({
      input: ['speech', 'dtmf'],
      numDigits: 1,
      language: 'en-US',
      speechTimeout: 'auto',
      speechModel: 'phone_call',
      enhanced: true,
      multiLanguage: true,
      action: '/api/twilio/process-speech',
      method: 'POST',
      hints: 'sales, support, finance, HR, reception, AI Receptionist, AI Note Taker, EchoGate, demo, pricing, help',
    } as any);

    // Use Polly for initial greeting (faster than ElevenLabs for first response).
    // A custom receptionist greeting set in the Prompt Editor overrides the default.
    const customGreeting = getPromptService().getCustomGreeting('reception');
    const initialGreeting = customGreeting ||
      "Thank you for calling AI Algo, your AI-powered virtual department. I'm your AI receptionist. How may I assist you today? You can ask about our products, request a demo, or say Sales, Support, Finance, or HR to speak with a specific department.";
    gather.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      initialGreeting
    );

    // Fallback if no input
    twiml.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      "I didn't hear you. Let me try again."
    );
    twiml.redirect('/api/twilio/voice');

    res.type('text/xml');
    res.send(twiml.toString());
  } catch (error) {
    console.error('Error handling incoming call:', error);
    
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      "I'm sorry, we're experiencing technical difficulties. Please try again later."
    );
    twiml.hangup();
    
    res.type('text/xml');
    res.send(twiml.toString());
  }
});

// Process speech + keypad (DTMF) input with AI response.
// `?dept=X` on the action URL means the call is already inside department X's
// conversation, so every turn goes straight to that agent (sticky routing)
// instead of re-running the router.
router.post('/process-speech', async (req, res) => {
  const { CallSid, From, To, SpeechResult, Confidence, Digits } = req.body;
  const activeDept = String((req.query as any).dept || '');
  
  console.log(`🎤 Input from ${CallSid}: speech="${SpeechResult || ''}" digits="${Digits || ''}" dept="${activeDept}"`);

  const twiml = new twilio.twiml.VoiceResponse();
  const callMonitor = req.app.locals.callMonitor;

  // --- Keypad fast-path: caller pressed 1/2/3/4/0 --------------------------
  if (Digits) {
    const department = DTMF_MENU[Digits];
    if (!department) {
      const gather = twiml.gather({
        input: ['speech', 'dtmf'],
        numDigits: 1,
        language: 'en-US',
        speechTimeout: 'auto',
        speechModel: 'phone_call',
        enhanced: true,
        multiLanguage: true,
        action: '/api/twilio/process-speech',
        method: 'POST',
      } as any);
      gather.say(
        { voice: 'Polly.Joanna', language: 'en-US' },
        "That's not a valid option. For Sales press 1, Support 2, Finance 3, HR 4, or press 0 for reception."
      );
      res.type('text/xml');
      res.send(twiml.toString());
      return;
    }
    if (department === 'reception') {
      twiml.redirect('/api/twilio/voice');
    } else {
      callMonitor.updateCallDepartment(CallSid, department);
      routeToDepartment(twiml, department, 'en');
    }
    res.type('text/xml');
    res.send(twiml.toString());
    return;
  }

  // --- Empty speech: re-prompt (keeps the active department if any) --------
  if (!SpeechResult || SpeechResult.trim().length === 0) {
    const session = voiceService.getSession(CallSid);
    const language = session?.language || 'en';
    const voice = getPollyVoice(language);
    const gather = twiml.gather({
      input: ['speech', 'dtmf'],
      numDigits: 1,
      language: voice.language,
      speechTimeout: 'auto',
      speechModel: 'phone_call',
      enhanced: true,
      multiLanguage: true,
      action: activeDept ? `/api/twilio/process-speech?dept=${activeDept}` : '/api/twilio/process-speech',
      method: 'POST',
    } as any);
    gather.say(
      { voice: voice.voice, language: voice.language },
      "I didn't catch that. Could you please speak again, or press 1 for Sales, 2 for Support, 3 for Finance, 4 for HR?"
    );
    res.type('text/xml');
    res.send(twiml.toString());
    return;
  }

  try {
    // Process speech with AI. Inside a department conversation (activeDept)
    // the turn goes straight to that agent; otherwise the router classifies.
    const result = await voiceService.processSpeech(CallSid, SpeechResult, activeDept || undefined);
    
    // Resolve the caller's language AFTER detection so the reply is spoken
    // and recognized in the language the caller actually used.
    const session = voiceService.getSession(CallSid);
    const language = session?.language || 'en';
    const voice = getPollyVoice(language);
    
    // Update call monitor
    callMonitor.addTranscriptSegment(CallSid, 'caller', SpeechResult);
    callMonitor.addTranscriptSegment(CallSid, 'ai', result.response);

    // Router requested a transfer (only when not already in a department).
    if (!activeDept && result.routeTo && result.routeTo !== 'reception') {
      callMonitor.updateCallDepartment(CallSid, result.routeTo);
      const transferMessage = voiceService.getTransferMessage(result.routeTo, language);
      const targetNumber = getDepartmentNumber(result.routeTo);
      if (targetNumber) {
        // Real line configured → announce + hold music + dial.
        twiml.say({ voice: voice.voice, language: voice.language }, transferMessage);
        twiml.play(voiceService.getHoldMusicUrl());
        twiml.dial(targetNumber);
      } else {
        // No direct line → continue with that department's AI agent so the
        // call keeps working instead of ending.
        const greeting = voiceService.getDepartmentGreeting(result.routeTo, language);
        const gather = twiml.gather({
          input: ['speech', 'dtmf'],
          numDigits: 1,
          language: voice.language,
          speechTimeout: 'auto',
          speechModel: 'phone_call',
          enhanced: true,
          multiLanguage: true,
          action: `/api/twilio/process-speech?dept=${result.routeTo}`,
          method: 'POST',
          hints: 'yes, no, goodbye, help',
        } as any);
        gather.say(
          { voice: voice.voice, language: voice.language },
          `${transferMessage} ${greeting}`
        );
      }
    } else {
      // Speak the AI response with Polly in the caller's detected language.
      // (ElevenLabs audio is generated for recordings/preview only; TwiML
      // streaming of that audio would require Media Streams, so Polly is used
      // here to avoid paying for audio that is never played.)
      const gather = twiml.gather({
        input: ['speech', 'dtmf'],
        numDigits: 1,
        language: voice.language,
        speechTimeout: 'auto',
        speechModel: 'phone_call',
        enhanced: true,
        multiLanguage: true,
        action: activeDept ? `/api/twilio/process-speech?dept=${activeDept}` : '/api/twilio/process-speech',
        method: 'POST',
        hints: 'sales, support, finance, HR, reception, AI Receptionist, AI Note Taker, EchoGate, demo, pricing, help, yes, no, goodbye',
      } as any);
      
      gather.say(
        { voice: voice.voice, language: voice.language },
        result.response
      );
    }

  } catch (error) {
    console.error('Error processing speech:', error);
    
    const session = voiceService.getSession(CallSid);
    const language = session?.language || 'en';
    const voice = getPollyVoice(language);
    const fallbackResponse = voiceService.getFallbackResponse(language);
    
    const gather = twiml.gather({
      input: ['speech', 'dtmf'],
      numDigits: 1,
      language: voice.language,
      speechTimeout: 'auto',
      speechModel: 'phone_call',
      enhanced: true,
      multiLanguage: true,
      action: activeDept ? `/api/twilio/process-speech?dept=${activeDept}` : '/api/twilio/process-speech',
      method: 'POST',
    } as any);
    
    gather.say(
      { voice: voice.voice, language: voice.language },
      fallbackResponse
    );
  }

  res.type('text/xml');
  res.send(twiml.toString());
});

// Handle DTMF (keypad) input
router.post('/process-dtmf', async (req, res) => {
  const { CallSid, Digits } = req.body;
  
  console.log(`⌨️ DTMF from ${CallSid}: ${Digits}`);

  const twiml = new twilio.twiml.VoiceResponse();

  const menuOptions: Record<string, string> = {
    '1': 'sales',
    '2': 'support',
    '3': 'finance',
    '4': 'hr',
    '0': 'reception',
  };

  const department = menuOptions[Digits];

  if (department) {
    if (department === 'reception') {
      twiml.redirect('/api/twilio/voice');
    } else {
      twiml.say(
        { voice: 'Polly.Joanna', language: 'en-US' },
        `Connecting you to ${department}. Please hold.`
      );
      twiml.play(voiceService.getHoldMusicUrl());
      
      const departmentNumbers: Record<string, string> = {
        sales: process.env.TWILIO_SALES_NUMBER || '',
        support: process.env.TWILIO_SUPPORT_NUMBER || '',
        finance: process.env.TWILIO_FINANCE_NUMBER || '',
        hr: process.env.TWILIO_HR_NUMBER || '',
      };
      
      const targetNumber = departmentNumbers[department];
      if (targetNumber) {
        twiml.dial(targetNumber);
      }
    }
  } else {
    twiml.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      "That's not a valid option. Let me connect you to reception."
    );
    twiml.redirect('/api/twilio/voice');
  }

  res.type('text/xml');
  res.send(twiml.toString());
});

// ============================================
// CALL STATUS & MANAGEMENT
// ============================================

// Status callback
router.post('/status', async (req, res) => {
  const { CallSid, CallStatus, Duration, From, To } = req.body;
  
  console.log(`📊 Call ${CallSid} status: ${CallStatus}, duration: ${Duration}`);

  const callMonitor = req.app.locals.callMonitor;

  if (CallStatus === 'completed' || CallStatus === 'failed' || CallStatus === 'busy' || CallStatus === 'no-answer') {
    // Alert the org when a call was missed (best effort).
    if (['no-answer', 'busy', 'failed', 'canceled'].includes(CallStatus)) {
      void sendMissedCallAlert(From || 'unknown', 'reception');
    }

    // Get final transcript
    const transcript = voiceService.formatTranscript(CallSid);
    
    // Update call monitor with transcript
    callMonitor.updateCall(CallSid, { 
      status: CallStatus,
      duration: parseInt(Duration) || 0,
      transcript: transcript,
    });
    
    // Persist call to database
    await callMonitor.persistCall(CallSid);
    
    // Remove from active calls
    callMonitor.removeActiveCall(CallSid);
    
    // End voice session
    voiceService.endSession(CallSid);
    
    // Clear agent session
    agentManager.clearSession(CallSid);
    
    console.log(`📞 Call ${CallSid} completed and saved`);
  } else {
    callMonitor.updateCall(CallSid, { status: CallStatus });
  }

  res.sendStatus(200);
});

// Hangup call
router.post('/hangup', async (req, res) => {
  const { CallSid } = req.body;
  
  try {
    await twilioClient.calls(CallSid).update({ status: 'completed' });
    
    voiceService.endSession(CallSid);
    agentManager.clearSession(CallSid);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error hanging up call:', error);
    res.status(500).json({ error: 'Failed to hangup call' });
  }
});

// ============================================
// CALL TRANSFER
// ============================================

// Transfer call to department or number
router.post('/transfer', async (req, res) => {
  const { CallSid, To, Department } = req.body;
  
  console.log(`🔄 Transferring call ${CallSid} to ${To || Department}`);

  try {
    const twiml = new twilio.twiml.VoiceResponse();
    
    // Announce transfer
    twiml.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      `Please hold while I transfer your call to ${Department || 'the appropriate department'}.`
    );
    
    // Play hold music
    twiml.play(voiceService.getHoldMusicUrl());
    
    // Dial the target
    const targetNumber = To || getDepartmentNumber(Department);
    
    if (targetNumber) {
      twiml.dial(targetNumber);
    } else {
      twiml.say(
        { voice: 'Polly.Joanna', language: 'en-US' },
        "I'm sorry, but I'm unable to transfer your call at the moment. Please try again later."
      );
    }

    // Update the call with new TwiML
    await twilioClient.calls(CallSid).update({
      twiml: twiml.toString(),
    });

    // Update call monitor
    const callMonitor = req.app.locals.callMonitor;
    callMonitor.updateCall(CallSid, { 
      status: 'transferred',
      department: Department || 'external',
    });

    res.json({ success: true, message: 'Call transferred' });
  } catch (error) {
    console.error('Error transferring call:', error);
    res.status(500).json({ error: 'Transfer failed' });
  }
});

// Helper function to get department number
function getDepartmentNumber(department?: string): string {
  const numbers: Record<string, string> = {
    sales: process.env.TWILIO_SALES_NUMBER || '',
    support: process.env.TWILIO_SUPPORT_NUMBER || '',
    finance: process.env.TWILIO_FINANCE_NUMBER || '',
    hr: process.env.TWILIO_HR_NUMBER || '',
  };
  
  return department ? numbers[department] || '' : '';
}

// ============================================
// SMS & WHATSAPP
// ============================================

// SMS webhook
router.post('/sms', async (req, res) => {
  const { From, To, Body, MessageSid } = req.body;
  
  console.log(`💬 SMS from ${From}: "${Body}"`);

  const dbService = req.app.locals.dbService;
  const callMonitor = req.app.locals.callMonitor;

  try {
    // Process with AI agent - all department services provided so agents can
    // execute their tools and records are shared org-wide.
    const context = {
      sessionId: MessageSid,
      phoneNumber: From,
      dbService,
      callMonitor,
      receptionService: getReceptionService(),
      hrService: getHRService(),
      salesService: getSalesService(),
      accountingService: getAccountingService(),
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
    
    // Send error response
    await twilioClient.messages.create({
      from: To,
      to: From,
      body: "I'm sorry, I'm having trouble processing your message. Please try again or call us directly.",
    });
    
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
    // Process with AI agent - all department services provided so agents can
    // execute their tools and records are shared org-wide.
    const context = {
      sessionId: MessageSid,
      phoneNumber: From,
      dbService,
      callMonitor,
      receptionService: getReceptionService(),
      hrService: getHRService(),
      salesService: getSalesService(),
      accountingService: getAccountingService(),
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
    
    await twilioClient.messages.create({
      from: `whatsapp:${To}`,
      to: `whatsapp:${From}`,
      body: "I'm sorry, I'm having trouble processing your message. Please try again or call us directly.",
    });
    
    res.sendStatus(500);
  }
});

// ============================================
// REAL-TIME STREAMING (WebSocket)
// ============================================

// NOTE: Twilio Media Streams are handled in server/index.ts on the /ws
// endpoint (path contains '/stream'). No router-level handler needed here.

// ============================================
// VOICE CONFIGURATION
// ============================================

// Get voice configuration for language
router.get('/voice-config/:language', (req, res) => {
  const { language } = req.params;
  
  const configs: Record<string, { voice: string; language: string; name: string }> = {
    en: { voice: 'Polly.Joanna', language: 'en-US', name: 'Joanna' },
    zh: { voice: 'Polly.Zhiyu', language: 'cmn-CN', name: 'Zhiyu' },
    ta: { voice: 'Polly.Aditi', language: 'ta-IN', name: 'Aditi' },
    hi: { voice: 'Polly.Aditi', language: 'hi-IN', name: 'Aditi' },
    id: { voice: 'Polly.Gadis', language: 'id-ID', name: 'Gadis' },
    ms: { voice: 'Polly.Gadis', language: 'ms-MY', name: 'Gadis' },
  };
  
  res.json(configs[language] || configs.en);
});

// Test Twilio credentials with a real API call (no fake delay).
router.post('/test', async (req, res) => {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!sid || !authToken) {
    return res.status(400).json({
      ok: false,
      error: 'Twilio credentials are not configured. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in the environment.',
    });
  }

  try {
    const client = twilio(sid, authToken);
    const account = await client.api.accounts(sid).fetch();
    res.json({ ok: true, friendlyName: account.friendlyName, status: account.status });
  } catch (error) {
    console.error('Twilio credential test failed:', error instanceof Error ? error.message : error);
    res.status(502).json({ ok: false, error: 'Twilio rejected the configured credentials.' });
  }
});

// Generate speech with ElevenLabs (for testing)
router.post('/generate-speech', async (req, res) => {
  const { text, language = 'en' } = req.body;
  
  try {
    const audioBuffer = await voiceService.generateSpeech(text, language);
    
    res.set('Content-Type', 'audio/mpeg');
    res.send(audioBuffer);
  } catch (error) {
    console.error('Error generating speech:', error);
    res.status(500).json({ error: 'Failed to generate speech' });
  }
});

// ============================================
// CALL ANALYTICS
// ============================================

// Get call transcript
router.get('/transcript/:callSid', (req, res) => {
  const { callSid } = req.params;
  
  const transcript = voiceService.getTranscript(callSid);
  const formatted = voiceService.formatTranscript(callSid);
  
  res.json({
    callSid,
    transcript,
    formatted,
  });
});

// Get active calls
router.get('/active-calls', (req, res) => {
  const callMonitor = req.app.locals.callMonitor;
  const sessions = voiceService.getActiveSessions();
  
  // Merge live voice sessions with call-monitor data so the frontend gets
  // the full ActiveCall shape (department, status, to, transcript, duration).
  const calls = sessions.map(s => {
    const monitored = callMonitor.getActiveCalls().find((c: any) => c.callSid === s.callSid);
    return {
      callSid: s.callSid,
      from: s.from,
      to: monitored?.to || s.to || '',
      department: monitored?.department || 'reception',
      status: monitored?.status || 'active',
      startTime: monitored?.startTime || s.lastActivity,
      language: s.language,
      isProcessing: s.isProcessing,
      duration: monitored
        ? Math.floor((Date.now() - monitored.startTime.getTime()) / 1000)
        : Math.floor((Date.now() - s.lastActivity.getTime()) / 1000),
      transcript: monitored?.transcript || [],
    };
  });
  
  res.json({
    count: calls.length,
    calls,
  });
});

export default router;
