const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

module.exports = async ({ sock, message, reply, sender }) => {
    const quoted = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const isImage = message.message?.imageMessage || quoted?.imageMessage;
    const isVideo = message.message?.videoMessage || quoted?.videoMessage;

    if (!isImage && !isVideo) {
        return reply('❌ Reply to an image or video with .sticker to convert it to a sticker.');
    }

    try {
        const target = quoted ? { message: quoted, key: { ...message.key, id: message.message.extendedTextMessage.contextInfo.stanzaId, participant: message.message.extendedTextMessage.contextInfo.participant } } : message;
        const buffer = await downloadMediaMessage(target, 'buffer', {});

        if (!buffer) {
            return reply('❌ Failed to download the media. Please try again.');
        }

        await reply('⏳ Converting to sticker...');

        const stickerPath = path.join(__dirname, '..', 'temp', `sticker_${Date.now()}.webp`);
        const tempDir = path.join(__dirname, '..', 'temp');
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

        await sharp(buffer)
            .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: 80 })
            .toFile(stickerPath);

        await sock.sendMessage(sender, {
            sticker: fs.readFileSync(stickerPath)
        }, { quoted: message });

        fs.unlinkSync(stickerPath);
    } catch (e) {
        console.error('Sticker error:', e);
        await reply('❌ Failed to convert to sticker. Error: ' + (e.message || 'Unknown error'));
    }
};
