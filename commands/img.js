const axios = require('axios');
const fs = require('fs');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a search term.\nExample: .img cat\nExample: .img beautiful sunset');
        return;
    }

    const query = args.trim();
    await react('🔍');
    await reply('🔍 Searching for images...');

    try {
        const apiUrl = 'https://www.api-ibrahim.com/api/googleimage?q=' + encodeURIComponent(query);
        const response = await axios.get(apiUrl);
        
        if (response.data && response.data.result && response.data.result.length > 0) {
            const images = response.data.result.slice(0, 5);
            
            for (const imgUrl of images) {
                await sock.sendMessage(sender, {
                    image: { url: imgUrl },
                    caption: `🔍 *Image Search: ${query}*\n\n--- MANTHILINE MD BOT ---`
                });
            }
            await react('✅');
        } else {
            await reply('❌ No images found.');
            await react('❌');
        }
    } catch (error) {
        console.error('Image search error:', error);
        await reply('❌ Failed to search images.');
        await react('❌');
    }
};
