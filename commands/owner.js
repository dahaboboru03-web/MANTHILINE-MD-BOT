const state = require('../state');

module.exports = async ({ sock, reply, sender, react, isOwner, ownerPhone, ownerJid, ownerLid }) => {
    const ownerInfo = `👑 BOT OWNER INFO
─────────────────────────
📱 Phone: ${ownerPhone}
🆔 JID: ${ownerJid}
👤 LID: ${ownerLid || 'N/A'}
📛 Name: ${sock.user?.name || 'Not set'}
─────────────────────────

You are ${isOwner ? '✅ the owner' : '❌ not the owner'}`;

    await reply(ownerInfo);
};
