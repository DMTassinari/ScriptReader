# Render.com Deployment Guide for ScriptReader

## Quick Deploy (5 minutes)

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

### Step 2: Deploy on Render
1. Go to [render.com](https://render.com) and sign up/login
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub account and select the **ScriptReader** repository
4. Render will auto-detect the `render.yaml` configuration
5. Click **"Create Web Service"**

That's it! Render will:
- Install Python 3.11
- Install dependencies from requirements.txt
- Start your app with Gunicorn
- Give you a free `.onrender.com` URL

### Step 3: Monitor Deployment
- Watch the build logs in Render dashboard
- Once deployed, your app will be live at: `https://scriptreader-XXXXX.onrender.com`
- Health check available at: `/health`

## Configuration

### Environment Variables (Already Set)
The `render.yaml` file automatically configures:
- `SECRET_KEY` - Auto-generated secure key
- `PYTHON_VERSION` - 3.11.0
- `DEBUG` - false (production mode)

### Free Tier Limitations
- App sleeps after 15 minutes of inactivity
- 750 hours/month free (enough for personal use)
- First request after sleep takes ~30 seconds to wake up

### Custom Domain (Optional)
1. Go to your service settings
2. Add custom domain
3. Update DNS records as instructed

## Features Enabled
✅ Edge TTS (high-quality voices)
✅ Google TTS (multiple accents)
✅ File upload limits (16MB)
✅ Text length limits (5000 chars)
✅ Health check endpoint
✅ Security hardening

## Troubleshooting

### If build fails:
- Check the build logs in Render dashboard
- Verify Python version compatibility

### If app doesn't start:
- Check the service logs
- Verify PORT environment variable is being used

### Need help?
- Render docs: https://render.com/docs
- Check `/health` endpoint for service status
