const axios = require('axios');

module.exports = async ({ reply, args }) => {
    if (!args) {
        await reply('Usage: .translate <language> <text>\nExample: .translate swahili Hello how are you\n\nSupported: swahili, french, spanish, german, chinese, arabic, hindi, portuguese');
        return;
    }

    const langMap = {
        swahili: 'sw', french: 'fr', spanish: 'es', german: 'de',
        chinese: 'zh', arabic: 'ar', hindi: 'hi', portuguese: 'pt',
        japanese: 'ja', korean: 'ko', italian: 'it', russian: 'ru'
    };

    const parts = args.split(' ');
    const targetLang = parts[0].toLowerCase();
    const text = parts.slice(1).join(' ');

    if (!text) {
        return reply('❌ Please provide text to translate.');
    }

    const langCode = langMap[targetLang];
    if (!langCode) {
        return reply('❌ Unsupported language. Supported: ' + Object.keys(langMap).join(', '));
    }

    try {
        await reply('⏳ Translating...');
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${langCode}`;
        const res = await axios.get(url, { timeout: 10000 });
        const translated = res.data.responseData.translatedText;
        await reply(`🌐 Translation (${targetLang}):\n${translated}`);
    } catch (e) {
        await reply('❌ Translation failed. Please try again.');
    }
};
