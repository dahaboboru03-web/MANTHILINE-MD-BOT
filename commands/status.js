const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');

module.exports = async ({ sock, reply, args, sender }) => {
    if (!args) {
        await reply('Usage: .status <phone number>\nExample: .status 254712345678\n\nFetches and displays the latest status from that number.');
        return;
    }

    const phoneNumber = args.replace(/[^0-9]/g, '');
    const jid = phoneNumber + '@s.whatsapp.net';

    try {
        await reply('⏳ Fetching status...');

        const [exists] = await sock.onWhatsApp(jid);
        if (!exists?.exists) {
            await reply(`❌ Number ${phoneNumber} is not on WhatsApp.`);
            return;
        }

        const statusData = await sock.fetchStatus(jid);
        if (statusData && statusData.status) {
            await reply(`📱 Status from ${phoneNumber}:\n\n${statusData.status}\n\nLast updated: ${new Date(statusData.setAt).toLocaleString()}`);
        } else {
            await reply(`ℹ️ No status found for ${phoneNumber}.\n\nPossible reasons:\n- They don't have a status set\n- Privacy: They share status with "My contacts" only\n- You need to have them in your phone's address book`);
        }
    } catch (e) {
        console.error('Status fetch error:', e);
        if (e.message?.includes('not-authorized') || e.message?.includes('forbidden')) {
            await reply('❌ Cannot view this user\'s status. They have privacy restrictions (shares with selected contacts only).');
        } else if (e.message?.includes('not-found')) {
            await reply('❌ User not found. Check the phone number.');
        } else {
            await reply('❌ Error fetching status: ' + (e.message || 'Unknown error'));
        }
    }
};
