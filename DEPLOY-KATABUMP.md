# KataBump Deployment Guide

## Step 1: Create Account
Go to: https://dashboard.katabump.com/auth/login

## Step 2: Create Server
1. Click "Create a server"
2. Choose **Node.js**
3. Name your server (e.g., "manthiline-md-bot")
4. Click "Create"
5. Select Node.js version 18 or 20 LTS

## Step 3: Upload Files
1. Download the bot ZIP from your desktop
2. Go to "Files" tab on control.katabump.com
3. Drag and drop the ZIP file
4. Unzip the file on the panel

## Step 4: Configure Startup
1. Go to "Startup" tab
2. Set "JS FILE" to: `server.js`
3. Save

## Step 5: Set Environment Variables
Go to "Environment" tab and add:
```
ENABLE_MULTIUSER=true
PORT=3000
BOT_NAME=MANTHILINE MD BOT
PREFIX=.
MODE=public
ANTIDELETE=on
AUTOSTATUS=on
```

## Step 6: Start Server
1. Go to "Console" tab
2. Click "Start"
3. Wait for `npm install` to complete
4. Bot will connect via QR code (check logs)

## Important Notes:
- Free plan renews every 4 days (click "Renew" in dashboard)
- Free plan has 308 MB RAM - bot should work fine
- Use `console.katabump.com` to view logs and pair QR code
