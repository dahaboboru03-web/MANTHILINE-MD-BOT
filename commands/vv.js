const { downloadMediaMessage } = require('@whiskeysockets/baileys');

module.exports = async ({ sock, reply, message, sender, react }) => {
    try {
        const quotedMsg = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;

        if (!quotedMsg) {
            await react('❌');
            await reply('❌ Please reply to a view-once message with .vv');
            return;
        }

        const viewOnceMsg = quotedMsg.viewOnceMessage?.message || quotedMsg.viewOnceMessageV2?.message || quotedMsg;

        if (!viewOnceMsg) {
            await react('❌');
            await reply('❌ Could not find view-once content. Make sure you replied to a view-once message.');
            return;
        }

        await react('⏳');

        const mediaObj = {
            message: viewOnceMsg
        };

        let mediaBuffer = null;
        let mediaType = '';
        let caption = '';

        if (viewOnceMsg.imageMessage) {
            mediaBuffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                logger: console,
                reuploadRequest: sock.updateMediaMessage
            });
            mediaType = 'image';
            caption = viewOnceMsg.imageMessage.caption || '';
        } else if (viewOnceMsg.videoMessage) {
            mediaBuffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                logger: console,
                reuploadRequest: sock.updateMediaMessage
            });
            mediaType = 'video';
            caption = viewOnceMsg.videoMessage.caption || '';
        } else if (viewOnceMsg.audioMessage) {
            mediaBuffer = await downloadMediaMessage(mediaObj, 'buffer', {}, {
                logger: console,
                reuploadRequest: sock.updateMediaMessage
            });
            mediaType = 'audio';
        } else {
            await react('❌');
            await reply('❌ View-once message does not contain photo, video, or audio.');
            return;
        }

        if (!mediaBuffer) {
            await react('❌');
            await reply('❌ Failed to download media from view-once message.');
            return;
        }

        if (mediaType === 'image') {
            await sock.sendMessage(sender, {
                image: mediaBuffer,
                caption: caption ? `📷 View-Once Image\n\n${caption}` : '📷 View-Once Image Retrieved'
            });
        } else if (mediaType === 'video') {
            await sock.sendMessage(sender, {
                video: mediaBuffer,
                caption: caption ? `🎥 View-Once Video\n\n${caption}` : '🎥 View-Once Video Retrieved'
            });
        } else if (mediaType === 'audio') {
            await sock.sendMessage(sender, {
                audio: mediaBuffer,
                mimetype: 'audio/mp4'
            });
        }

        await react('✅');
    } catch (e) {
        console.error('[VV ERROR]', e);
        await react('❌');
        await reply('❌ Error retrieving view-once message: ' + e.message);
    }
};
