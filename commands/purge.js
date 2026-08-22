const { downloadMediaMessage, getContentType } = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');

module.exports = async ({ sock, message, reply, sender }) => {
    const chatId = sender;
    const isGroup = chatId.endsWith('@g.us');

    if (!isGroup) {
        return reply('❌ Purge command only works in groups.');
    }

    try {
        const groupMetadata = await sock.groupMetadata(chatId);
        const myJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net' || '';
        const myParticipant = groupMetadata.participants.find(p => p.id === myJid || p.id.startsWith(sock.user?.id?.split(':')[0]));

        if (!myParticipant || !myParticipant.admin) {
            return reply('❌ Bot must be a group admin to use this command.');
        }

        const requesterJid = message.key.participant || sender;
        const requester = groupMetadata.participants.find(p => p.id === requesterJid);
        if (!requester || !requester.admin) {
            return reply('❌ Only group admins can use this command.');
        }

        await reply('🧹 Purge feature - Use with caution. This is a demo.');
    } catch (e) {
        console.error('Purge error:', e);
        await reply('❌ An error occurred while purging messages.');
    }
};
