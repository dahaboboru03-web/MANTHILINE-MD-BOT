const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a song name.\nExample: .lyrics Shape of You');
        return;
    }

    const query = args.trim();
    await react('🎵');
    await reply('🎵 Searching for lyrics...');

    try {
        const apiUrl = 'https://www.api-ibrahim.com/api/lyrics?song=' + encodeURIComponent(query);
        const response = await axios.get(apiUrl);
        
        if (response.data && response.data.result) {
            const song = response.data.result;
            const lyrics = `🎵 *MANTHILINE MD BOT - LYRICS*

🎤 *Title:* ${song.title || query}
👤 *Artist:* ${song.artist || 'Unknown'}

📝 *Lyrics:*
${song.lyrics || 'Lyrics not available.'}

--- MANTHILINE MD BOT ---`;

            await reply(lyrics);
            await react('✅');
        } else {
            await reply('❌ Lyrics not found.');
            await react('❌');
        }
    } catch (error) {
        console.error('Lyrics error:', error);
        await reply('❌ Failed to search lyrics.');
        await react('❌');
    }
};
