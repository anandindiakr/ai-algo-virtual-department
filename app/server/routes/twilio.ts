import express from 'express';
import { Twilio } from 'twilio';
import { getAgentManager } from '../agents/AgentManager';
import { getVoiceService } from '../services/voiceService';
import { getReceptionService } from '../services/receptionService';
import { ElevenLabsClient } from 'elevenlabs';

const router = express.Router();

// Initialize clients
const twilioClient = new Twilio(
  process.env.TWILIO_ACCOUNT_SID || '',
  process.env.TWILIO_AUTH_TOKEN || ''
);

const elevenLabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY || '',
});

const agentManager = getAgentManager();
const voiceService = getVoiceService();

// Cache for generated audio (to avoid regenerating same responses)
const audioCache = new Map<string, Buffer>();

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
    const twiml = new Twilio.twiml.VoiceResponse();
    
    // Professional greeting with gather
    const gather = twiml.gather({
      input: 'speech',
      language: 'en-US',
      speechTimeout: 'auto',
      speechModel: 'phone_call',
      enhanced: true,
      action: '/api/twilio/process-speech',
      method: 'POST',
      hints: 'sales, support, finance, HR, reception, AI Receptionist, AI Note Taker, EchoGate, demo, pricing, help',
    });

    // Use Polly for initial greeting (faster than ElevenLabs for first response)
    gather.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      "Thank you for calling AI Algo, your AI-powered virtual department. I'm your AI receptionist. How may I assist you today? You can ask about our products, request a demo, or say Sales, Support, Finance, or HR to speak with a specific department."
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
    
    const twiml = new Twilio.twiml.VoiceResponse();
    twiml.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      "I'm sorry, we're experiencing technical difficulties. Please try again later."
    );
    twiml.hangup();
    
    res.type('text/xml');
    res.send(twiml.toString());
  }
});

