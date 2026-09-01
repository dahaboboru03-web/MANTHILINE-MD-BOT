const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a Facebook URL.\nExample: .fb https://www.facebook.com/xxxxx');
        return;
    }

    const url = args.trim();
    await react('⏳');
    await reply('⏳ Downloading Facebook video...');

    try {
        const apiUrl = 'https://www.api-ibrahim.com/api/facebook?url=' + encodeURIComponent(url);
        const response = await axios.get(apiUrl);
        
        if (response.data && response.data.result) {
            const videoUrl = response.data.result.hd || response.data.result.sd;
            
            if (videoUrl) {
                await sock.sendMessage(sender, {
                    video: { url: videoUrl },
                    caption: '📺 *Facebook Downloader*\n\nDownloaded by MANTHILINE MD BOT'
                });
                await react('✅');
            } else {
                await reply('❌ Failed to get video URL.');
                await react('❌');
            }
        } else {
            await reply('❌ Invalid URL or video not found.');
            await react('❌');
        }
    } catch (error) {
        console.error('Facebook error:', error);
        await reply('❌ Failed to download Facebook video.');
        await react('❌');
    }
};
