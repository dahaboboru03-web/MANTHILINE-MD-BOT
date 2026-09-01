const axios = require('axios');

const wallpaperCategories = [
    'wallpaper', 'nature', 'abstract', 'city', 'space', 'cars', 'animan', 'mountains',
    'ocean', 'forest', 'sunset', 'flowers', 'technology', 'architecture', 'animals'
];

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    await react('🖼️');
    await reply('🖼️ Fetching random wallpaper...');

    try {
        const category = args && args.trim() ? args.trim() : wallpaperCategories[Math.floor(Math.random() * wallpaperCategories.length)];
        const apiUrl = 'https://www.api-ibrahim.com/api/wallpaper?q=' + encodeURIComponent(category);
        const response = await axios.get(apiUrl);
        
        if (response.data && response.data.result && response.data.result.length > 0) {
            const images = response.data.result.slice(0, 3);
            
            for (const imgUrl of images) {
                await sock.sendMessage(sender, {
                    image: { url: imgUrl },
                    caption: `🖼️ *Wallpaper: ${category}*\n\n--- MANTHILINE MD BOT ---`
                });
            }
            await react('✅');
        } else {
            // Fallback to waifu.pics
            const fallbackResponse = await axios.get('https://api.waifu.pics/sfw/waifu');
            if (fallbackResponse.data && fallbackResponse.data.url) {
                await sock.sendMessage(sender, {
                    image: { url: fallbackResponse.data.url },
                    caption: `🖼️ *Random Wallpaper*\n\n--- MANTHILINE MD BOT ---`
                });
                await react('✅');
            } else {
                await reply('❌ No wallpapers found.');
                await react('❌');
            }
        }
    } catch (error) {
        console.error('Wallpaper error:', error);
        // Fallback to waifu.pics
        try {
            const fallbackResponse = await axios.get('https://api.waifu.pics/sfw/waifu');
            if (fallbackResponse.data && fallbackResponse.data.url) {
                await sock.sendMessage(sender, {
                    image: { url: fallbackResponse.data.url },
                    caption: `🖼️ *Random Wallpaper*\n\n--- MANTHILINE MD BOT ---`
                });
                await react('✅');
            }
        } catch {
            await reply('❌ Failed to fetch wallpaper.');
            await react('❌');
        }
    }
};
