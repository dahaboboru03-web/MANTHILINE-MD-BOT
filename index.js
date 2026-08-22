const { makeWASocket, useMultiFileAuthState, DisconnectReason, Browsers, downloadMediaMessage } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode');
const path = require('path');
const fs = require('fs');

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

const lockFile = path.join(__dirname, '.bot.lock');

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

const startSock = async () => {
    const { state: authState, saveCreds } = await useMultiFileAuthState(path.join(__dirname, 'sessions'));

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
        console.log('[MAIN CONN]', JSON.stringify(update));

        if (qr && !qrSent) {
            qrSent = true;
            console.log('\n========================================');
            console.log('  MANTHILINE MD BOT - SCAN THIS QR CODE');
            console.log('========================================\n');
            
            qrcode.toString(qr, { type: 'terminal', small: true }, (err, txt) => {
                if (err) return console.error('QR Error:', err);
                console.log(txt);
                console.log('\n========================================');
                console.log('Open WhatsApp > Settings > Linked Devices');
                console.log('Tap "Link a Device" and scan this QR code');
                console.log('========================================\n');
            });
            
            qrcode.toFile(path.join(__dirname, 'qr.png'), qr, { width: 400, margin: 2 }, (err) => {
                if (!err) console.log('QR saved to: qr.png');
            });
            
            qrcode.toDataURL(qr, { width: 400, margin: 2 }, (err, url) => {
                if (!err) console.log('QR Data URL:', url.substring(0, 100) + '...');
            });
        }

        if (connection === 'open') {
            isConnected = true;
            reconnectDelay = 5000;
            qrSent = false;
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
                
                if (state.antiStatus && statusJid) {
                    state.cachedStatuses.set(statusId, {
                        key: message.key,
                        message: message.message,
                        participant: statusJid,
                        timestamp: Date.now()
                    });
                    console.log('[STATUS-CACHE] Cached status from:', statusJid.split('@')[0], 'ID:', statusId);
                    
                    if (state.cachedStatuses.size > 500) {
                        const firstKey = state.cachedStatuses.keys().next().value;
                        state.cachedStatuses.delete(firstKey);
                    }
                }
                
                if (state.autoStatus && statusJid) {
                    if (!state.viewedStatuses.has(statusId)) {
                        state.viewedStatuses.add(statusId);
                        console.log('[AUTO-STATUS] New status from:', statusJid.split('@')[0], 'ID:', statusId);

                        try {
                            await sock.sendReceipt('status@broadcast', statusJid, [statusId], 'read');
                            console.log('[AUTO-STATUS] Marked as viewed');
                        } catch (e) {
                            console.log('[AUTO-STATUS] Could not mark as viewed:', e.message);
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
                        const sender = cached.participant?.split('@')[0] || 'Unknown';
                        const time = new Date(cached.timestamp).toLocaleString();

                        try {
                            const mediaObj = {
                                key: cached.key,
                                message: cached.message
                            };
                            
                            if (msg.imageMessage) {
                                const buffer = await sock.downloadMediaMessage(mediaObj, 'buffer');
                                await sock.sendMessage(ownerJid, {
                                    image: buffer,
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n📷 Image Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.videoMessage) {
                                const buffer = await sock.downloadMediaMessage(mediaObj, 'buffer');
                                await sock.sendMessage(ownerJid, {
                                    video: buffer,
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n🎥 Video Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.audioMessage) {
                                const buffer = await sock.downloadMediaMessage(mediaObj, 'buffer');
                                await sock.sendMessage(ownerJid, {
                                    audio: buffer,
                                    mimetype: 'audio/mp4',
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n🔊 Audio Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.extendedTextMessage) {
                                await sock.sendMessage(ownerJid, {
                                    text: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n💬 Text: ${msg.extendedTextMessage.text}\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else {
                                await sock.sendMessage(ownerJid, {
                                    text: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n📱 Status (unknown type)\n\n--- MANTHILINE MD BOT ---`
                                });
                            }
                            console.log('[ANTI-STATUS] Sent to owner:', ownerJid);
                        } catch (e) {
                            console.log('[ANTI-STATUS] Failed to send to owner:', e.message);
                            await sock.sendMessage(ownerJid, {
                                text: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n⚠️ Could not download media\n\n--- MANTHILINE MD BOT ---`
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
                    const sender = deletedKey.remoteJid?.split('@')[0] || 'Unknown';

                    const antideleteMsg = `🛡️ ANTI-DELETE CAUGHT!\n\n` +
                        `👤 From: ${sender}\n` +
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
                state.cachedMessages.set(msgId, {
                    key: message.key,
                    message: message.message,
                    timestamp: Date.now()
                });
                console.log('[CACHE] Saved:', msgId);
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

            console.log('[MAIN MSG FROM]', sender, '[CONTENT]', content);

            if (!content.startsWith(PREFIX)) return;

            if (!message.key.fromMe && !state.isPublic()) return;

            const parts = content.slice(PREFIX.length).trim().split(/ +/);
            const command = parts.shift().toLowerCase();
            const args = parts.join(' ');

            console.log('[MAIN COMMAND]', command, '[ARGS]', args);

            const ownerJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
            const ownerPhone = sock.user?.id?.split(':')[0];
            const ownerLid = sock.user?.lid?.split(':')[0];
            const isOwner = sender === ownerJid || 
                           sender.includes(ownerPhone) || 
                           (ownerLid && sender.includes(ownerLid));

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
                        const sender = cached.participant?.split('@')[0] || 'Unknown';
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
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n📷 Image Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.videoMessage) {
                                const buffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                                    logger: console,
                                    reuploadRequest: sock.updateMediaMessage
                                });
                                await sock.sendMessage(ownerJid, {
                                    video: buffer,
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n🎥 Video Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.audioMessage) {
                                const buffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                                    logger: console,
                                    reuploadRequest: sock.updateMediaMessage
                                });
                                await sock.sendMessage(ownerJid, {
                                    audio: buffer,
                                    mimetype: 'audio/mp4',
                                    caption: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n🔊 Audio Status\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else if (msg.extendedTextMessage) {
                                await sock.sendMessage(ownerJid, {
                                    text: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n💬 Text: ${msg.extendedTextMessage.text}\n\n--- MANTHILINE MD BOT ---`
                                });
                            } else {
                                await sock.sendMessage(ownerJid, {
                                    text: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n📱 Status (unknown type)\n\n--- MANTHILINE MD BOT ---`
                                });
                            }
                            console.log('[ANTI-STATUS] Sent to owner:', ownerJid);
                        } catch (e) {
                            console.log('[ANTI-STATUS] Failed to send to owner:', e.message);
                            await sock.sendMessage(ownerJid, {
                                text: `🛡️ ANTI-STATUS CAUGHT!\n\n👤 From: ${sender}\n🕒 Time: ${time}\n⚠️ Could not download media\n\n--- MANTHILINE MD BOT ---`
                            });
                        }
                    }
                    if (cached) state.cachedStatuses.delete(statusId);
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

    if (process.env.ENABLE_MULTIUSER !== 'false') {
        try {
            const webServer = require('./web-server');
            console.log('[WEB SERVER] Multi-user pairing enabled');
        } catch (e) {
            console.log('[WEB SERVER] Multi-user pairing disabled:', e.message);
        }
    }

    return sock;
};

acquireLock();
startSock().catch(err => {
    console.error('Fatal error:', err);
    releaseLock();
    process.exit(1);
});
