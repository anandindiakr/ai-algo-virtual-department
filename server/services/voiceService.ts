import { v4 as uuidv4 } from 'uuid';
import { ElevenLabsClient } from 'elevenlabs';
import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';
import { WebSocket } from 'ws';
import { getAgentManager } from '../agents/AgentManager';
import { getDatabaseService } from './database';
import { getCallMonitorService } from './callMonitor';
import { getReceptionService } from './receptionService';
import { getHRService } from './hrService';
import { getSalesService } from './salesService';
import { getAccountingService } from './accountingService';

// Initialize clients
const elevenLabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY || '',
});

// Deepgram client is created lazily so the server can boot without a key;
// live transcription simply won't be available until DEEPGRAM_API_KEY is set.
function getDeepgramClient(): any {
  if (!process.env.DEEPGRAM_API_KEY) return null;
  return createClient(process.env.DEEPGRAM_API_KEY);
}

// Voice configuration for different languages
const VOICE_CONFIGS: Record<string, { voiceId: string; language: string; name: string }> = {
  en: { 
    voiceId: 'Xb7hH8MSUJpSbSDYk0k2', // Adam - Professional male
    language: 'en-US', 
    name: 'Adam' 
  },
  zh: { 
    voiceId: 'XB0fDUnXU5powFXDhCwa', // Chinese female
    language: 'zh-CN', 
    name: 'Xiaoxiao' 
  },
  ta: { 
    voiceId: 'XB0fDUnXU5powFXDhCwa', // Fallback to multilingual
    language: 'ta-IN', 
    name: 'Priya' 
  },
  hi: { 
    voiceId: 'XB0fDUnXU5powFXDhCwa', // Hindi female
    language: 'hi-IN', 
    name: 'Aarti' 
  },
  id: { 
    voiceId: 'XB0fDUnXU5powFXDhCwa', // Indonesian
    language: 'id-ID', 
    name: 'Gadis' 
  },
  ms: { 
    voiceId: 'XB0fDUnXU5powFXDhCwa', // Malay
    language: 'ms-MY', 
    name: 'Aisyah' 
  },
};

// Active call sessions
interface CallSession {
  callSid: string;
  from: string;
  to: string;
  language: string;
  transcript: Array<{ speaker: 'caller' | 'ai'; text: string; timestamp: Date }>;
  context: any;
  lastActivity: Date;
  isProcessing: boolean;
  streamSid?: string;
  deepgramConnection?: any;
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
}

const activeSessions = new Map<string, CallSession>();

export class VoiceService {
  // Initialize a new call session
  async initializeCall(callSid: string, from: string, to: string): Promise<CallSession> {
    const session: CallSession = {
      callSid,
      from,
      to,
      language: 'en', // Default to English, will detect
      transcript: [],
      context: {
        callSid,
        phoneNumber: from,
        isVoiceCall: true,
      },
      lastActivity: new Date(),
      isProcessing: false,
      conversationHistory: [],
    };
    
    activeSessions.set(callSid, session);
    
    console.log(`📞 Call session initialized: ${callSid} from ${from}`);
    
    return session;
  }

  // Get greeting message for receptionist
  getGreetingMessage(language: string = 'en'): string {
    const greetings: Record<string, string> = {
      en: "Thank you for calling AI Algo, your AI-powered virtual department. I'm your AI receptionist. How may I assist you today? You can ask about our products, request a demo, or say Sales, Support, Finance, or HR to speak with a specific department.",
      zh: "感谢您致电AI Algo，您的人工智能虚拟部门。我是您的AI接待员。今天我能为您做些什么？您可以询问我们的产品，请求演示，或者说销售、支持、财务或人力资源以与特定部门联系。",
      ta: "AI Algoவை அழைத்ததற்கு நன்றி, உங்கள் AI-இயங்கும் மெய்நிகர் துறை. நான் உங்கள் AI வரவேற்பாளர். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?",
      hi: "AI Algo को कॉल करने के लिए धन्यवाद, आपका AI-संचालित आभासी विभाग। मैं आपका AI रिसेप्शनिस्ट हूं। आज मैं आपकी कैसे सहायता कर सकता हूं?",
      id: "Terima kasih telah menelepon AI Algo, departemen virtual bertenaga AI Anda. Saya adalah resepsionis AI Anda. Bagaimana saya dapat membantu Anda hari ini?",
      ms: "Terima kasih kerana menelefon AI Algo, jabatan maya anda yang dikuasakan AI. Saya adalah jurutera AI anda. Bagaimana saya boleh membantu anda hari ini?",
    };
    
    return greetings[language] || greetings.en;
  }

