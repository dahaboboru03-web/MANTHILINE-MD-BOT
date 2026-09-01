const sessionManager = require('../session-manager');
const { makeWASocket, useMultiFileAuthState, Browsers } = require('@whiskeysockets/baileys');

module.exports = async ({ sock, reply, args, sender, react }) => {
    await react('⏳');

    if (!args || !args.trim()) {
        await reply('❌ Please provide your phone number with country code.\n\nExample: .paircode 254712345678\nExample: .paircode 14155552671');
        await react('❌');
        return;
    }

    const phoneNumber = args.trim().replace(/[^0-9]/g, '');
    
    if (phoneNumber.length < 10) {
        await reply('❌ Invalid phone number. Please include country code.\nExample: 254712345678');
        await react('❌');
        return;
    }

    const sessionId = sessionManager.generateSessionId();
    const sessionDir = sessionManager.getUserSessionDir(sessionId);

    try {
        await reply('⏳ Generating pairing code for +' + phoneNumber + '...\n\nPlease wait...');

        const { state: authState, saveCreds } = await useMultiFileAuthState(sessionDir);

        const userSock = makeWASocket({
            auth: authState,
            browser: Browsers.windows('ManthilineMDBot'),
            printQRInTerminal: false,
            syncFullHistory: false,
            markOnlineOnConnect: false,
            connectTimeoutMs: 120000,
            defaultQueryTimeoutMs: 60000,
            keepAliveIntervalMs: 15000,
            retryRequestDelayMs: 200,
            fireInitQueries: true,
            generateHighQualityLinkPreview: false,
        });

        userSock.ev.on('creds.update', saveCreds);

        userSock.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect } = update;

            if (connection === 'open') {
                const connectedPhone = userSock.user?.id?.split(':')[0];
                console.log('[USER CONNECTED VIA CODE]', sessionId, 'Phone:', connectedPhone);

                sessionManager.activeSessions.set(sessionId, {
                    sock: userSock,
                    requesterJid: sender,
                    sessionDir,
                    createdAt: Date.now(),
                    status: 'connected',
                    phoneNumber: connectedPhone,
                });

                sessionManager.userSocketMap.set(connectedPhone, { sessionId, sock: userSock });

                await sock.sendMessage(sender, {
                    text: `✅ Successfully connected!\n\n📱 Phone: ${connectedPhone}\n🆔 Session: ${sessionId}\n\nYour bot is now active. Use .menu to see available commands.\n\n⚠️ Do not log out from your WhatsApp or the bot will disconnect.`
                });

                await react('✅');
                setupUserBotHandlers(userSock, sessionId, sender);
            }

            if (connection === 'close') {
                const statusCode = lastDisconnect?.error?.output?.statusCode;
                console.log('[USER DISCONNECTED]', sessionId, 'Code:', statusCode);
                sessionManager.activeSessions.delete(sessionId);
                if (userSock.user?.id) {
                    sessionManager.userSocketMap.delete(userSock.user.id.split(':')[0]);
                }
            }
        });

        sessionManager.activeSessions.set(sessionId, {
            sock: userSock,
            requesterJid: sender,
            sessionDir,
            createdAt: Date.now(),
            status: 'connecting',
        });

        // Request pairing code
        try {
            const pairingCode = await userSock.requestPairingCode(phoneNumber);
            
            const codeMsg = `🔢 *PAIRING CODE*\n\n📱 Phone: +${phoneNumber}\n🔑 Code: *${pairingCode}*\n\n📲 *How to link:*\n1. Open WhatsApp on your phone\n2. Tap *Settings* → *Linked Devices*\n3. Tap *Link with Phone Number*\n4. Enter the code above\n\n⏰ Code expires in 60 seconds\n\n--- MANTHILINE MD BOT ---`;
            
            await reply(codeMsg);
            await react('🔢');
        } catch (codeError) {
            console.error('[PAIRING CODE ERROR]', codeError);
            await reply('❌ Failed to generate pairing code.\n\nError: ' + codeError.message + '\n\nTry again or use .pair for QR code instead.');
            await react('❌');
            sessionManager.activeSessions.delete(sessionId);
            try { userSock.end(); } catch (e) {}
        }

    } catch (e) {
        console.error('[PAIRCODE ERROR]', e);
        sessionManager.activeSessions.delete(sessionId);
        await reply('❌ Error: ' + e.message);
        await react('❌');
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

            const msgSender = message.key.remoteJid;
            if (!msgSender || msgSender === 'status@broadcast') return;

            if (!content.startsWith('.')) return;

            const parts = content.slice(1).trim().split(/ +/);
            const command = parts.shift().toLowerCase();
            const cmdArgs = parts.join(' ');

            console.log('[USER CMD]', sessionId, '[CMD]', command, '[ARGS]', cmdArgs);

            if (command === 'unlink' || command === 'logout') {
                await sock.sendMessage(msgSender, { text: '🔓 Unlinking...' });
                try { sock.logout(); } catch (e) {}
                return;
            }

            const commands = require('../commands');
            if (commands[command]) {
                await commands[command]({
                    sock,
                    message,
                    args: cmdArgs,
                    sender: msgSender,
                    content,
                    reply: async (text) => {
                        await sock.sendMessage(msgSender, { text }, { quoted: message });
                    },
                    react: async (emoji) => {
                        await sock.sendMessage(msgSender, { react: { text: emoji, key: message.key } });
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
