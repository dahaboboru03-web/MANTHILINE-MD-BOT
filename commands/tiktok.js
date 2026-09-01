const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a TikTok URL.\nExample: .tiktok https://vm.tiktok.com/xxxxx');
        return;
    }

    const url = args.trim();
    await react('⏳');
    await reply('⏳ Downloading TikTok video...');

    try {
        const apiUrl = 'https://www.api-ibrahim.com/api/tiktok?url=' + encodeURIComponent(url);
        const response = await axios.get(apiUrl);
        
        if (response.data && response.data.result) {
            const videoUrl = response.data.result.video || response.data.result.wmvideo;
            
            if (videoUrl) {
                await sock.sendMessage(sender, {
                    video: { url: videoUrl },
                    caption: '🎵 *TikTok Downloader*\n\nDownloaded by MANTHILINE MD BOT'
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
        console.error('TikTok error:', error);
        await reply('❌ Failed to download TikTok video.');
        await react('❌');
    }
};
