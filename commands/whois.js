module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    await react('🔍');
    
    try {
        let targetJid = sender;
        let targetName = 'You';
        
        // Check if replying to a message
        if (message.message.extendedTextMessage && message.message.extendedTextMessage.contextInfo) {
            const contextInfo = message.message.extendedTextMessage.contextInfo;
            if (contextInfo.participant) {
                targetJid = contextInfo.participant;
            }
        }
        
        // Get profile picture
        let ppUrl;
        try {
            ppUrl = await sock.profilePictureUrl(targetJid, 'image');
        } catch {
            ppUrl = 'https://i.imgur.com/8ZTrHvK.png';
        }
        
        // Get status
        let status;
        try {
            const statusData = await sock.fetchStatus(targetJid);
            status = statusData?.status || 'No status set';
        } catch {
            status = 'Unable to fetch status';
        }
        
        // Get name
        if (targetJid !== sender) {
            try {
                const contact = sock.store?.contacts?.[targetJid];
                targetName = contact?.notify || contact?.name || contact?.pushname || targetJid.split('@')[0];
            } catch {
                targetName = targetJid.split('@')[0];
            }
        }
        
        const whoisMsg = `👤 *MANTHILINE MD BOT - USER PROFILE*

📱 *Phone:* ${targetJid.split('@')[0]}
🏷️ *Name:* ${targetName}
📝 *Status:* ${status}
🔗 *JID:* ${targetJid}

--- MANTHILINE MD BOT ---`;
        
        await sock.sendMessage(sender, {
            image: { url: ppUrl },
            caption: whoisMsg
        });
        
        await react('✅');
        
    } catch (error) {
        console.error('Whois command error:', error);
        await reply('❌ Failed to fetch profile information.');
        await react('❌');
    }
};
