module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    await react('⏳');
    await reply('🎬 Fetching anime quote...');

    try {
        let url = 'https://animechan.xyz/api/random';
        if (args[0]) {
            url = `https://animechan.xyz/api/random/character?name=${encodeURIComponent(args.join(' '))}`;
        }

        const response = await fetch(url);
        const quote = await response.json();

        const quoteMsg = `╔══════════════════════════╗
║   🤖 MANTHILINE MD BOT   ║
╚══════════════════════════╝

🎬 *Anime:* ${quote.anime}
👤 *Character:* ${quote.character}
💬 *Quote:* ${quote.quote}

--- MANTHILINE MD BOT ---`;

        await reply(quoteMsg);
        await react('✅');

    } catch (error) {
        console.error('Quote command error:', error);
        await reply('❌ Failed to fetch quote. Please try again.');
        await react('❌');
    }
};
