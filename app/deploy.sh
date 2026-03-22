#!/bin/bash

echo "🚀 AI Algo Virtual Department - Vercel Deployment"
echo "=================================================="
echo ""

# Check if vercel is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm i -g vercel
fi

echo ""
echo "🔑 Checking Vercel login..."
vercel whoami || vercel login

echo ""
echo "📁 Deploying from current directory..."
echo ""

# Deploy
vercel --prod

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Go to your Vercel dashboard"
echo "2. Add your environment variables (API keys)"
echo "3. Configure Twilio webhooks"
echo "4. Test your deployment!"
echo ""
echo "📖 Full guide: DEPLOY_VERCEL.md"
