const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide text to convert to speech.\nExample: .tts Hello, how are you?');
        return;
    }

    const text = args.trim();
    await react('🔊');
    await reply('🔊 Converting text to speech...');

    try {
        const apiUrl = 'https://www.api-ibrahim.com/api/tts?text=' + encodeURIComponent(text);
        const response = await axios.get(apiUrl);
        
        if (response.data && response.data.result) {
            await sock.sendMessage(sender, {
                audio: { url: response.data.result },
                mimetype: 'audio/mp4',
                ptt: true
            });
            await react('✅');
        } else {
            await reply('❌ Failed to convert text to speech.');
            await react('❌');
        }
    } catch (error) {
        console.error('TTS error:', error);
        await reply('❌ Failed to convert text to speech.');
        await react('❌');
    }
};
