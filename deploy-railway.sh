#!/bin/bash

# DueMate Backend Railway Deployment Script
# This script helps deploy the backend to Railway using CLI

echo "🚂 DueMate Backend Railway Deployment"
echo "======================================"

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Install it first:"
    echo "npm install -g @railway/cli"
    exit 1
fi

echo "✅ Railway CLI found"

# Login to Railway
echo "🔐 Logging into Railway..."
railway login

# Create new project or link existing
echo "📦 Setting up Railway project..."
read -p "Do you want to create a new project? (y/n): " create_new

if [ "$create_new" = "y" ]; then
    railway create duemate-backend
else
    railway link
fi

# Set environment variables
echo "🔧 Setting environment variables..."
railway env set NODE_ENV=production
railway env set DATABASE_PATH=/app/data/duemate.db

echo "📋 Current environment variables:"
railway env

# Deploy
echo "🚀 Deploying to Railway..."
railway up

echo "✅ Deployment complete!"
echo "🌐 Your app URL:"
railway status

echo ""
echo "📚 Next steps:"
echo "1. Set up a volume for database persistence in Railway dashboard"
echo "2. Mount volume to /app/data"
echo "3. Test your API endpoints"
echo "4. Update CORS settings for production"
