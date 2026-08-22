const express = require('express');
const { makeWASocket, useMultiFileAuthState, Browsers, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const sessionsDir = path.join(__dirname, 'user-sessions');
if (!fs.existsSync(sessionsDir)) {
    fs.mkdirSync(sessionsDir, { recursive: true });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const activePairings = new Map();

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/pair', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pair.html'));
});

app.post('/api/start-pairing', async (req, res) => {
    const { phoneNumber, method } = req.body;

    if (!phoneNumber) {
        return res.json({ success: false, error: 'Phone number is required' });
    }

    const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
    if (cleanNumber.length < 10) {
        return res.json({ success: false, error: 'Invalid phone number' });
    }

    const sessionId = `user_${cleanNumber}_${Date.now()}`;
    const sessionDir = path.join(sessionsDir, sessionId);

    try {
        if (method === 'code') {
            const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
            const { version } = await fetchLatestBaileysVersion();

            const sock = makeWASocket({
                auth: state,
                browser: Browsers.windows('MANTHILINE MD BOT'),
                version,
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

            activePairings.set(sessionId, {
                sock,
                sessionDir,
                phoneNumber: cleanNumber,
                method: 'code',
                status: 'requesting_code'
            });

            sock.ev.on('creds.update', saveCreds);

            sock.ev.on('connection.update', async (update) => {
                const { connection, lastDisconnect, qr } = update;

                if (connection === 'open') {
                    const pairing = activePairings.get(sessionId);
                    if (pairing) {
                        pairing.status = 'connected';
                        pairing.whatsappNumber = sock.user?.id?.split(':')[0];
                        console.log(`[PAIRING] User connected: ${cleanNumber}`);
                        startUserBot(sessionId, sock, sessionDir, cleanNumber);
                    }
                }

                if (connection === 'close') {
                    activePairings.delete(sessionId);
                }
            });

            const code = await sock.requestPairingCode(cleanNumber);
            activePairings.get(sessionId).status = 'waiting_for_code';

            res.json({
                success: true,
                sessionId,
                method: 'code',
                pairingCode: code,
                message: `Enter this code in your WhatsApp: ${code}`
            });

        } else {
            const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
            const { version } = await fetchLatestBaileysVersion();

            const sock = makeWASocket({
                auth: state,
                browser: Browsers.windows('MANTHILINE MD BOT'),
                version,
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

            activePairings.set(sessionId, {
                sock,
                sessionDir,
                phoneNumber: cleanNumber,
                method: 'qr',
                status: 'waiting_qr'
            });

            sock.ev.on('creds.update', saveCreds);

            sock.ev.on('connection.update', async (update) => {
                const { connection, lastDisconnect, qr } = update;

                if (qr) {
                    activePairings.get(sessionId).qrCode = qr;
                    activePairings.get(sessionId).status = 'waiting_for_scan';
                }

                if (connection === 'open') {
                    const pairing = activePairings.get(sessionId);
                    if (pairing) {
                        pairing.status = 'connected';
                        pairing.whatsappNumber = sock.user?.id?.split(':')[0];
                        console.log(`[PAIRING] User connected: ${cleanNumber}`);
                        startUserBot(sessionId, sock, sessionDir, cleanNumber);
                    }
                }

                if (connection === 'close') {
                    activePairings.delete(sessionId);
                }
            });

            setTimeout(() => {
                const pairing = activePairings.get(sessionId);
                if (pairing && pairing.status === 'waiting_for_scan') {
                    res.json({
                        success: true,
                        sessionId,
                        method: 'qr',
                        status: 'waiting_for_scan',
                        message: 'Scan the QR code from the main bot'
                    });
                }
            }, 2000);

            return;
        }

    } catch (e) {
        console.error('[PAIRING ERROR]', e);
        activePairings.delete(sessionId);
        res.json({ success: false, error: e.message });
    }
});

app.get('/api/pairing-status/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const pairing = activePairings.get(sessionId);

    if (!pairing) {
        return res.json({ status: 'expired', message: 'Pairing session expired' });
    }

    res.json({
        status: pairing.status,
        qrCode: pairing.qrCode || null,
        whatsappNumber: pairing.whatsappNumber || null
    });
});

async function startUserBot(sessionId, sock, sessionDir, phoneNumber) {
    console.log(`[USER BOT] Starting bot for ${phoneNumber}`);

    const state = require('./state');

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
                ''
            ).trim();

            const sender = message.key.remoteJid;
            if (!sender || sender === 'status@broadcast') return;

            if (!content.startsWith('.')) return;

            const parts = content.slice(1).trim().split(/ +/);
            const command = parts.shift().toLowerCase();
            const args = parts.join(' ');

            console.log(`[USER ${phoneNumber}] Command: ${command}`);

            if (command === 'unlink' || command === 'logout') {
                await sock.sendMessage(sender, { text: '🔓 Unlinking...' });
                try { sock.logout(); } catch (e) {}
                return;
            }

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
                    BOT_NAME: 'MANTHILINE MD BOT',
                    PREFIX: '.',
                });
            }
        } catch (e) {
            console.error(`[USER ${phoneNumber} ERROR]`, e);
        }
    });
}

app.listen(PORT, () => {
    console.log(`[WEB SERVER] Running on port ${PORT}`);
    console.log(`[WEB SERVER] Pairing URL: http://localhost:${PORT}/pair`);
});

module.exports = { activePairings };
