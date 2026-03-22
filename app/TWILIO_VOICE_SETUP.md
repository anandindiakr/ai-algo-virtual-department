# Twilio Voice Integration Setup Guide

## Overview

This guide walks you through setting up Twilio voice integration so external callers can call your AI Algo reception line and speak with the AI Receptionist.

## Architecture

```
Caller → Twilio Phone Number → Webhook → AI Receptionist → Voice Response
                ↓
         Deepgram (Speech-to-Text)
                ↓
         OpenAI (AI Processing)
                ↓
         ElevenLabs/Polly (Text-to-Speech)
                ↓
         Caller hears response
```

## Prerequisites

1. **Twilio Account** with a phone number
2. **Deepgram API Key** (for speech recognition)
3. **ElevenLabs API Key** (for high-quality AI voice)
4. **OpenAI API Key** (for AI processing)
5. **Server deployed** with public URL

---

## Step 1: Get a Twilio Phone Number

### Option A: Buy a New Number
1. Log in to [Twilio Console](https://console.twilio.com)
2. Go to **Phone Numbers** → **Manage** → **Buy a number**
3. Select a Singapore number (or your preferred country)
4. Choose a number with **Voice** capability
5. Click **Buy**

### Option B: Use Existing Number
1. Go to **Phone Numbers** → **Manage** → **Active numbers**
2. Click on your existing number

---

## Step 2: Configure Twilio Webhooks

### Voice Webhook (Incoming Calls)

1. In your Twilio phone number settings, find **Voice & Fax**
2. Under **A CALL COMES IN**, set:
   - **Webhook**: `https://your-domain.com/api/twilio/voice`
   - **HTTP**: `POST`

### Status Callback (Call Events)

1. Under **CALL STATUS CHANGES**, set:
   - **Status Callback**: `https://your-domain.com/api/twilio/status`
   - **HTTP**: `POST`

### Messaging Webhook (SMS/WhatsApp)

1. Under **MESSAGING**, set:
   - **A MESSAGE COMES IN**: `https://your-domain.com/api/twilio/sms`
   - **HTTP**: `POST`

---

## Step 3: Environment Variables

Add these to your `.env` file:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+6512345678

# Optional: Department-specific numbers for transfers
TWILIO_SALES_NUMBER=+6512345679
TWILIO_SUPPORT_NUMBER=+6512345680
TWILIO_FINANCE_NUMBER=+6512345681
TWILIO_HR_NUMBER=+6512345682

# Deepgram (Speech-to-Text)
DEEPGRAM_API_KEY=your_deepgram_api_key_here

# ElevenLabs (Text-to-Speech)
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here

# OpenAI (AI Processing)
OPENAI_API_KEY=your_openai_api_key_here
```

---

## Step 4: Test the Setup

### Test 1: Make a Test Call

1. Call your Twilio phone number
2. You should hear: *"Thank you for calling AI Algo..."*
3. Say something like: *"Tell me about AI Receptionist"*
4. The AI should respond with product information

### Test 2: Department Routing

1. Call your Twilio number
2. Say: *"I want to speak to Sales"*
3. The AI should transfer you (or simulate transfer)

### Test 3: SMS/WhatsApp

1. Send SMS to your Twilio number: *"What products do you offer?"*
2. You should receive a response listing AI Algo products

---

## Step 5: Voice Features

### Supported Languages

The AI Receptionist supports 6 languages:

| Language | Code | Voice |
|----------|------|-------|
| English | `en` | Polly.Joanna / ElevenLabs Adam |
| Chinese (Mandarin) | `zh` | Polly.Zhiyu |
| Tamil | `ta` | Polly.Aditi |
| Hindi | `hi` | Polly.Aditi |
| Indonesian | `id` | Polly.Gadis |
| Malay | `ms` | Polly.Gadis |

### Automatic Language Detection

The AI automatically detects the caller's language and responds accordingly.

### Call Flow

```
1. Caller dials Twilio number
2. AI Receptionist answers with greeting
3. Caller speaks their query
4. Speech → Text (Deepgram)
5. Text → AI Processing (OpenAI)
6. AI Response → Speech (ElevenLabs/Polly)
7. Caller hears response
8. Loop continues until hangup
```

---

## API Endpoints

### Voice Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/twilio/voice` | POST | Incoming call webhook |
| `/api/twilio/process-speech` | POST | Process caller speech |
| `/api/twilio/process-dtmf` | POST | Handle keypad input |
| `/api/twilio/status` | POST | Call status callbacks |
| `/api/twilio/transfer` | POST | Transfer call |
| `/api/twilio/hangup` | POST | Hangup call |

### Messaging Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/twilio/sms` | POST | SMS webhook |
| `/api/twilio/whatsapp` | POST | WhatsApp webhook |

### Utility Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/twilio/transcript/:callSid` | GET | Get call transcript |
| `/api/twilio/active-calls` | GET | List active calls |
| `/api/twilio/voice-config/:lang` | GET | Get voice config |
| `/api/twilio/generate-speech` | POST | Test TTS |

---

## Troubleshooting

### Issue: Calls Not Connecting

**Check:**
1. Webhook URL is publicly accessible (not localhost)
2. HTTPS is enabled (required for production)
3. Server is running and responding

**Test:**
```bash
curl -X POST https://your-domain.com/api/twilio/voice
```

### Issue: AI Not Responding

**Check:**
1. OpenAI API key is valid
2. API key has available credits
3. Check server logs for errors

**Test:**
```bash
# Check if AI agents are working
curl -X POST https://your-domain.com/api/agents/process \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello", "department": "reception"}'
```

### Issue: Speech Not Recognized

**Check:**
1. Deepgram API key is valid
2. Caller is speaking clearly
3. Background noise is minimal

**Solution:**
- Use `speechModel: 'phone_call'` for better phone audio
- Enable `enhanced: true` for better accuracy

### Issue: Voice Quality Poor

**Options:**
1. Switch to ElevenLabs for higher quality (requires API key)
2. Use Amazon Polly (included with Twilio)
3. Adjust voice settings in `voiceService.ts`

---

## Advanced Configuration

### Custom Greeting

Edit `server/services/voiceService.ts`:

```typescript
getGreetingMessage(language: string = 'en'): string {
  const greetings: Record<string, string> = {
    en: "Your custom greeting here...",
    // ... other languages
  };
  return greetings[language] || greetings.en;
}
```

### Custom Hold Music

Replace the hold music URL in `voiceService.ts`:

```typescript
getHoldMusicUrl(): string {
  return 'https://your-cdn.com/your-hold-music.mp3';
}
```

### Department Transfers

Configure department phone numbers in `.env`:

```env
TWILIO_SALES_NUMBER=+6512345679
TWILIO_SUPPORT_NUMBER=+6512345680
```

### Voice Customization

Change the AI voice in `voiceService.ts`:

```typescript
const VOICE_CONFIGS: Record<string, { voiceId: string; language: string; name: string }> = {
  en: { 
    voiceId: 'YOUR_ELEVENLABS_VOICE_ID', // Get from ElevenLabs
    language: 'en-US', 
    name: 'Custom Voice' 
  },
  // ...
};
```

---

## Monitoring

### View Active Calls

Visit your dashboard or call:
```bash
curl https://your-domain.com/api/twilio/active-calls
```

### Get Call Transcript

```bash
curl https://your-domain.com/api/twilio/transcript/CAxxxxxxxx
```

### View Call Logs

All calls are logged in the database and can be viewed in the dashboard.

---

## Cost Considerations

| Service | Cost |
|---------|------|
| Twilio Phone Number | ~$1-3/month |
| Twilio Voice (Inbound) | ~$0.0085/minute |
| Twilio Voice (Outbound) | ~$0.013/minute |
| Deepgram | ~$0.0045/minute |
| ElevenLabs | ~$0.08/1000 characters |
| OpenAI GPT-4 | ~$0.03/1K tokens |

**Estimated cost per 5-minute call:** ~$0.15-0.25

---

## Security Best Practices

1. **Use HTTPS** for all webhooks
2. **Validate Twilio signatures** in production
3. **Store API keys** in environment variables
4. **Rate limit** API endpoints
5. **Log and monitor** all calls

---

## Next Steps

1. ✅ Set up Twilio phone number
2. ✅ Configure webhooks
3. ✅ Add environment variables
4. ✅ Test voice calls
5. ✅ Test SMS/WhatsApp
6. 🔄 Customize greetings and responses
7. 🔄 Set up department transfers
8. 🔄 Monitor and optimize

---

## Support

For issues or questions:
1. Check server logs
2. Verify API keys
3. Test webhooks manually
4. Review Twilio documentation

---

**AI Algo (S) Pte Ltd**
*Your AI-Powered Virtual Receptionist*
