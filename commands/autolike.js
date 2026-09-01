const state = require('../state');

module.exports = async ({ sock, reply, args }) => {
    if (!args || args === 'on') {
        state.setAutoLikeStatus(true);
        await reply('❤️ Auto-Like Status is now ON!\n\nThe bot will automatically like statuses when it views them.\n\nTo turn off: .autolike off');
    } else if (args === 'off') {
        state.setAutoLikeStatus(false);
        await reply('❌ Auto-Like Status is now OFF.\n\nThe bot will not automatically like statuses.');
    } else if (args === 'status') {
        const status = state.isAutoLikeStatusOn() ? 'ON ✅' : 'OFF ❌';
        const emojis = state.getLikeEmojis().join(' ');
        const emojiCount = state.getLikeEmojis().length;
        await reply(
            `❤️ AUTO-LIKE STATUS\n\n` +
            `Status: ${status}\n` +
            `Emojis (${emojiCount}): ${emojis}\n\n` +
            `── TOGGLE ──\n` +
            `.autolike on - Enable auto-like\n` +
            `.autolike off - Disable auto-like\n\n` +
            `── SET EMOJIS ──\n` +
            `.autolike emojis - View current emojis\n` +
            `.autolike emojis 😍 🥰 ✨ - Set custom emojis\n\n` +
            `Example: .autolike emojis ❤️ 👍 🔥 😍`
        );
    } else if (args.startsWith('emojis ')) {
        const emojis = args.slice(7).trim().split(/\s+/);
        if (emojis.length > 0) {
            state.setLikeEmojis(emojis);
            await reply(`✅ Like emojis updated!\nNew emojis: ${emojis.join(' ')}`);
        } else {
            await reply('❌ Please provide at least one emoji.\nExample: .autolike emojis 😍 🥰 ✨ ❤️');
        }
    } else if (args === 'emojis') {
        const emojis = state.getLikeEmojis().join(' ');
        await reply(
            `Current like emojis: ${emojis}\n\n` +
            `To change: .autolike emojis 😍 🥰 ✨ ❤️\n` +
            `Example: .autolike emojis ❤️ 👍 🔥 😍 🥰`
        );
    } else {
        await reply(
            `── AUTO-LIKE STATUS ──\n\n` +
            `.autolike on - Enable auto-like\n` +
            `.autolike off - Disable auto-like\n` +
            `.autolike status - Check status & settings\n` +
            `.autolike emojis - View current emojis\n` +
            `.autolike emojis 😍 🥰 - Set custom emojis`
        );
    }
};
