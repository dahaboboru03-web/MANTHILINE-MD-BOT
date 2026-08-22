const state = require('../state');

module.exports = async ({ reply, args }) => {
    if (!args) {
        const status = state.isAntiDeleteOn() ? 'ON ✅' : 'OFF ❌';
        await reply(`🛡️ Anti-Delete: ${status}\n\nUsage: .antidelete [on/off]\n\nWhen ON: If someone deletes a message, the bot will send it to you.`);
        return;
    }

    const arg = args.toLowerCase().trim();

    if (arg === 'on') {
        state.setAntiDelete(true);
        await reply('🛡️ Anti-Delete is now ON!\n\nIf someone deletes a message in a chat, the bot will fetch the deleted message and send it to you.');
    } else if (arg === 'off') {
        state.setAntiDelete(false);
        await reply('❌ Anti-Delete is now OFF.\n\nDeleted messages will not be recovered.');
    } else {
        await reply('Usage: .antidelete [on/off]\nExample: .antidelete on');
    }
};
