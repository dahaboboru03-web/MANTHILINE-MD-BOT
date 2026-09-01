# MANTHILINE MD BOT - Cloud Deployment Guide

## Deploy to Railway (Recommended - Free Tier)

### Step 1: Create Account
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub

### Step 2: Deploy
1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Push your code to GitHub first:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/manthiline-md-bot.git
   git push -u origin main
   ```
4. Select your repository
5. Railway will auto-detect and deploy

### Step 3: Get QR Code
1. Go to **Deployments** tab
2. Click **View Logs**
3. The QR code will appear in logs
4. Scan with WhatsApp

---

## Deploy to Render (Free Tier)

### Step 1: Create Account
1. Go to [render.com](https://render.com)
2. Sign up with GitHub

### Step 2: Deploy
1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Configure:
   - **Name:** manthiline-md-bot
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
4. Click **"Create Web Service"**

### Step 3: Get QR Code
1. Go to **Logs** tab
2. The QR code will appear
3. Scan with WhatsApp

---

## Deploy to Heroku

### Step 1: Install Heroku CLI
Download from [heroku.com](https://devcenter.heroku.com/articles/heroku-cli)

### Step 2: Deploy
```bash
heroku login
heroku create manthiline-md-bot
git push heroku main
```

### Step 3: Get QR Code
```bash
heroku logs --tail
```

---

## Multi-User Setup

The bot already has `ENABLE_MULTIUSER=true`, which allows multiple users.

### How Users Connect:
1. **Start the bot** (QR code appears in logs)
2. **Share the QR code** with users
3. **Each user scans** with their WhatsApp
4. **Each gets their own session**

### User Commands:
| Command | Description |
|---------|-------------|
| `.pair` | Generate pairing code |
| `.unlink` | Disconnect WhatsApp |
| `.menu` | Show all commands |

---

## Environment Variables

Set these in your cloud provider:

| Variable | Value | Description |
|----------|-------|-------------|
| `ENABLE_MULTIUSER` | `true` | Allow multiple users |
| `PORT` | `3000` | Server port |
| `BOT_NAME` | `MANTHILINE MD BOT` | Bot display name |
| `PREFIX` | `.` | Command prefix |
| `MODE` | `public` | Bot mode |

---

## Important Notes

1. **Session Storage:** Cloud providers may reset files. Use a database for persistent sessions.
2. **QR Code:** Check logs to get the QR code for pairing.
3. **Free Tier Limits:** Railway (500 hrs/month), Render (750 hrs/month).
4. **24/7 Uptime:** Paid plans recommended for continuous operation.

---

## Troubleshooting

**QR Code not showing?**
- Check deployment logs
- Restart the service

**Bot not responding?**
- Verify environment variables
- Check if WhatsApp is paired

**Session lost after restart?**
- Cloud providers may reset file system
- Consider using a database for sessions
