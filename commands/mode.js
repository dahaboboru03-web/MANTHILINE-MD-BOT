const state = require('../state');

module.exports = async ({ reply, args }) => {
    if (!args) {
        const currentMode = state.isPublic() ? 'PUBLIC 🌐' : 'PRIVATE 🔒';
        await reply(`📱 Bot Mode: ${currentMode}\n\nUsage: .mode [public/private]\n\n.public - Anyone can use the bot\n.private - Only you (owner) can use the bot`);
        return;
    }

    const mode = args.toLowerCase().trim();

    if (mode === 'public' || mode === 'pub') {
        state.setMode('public');
        await reply('🌐 Mode changed to PUBLIC!\n\nNow ANYONE can use the bot commands.');
    } else if (mode === 'private' || mode === 'priv') {
        state.setMode('private');
        await reply('🔒 Mode changed to PRIVATE!\n\nNow ONLY YOU (the owner) can use the bot commands.');
    } else {
        await reply('❌ Invalid mode. Use:\n.mode public - Anyone can use\n.mode private - Only owner');
    }
};
