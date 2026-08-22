# MANTHILINE MD BOT - WhatsApp Multi-Device Bot

A powerful WhatsApp bot built with Node.js and Baileys.

## Features

- 🛡️ Anti-Delete - Catch deleted messages
- 📱 Auto-Status - Automatically view status updates
- 🌍 Multi-user support - Anyone can use commands in public mode
- 🛠️ Utility tools - Calculator, weather, translation, QR codes
- 📊 Status management - View, download, and auto-view statuses

## Commands

### General
- `.menu` - Show all commands
- `.ping` - Check bot latency
- `.alive` - Bot status & uptime
- `.help` - Get help
- `.info` - Bot information
- `.time` - Current server time

### Tools
- `.say <text>` - Echo a message
- `.calc <expression>` - Calculator (e.g., 2+2)
- `.qr <text>` - Generate QR code
- `.translate <text>` - Translate text
- `.joke` - Random joke
- `.weather <city>` - Weather info

### Status & Media
- `.autostatus [on/off]` - Auto view status updates
- `.status <number>` - View user status
- `.savestatus` - Download status (reply to status)
- `.sticker` - Convert image to sticker
- `.vv` - View once message
- `.pp [number]` - Get profile picture

### Privacy & Security
- `.antidelete [on/off]` - Catch deleted messages
- `.mode [public/private]` - Bot access mode
- `.settings` - Show bot settings

### Group
- `.group [members/announce]` - Group management
- `.purge` - Clear messages (admin only)

### Other
- `.git` - Project links
- `.news` - News (needs API key)

## Hosting

### Option 1: Railway.app (Recommended - Free)

1. Push code to GitHub
2. Go to [railway.app](https://railway.app)
3. Create New Project > Deploy from GitHub repo
4. Set environment variables:
   - `BOT_NAME`: MANTHILINE MD BOT
   - `PREFIX`: .
   - `MODE`: public
   - `ANTIDELETE`: on
   - `AUTOSTATUS`: on
5. Deploy and scan QR code from logs

### Option 2: Render.com (Free)

1. Push code to GitHub
2. Go to [render.com](https://render.com)
3. Create New Web Service
4. Connect GitHub repo
5. Set Start Command: `node index.js`
6. Add environment variables
7. Deploy

### Option 3: Heroku

1. Create a `Procfile` with: `web: node index.js`
2. Push to Heroku
3. Set config vars in Heroku dashboard
4. Deploy

### Option 4: VPS (DigitalOcean, AWS, etc.)

1. Connect to your server
2. Install Node.js 18+
3. Clone repo: `git clone <your-repo>`
4. Install deps: `npm install`
5. Set environment variables
6. Run: `node index.js`
7. Use `pm2` or `screen` to keep running:
   ```bash
   npm install -g pm2
   pm2 start index.js --name manthiline-bot
   pm2 save
   pm2 startup
   ```

## First Time Setup

1. Run the bot locally first
2. Scan the QR code with your WhatsApp
3. After successful connection, upload `sessions` folder to your server
4. The bot will stay connected without needing QR scan again

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| BOT_NAME | MANTHILINE MD BOT | Bot display name |
| PREFIX | . | Command prefix |
| MODE | public | public or private |
| ANTIDELETE | on | Enable anti-delete |
| AUTOSTATUS | on | Enable auto-status |

## Multi-User Mode

By default, the bot runs in **public** mode where any user can:
- Send commands to the bot's WhatsApp number
- Use all available features
- Interact with the bot independently

To restrict access to yourself only:
```
.mode private
```

## License

MIT License - Free to use and modify.
