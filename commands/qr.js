const qrcode = require('qrcode');
const path = require('path');
const fs = require('fs');

module.exports = async ({ sock, reply, args, sender }) => {
    if (!args) {
        await reply('❌ Usage: .qr <text or link>\nExample: .qr https://google.com');
        return;
    }

    try {
        await reply('⏳ Generating QR code...');
        const tempDir = path.join(__dirname, '..', 'temp');
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
        const qrFile = path.join(tempDir, `qr_${Date.now()}.png`);
        await qrcode.toFile(qrFile, args, { width: 400, margin: 2 });
        await sock.sendMessage(sender, {
            image: fs.readFileSync(qrFile),
            caption: `📱 QR Code for: ${args}`
        });
        fs.unlinkSync(qrFile);
    } catch (e) {
        await reply('❌ Failed to generate QR code. Text may be too long.');
    }
};