// Process speech input with AI response
router.post('/process-speech', async (req, res) => {
  const { CallSid, From, To, SpeechResult, Confidence } = req.body;
  
  console.log(`🎤 Speech from ${CallSid}: "${SpeechResult}" (confidence: ${Confidence})`);

  const twiml = new Twilio.twiml.VoiceResponse();
  const callMonitor = req.app.locals.callMonitor;

  // Check for hangup or empty speech
  if (!SpeechResult || SpeechResult.trim().length === 0) {
    const gather = twiml.gather({
      input: 'speech',
      language: 'en-US',
      speechTimeout: 'auto',
      speechModel: 'phone_call',
      enhanced: true,
      action: '/api/twilio/process-speech',
      method: 'POST',
    });
    
    gather.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
      "I didn't catch that. Could you please speak again?"
    );
    
    res.type('text/xml');
    res.send(twiml.toString());
    return;
  }

  try {
    // Process speech with AI
    const result = await voiceService.processSpeech(CallSid, SpeechResult);
    
    // Update call monitor
    callMonitor.addTranscriptSegment(CallSid, 'caller', SpeechResult);
    callMonitor.addTranscriptSegment(CallSid, 'ai', result.response);

    // Check if we need to transfer
    if (result.routeTo && result.routeTo !== 'reception') {
      // Transfer to department
      const transferMessage = voiceService.getTransferMessage(result.routeTo, 'en');
      
      twiml.say(
        { voice: 'Polly.Joanna', language: 'en-US' },
        transferMessage
      );
      
      // Play hold music
      twiml.play(voiceService.getHoldMusicUrl());
      
      // Dial the department
      const departmentNumbers: Record<string, string> = {
        sales: process.env.TWILIO_SALES_NUMBER || '',
        support: process.env.TWILIO_SUPPORT_NUMBER || '',
        finance: process.env.TWILIO_FINANCE_NUMBER || '',
        hr: process.env.TWILIO_HR_NUMBER || '',
      };
      
      const targetNumber = departmentNumbers[result.routeTo];
      if (targetNumber) {
        twiml.dial(targetNumber);
      } else {
        // If no direct number, continue with AI
        twiml.say(
          { voice: 'Polly.Joanna', language: 'en-US' },
          "I'm unable to transfer at the moment, but I can help you directly."
        );
      }
      
      callMonitor.updateCallDepartment(CallSid, result.routeTo);
    } else {
      // Generate AI response with ElevenLabs for better quality
      try {
        // Check cache first
        const cacheKey = `${result.response.substring(0, 100)}_en`;
        let audioBuffer = audioCache.get(cacheKey);
        
        if (!audioBuffer) {
          // Generate speech with ElevenLabs
          audioBuffer = await voiceService.generateSpeech(result.response, 'en');
          
          // Cache the audio (limit cache size)
          if (audioCache.size < 100) {
            audioCache.set(cacheKey, audioBuffer);
          }
        }
        
        // Upload audio to a temporary URL (we'll use TwiML with Polly as fallback)
        // For now, use Polly for faster response
        const gather = twiml.gather({
          input: 'speech',
          language: 'en-US',
          speechTimeout: 'auto',
          speechModel: 'phone_call',
          enhanced: true,
          action: '/api/twilio/process-speech',
          method: 'POST',
          hints: 'sales, support, finance, HR, reception, AI Receptionist, AI Note Taker, EchoGate, demo, pricing, help, yes, no, goodbye',
        });
        
        gather.say(
          { voice: 'Polly.Joanna', language: 'en-US' },
          result.response
        );
        
      } catch (ttsError) {
        console.error('TTS error, using fallback:', ttsError);
        
        const gather = twiml.gather({
          input: 'speech',
          language: 'en-US',
          speechTimeout: 'auto',
          speechModel: 'phone_call',
          enhanced: true,
          action: '/api/twilio/process-speech',
          method: 'POST',
        });
        
        gather.say(
          { voice: 'Polly.Joanna', language: 'en-US' },
          result.response
        );
      }
    }

  } catch (error) {
    console.error('Error processing speech:', error);
    
    const fallbackResponse = voiceService.getFallbackResponse('en');
    
    const gather = twiml.gather({
      input: 'speech',
      language: 'en-US',
      speechTimeout: 'auto',
      speechModel: 'phone_call',
      enhanced: true,
      action: '/api/twilio/process-speech',
      method: 'POST',
    });
    
    gather.say(
      { voice: 'Polly.Joanna', language: 'en-US' },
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

  const twiml = new Twilio.twiml.VoiceResponse();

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
    const twiml = new Twilio.twiml.VoiceResponse();
    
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
  const receptionService = getReceptionService();

  try {
    // Process with AI agent
    const context = {
      sessionId: MessageSid,
      phoneNumber: From,
      dbService,
      callMonitor,
      receptionService,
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
  const receptionService = getReceptionService();

  try {
    // Process with AI agent
    const context = {
      sessionId: MessageSid,
      phoneNumber: From,
      dbService,
      callMonitor,
      receptionService,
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

// This endpoint is for WebSocket upgrade - handled separately in server
router.ws = (ws: any, req: any) => {
  console.log('WebSocket connection for media stream');
  
  ws.on('message', (message: Buffer) => {
    try {
      const msg = JSON.parse(message.toString());
      
      if (msg.event === 'start') {
        const { callSid } = msg.start;
        console.log(`Stream started for call: ${callSid}`);
        
        // Handle stream connection
        voiceService.handleStreamConnection(ws, callSid);
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
    }
  });
  
  ws.on('close', () => {
    console.log('WebSocket connection closed');
  });
  
  ws.on('error', (error: any) => {
    console.error('WebSocket error:', error);
  });
};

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
  const sessions = voiceService.getActiveSessions();
  
  res.json({
    count: sessions.length,
    calls: sessions.map(s => ({
      callSid: s.callSid,
      from: s.from,
      language: s.language,
      duration: Math.floor((Date.now() - s.lastActivity.getTime()) / 1000),
      isProcessing: s.isProcessing,
    })),
  });
});

export default router;
