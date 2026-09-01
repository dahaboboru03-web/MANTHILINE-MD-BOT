const express = require('express');
const { makeWASocket, useMultiFileAuthState, DisconnectReason, Browsers, downloadMediaMessage } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const BOT_NAME = process.env.BOT_NAME || 'MANTHILINE MD BOT';
const PREFIX = process.env.PREFIX || '.';
const MODE = process.env.MODE || 'public';
const ANTIDELETE = process.env.ANTIDELETE || 'on';
const AUTOSTATUS = process.env.AUTOSTATUS || 'on';

const state = require('./state');
state.setMode(MODE);
state.setAntiDelete(ANTIDELETE === 'on');
state.setAutoStatus(AUTOSTATUS === 'on');

const sessionManager = require('./session-manager');

let reconnectDelay = 5000;
let isConnected = false;
let qrSent = false;
let sock = null;
let botStartTime = new Date();
let lastConnectionStatus = 'starting';
let currentQRCode = null;

const lockFile = path.join(__dirname, '.bot.lock');
const sessionsDir = path.join(__dirname, 'sessions');

const contactCache = new Map();

function normalizeJid(jid) {
    if (!jid) return jid;
    return jid.replace('@lid', '@s.whatsapp.net');
}

function getPhoneNumber(jid) {
    if (!jid) return null;
    return jid.split('@')[0];
}

async function getContactInfo(sock, jid) {
    const normalizedJid = normalizeJid(jid);
    
    if (contactCache.has(normalizedJid)) {
        return contactCache.get(normalizedJid);
    }
    
    const phone = getPhoneNumber(jid);
    let info = {
        jid: normalizedJid,
        originalJid: jid,
        phone: phone,
        name: null,
        notify: null,
        pushname: null,
        username: null,
        isLid: jid.includes('@lid')
    };
    
    try {
        if (sock.store?.contacts) {
            const contacts = sock.store.contacts;
            
            for (const [key, contact] of Object.entries(contacts)) {
                if (key === normalizedJid || key === jid) {
                    info.name = contact.name || contact.verifiedName || null;
                    info.notify = contact.notify || null;
                    info.pushname = contact.pushname || null;
                    if (contact.phone) {
                        info.phone = contact.phone;
                    }
                    break;
                }
            }
            
            if (!info.name && !info.pushname) {
                for (const [key, contact] of Object.entries(contacts)) {
                    if (key.includes('@lid')) {
                        const keyPhone = key.split('@')[0];
                        if (keyPhone === phone) {
                            info.name = contact.name || contact.verifiedName || null;
                            info.notify = contact.notify || null;
                            info.pushname = contact.pushname || null;
                            if (contact.phone) {
                                info.phone = contact.phone;
                            }
                            break;
                        }
                    }
                }
            }
        }
        
        const usernameMatch = jid.match(/@(\w+)/);
        if (usernameMatch && usernameMatch[1] !== 's.whatsapp.net' && usernameMatch[1] !== 'lid' && usernameMatch[1] !== 'g.us') {
            info.username = '@' + usernameMatch[1];
        }
        
        if (!info.username && info.pushname) {
            const pnMatch = info.pushName?.match(/@(\w+)/);
            if (pnMatch) {
                info.username = '@' + pnMatch[1];
            }
        }
        
        contactCache.set(normalizedJid, info);
    } catch (e) {
        info.name = null;
    }
    
    return info;
}

function getDisplayNumber(jid) {
    if (!jid) return 'Unknown';
    const phone = jid.split('@')[0];
    if (jid.includes('@lid')) {
        return phone;
    }
    return phone;
}

function getDisplayName(info) {
    if (!info) return 'Unknown';
    if (info.name && info.name !== `+${info.phone}`) {
        return info.name;
    }
    if (info.notify) {
        return info.notify;
    }
    if (info.pushname) {
        return info.pushname;
    }
    return null;
}

const acquireLock = () => {
    try {
        if (fs.existsSync(lockFile)) {
            const lockPid = parseInt(fs.readFileSync(lockFile, 'utf8').trim());
            try {
                process.kill(lockPid, 0);
                console.log(`Another bot instance is already running (PID: ${lockPid}).`);
                process.exit(1);
            } catch (e) {
                fs.unlinkSync(lockFile);
            }
        }
        fs.writeFileSync(lockFile, String(process.pid));
    } catch (e) {}
};

const releaseLock = () => {
    try { if (fs.existsSync(lockFile)) fs.unlinkSync(lockFile); } catch (e) {}
};

