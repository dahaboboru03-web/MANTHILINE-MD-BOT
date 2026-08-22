const sessionManager = require('../session-manager');
const qrcode = require('qrcode');
const fs = require('fs');
const path = require('path');
const { makeWASocket, useMultiFileAuthState, Browsers } = require('@whiskeysockets/baileys');

module.exports = async ({ sock, reply, args, sender, react }) => {
    await react('⏳');

    const sessionId = sessionManager.generateSessionId();
    const sessionDir = sessionManager.getUserSessionDir(sessionId);

    if (!fs.existsSync(sessionDir)) {
        fs.mkdirSync(sessionDir, { recursive: true });
    }

    try {
        const { state: authState, saveCreds } = await useMultiFileAuthState(sessionDir);

        const userSock = makeWASocket({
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

        let qrCode = null;
        let qrTimeout = null;

        userSock.ev.on('creds.update', saveCreds);

        userSock.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect, qr } = update;

            if (qr && !qrCode) {
                qrCode = qr;
                console.log('[QR GENERATED]', sessionId, 'for', sender);

                try {
                    const qrBuffer = await qrcode.toBuffer(qr, {
                        width: 400,
                        margin: 2,
                    });

                    const tempQrPath = path.join(sessionDir, 'qr.png');
                    fs.writeFileSync(tempQrPath, qrBuffer);

                    await sock.sendMessage(sender, {
                        image: qrBuffer,
                        caption: `📱 Scan this QR code with your WhatsApp!\n\n🆔 Session: ${sessionId}\n\n📲 Open WhatsApp → Settings → Linked Devices → Link a Device\n\n⏰ Expires in 60 seconds`
                    });

                    await react('✅');

                    qrTimeout = setTimeout(() => {
                        if (sessionManager.activeSessions.has(sessionId) && sessionManager.activeSessions.get(sessionId).status !== 'connected') {
                            console.log('[QR EXPIRED]', sessionId);
                            sessionManager.activeSessions.delete(sessionId);
                            try { userSock.end(); } catch (e) {}
                            try { fs.rmSync(sessionDir, { recursive: true, force: true }); } catch (e) {}
                        }
                    }, 60000);

                } catch (e) {
                    console.error('[QR SEND ERROR]', e);
                    await reply('❌ Error generating QR code. Please try again.');
                }
            }

            if (connection === 'open') {
                if (qrTimeout) clearTimeout(qrTimeout);
                const phoneNumber = userSock.user?.id?.split(':')[0];
                console.log('[USER CONNECTED]', sessionId, 'Phone:', phoneNumber);

                sessionManager.activeSessions.set(sessionId, {
                    sock: userSock,
                    requesterJid: sender,
                    sessionDir,
                    createdAt: Date.now(),
                    status: 'connected',
                    phoneNumber,
                });

                sessionManager.userSocketMap.set(phoneNumber, { sessionId, sock: userSock });

                await sock.sendMessage(sender, {
                    text: `✅ Successfully connected!\n\n📱 Phone: ${phoneNumber}\n🆔 Session: ${sessionId}\n\nYour bot is now active. Use .menu to see available commands.\n\n⚠️ Do not log out from your WhatsApp or the bot will disconnect.`
                });

                setupUserBotHandlers(userSock, sessionId, sender);
            }

            if (connection === 'close') {
                const statusCode = lastDisconnect?.error?.output?.statusCode;
                console.log('[USER DISCONNECTED]', sessionId, 'Code:', statusCode);
                sessionManager.activeSessions.delete(sessionId);
                if (userSock.user?.id) {
                    sessionManager.userSocketMap.delete(userSock.user.id.split(':')[0]);
                }
                try { fs.rmSync(sessionDir, { recursive: true, force: true }); } catch (e) {}
            }
        });

        sessionManager.activeSessions.set(sessionId, {
            sock: userSock,
            requesterJid: sender,
            sessionDir,
            createdAt: Date.now(),
            status: 'connecting',
        });

        await reply('⏳ Generating QR code... Please wait.');

    } catch (e) {
        console.error('[PAIR ERROR]', e);
        sessionManager.activeSessions.delete(sessionId);
        await reply('❌ Error creating session: ' + e.message);
    }
};

function setupUserBotHandlers(sock, sessionId, ownerJid) {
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

            console.log('[USER CMD]', sessionId, '[CMD]', command, '[ARGS]', args);

            if (command === 'unlink' || command === 'logout') {
                await sock.sendMessage(sender, { text: '🔓 Unlinking...' });
                try { sock.logout(); } catch (e) {}
                return;
            }

            const commands = require('../commands');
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
            console.error('[USER MSG ERROR]', sessionId, e);
        }
    });
}
