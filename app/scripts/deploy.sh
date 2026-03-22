#!/bin/bash

# AI Algo Virtual Department - Deployment Script
# Usage: ./scripts/deploy.sh [vercel|railway|render]

set -e

echo "🚀 AI Algo Virtual Department - Deployment Script"
echo "================================================"

# Check if deployment target is provided
if [ -z "$1" ]; then
  echo "Usage: ./scripts/deploy.sh [vercel|railway|render]"
  exit 1
fi

DEPLOY_TARGET=$1

case $DEPLOY_TARGET in
  vercel)
    echo "📦 Deploying to Vercel..."
    
    # Check if Vercel CLI is installed
    if ! command -v vercel &> /dev/null; then
      echo "Installing Vercel CLI..."
      npm i -g vercel
    fi
    
    # Build the project
    echo "Building project..."
    npm run build
    
    # Deploy to Vercel
    echo "Deploying to Vercel..."
    vercel --prod
    
    echo "✅ Deployed to Vercel!"
    echo ""
    echo "Next steps:"
    echo "1. Set environment variables in Vercel dashboard"
    echo "2. Configure Twilio webhooks with your Vercel URL"
    ;;
    
  railway)
    echo "📦 Deploying to Railway..."
    
    # Check if Railway CLI is installed
    if ! command -v railway &> /dev/null; then
      echo "Installing Railway CLI..."
      npm i -g @railway/cli
    fi
    
    # Login to Railway
    railway login
    
    # Link project
    railway link
    
    # Deploy
    railway up
    
    echo "✅ Deployed to Railway!"
    echo ""
    echo "Next steps:"
    echo "1. Set environment variables in Railway dashboard"
    echo "2. Configure Twilio webhooks with your Railway URL"
    ;;
    
  render)
    echo "📦 Deploying to Render..."
    echo ""
    echo "Please follow these steps to deploy to Render:"
    echo "1. Push your code to GitHub"
    echo "2. Go to https://dashboard.render.com/"
    echo "3. Click 'New +' and select 'Web Service'"
    echo "4. Connect your GitHub repository"
    echo "5. Configure the service:"
    echo "   - Name: ai-algo-virtual-department"
    echo "   - Environment: Node"
    echo "   - Build Command: npm install && npm run build"
    echo "   - Start Command: npm start"
    echo "6. Add environment variables"
    echo "7. Click 'Create Web Service'"
    echo ""
    echo "✅ Render deployment configured!"
    ;;
    
  *)
    echo "Unknown deployment target: $DEPLOY_TARGET"
    echo "Supported targets: vercel, railway, render"
    exit 1
    ;;
esac

echo ""
echo "📝 Don't forget to:"
echo "1. Set all required environment variables"
echo "2. Configure Twilio webhooks"
echo "3. Test the deployment"
echo ""
echo "For help, refer to the README.md file"