// ==================== EXPRESS WEB SERVER ====================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint for Render
app.get('/', (req, res) => {
    const uptime = Math.floor((Date.now() - botStartTime.getTime()) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = uptime % 60;
    
    const status = {
        bot: BOT_NAME,
        status: isConnected ? 'online' : 'connecting',
        connectionStatus: lastConnectionStatus,
        uptime: `${hours}h ${minutes}m ${seconds}s`,
        whatsappNumber: sock?.user?.id?.split(':')[0] || null,
        features: {
            autoStatus: state.autoStatus,
            autoDownload: state.autoDownloadStatus,
            autoLike: state.autoLikeStatus,
            antiDelete: state.antiDelete,
            antiStatus: state.antiStatus,
            chatbot: state.chatbotEnabled
        },
        timestamp: new Date().toISOString()
    };
    
    res.json(status);
});

// Status page (HTML)
app.get('/status', (req, res) => {
    const uptime = Math.floor((Date.now() - botStartTime.getTime()) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = uptime % 60;
    
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${BOT_NAME} - Status</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); min-height: 100vh; display: flex; justify-content: center; align-items: center; padding: 20px; }
        .container { background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px); border-radius: 20px; padding: 40px; max-width: 500px; width: 100%; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.1); }
        .logo { text-align: center; margin-bottom: 30px; }
        .logo h1 { color: #00d26a; font-size: 28px; margin-bottom: 10px; }
        .logo p { color: #a0a0a0; font-size: 14px; }
        .status-badge { display: inline-block; padding: 8px 20px; border-radius: 20px; font-size: 14px; font-weight: bold; margin: 10px 0; }
        .status-online { background: rgba(0, 210, 106, 0.2); color: #00d26a; }
        .status-connecting { background: rgba(255, 193, 7, 0.2); color: #ffc107; }
        .status-offline { background: rgba(255, 0, 0, 0.2); color: #ff6b6b; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
        .info-item { background: rgba(255, 255, 255, 0.05); padding: 15px; border-radius: 10px; }
        .info-item label { color: #888; font-size: 12px; display: block; margin-bottom: 5px; }
        .info-item value { color: #fff; font-size: 14px; font-weight: bold; }
        .features { margin-top: 20px; }
        .features h3 { color: #00d26a; margin-bottom: 15px; font-size: 16px; }
        .feature-list { display: flex; flex-wrap: wrap; gap: 8px; }
        .feature-tag { padding: 6px 12px; border-radius: 15px; font-size: 12px; }
        .feature-on { background: rgba(0, 210, 106, 0.2); color: #00d26a; }
        .feature-off { background: rgba(255, 107, 107, 0.2); color: #ff6b6b; }
        .refresh-btn { display: block; width: 100%; padding: 15px; border: none; border-radius: 10px; background: #00d26a; color: #000; font-size: 16px; font-weight: bold; cursor: pointer; margin-top: 20px; transition: all 0.3s; }
        .refresh-btn:hover { background: #00b85c; transform: translateY(-2px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">
            <h1>🤖 ${BOT_NAME}</h1>
            <p>WhatsApp Bot Status Dashboard</p>
        </div>
        
        <div style="text-align: center;">
            <span class="status-badge ${isConnected ? 'status-online' : 'status-connecting'}">
                ${isConnected ? '🟢 ONLINE' : '🟡 CONNECTING...'}
            </span>
        </div>
        
        ${!isConnected ? `
        <div style="margin: 20px 0; text-align: center;">
            <h3 style="color: #00d26a; margin-bottom: 15px;">📱 Scan to Connect</h3>
            <img id="qrImage" src="/qr-image" style="max-width: 250px; border-radius: 10px; background: #fff; padding: 10px;" alt="QR Code" />
            <p style="color: #888; font-size: 12px; margin-top: 10px;">Open WhatsApp → Settings → Linked Devices → Scan</p>
        </div>
        ` : ''}
        
        <div class="info-grid">
            <div class="info-item">
                <label>📱 WhatsApp Number</label>
                <value>${sock?.user?.id?.split(':')[0] || 'Not connected'}</value>
            </div>
            <div class="info-item">
                <label>⏱️ Uptime</label>
                <value>${hours}h ${minutes}m ${seconds}s</value>
            </div>
            <div class="info-item">
                <label>🔧 Mode</label>
                <value>${state.mode.toUpperCase()}</value>
            </div>
            <div class="info-item">
                <label>📌 Prefix</label>
                <value>${PREFIX}</value>
            </div>
        </div>
        
        <div class="features">
            <h3>⚡ Active Features</h3>
            <div class="feature-list">
                <span class="feature-tag ${state.autoStatus ? 'feature-on' : 'feature-off'}">Auto Status</span>
                <span class="feature-tag ${state.autoDownloadStatus ? 'feature-on' : 'feature-off'}">Auto Download</span>
                <span class="feature-tag ${state.autoLikeStatus ? 'feature-on' : 'feature-off'}">Auto Like</span>
                <span class="feature-tag ${state.antiDelete ? 'feature-on' : 'feature-off'}">Anti Delete</span>
                <span class="feature-tag ${state.antiStatus ? 'feature-on' : 'feature-off'}">Anti Status</span>
                <span class="feature-tag ${state.chatbotEnabled ? 'feature-on' : 'feature-off'}">Chatbot</span>
            </div>
        </div>
        
        <button class="refresh-btn" onclick="location.reload()">🔄 Refresh Status</button>
    </div>
    
    <script>
        setTimeout(() => location.reload(), 30000);
    </script>
</body>
</html>`;
    
    res.send(html);
});

// QR code endpoint for pairing
app.get('/qr', (req, res) => {
    if (currentQRCode) {
        res.json({ success: true, qrCode: currentQRCode, status: 'waiting_for_scan' });
    } else if (isConnected) {
        res.json({ success: false, status: 'connected', message: 'Bot is already connected' });
    } else {
        res.json({ success: false, status: 'generating', message: 'QR code is being generated. Try again in a few seconds.' });
    }
});

// QR code image endpoint
app.get('/qr-image', (req, res) => {
    if (currentQRCode) {
        const base64Data = currentQRCode.replace(/^data:image\/png;base64,/, '');
        const imgBuffer = Buffer.from(base64Data, 'base64');
        res.set('Content-Type', 'image/png');
        res.send(imgBuffer);
    } else {
        res.status(404).json({ success: false, message: 'No QR code available' });
    }
});

let lastMessage = null;

// Debug endpoint
app.get('/debug', (req, res) => {
    res.json({
        mode: state.mode,
        isPublic: state.isPublic(),
        isPrivate: state.isPrivate(),
        env: {
            MODE: process.env.MODE,
            PREFIX: process.env.PREFIX,
            BOT_NAME: process.env.BOT_NAME
        },
        isConnected: isConnected,
        whatsappNumber: sock?.user?.id?.split(':')[0] || null,
        lastMessage: lastMessage
    });
});

// ==================== MAIN BOT ====================

const startSock = async () => {
    const { state: authState, saveCreds } = await useMultiFileAuthState(sessionsDir);

    const log = {
        level: 'silent',
        fatal: () => {},
        error: () => {},
        warn: () => {},
        info: () => {},
        debug: () => {},
        trace: () => {},
        child: () => log
    };

    sock = makeWASocket({
        auth: authState,
        browser: Browsers.windows('ManthilineMDBot'),
        printQRInTerminal: false,
        syncFullHistory: false,
        markOnlineOnConnect: false,
        connectTimeoutMs: 60000,
        defaultQueryTimeoutMs: 40000,
        keepAliveIntervalMs: 15000,
        retryRequestDelayMs: 200,
        fireInitQueries: true,
        generateHighQualityLinkPreview: false,
        logger: log,
    });

    sock.ev.on('creds.update', saveCreds);

    const statusJids = new Set();

    sock.ev.on('contacts.update', (contacts) => {
        if (contacts && Array.isArray(contacts)) {
            for (const contact of contacts) {
                if (contact.id && contact.id.endsWith('@s.whatsapp.net')) {
                    statusJids.add(contact.id);
                }
            }
            console.log('[STATUS-WATCH] Synced', statusJids.length, 'contacts');
        }
    });

    const statusWatcher = setInterval(async () => {
        if (!state.autoStatus || !isConnected) return;

        try {
            const storeContacts = sock.store?.contacts || {};
            const storeJids = Object.keys(storeContacts).filter(jid => jid.endsWith('@s.whatsapp.net'));

            for (const jid of storeJids) {
                statusJids.add(jid);
            }

            if (statusJids.size === 0) return;

            for (const jid of statusJids) {
                try {
                    const statusData = await sock.fetchStatus(jid);
                    if (statusData && statusData.status && !state.viewedStatuses.has(jid)) {
                        state.viewedStatuses.add(jid);
                        const phoneNum = jid.split('@')[0];
                        console.log('[AUTO-STATUS] Viewed status from:', phoneNum);
                    }
                } catch (e) {}
            }
        } catch (e) {
            console.log('[STATUS-WATCH] Error:', e.message);
        }
    }, 15000);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        // Only log connection state changes, not QR data
        if (!qr) {
            console.log('[MAIN CONN]', connection || (lastDisconnect ? 'close' : 'update'));
        }

        if (qr && !qrSent) {
            qrSent = true;
            console.log('\n========================================');
            console.log('  MANTHILINE MD BOT - QR CODE GENERATED');
            console.log('========================================');
            console.log('  QR saved to: qr.png');
            console.log('  Use .paircode <phone> for pairing code');
            console.log('========================================\n');
            
            qrcode.toFile(path.join(__dirname, 'qr.png'), qr, { width: 150, margin: 1 }, (err) => {
                // QR saved silently
            });
            
            qrcode.toDataURL(qr, { width: 150, margin: 1 }, (err, url) => {
                if (!err) {
                    currentQRCode = url;
                }
            });
        }

        if (connection === 'open') {
            isConnected = true;
            lastConnectionStatus = 'connected';
            reconnectDelay = 5000;
            qrSent = false;
            currentQRCode = null;
            console.log('\n========================================');
            console.log('  MAIN BOT CONNECTED SUCCESSFULLY!');
            console.log('========================================');
            console.log('  Bot Name:  ' + BOT_NAME);
            console.log('  Logged as: ' + (sock.user?.name || sock.user?.id || 'Unknown'));
            console.log('  JID:       ' + (sock.user?.id || 'Unknown'));
            console.log('  Prefix:    ' + PREFIX);
            console.log('========================================');
            console.log('  Waiting for messages...\n');

            try {
                const ownerJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
                const uptime = new Date().toLocaleString();
                const reconnectMsg = `🤖 MANTHILINE MD BOT\n\n✅ Bot reconnected successfully!\n\n🕒 Time: ${uptime}\n📱 Phone: ${sock.user?.id?.split(':')[0]}\n\nThe bot is now online and ready to serve you.`;
                sock.sendMessage(ownerJid, { text: reconnectMsg });
                console.log('[RECONNECT] Notification sent to owner');
            } catch (e) {
                console.log('[RECONNECT] Failed to send notification:', e.message);
            }
        }

        if (connection === 'close') {
            isConnected = false;
            lastConnectionStatus = 'disconnected';
            qrSent = false;
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const errorMsg = lastDisconnect?.error?.message || 'Unknown';

            if (statusCode === 401 || statusCode === DisconnectReason.loggedOut) {
                console.log('\nLOGGED OUT - Delete sessions folder and restart');
                releaseLock();
                process.exit(0);
            }

            console.log('\nConnection closed: ' + errorMsg + ' (Code: ' + statusCode + ')');
            console.log('Reconnecting in ' + (reconnectDelay / 1000) + 's...\n');
            setTimeout(startSock, reconnectDelay);
        }
    });

    sock.ev.on('messages.upsert', async (update) => {
        const { messages } = update;
        try {
            const message = messages[0];
            if (!message || !message.message) return;

            if (message.key.remoteJid === 'status@broadcast') {
                const statusJid = message.key.participant || message.participant;
                const statusId = message.key.id;
                const participantUsername = message.key.participantUsername || null;
                
                if (state.antiStatus && statusJid) {
                    state.cachedStatuses.set(statusId, {
                        key: message.key,
                        message: message.message,
                        participant: statusJid,
                        participantUsername: participantUsername,
                        timestamp: Date.now()
                    });
                    console.log('[STATUS-CACHE] Cached status from:', statusJid.split('@')[0], 'Username:', participantUsername, 'ID:', statusId);
                    
                    if (state.cachedStatuses.size > 500) {
                        const firstKey = state.cachedStatuses.keys().next().value;
                        state.cachedStatuses.delete(firstKey);
                    }
                }
                
                if (state.autoStatus && statusJid) {
                    if (!state.viewedStatuses.has(statusId)) {
                        state.viewedStatuses.add(statusId);
                        
                        const contactInfo = await getContactInfo(sock, statusJid);
                        const displayName = getDisplayName(contactInfo) || contactInfo?.pushname || message.pushName || (participantUsername ? `@${participantUsername}` : 'Unknown');
                        const whatsappName = contactInfo?.pushname || message.pushName || null;
                        const username = participantUsername || contactInfo?.username || null;
                        
                        console.log('[AUTO-STATUS] New status from:', displayName, 'Username:', username, 'ID:', statusId);

                        try {
                            await sock.sendReceipt('status@broadcast', statusJid, [statusId], 'read');
                            console.log('[AUTO-STATUS] Marked as viewed');

                            if (state.autoLikeStatus) {
                                try {
                                    const emoji = state.getRandomEmoji();
                                    await sock.sendMessage('status@broadcast', {
                                        reactionMessage: {
                                            key: {
                                                id: statusId,
                                                remoteJid: 'status@broadcast',
                                                participant: statusJid,
                                                fromMe: false
                                            },
                                            text: emoji
                                        }
                                    });
                                    console.log(`[AUTO-LIKE] Liked status from: ${displayName} with ${emoji}`);
                                } catch (likeErr) {
                                    console.log('[AUTO-LIKE] Error liking status:', likeErr.message);
                                }
                            }

                            if (state.autoDownloadStatus) {
                                const ownerJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
                                const cached = state.cachedStatuses.get(statusId);
                                
                                if (cached) {
                                    const statusMsg = cached.message;

                                    if (statusMsg.imageMessage) {
                                        const buffer = await downloadMediaMessage({ key: cached.key, message: statusMsg }, 'buffer', {}, {
                                            logger: console,
                                            reuploadRequest: sock.updateMediaMessage
                                        });
                                        await sock.sendMessage(ownerJid, {
                                            image: buffer,
                                            caption: `📱 AUTO-SAVED STATUS\n👤 From: ${displayName || 'Unknown'}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n📷 Image Status`
                                        });
                                        console.log('[AUTO-STATUS] Sent image to owner');
                                    } else if (statusMsg.videoMessage) {
                                        const buffer = await downloadMediaMessage({ key: cached.key, message: statusMsg }, 'buffer', {}, {
                                            logger: console,
                                            reuploadRequest: sock.updateMediaMessage
                                        });
                                        await sock.sendMessage(ownerJid, {
                                            video: buffer,
                                            caption: `📱 AUTO-SAVED STATUS\n👤 From: ${displayName || 'Unknown'}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🎥 Video Status`
                                        });
                                        console.log('[AUTO-STATUS] Sent video to owner');
                                    } else if (statusMsg.audioMessage) {
                                        const buffer = await downloadMediaMessage({ key: cached.key, message: statusMsg }, 'buffer', {}, {
                                            logger: console,
                                            reuploadRequest: sock.updateMediaMessage
                                        });
                                        await sock.sendMessage(ownerJid, {
                                            audio: buffer,
                                            mimetype: 'audio/mp4',
                                            caption: `📱 AUTO-SAVED STATUS\n👤 From: ${displayName || 'Unknown'}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '')
                                        });
                                        console.log('[AUTO-STATUS] Sent audio to owner');
                                    } else if (statusMsg.extendedTextMessage) {
                                        await sock.sendMessage(ownerJid, {
                                            text: `📱 AUTO-SAVED STATUS\n👤 From: ${displayName || 'Unknown'}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n💬 ${statusMsg.extendedTextMessage.text}`
                                        });
                                        console.log('[AUTO-STATUS] Sent text to owner');
                                    }
                                } else {
                                    await sock.sendMessage(ownerJid, {
                                        text: `📱 STATUS VIEWED\n👤 From: ${displayName || 'Unknown'}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n⚠️ Could not download media`
                                    });
                                    console.log('[AUTO-STATUS] Cached status not found');
                                }
                            }
                        } catch (e) {
                            console.log('[AUTO-STATUS] Error downloading/sending:', e.message);
                            const ownerJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
                            await sock.sendMessage(ownerJid, {
                                text: `📱 STATUS VIEWED\n👤 From: ${displayName || 'Unknown'}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n⚠️ Error: ${e.message}`
                            });
                        }
                    }
                }
                return;
            }

            if (message.message.protocolMessage && message.message.protocolMessage.type === 0) {
                const deletedKey = message.message.protocolMessage.key;
                if (!deletedKey) return;

                if (deletedKey.remoteJid === 'status@broadcast') {
                    const statusId = deletedKey.id;
                    const cached = state.cachedStatuses.get(statusId);

                    console.log('[ANTI-STATUS] Status delete detected, statusId:', statusId, 'Found:', !!cached);

                    if (cached && state.antiStatus) {
                        const ownerJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
                        const msg = cached.message;
                        const senderJid = cached.participant || 'Unknown';
                        const contactInfo = await getContactInfo(sock, senderJid);
                        const senderName = getDisplayName(contactInfo) || 'Unknown';
                        const whatsappName = contactInfo.pushname || null;
                        const username = cached.participantUsername || contactInfo.username || null;
                        const time = new Date(cached.timestamp).toLocaleString();

                        try {
                            const mediaObj = {
                                key: cached.key,
                                message: cached.message
                            };
                            
                            if (msg.imageMessage) {
                                const buffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                                    logger: console,
                                    reuploadRequest: sock.updateMediaMessage
                                });
                                await sock.sendMessage(ownerJid, {
                                    image: buffer,
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n📷 Image Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.videoMessage) {
                                const buffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                                    logger: console,
                                    reuploadRequest: sock.updateMediaMessage
                                });
                                await sock.sendMessage(ownerJid, {
                                    video: buffer,
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n🎥 Video Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.audioMessage) {
                                const buffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                                    logger: console,
                                    reuploadRequest: sock.updateMediaMessage
                                });
                                await sock.sendMessage(ownerJid, {
                                    audio: buffer,
                                    mimetype: 'audio/mp4'
                                });
                            } else if (msg.extendedTextMessage) {
                                await sock.sendMessage(ownerJid, {
                                    text: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n💬 Text: ${msg.extendedTextMessage.text}\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else {
                                await sock.sendMessage(ownerJid, {
                                    text: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n📱 Status (unknown type)\n\n--- MANTHILINE MD BOT ---`
                                });
                            }
                            console.log('[ANTI-STATUS] Sent to owner:', ownerJid);
                        } catch (e) {
                            console.log('[ANTI-STATUS] Failed to send to owner:', e.message);
                            await sock.sendMessage(ownerJid, {
                                text: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n⚠️ Could not download media\n\n--- MANTHILINE MD BOT ---`
                            });
                        }
                    }
                    if (cached) state.cachedStatuses.delete(statusId);
                    return;
                }

                const msgId = deletedKey.id;
                const cached = state.cachedMessages.get(msgId);

                console.log('[ANTI-DELETE] Delete detected, msgId:', msgId, 'Found:', !!cached);

                if (cached && state.antiDelete) {
                    const ownerJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
                    const msg = cached.message;
                    let text = '';

                    if (msg.conversation) {
                        text = msg.conversation;
                    } else if (msg.extendedTextMessage?.text) {
                        text = msg.extendedTextMessage.text;
                    } else if (msg.imageMessage?.caption) {
                        text = '[IMAGE] ' + msg.imageMessage.caption;
                    } else if (msg.videoMessage?.caption) {
                        text = '[VIDEO] ' + msg.videoMessage.caption;
                    } else if (msg.audioMessage) {
                        text = '[AUDIO]';
                    } else if (msg.stickerMessage) {
                        text = '[STICKER]';
                    } else if (msg.documentMessage) {
                        text = '[DOCUMENT] ' + (msg.documentMessage.fileName || '');
                    } else if (msg.contactMessage) {
                        text = '[CONTACT] ' + (msg.contactMessage.displayName || '');
                    } else if (msg.locationMessage) {
                        text = '[LOCATION]';
                    } else if (msg.reactionMessage) {
                        text = '[REACTION] ' + (msg.reactionMessage.text || '');
                    } else if (msg.pollCreationMessage) {
                        text = '[POLL]';
                    } else {
                        text = '[UNKNOWN MESSAGE TYPE]';
                    }

                    const time = new Date(cached.timestamp).toLocaleString();
                    
                    const senderJid = cached.senderJid || deletedKey.remoteJid || 'Unknown';
                    const contactInfo = await getContactInfo(sock, senderJid);
                    const senderName = getDisplayName(contactInfo) || cached.pushname || (contactInfo.username ? contactInfo.username : 'Unknown');
                    const whatsappName = cached.pushname || contactInfo.pushname || null;
                    const username = cached.participantUsername || contactInfo.username || null;

                    let groupName = null;
                    if (cached.isGroup && cached.groupJid) {
                        try {
                            const groupMetadata = await sock.groupMetadata(cached.groupJid);
                            groupName = groupMetadata?.subject || null;
                        } catch (e) {
                            console.log('[ANTI-DELETE] Failed to get group name:', e.message);
                        }
                    }

                    const antideleteMsg = `🛡️ ANTI-DELETE CAUGHT!\n\n` +
                        `👤 From: ${senderName}\n` +
                        (whatsappName ? `🏷️ WhatsApp Name: ${whatsappName}\n` : '') +
                        (username ? `👤 Username: @${username}\n` : '') +
                        (groupName ? `👥 Group: ${groupName}\n` : '') +
                        `🕒 Time: ${time}\n` +
                        `💬 Message: ${text}\n\n` +
                        `--- MANTHILINE MD BOT ---`;

                    try {
                        await sock.sendMessage(ownerJid, { text: antideleteMsg });
                        console.log('[ANTI-DELETE] Sent to owner:', ownerJid);
                    } catch (e) {
                        console.log('[ANTI-DELETE] Failed to send to owner:', e.message);
                    }
                }
                if (cached) state.cachedMessages.delete(msgId);
                return;
            }

            if (state.antiDelete && message.key.remoteJid !== 'status@broadcast') {
                const msgId = message.key.id;
                const senderJid = message.key.remoteJid;
                const isGroup = senderJid.endsWith('@g.us');
                const groupJid = isGroup ? senderJid : null;
                state.cachedMessages.set(msgId, {
                    key: message.key,
                    message: message.message,
                    senderJid: senderJid,
                    senderPhone: senderJid?.split('@')[0],
                    pushname: message.pushName || message.key.participantUsername || null,
                    participantUsername: message.key.participantUsername || null,
                    groupJid: groupJid,
                    isGroup: isGroup,
                    timestamp: Date.now()
                });
                console.log('[CACHE] Saved:', msgId, 'from:', senderJid, 'pushname:', message.pushName, 'username:', message.key.participantUsername, 'isGroup:', isGroup);
                if (state.cachedMessages.size > 1000) {
                    const firstKey = state.cachedMessages.keys().next().value;
                    state.cachedMessages.delete(firstKey);
                }
            }

            const content = (
                message.message.conversation ||
                (message.message.extendedTextMessage && message.message.extendedTextMessage.text) ||
                (message.message.imageMessage && message.message.imageMessage.caption) ||
                (message.message.videoMessage && message.message.videoMessage.caption) ||
                (message.message.buttonsResponseMessage && message.message.buttonsResponseMessage.selectedDisplayText) ||
                ''
            ).trim();

            const sender = message.key.remoteJid;
            if (!sender || sender === 'status@broadcast') return;

            // Debug: store last message
            lastMessage = {
                from: sender,
                content: content,
                timestamp: new Date().toISOString(),
                fromMe: message.key.fromMe
            };
            console.log('[MAIN MSG FROM]', sender, '[CONTENT]', content);

            // Fake typing/recording presence
            if (state.isFakeTypingOn() && !message.key.fromMe) {
                await sock.sendPresenceUpdate('composing', sender);
                console.log('[FAKE TYPING] Showing typing for', state.getFakeTypingDuration() / 1000, 's');
                setTimeout(async () => {
                    await sock.sendPresenceUpdate('paused', sender);
                }, state.getFakeTypingDuration());
            } else if (state.isFakeRecordingOn() && !message.key.fromMe) {
                await sock.sendPresenceUpdate('recording', sender);
                console.log('[FAKE RECORDING] Showing recording for', state.getFakeRecordingDuration() / 1000, 's');
                setTimeout(async () => {
                    await sock.sendPresenceUpdate('paused', sender);
                }, state.getFakeRecordingDuration());
            }

            // Chatbot: respond to non-command messages in enabled chats
            if (state.isChatbotEnabledInChat(sender) && !content.startsWith(PREFIX)) {
                try {
                    const chatbotEngine = require('./chatbot-engine');
                    const response = chatbotEngine.getResponse(content);
                    console.log('[CHATBOT] Responding to:', content.slice(0, 30), '->', response.slice(0, 30));
                    await sock.sendMessage(sender, { text: response });
                } catch (e) {
                    console.log('[CHATBOT ERROR]', e.message);
                }
                return;
            }

            if (!content.startsWith(PREFIX)) return;

            const ownerJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
            const ownerPhone = sock.user?.id?.split(':')[0];
            const ownerLid = sock.user?.lid?.split(':')[0];
            const isOwner = sender === ownerJid || 
                           sender.includes(ownerPhone) || 
                           (ownerLid && sender.includes(ownerLid)) ||
                           message.key.fromMe;

            // Allow: owner (even fromMe) OR public mode
            if (!isOwner && !state.isPublic()) return;

            const parts = content.slice(PREFIX.length).trim().split(/ +/);
            const command = parts.shift().toLowerCase();
            const args = parts.join(' ');

            console.log('[MAIN COMMAND]', command, '[ARGS]', args, '[IS_OWNER]', isOwner);

            const commandContext = {
                sock,
                message,
                args,
                sender,
                content,
                reply: async (text) => {
                    console.log('[REPLYING]', text.slice(0, 50));
                    await sock.sendMessage(sender, { text }, { quoted: message });
                },
                react: async (emoji) => {
                    await sock.sendMessage(sender, { react: { text: emoji, key: message.key } });
                },
                BOT_NAME,
                PREFIX,
                ownerJid,
                ownerPhone,
                ownerLid,
                isOwner,
            };

            if (command === 'pair') {
                await require('./commands/pair')(commandContext);
                return;
            }

            if (command === 'unlink') {
                await require('./commands/unlink')(commandContext);
                return;
            }

            const commands = require('./commands');
            if (commands[command]) {
                await commands[command](commandContext);
            }
        } catch (e) {
            console.error('[MAIN MSG ERROR]', e);
        }
    });

    sock.ev.on('messages.update', async (updates) => {
        for (const update of updates) {
            if (update.key.remoteJid === 'status@broadcast') {
                console.log('[STATUS-UPDATE-FULL]', JSON.stringify(update));
                
                const isStatusHidden = update.update?.messageStubType === 1 && update.update?.message === null;
                const isDelete = update.update?.protocolMessage?.type === 0 || isStatusHidden;
                
                if (isDelete) {
                    const statusId = update.key.id;
                    const cached = state.cachedStatuses.get(statusId);
                    
                    console.log('[ANTI-STATUS] Delete detected, statusId:', statusId, 'Found:', !!cached);
                    
                    if (cached && state.antiStatus) {
                        const ownerJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
                        const msg = cached.message;
                        const senderJid = cached.participant || 'Unknown';
                        const contactInfo = await getContactInfo(sock, senderJid);
                        const senderName = getDisplayName(contactInfo) || 'Unknown';
                        const whatsappName = contactInfo.pushname || null;
                        const username = cached.participantUsername || contactInfo.username || null;
                        const time = new Date(cached.timestamp).toLocaleString();

                        try {
                            const mediaObj = {
                                key: cached.key,
                                message: cached.message
                            };
                            
                            if (msg.imageMessage) {
                                const buffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                                    logger: console,
                                    reuploadRequest: sock.updateMediaMessage
                                });
                                await sock.sendMessage(ownerJid, {
                                    image: buffer,
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n📷 Image Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.videoMessage) {
                                const buffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                                    logger: console,
                                    reuploadRequest: sock.updateMediaMessage
                                });
                                await sock.sendMessage(ownerJid, {
                                    video: buffer,
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n🎥 Video Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.audioMessage) {
                                const buffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                                    logger: console,
                                    reuploadRequest: sock.updateMediaMessage
                                });
                                await sock.sendMessage(ownerJid, {
                                    audio: buffer,
                                    mimetype: 'audio/mp4'
                                });
                            } else if (msg.extendedTextMessage) {
                                await sock.sendMessage(ownerJid, {
                                    text: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n💬 Text: ${msg.extendedTextMessage.text}\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else {
                                await sock.sendMessage(ownerJid, {
                                    text: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n📱 Status (unknown type)\n\n--- MANTHILINE MD BOT ---`
                                });
                            }
                            console.log('[ANTI-STATUS] Sent to owner:', ownerJid);
                        } catch (e) {
                            console.log('[ANTI-STATUS] Failed to send to owner:', e.message);
                            await sock.sendMessage(ownerJid, {
                                text: `🛡️ ANTI-STATUS CAUGHT!\n👤 From: ${senderName}` + (whatsappName ? `\n🏷️ WhatsApp Name: ${whatsappName}` : '') + (username ? `\n👤 Username: ${username}` : '') + `\n🕒 Time: ${time}\n⚠️ Could not download media\n\n--- MANTHILINE MD BOT ---`
                            });
                        }
                    }
                    if (cached) state.cachedStatuses.delete(statusId);
                    return;
                }
            }
        }
    });

    process.on('SIGINT', () => {
        console.log('\nShutting down...');
        try { sock.end(); } catch (e) {}
        releaseLock();
        process.exit(0);
    });

    return sock;
};

// ==================== START EVERYTHING ====================

acquireLock();

// Start web server
app.listen(PORT, () => {
    console.log(`[WEB SERVER] Running on port ${PORT}`);
    console.log(`[WEB SERVER] Health check: http://localhost:${PORT}/`);
    console.log(`[WEB SERVER] Status page: http://localhost:${PORT}/status`);
});

// Start bot
startSock().catch(err => {
    console.error('Fatal error:', err);
    releaseLock();
    process.exit(1);
});
