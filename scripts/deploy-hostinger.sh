#!/bin/bash
# ============================================================================
# AI Algo Virtual Department — Hostinger VPS deploy script (PM2)
# Run this FROM the VPS, inside the cloned repo directory:
#     bash scripts/deploy-hostinger.sh
#
# Requirements on the VPS (done once):
#   - Node.js 20+  (https://nodejs.org or Hostinger hPanel → Node.js selector)
#   - PM2:         npm i -g pm2
#   - A .env file with your real keys (copy .env.example and fill it in)
# ============================================================================
set -e

echo "🚀 AI Algo Virtual Department — Hostinger VPS deploy"
echo "====================================================="

cd "$(dirname "$0")/.."

# 1. Safety check: .env must exist (it is gitignored, so the clone won't have it)
if [ ! -f .env ]; then
  echo ""
  echo "❌ .env file not found."
  echo "   Run:  cp .env.example .env"
  echo "   Then fill in your real keys (Twilio, OpenAI, Deepgram, ElevenLabs,"
  echo "   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, AUTH_USERNAME, AUTH_PASSWORD)."
  echo "   NEVER commit .env to git."
  exit 1
fi

# 2. Pull the latest code
echo "1/5 Pulling latest code..."
git pull origin main

# 3. Install dependencies (npm ci needs package-lock.json; use npm install if you get lock errors)
echo "2/5 Installing dependencies..."
npm ci || npm install

# 4. Build the client + typecheck
echo "3/5 Building the app..."
npm run build

# 5. Restart with PM2 (auto-start on reboot via: pm2 startup && pm2 save)
echo "4/5 Starting / restarting with PM2..."
if pm2 describe aialgo > /dev/null 2>&1; then
  pm2 restart aialgo --update-env
else
  pm2 start npm --name aialgo -- start
fi
pm2 save

echo ""
echo "5/5 ✅ Deployed!"
echo "   Logs:   pm2 logs aialgo"
echo "   Status: pm2 status"
echo ""
echo "   Your app listens on http://localhost:3001 (or the PORT in your .env)."
echo "   Next: point a domain at this VPS and reverse-proxy (nginx/Apache) to"
echo "   port 3001 with HTTPS + WebSocket upgrade. See HOSTINGER_DEPLOYMENT.md."
