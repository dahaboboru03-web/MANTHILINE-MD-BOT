const state = require('../state');

module.exports = async ({ sock, reply, args, message }) => {
    if (!args) {
        await reply('Usage:\n.likestatus [phone number]\n\nExample:\n.likestatus 254712345678');
        return;
    }

    const phone = args.replace(/[^0-9]/g, '');
    if (!phone || phone.length < 10) {
        await reply('❌ Invalid phone number.\nUsage: .likestatus 254712345678');
        return;
    }

    const jid = phone + '@s.whatsapp.net';

    try {
        await reply('⏳ Fetching status...');
        const statusData = await sock.fetchStatus(jid);

        if (!statusData || !statusData.status) {
            await reply('❌ No status found for this user.\n\nMake sure:\n- The user has posted a status\n- The phone number is correct');
            return;
        }

        const status = statusData.status;
        const statusId = status.key?.id;
        const statusJid = status.key?.participant || jid;

        if (!statusId) {
            await reply('❌ Could not get status ID.');
            return;
        }

        // Send reaction with heart emoji
        const emoji = '❤️';
        await sock.relayMessage('status@broadcast', {
            reactionMessage: {
                key: {
                    id: statusId,
                    remoteJid: 'status@broadcast',
                    participant: statusJid,
                    fromMe: false
                },
                text: emoji
            }
        }, { messageId: statusId });

        await reply(`✅ Status liked with ${emoji}\n\nFrom: ${phone}\nStatus ID: ${statusId}`);
    } catch (e) {
        await reply('❌ Error: ' + e.message);
    }
};