  // Generate speech using ElevenLabs
  async generateSpeech(text: string, language: string = 'en'): Promise<Buffer> {
    try {
      const config = VOICE_CONFIGS[language] || VOICE_CONFIGS.en;
      
      console.log(`🔊 Generating speech: "${text.substring(0, 50)}..." in ${config.language}`);
      
      const audio = await elevenLabs.generate({
        voice: config.voiceId,
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.5,
          use_speaker_boost: true,
        },
      });
      
      // Convert stream to buffer
      const chunks: Buffer[] = [];
      for await (const chunk of audio) {
        chunks.push(Buffer.from(chunk));
      }
      
      return Buffer.concat(chunks);
    } catch (error) {
      console.error('Error generating speech:', error);
      throw error;
    }
  }

  // Process caller speech and get AI response. When `department` is provided
  // the conversation stays with that department's agent (no re-routing), so a
  // caller already talking to Sales stays with Sales instead of being
  // re-classified by the router on every turn.
  async processSpeech(
    callSid: string,
    speechText: string,
    department?: string
  ): Promise<{ response: string; action?: string; routeTo?: string }> {
    const session = activeSessions.get(callSid);
    if (!session) {
      throw new Error('Call session not found');
    }

    // Mark as processing
    session.isProcessing = true;
    session.lastActivity = new Date();

    // Add to transcript
    session.transcript.push({
      speaker: 'caller',
      text: speechText,
      timestamp: new Date(),
    });

    // Add to conversation history
    session.conversationHistory.push({
      role: 'user',
      content: speechText,
    });

    try {
      // Detect language from speech
      const detectedLanguage = await this.detectLanguage(speechText);
      if (detectedLanguage && detectedLanguage !== session.language) {
        session.language = detectedLanguage;
        console.log(`🌐 Language detected: ${detectedLanguage}`);
      }

      // Get AI response using Receptionist Agent
      const agentManager = getAgentManager();
      
      // Every department agent is given access to the same shared services so
      // a lead captured here is the same lead Finance/HR see in the dashboard.
      const context = {
        sessionId: callSid,
        callSid,
        phoneNumber: session.from,
        language: session.language,
        isVoiceCall: true,
        conversationHistory: session.conversationHistory,
        dbService: getDatabaseService(),
        callMonitor: getCallMonitorService(),
        receptionService: getReceptionService(),
        hrService: getHRService(),
        salesService: getSalesService(),
        accountingService: getAccountingService(),
      };

      const result: any = department
        ? await agentManager.processWithAgent(department as any, speechText, context)
        : await agentManager.routeAndProcess(speechText, context);

      // Add AI response to history
      session.conversationHistory.push({
        role: 'assistant',
        content: result.response,
      });

      // Add to transcript
      session.transcript.push({
        speaker: 'ai',
        text: result.response,
        timestamp: new Date(),
      });

      // Limit conversation history to last 10 exchanges
      if (session.conversationHistory.length > 20) {
        session.conversationHistory = session.conversationHistory.slice(-20);
      }

      session.isProcessing = false;

      return {
        response: result.response,
        action: result.route?.department,
        // Only report a transfer target when the router just routed (i.e. the
        // call is not already inside a department conversation).
        routeTo: department ? undefined : result.route?.department,
      };
    } catch (error) {
      console.error('Error processing speech:', error);
      session.isProcessing = false;
      
      return {
        response: this.getFallbackResponse(session.language),
      };
    }
  }

  // Detect language from text
  async detectLanguage(text: string): Promise<string> {
    // Simple language detection based on character patterns + common words.
    // NOTE: Twilio <Gather> already transcribes in the caller's language when
    // configured; this runs on the resulting text to pick the reply voice.
    if (/[\u4e00-\u9fa5]/.test(text)) return 'zh';
    if (/[\u0b80-\u0bff]/.test(text)) return 'ta';
    if (/[\u0900-\u097f]/.test(text)) return 'hi';
    
    // Malay/Indonesian use Latin script - detect via common stopwords.
    const idMsWords = /\b(dan|yang|untuk|dengan|dari|saya|kamu|terima kasih|bagaimana|boleh|sila|kepada|tidak)\b/i;
    if (idMsWords.test(text)) return 'ms';
    
    // Default to English
    return 'en';
  }

  // Handle real-time streaming with Deepgram
  async handleStreamConnection(ws: WebSocket, callSid: string): Promise<void> {
    const session = activeSessions.get(callSid);
    if (!session) {
      console.error(`Stream connection for unknown call: ${callSid}`);
      ws.close();
      return;
    }

    console.log(`🎙️ Stream connected for call: ${callSid}`);

    const deepgram = getDeepgramClient();
    if (!deepgram) {
      console.warn('Deepgram API key not set - live transcription disabled');
      return;
    }

    // Create Deepgram live transcription
    const connection = deepgram.listen.live({
      model: 'nova-2-phonecall',
      language: session.language,
      smart_format: true,
      interim_results: true,
      utterance_end_ms: 1000,
      vad_events: true,
      endpointing: 300,
    });

    session.deepgramConnection = connection;

    // Handle transcription results
    connection.on(LiveTranscriptionEvents.Transcript, async (data: any) => {
      const transcript = data.channel.alternatives[0].transcript;
      const isFinal = data.is_final;

      if (transcript && isFinal && !session.isProcessing) {
        console.log(`🎤 Caller said: "${transcript}"`);
        
        // Process the speech
        const result = await this.processSpeech(callSid, transcript);
        
        // Generate speech response
        const audioBuffer = await this.generateSpeech(result.response, session.language);
        
        // Send audio back via WebSocket (would need Twilio Media Streams)
        // For now, we'll use the gather/response pattern
      }
    });

    connection.on(LiveTranscriptionEvents.UtteranceEnd, () => {
      console.log('Utterance ended');
    });

    connection.on(LiveTranscriptionEvents.Error, (error: any) => {
      console.error('Deepgram error:', error);
    });

    // Handle incoming audio from Twilio
    ws.on('message', (message: Buffer) => {
      try {
        const msg = JSON.parse(message.toString());
        
        if (msg.event === 'media') {
          // Forward audio to Deepgram
          const audio = Buffer.from(msg.media.payload, 'base64');
          (connection.send as any)(audio);
        } else if (msg.event === 'start') {
          session.streamSid = msg.streamSid;
          console.log(`Stream started: ${msg.streamSid}`);
        } else if (msg.event === 'stop') {
          console.log('Stream stopped');
          connection.finish();
        }
      } catch (error) {
        console.error('Error processing stream message:', error);
      }
    });

    ws.on('close', () => {
      console.log(`Stream closed for call: ${callSid}`);
      connection.finish();
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  }

  // Get call session
  getSession(callSid: string): CallSession | undefined {
    return activeSessions.get(callSid);
  }

  // End call session
  endSession(callSid: string): void {
    const session = activeSessions.get(callSid);
    if (session?.deepgramConnection) {
      session.deepgramConnection.finish();
    }
    activeSessions.delete(callSid);
    console.log(`📞 Call session ended: ${callSid}`);
  }

  // Get all active sessions
  getActiveSessions(): CallSession[] {
    return Array.from(activeSessions.values());
  }

  // Get session transcript
  getTranscript(callSid: string): Array<{ speaker: 'caller' | 'ai'; text: string; timestamp: Date }> {
    const session = activeSessions.get(callSid);
    return session?.transcript || [];
  }

  // Format transcript for display
  formatTranscript(callSid: string): string {
    const session = activeSessions.get(callSid);
    if (!session) return '';

    return session.transcript
      .map(t => `[${t.speaker.toUpperCase()}] ${t.text}`)
      .join('\n');
  }

  // Get fallback response when AI fails
  getFallbackResponse(language: string = 'en'): string {
    const responses: Record<string, string> = {
      en: "I'm sorry, I didn't catch that. Could you please repeat? Or you can say 'Sales', 'Support', 'Finance', or 'HR' to speak with a specific department.",
      zh: "对不起，我没听清楚。请您再说一遍好吗？或者您可以说'销售'、'支持'、'财务'或'人力资源'与特定部门联系。",
      ta: "மன்னிக்கவும், எனக்கு புரியவில்லை. தயவுசெய்து மீண்டும் சொல்லுங்களா?",
      hi: "मुझे खेद है, मुझे वह समझ नहीं आया। क्या आप कृपया दोहरा सकते हैं?",
      id: "Maaf, saya tidak mendengarnya. Bisakah Anda mengulangi?",
      ms: "Maaf, saya tidak mendengarnya. Bolehkah anda mengulangi?",
    };
    
    return responses[language] || responses.en;
  }

  // Greeting used when handing a caller to a department's AI agent (used when
  // no physical department number is configured).
  getDepartmentGreeting(department: string, language: string = 'en'): string {
    const greetings: Record<string, Record<string, string>> = {
      en: {
        sales: "You're now speaking with our Sales & Customer Care team. How can I help you today?",
        support: "You're now speaking with our Customer Support team. How can I help you today?",
        finance: "You're now speaking with our Finance & Accounts team. How can I help you today?",
        hr: "You're now speaking with our HR team. How can I help you today?",
        reception: "Welcome back to AI Algo reception. How can I help you?",
      },
      zh: {
        sales: "您现在正在与我们的销售与客户服务团队通话。今天有什么可以帮您？",
        support: "您现在正在与我们的客户支持团队通话。今天有什么可以帮您？",
        finance: "您现在正在与我们的财务与会计团队通话。今天有什么可以帮您？",
        hr: "您现在正在与人力资源团队通话。今天有什么可以帮您？",
        reception: "欢迎回到AI Algo前台。有什么可以帮您？",
      },
    };
    const lang = greetings[language] || greetings.en;
    return lang[department] || lang.reception;
  }

  // Get transfer message
  getTransferMessage(department: string, language: string = 'en'): string {
    const messages: Record<string, Record<string, string>> = {
      en: {
        sales: "I'll transfer you to our Sales team now. Please hold.",
        support: "I'll transfer you to our Customer Support team now. Please hold.",
        finance: "I'll transfer you to our Finance department now. Please hold.",
        hr: "I'll transfer you to our HR department now. Please hold.",
        reception: "Let me connect you with our reception. Please hold.",
      },
      zh: {
        sales: "我现在将您转接到我们的销售团队。请稍等。",
        support: "我现在将您转接到我们的客户支持团队。请稍等。",
        finance: "我现在将您转接到我们的财务部门。请稍等。",
        hr: "我现在将您转接到我们的人力资源部门。请稍等。",
        reception: "让我为您接通接待处。请稍等。",
      },
    };
    
    const langMessages = messages[language] || messages.en;
    return langMessages[department] || langMessages.reception;
  }

  // Get hold music URL
  getHoldMusicUrl(): string {
    // Return a URL to hold music (could be hosted on your CDN)
    return 'https://api.twilio.com/cowbell.mp3';
  }
}

// Singleton instance
let voiceService: VoiceService | null = null;

export function getVoiceService(): VoiceService {
  if (!voiceService) {
    voiceService = new VoiceService();
  }
  return voiceService;
}
