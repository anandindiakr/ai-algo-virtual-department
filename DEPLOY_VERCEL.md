# 🚀 Deploy AI Algo Virtual Department to Vercel

## Method 1: Using Vercel CLI (Easiest)

### Step 1: Install Vercel CLI
```bash
# Open your terminal and run:
npm i -g vercel

# Check if it worked:
vercel --version
```

### Step 2: Login to Vercel
```bash
vercel login
```
- This opens a browser window
- Click "Continue with GitHub" or use email
- Authorize Vercel
- Close the browser tab when done

### Step 3: Deploy
```bash
# Navigate to your project
cd /mnt/okcomputer/output/app

# Deploy!
vercel
```

**You'll be asked:**
- `Set up and deploy "~/app"?` → Type `Y` and press Enter
- `Which scope do you want to deploy to?` → Select your username
- `Link to existing project?` → Type `N` (new project)
- `What's your project name?` → Press Enter (or type a name)
- `In which directory is your code located?` → Press Enter (current directory)

**Wait for deployment...** (2-3 minutes)

### Step 4: Get Your URL
After deployment, you'll see:
```
🔍  Inspect: https://vercel.com/yourname/ai-algo-virtual-department/xxxx
✅  Production: https://ai-algo-virtual-department.vercel.app
```

**Your app is live!** 🎉

---

## Method 2: Using Vercel Dashboard (No CLI)

### Step 1: Push to GitHub

First, create a GitHub repository:

```bash
# Initialize git
cd /mnt/okcomputer/output/app
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit"

# Create GitHub repo and push
# Go to https://github.com/new
# Create a new repository (don't initialize with README)
# Then run:
git remote add origin https://github.com/YOUR_USERNAME/ai-algo-virtual-department.git
git branch -M main
git push -u origin main
```

### Step 2: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **"Add New Project"**
3. Click **"Import Git Repository"**
4. Find and select your `ai-algo-virtual-department` repo
5. Click **"Import"**

### Step 3: Configure Build Settings

On the project setup page:

| Setting | Value |
|---------|-------|
| **Framework Preset** | Select `Vite` |
| **Root Directory** | `./` (default) |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

Click **"Deploy"**

Wait 2-3 minutes for deployment.

---

## ⚙️ Configure Environment Variables

### Step 1: Open Vercel Dashboard
1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click on your `ai-algo-virtual-department` project

### Step 2: Add Environment Variables
1. Click **"Settings"** tab
2. Click **"Environment Variables"** in left sidebar
3. Add each variable one by one:

**Required Variables:**

| Name | Value | Get From |
|------|-------|----------|
| `TWILIO_ACCOUNT_SID` | ACxxxxxxxx... | [Twilio Console](https://console.twilio.com) |
| `TWILIO_AUTH_TOKEN` | your_token | [Twilio Console](https://console.twilio.com) |
| `TWILIO_PHONE_NUMBER` | +6561234567 | Your Twilio number |
| `OPENAI_API_KEY` | sk-... | [OpenAI](https://platform.openai.com/api-keys) |
| `DEEPGRAM_API_KEY` | your_key | [Deepgram](https://console.deepgram.com) |
| `ELEVENLABS_API_KEY` | your_key | [ElevenLabs](https://elevenlabs.io) |

**How to add each:**
1. Type the **Name** (e.g., `OPENAI_API_KEY`)
2. Paste the **Value** (your actual API key)
3. Click **"Add"**
4. Repeat for all variables

### Step 3: Redeploy
After adding all variables:
1. Go to **"Deployments"** tab
2. Click the **3 dots** (...) on the latest deployment
3. Click **"Redeploy"**
4. Click **"Redeploy"** again to confirm

---

## 🔗 Configure Twilio Webhooks

### Step 1: Get Your Vercel URL
Your URL looks like: `https://ai-algo-virtual-department.vercel.app`

### Step 2: Update Twilio
1. Go to [Twilio Console](https://console.twilio.com)
2. Click **Phone Numbers** → **Manage** → **Active Numbers**
3. Click your phone number
4. Update these webhooks:

| Setting | Value |
|---------|-------|
| **A CALL COMES IN** | Webhook → `https://your-url.vercel.app/api/twilio/voice` |
| **CALL STATUS CHANGES** | `https://your-url.vercel.app/api/twilio/status` |
| **A MESSAGE COMES IN** | Webhook → `https://your-url.vercel.app/api/twilio/sms` |

5. Click **"Save Configuration"**

---

## ✅ Test Your Deployment

### Test the Dashboard
1. Open your Vercel URL: `https://your-url.vercel.app`
2. You should see the login/dashboard page
3. Navigate through different pages

### Test a Phone Call
1. Call your Twilio number
2. Check the dashboard - the call should appear!
3. Try saying "I need help with sales"

### Test the API
```bash
# Test health endpoint
curl https://your-url.vercel.app/api/health

# Should return: {"status":"ok","timestamp":"..."}
```

---

## 🔄 Update Your Deployment

When you make changes:

### If using GitHub:
```bash
git add .
git commit -m "Your changes"
git push
```
Vercel will auto-deploy!

### If using CLI:
```bash
vercel --prod
```

---

## 🐛 Troubleshooting

### Problem: "Build Failed"
**Solution:**
1. Check the build logs in Vercel dashboard
2. Make sure all dependencies are in `package.json`
3. Try running `npm run build` locally first

### Problem: "404 Not Found" on API routes
**Solution:**
1. Check `vercel.json` is in your project root
2. Make sure API routes start with `/api/`
3. Redeploy after fixing

### Problem: "Environment variable not found"
**Solution:**
1. Go to Vercel Dashboard → Settings → Environment Variables
2. Check the variable name matches exactly (case-sensitive)
3. Redeploy after adding variables

### Problem: Twilio webhooks not working
**Solution:**
1. Verify webhook URL is correct
2. Make sure it uses `https://` not `http://`
3. Check Twilio error logs in console

---

## 📞 Need Help?

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Twilio Docs**: [twilio.com/docs](https://twilio.com/docs)
- **Check Logs**: Vercel Dashboard → Deployments → Click deployment → Functions tab

---

## 🎉 Success!

Your AI Algo Virtual Department is now live!

**What you have:**
- ✅ Dashboard at `https://your-url.vercel.app`
- ✅ API at `https://your-url.vercel.app/api/...`
- ✅ 24/7 AI phone agents
- ✅ Multilingual support
- ✅ Real-time call monitoring

**Next steps:**
1. Configure your API keys in environment variables
2. Set up Twilio webhooks
3. Test with a phone call
4. Customize agent prompts in the dashboard
