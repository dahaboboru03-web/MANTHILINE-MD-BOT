const { makeWASocket, useMultiFileAuthState, DisconnectReason, Browsers } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const BOT_NAME = process.env.BOT_NAME || 'MANTHILINE MD BOT';
const PREFIX = process.env.PREFIX || '.';
const MODE = process.env.MODE || 'public';

const sessionsDir = path.join(__dirname, 'user-sessions');
if (!fs.existsSync(sessionsDir)) {
    fs.mkdirSync(sessionsDir, { recursive: true });
}

const activeSessions = new Map();
const userSocketMap = new Map();

const state = require('./state');
state.setMode(MODE);

const WATCH_FILE = path.join(__dirname, '.status-watch.json');

const loadWatchList = () => {
    try {
        if (fs.existsSync(WATCH_FILE)) {
            return JSON.parse(fs.readFileSync(WATCH_FILE, 'utf8'));
        }
    } catch (e) {}
    return [];
};

const generateSessionId = () => {
    return crypto.randomBytes(8).toString('hex');
};

const getUserSessionDir = (sessionId) => {
    return path.join(sessionsDir, sessionId);
};

const startUserSession = async (sessionId, requesterJid) => {
    if (activeSessions.has(sessionId)) {
        return { error: 'Session already exists. Please wait for QR code or use .pair again.' };
    }

    const sessionDir = getUserSessionDir(sessionDir);
    if (!fs.existsSync(sessionDir)) {
        fs.mkdirSync(sessionDir, { recursive: true });
    }

    let qrCode = null;
    let isConnected = false;

    try {
        const { state: authState, saveCreds } = await useMultiFileAuthState(sessionDir);

        const sock = makeWASocket({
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
        });

        activeSessions.set(sessionId, {
            sock,
            requesterJid,
            sessionDir,
            createdAt: Date.now(),
            status: 'connecting'
        });

        sock.ev.on('creds.update', saveCreds);

        sock.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect, qr } = update;

            if (qr) {
                qrCode = qr;
                console.log('[QR GENERATED]', sessionId);
            }

            if (connection === 'open') {
                isConnected = true;
                const session = activeSessions.get(sessionId);
                if (session) {
                    session.status = 'connected';
                    session.phoneNumber = sock.user?.id?.split(':')[0];
                }
                userSocketMap.set(sock.user?.id?.split(':')[0], { sessionId, sock });
                console.log('[USER CONNECTED]', sessionId, 'Phone:', sock.user?.id?.split(':')[0]);
            }

            if (connection === 'close') {
                const statusCode = lastDisconnect?.error?.output?.statusCode;
                if (statusCode === 401 || statusCode === DisconnectReason.loggedOut) {
                    console.log('[USER DISCONNECTED]', sessionId, '- Logged out');
                    activeSessions.delete(sessionId);
                    if (sock.user?.id) {
                        userSocketMap.delete(sock.user.id.split(':')[0]);
                    }
                    try {
                        fs.rmSync(sessionDir, { recursive: true, force: true });
                    } catch (e) {}
                }
            }
        });

        sock.ev.on('messages.upsert', async (update) => {
            const { messages } = update;
            try {
                const message = messages[0];
                if (!message || !message.message) return;

                if (message.key.remoteJid === 'status@broadcast') return;

                if (message.message.protocolMessage && message.message.protocolMessage.type === 0) return;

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

                if (!content.startsWith(PREFIX)) return;

                const parts = content.slice(PREFIX.length).trim().split(/ +/);
                const command = parts.shift().toLowerCase();
                const args = parts.join(' ');

                console.log('[USER CMD]', sessionId, '[CMD]', command, '[ARGS]', args);

                const commands = require('./commands');
                if (commands[command]) {
                    await commands[command]({
                        sock,
                        message,
                        args,
                        sender,
                        content,
                        reply: async (text) => {
                            await sock.sendMessage(sender, { text }, { quoted: message });
                        },
                        react: async (emoji) => {
                            await sock.sendMessage(sender, { react: { text: emoji, key: message.key } });
                        },
                        BOT_NAME,
                        PREFIX,
                    });
                }
            } catch (e) {
                console.error('[USER MSG ERROR]', sessionId, e);
            }
        });

        return new Promise((resolve) => {
            const checkInterval = setInterval(() => {
                if (qrCode || isConnected) {
                    clearInterval(checkInterval);
                    resolve({ sessionId, qrCode, sock });
                }
            }, 500);

            setTimeout(() => {
                clearInterval(checkInterval);
                if (!qrCode && !isConnected) {
                    resolve({ sessionId, qrCode: null, error: 'Timeout waiting for QR code' });
                }
            }, 30000);
        });

    } catch (e) {
        activeSessions.delete(sessionId);
        return { error: 'Failed to start session: ' + e.message };
    }
};

const sendQRCode = async (sock, requesterJid, sessionId, qr) => {
    try {
        const qrBuffer = await qrcode.toBuffer(qr, {
            width: 400,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        });

        await sock.sendMessage(requesterJid, {
            image: qrBuffer,
            caption: `📱 Scan this QR code with your WhatsApp to connect!\n\nSession ID: ${sessionId}\n\nOpen WhatsApp → Settings → Linked Devices → Link a Device\n\n⏰ QR code expires in 60 seconds`
        });
    } catch (e) {
        console.error('[QR SEND ERROR]', e);
        await sock.sendMessage(requesterJid, {
            text: `⚠️ QR Code for session ${sessionId}:\n\nPlease use the terminal to scan or try again.\n\nError: ${e.message}`
        });
    }
};

module.exports = {
    startUserSession,
    sendQRCode,
    activeSessions,
    userSocketMap,
    sessionsDir,
    generateSessionId,
    getUserSessionDir,
};
