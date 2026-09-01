const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');

module.exports = async ({ sock, reply, message, sender }) => {
    try {
        const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;

        if (!quoted) {
            return reply('❌ Reply to a status message with .savestatus to download it.');
        }

        const tempDir = path.join(__dirname, '..', 'temp');
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

        let mediaMessage = null;
        let mediaType = '';

        if (quoted.imageMessage) {
            mediaMessage = { message: quoted };
            mediaType = 'image';
        } else if (quoted.videoMessage) {
            mediaMessage = { message: quoted };
            mediaType = 'video';
        } else {
            return reply('❌ Reply to an image or video status.');
        }

        await reply('⏳ Downloading status...');
        const buffer = await downloadMediaMessage(mediaMessage, 'buffer', {});
        const ext = mediaType === 'image' ? 'jpg' : 'mp4';
        const filePath = path.join(tempDir, `status_${Date.now()}.${ext}`);
        fs.writeFileSync(filePath, buffer);

        if (mediaType === 'image') {
            await sock.sendMessage(sender, {
                image: fs.readFileSync(filePath),
                caption: '📱 Status saved by MANTHILINE MD BOT'
            });
        } else {
            await sock.sendMessage(sender, {
                video: fs.readFileSync(filePath),
                caption: '📱 Status saved by MANTHILINE MD BOT'
            });
        }

        fs.unlinkSync(filePath);
    } catch (e) {
        console.error('Save status error:', e);
        await reply('❌ Failed to download status. Error: ' + (e.message || 'Unknown'));
    }
};
