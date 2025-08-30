# DueMate Backend - Railway Deployment Guide

## Overview
This guide explains how to deploy the DueMate backend to Railway using Docker.

## Prerequisites
1. Railway account (sign up at railway.app)
2. Git repository with your code
3. Railway CLI (optional)

## Deployment Steps

### 1. Connect to Railway
1. Go to [Railway](https://railway.app)
2. Sign in with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Choose your `duemate-backend` repository

### 2. Configure Environment Variables
In Railway dashboard, go to Variables tab and add:

```
NODE_ENV=production
PORT=3000
DATABASE_PATH=/app/data/duemate.db
```

### 3. Add Volume (for persistent SQLite database)
1. In Railway dashboard, go to "Volumes" tab
2. Click "Add Volume"
3. Mount path: `/app/data`
4. Size: 1GB (or as needed)

### 4. Deploy
- Railway will automatically detect the Dockerfile and deploy
- Check the deployment logs for any issues
- Your app will be available at the provided Railway URL

## Local Docker Testing (Optional)

Build and test locally:
```bash
# Build Docker image
docker build -t duemate-backend .

# Run container
docker run -p 3000:3000 -v $(pwd)/database:/app/data duemate-backend
```

## Important Notes

1. **Database Persistence**: The SQLite database is stored in a Railway volume to persist data between deployments.

2. **Environment Variables**: Set these in Railway dashboard:
   - `NODE_ENV=production`
   - `DATABASE_PATH=/app/data/duemate.db`

3. **Health Check**: The app includes a `/health` endpoint for Railway's health monitoring.

4. **CORS**: Currently configured to allow all origins. Update in production as needed.

## API Endpoints
Once deployed, your API will be available at:
- Health check: `https://your-app.railway.app/health`
- Users: `https://your-app.railway.app/api/users`
- All other endpoints maintain the same `/api` prefix

## Monitoring
- Check Railway dashboard for logs and metrics
- Monitor the `/health` endpoint for uptime
- Review database usage in the Volumes section

## Troubleshooting

### Common Issues:
1. **Database errors**: Ensure volume is properly mounted at `/app/data`
2. **Port issues**: Railway automatically assigns PORT environment variable
3. **Memory/CPU limits**: Check Railway usage metrics

### Logs:
Access logs through Railway dashboard or CLI:
```bash
railway logs
```
