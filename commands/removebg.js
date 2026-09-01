const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    // Check if replying to an image
    if (!message.message.extendedTextMessage || !message.message.extendedTextMessage.contextInfo || !message.message.extendedTextMessage.contextInfo.quotedMessage || !message.message.extendedTextMessage.contextInfo.quotedMessage.imageMessage) {
        await reply('❌ Please reply to an image to remove its background.\nUsage: Reply to image with .removebg');
        return;
    }

    await react('⏳');
    await reply('🎨 Removing background...');

    try {
        // Download the quoted image
        const quotedMsg = message.message.extendedTextMessage.contextInfo.quotedMessage;
        const stream = await sock.downloadMediaMessage(quotedMsg);
        
        const formData = new FormData();
        formData.append('image_file', stream, { filename: 'image.jpg' });
        formData.append('size', 'auto');

        const response = await axios({
            method: 'post',
            url: 'https://api.remove.bg/v1.0/removebg',
            data: formData,
            responseType: 'arraybuffer',
            headers: {
                ...formData.getHeaders(),
                'X-Api-Key': 'your-removebg-api-key'
            }
        });

        if (response.status === 200) {
            const outputPath = `removed_bg_${Date.now()}.png`;
            fs.writeFileSync(outputPath, response.data);
            
            await sock.sendMessage(sender, {
                image: { url: outputPath },
                caption: '🎨 *Background Removed*\n\n--- MANTHILINE MD BOT ---'
            });
            
            fs.unlinkSync(outputPath);
            await react('✅');
        } else {
            await reply('❌ Failed to remove background. Try again later.');
            await react('❌');
        }
    } catch (error) {
        console.error('RemoveBG error:', error);
        await reply('❌ Failed to remove background.\nNote: You need a remove.bg API key for this feature.');
        await react('❌');
    }
};
