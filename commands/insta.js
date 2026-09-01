const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide an Instagram URL.\nExample: .insta https://www.instagram.com/reel/xxxxx');
        return;
    }

    const url = args.trim();
    await react('⏳');
    await reply('⏳ Downloading Instagram media...');

    try {
        const apiUrl = 'https://www.api-ibrahim.com/api/instagram?url=' + encodeURIComponent(url);
        const response = await axios.get(apiUrl);
        
        if (response.data && response.data.result && response.data.result.url) {
            const mediaUrl = response.data.result.url;
            const isVideo = response.data.result.type === 'video';
            
            if (isVideo) {
                await sock.sendMessage(sender, {
                    video: { url: mediaUrl },
                    caption: '📸 *Instagram Downloader*\n\nDownloaded by MANTHILINE MD BOT'
                });
            } else {
                await sock.sendMessage(sender, {
                    image: { url: mediaUrl },
                    caption: '📸 *Instagram Downloader*\n\nDownloaded by MANTHILINE MD BOT'
                });
            }
            await react('✅');
        } else {
            await reply('❌ Invalid URL or media not found.');
            await react('❌');
        }
    } catch (error) {
        console.error('Instagram error:', error);
        await reply('❌ Failed to download Instagram media.');
        await react('❌');
    }
};
