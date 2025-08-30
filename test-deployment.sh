#!/bin/bash

# Test script for deployed DueMate backend
# Usage: ./test-deployment.sh <your-railway-url>

if [ -z "$1" ]; then
    echo "Usage: $0 <railway-app-url>"
    echo "Example: $0 https://duemate-backend-production.up.railway.app"
    exit 1
fi

BASE_URL=$1

echo "🧪 Testing DueMate Backend Deployment"
echo "====================================="
echo "Base URL: $BASE_URL"
echo ""

# Test health endpoint
echo "1. Testing health endpoint..."
health_response=$(curl -s -w "%{http_code}" "$BASE_URL/health")
health_code="${health_response: -3}"
if [ "$health_code" = "200" ]; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed (HTTP $health_code)"
fi

# Test users endpoint
echo ""
echo "2. Testing users endpoint..."
users_response=$(curl -s -w "%{http_code}" "$BASE_URL/api/users")
users_code="${users_response: -3}"
if [ "$users_code" = "200" ]; then
    echo "✅ Users endpoint accessible"
else
    echo "❌ Users endpoint failed (HTTP $users_code)"
fi

# Test CORS
echo ""
echo "3. Testing CORS headers..."
cors_headers=$(curl -s -I -H "Origin: https://example.com" "$BASE_URL/health" | grep -i "access-control")
if [ -n "$cors_headers" ]; then
    echo "✅ CORS headers present"
    echo "   $cors_headers"
else
    echo "❌ CORS headers not found"
fi

echo ""
echo "🎉 Deployment test complete!"
echo ""
echo "📋 API Endpoints:"
echo "   Health: $BASE_URL/health"
echo "   Users: $BASE_URL/api/users"
echo "   Courses: $BASE_URL/api/courses"
echo "   Assignments: $BASE_URL/api/assignments"
