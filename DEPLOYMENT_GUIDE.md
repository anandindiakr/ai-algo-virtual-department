# AI Algo Virtual Department - Deployment Guide

## Overview

This guide walks you through deploying the AI Algo Virtual Department to **Vercel** for production use.

## Prerequisites

1. **Vercel Account** - [Sign up free](https://vercel.com/signup)
2. **GitHub Account** - For code repository
3. **API Keys**:
   - OpenAI API Key
   - Twilio Account SID & Auth Token
   - Deepgram API Key
   - ElevenLabs API Key

---

## Step 1: Push Code to GitHub

### Option A: Create New Repository

1. Go to [GitHub](https://github.com) and create a new repository
2. Name it `ai-algo-virtual-department`
3. Make it **Private** (recommended for API keys)

### Option B: Push Existing Code

```bash
# Navigate to your project
cd /mnt/okcomputer/output/app

# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - AI Algo Virtual Department"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/ai-algo-virtual-department.git

# Push
git push -u origin main
```

---

## Step 2: Deploy to Vercel

### Method 1: Vercel Dashboard (Recommended)

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Configure project:

**Build & Output Settings:**
- **Framework Preset**: Other
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

**Root Directory**: Leave as `./`

5. Click **Deploy**

### Method 2: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

---

## Step 3: Configure Environment Variables

In Vercel Dashboard:

1. Go to your project **Settings**
2. Click **Environment Variables**
3. Add each variable:

### Required Variables

```bash
# Server Configuration
PORT=3001
NODE_ENV=production

# OpenAI (AI Processing)
OPENAI_API_KEY=sk-your-openai-key-here

# Twilio (Voice/SMS/WhatsApp)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+6512345678

# Optional: Department Transfer Numbers
TWILIO_SALES_NUMBER=+6512345679
TWILIO_SUPPORT_NUMBER=+6512345680
TWILIO_FINANCE_NUMBER=+6512345681
TWILIO_HR_NUMBER=+6512345682

# Deepgram (Speech-to-Text)
DEEPGRAM_API_KEY=your-deepgram-key

# ElevenLabs (Text-to-Speech)
ELEVENLABS_API_KEY=your-elevenlabs-key
```

### How to Get API Keys

#### OpenAI
1. Go to [OpenAI Platform](https://platform.openai.com)
2. Sign up / Log in
3. Go to **API Keys**
4. Click **Create new secret key**
5. Copy the key (you won't see it again!)

#### Twilio
1. Go to [Twilio Console](https://console.twilio.com)
2. Sign up / Log in
3. Your **Account SID** is on the dashboard
4. Go to **Settings** → **API Keys** for Auth Token
5. Buy a phone number in **Phone Numbers** → **Manage**

#### Deepgram
1. Go to [Deepgram Console](https://console.deepgram.com)
2. Sign up / Log in
3. Go to **API Keys**
4. Create a new key

#### ElevenLabs
1. Go to [ElevenLabs](https://elevenlabs.io)
2. Sign up / Log in
3. Go to **Profile** → **API Keys**
4. Create a new key

---

## Step 4: Configure Twilio Webhooks

After deployment, update your Twilio webhooks with your Vercel URL:

### Get Your Vercel URL

Your URL will be: `https://your-project-name.vercel.app`

### Update Twilio Phone Number

1. Go to [Twilio Console](https://console.twilio.com)
2. Go to **Phone Numbers** → **Manage** → **Active numbers**
3. Click your phone number
4. Update webhooks:

| Setting | Value |
|---------|-------|
| **A CALL COMES IN** | Webhook |
| **URL** | `https://your-project.vercel.app/api/twilio/voice` |
| **HTTP** | POST |
| **CALL STATUS CHANGES** | `https://your-project.vercel.app/api/twilio/status` |
| **A MESSAGE COMES IN** | `https://your-project.vercel.app/api/twilio/sms` |

---

## Step 5: Test the Deployment

### Test 1: Health Check

```bash
curl https://your-project.vercel.app/api/health
```

Expected response:
```json
{ "status": "ok", "timestamp": "2024-..." }
```

### Test 2: Dashboard

1. Open `https://your-project.vercel.app`
2. You should see the AI Algo Dashboard
3. Navigate to **Voice Calls** section

### Test 3: Voice Call

1. Call your Twilio phone number
2. You should hear the AI Receptionist greeting
3. Speak your query
4. Check the Voice Calls dashboard for live updates

### Test 4: SMS

Send SMS to your Twilio number:
```
"What products do you offer?"
```

You should receive a response listing AI Algo products.

---

## Step 6: Custom Domain (Optional)

### Add Custom Domain

1. In Vercel Dashboard, go to **Domains**
2. Click **Add**
3. Enter your domain (e.g., `reception.aialgo.sg`)
4. Follow DNS configuration instructions
5. Update Twilio webhooks with new domain

---

## Troubleshooting

### Issue: Build Fails

**Check:**
1. All dependencies in `package.json`
2. No TypeScript errors: `npm run build` locally
3. Correct build command in Vercel settings

**Fix:**
```bash
# Test build locally
cd app
npm install
npm run build
```

### Issue: API Returns 404

**Check:**
1. Server routes are in `server/routes/`
2. Express server is properly configured
3. Environment variables are set

**Fix:**
- Verify `vercel.json` has correct rewrites
- Check Vercel function logs

### Issue: Twilio Webhooks Not Working

**Check:**
1. Webhook URL is correct
2. Uses HTTPS (required)
3. Returns valid TwiML

**Test Webhook:**
```bash
curl -X POST https://your-project.vercel.app/api/twilio/voice
```

### Issue: AI Not Responding

**Check:**
1. `OPENAI_API_KEY` is set correctly
2. API key has available credits
3. Check Vercel logs for errors

**View Logs:**
- Vercel Dashboard → Your Project → **Logs**

### Issue: Voice Quality Poor

**Options:**
1. Switch to ElevenLabs (better quality)
2. Use Amazon Polly (faster)
3. Check network latency

---

## Project Structure

```
ai-algo-virtual-department/
├── server/                 # Backend API
│   ├── agents/            # AI Agents
│   │   ├── SmartAccountingAgent.ts
│   │   ├── SmartHRAgent.ts
│   │   ├── SmartReceptionistAgent.ts
│   │   ├── SmartSalesAgent.ts
│   │   └── RouterAgent.ts
│   ├── routes/            # API Routes
│   │   ├── twilio.ts      # Voice/SMS/WhatsApp
│   │   ├── accounting.ts  # Smart Accounting
│   │   └── agents.ts      # Agent API
│   ├── services/          # Business Logic
│   │   ├── voiceService.ts
│   │   ├── accountingService.ts
│   │   ├── hrService.ts
│   │   └── salesService.ts
│   └── index.ts           # Express server
├── src/                   # Frontend
│   ├── pages/             # Dashboard pages
│   │   ├── Dashboard.tsx
│   │   ├── SmartAccounting.tsx
│   │   ├── VoiceDashboard.tsx
│   │   └── ...
│   ├── components/        # UI Components
│   └── App.tsx
├── dist/                  # Build output
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Monitoring & Logs

### Vercel Dashboard

- **Deployments**: View build history
- **Logs**: Real-time server logs
- **Analytics**: Traffic and performance
- **Settings**: Environment variables

### View Logs

```bash
# Using Vercel CLI
vercel logs your-project-name
```

---

## Scaling

### Vercel Limits (Free Tier)

| Feature | Limit |
|---------|-------|
| Function Duration | 10 seconds |
| Function Memory | 1024 MB |
| Concurrent Functions | 1000 |
| Bandwidth | 100 GB/month |

### For Production

Consider **Vercel Pro** ($20/month) for:
- Longer function duration (5 minutes)
- More concurrent functions
- Priority support

---

## Security Best Practices

1. ✅ **Use HTTPS** (Vercel provides this)
2. ✅ **Store API keys** in Environment Variables
3. ✅ **Validate Twilio signatures** in production
4. ✅ **Rate limit** API endpoints
5. ✅ **Log and monitor** all calls
6. ✅ **Keep dependencies** updated

---

## Cost Estimates

### Vercel (Free Tier)
- Hosting: **Free**
- Bandwidth: **Free** (up to 100GB)
- Functions: **Free** (up to 100GB-hours)

### Third-Party APIs (Monthly Estimate)

| Service | Cost |
|---------|------|
| Twilio Number | ~$3 |
| Twilio Voice (500 min) | ~$4 |
| Deepgram (500 min) | ~$2 |
| ElevenLabs | ~$5 |
| OpenAI GPT-4 | ~$10 |
| **Total** | **~$24/month** |

---

## Next Steps After Deployment

1. ✅ Test voice calls
2. ✅ Test SMS/WhatsApp
3. ✅ Configure department transfer numbers
4. ✅ Customize greeting messages
5. ✅ Set up custom domain
6. ✅ Invite team members
7. 🔄 Monitor call quality
8. 🔄 Review call transcripts
9. 🔄 Optimize AI responses

---

## Support & Resources

- **Vercel Docs**: https://vercel.com/docs
- **Twilio Docs**: https://www.twilio.com/docs
- **OpenAI Docs**: https://platform.openai.com/docs
- **Deepgram Docs**: https://developers.deepgram.com

---

## Quick Reference

### Deploy Commands

```bash
# Deploy to production
vercel --prod

# View logs
vercel logs

# Open dashboard
vercel
```

### Environment Variables Checklist

- [ ] `OPENAI_API_KEY`
- [ ] `TWILIO_ACCOUNT_SID`
- [ ] `TWILIO_AUTH_TOKEN`
- [ ] `TWILIO_PHONE_NUMBER`
- [ ] `DEEPGRAM_API_KEY`
- [ ] `ELEVENLABS_API_KEY`

### Webhook URLs

- Voice: `https://your-domain.com/api/twilio/voice`
- Status: `https://your-domain.com/api/twilio/status`
- SMS: `https://your-domain.com/api/twilio/sms`

---

**AI Algo (S) Pte Ltd**
*Your AI-Powered Virtual Department*

**Status**: ✅ Ready for Deployment
