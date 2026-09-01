const { downloadMediaMessage } = require('@whiskeysockets/baileys');

module.exports = async ({ reply, react, message, sender, sock }) => {
    const quotedMsg = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    
    if (!quotedMsg) {
        await react('❌');
        await reply('❌ Please reply to a sticker with .toimg');
        return;
    }

    const stickerMsg = quotedMsg.stickerMessage;
    if (!stickerMsg) {
        await react('❌');
        await reply('❌ Please reply to a sticker message');
        return;
    }

    try {
        await react('⏳');
        
        const buffer = await downloadMediaMessage(
            { message: quotedMsg },
            'buffer',
            {},
            { logger: console, reuploadRequest: sock.updateMediaMessage }
        );
        
        await sock.sendMessage(sender, {
            image: buffer,
            caption: '✅ Sticker converted to image!'
        }, { quoted: message });
        
        await react('✅');
    } catch (e) {
        await react('❌');
        await reply('❌ Error converting sticker: ' + e.message);
    }
};
