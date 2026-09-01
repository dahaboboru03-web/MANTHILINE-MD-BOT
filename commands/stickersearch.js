const axios = require('axios');
const fs = require('fs');
const { Sticker, createSticker, StickerTypes } = require('wa-sticker-formatter');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a search term.\nExample: .stickersearch cat\nExample: .stickersearch happy');
        return;
    }

    const query = args.trim();
    await react('🔍');
    await reply('🔍 Searching for stickers...');

    try {
        const apiUrl = 'https://www.api-ibrahim.com/api/stickersearch?q=' + encodeURIComponent(query);
        const response = await axios.get(apiUrl);
        
        if (response.data && response.data.result && response.data.result.length > 0) {
            const stickers = response.data.result.slice(0, 5);
            
            for (const stickerUrl of stickers) {
                const stickerBuffer = await getBufferFromUrl(stickerUrl);
                const sticker = new Sticker(stickerBuffer, {
                    pack: BOT_NAME,
                    author: 'MANTHILINE',
                    type: StickerTypes.FULL,
                    categories: ['🤩', '🎉'],
                    id: '12345',
                    quality: 50,
                    background: 'transparent'
                });
                
                const stickerBuffer2 = await sticker.toBuffer();
                await sock.sendMessage(sender, { sticker: stickerBuffer2 });
            }
            await react('✅');
        } else {
            await reply('❌ No stickers found.');
            await react('❌');
        }
    } catch (error) {
        console.error('Sticker search error:', error);
        await reply('❌ Failed to search stickers.');
        await react('❌');
    }
};

async function getBufferFromUrl(url) {
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    return Buffer.from(response.data, 'binary');
}
