const state = require('../state');

module.exports = async ({ sock, reply, args, sender }) => {
    if (!args || args === 'on') {
        state.setAntiStatus(true);
        await reply('🛡️ Anti-Status is now ON!\n\nWhen someone deletes a status, the bot will retrieve it and send it to you.\n\nTo turn off: .antistatus off');
    } else if (args === 'off') {
        state.setAntiStatus(false);
        await reply('❌ Anti-Status is now OFF.\n\nThe bot will not retrieve deleted statuses.');
    } else if (args === 'status') {
        const status = state.isAntiStatusOn() ? 'ON ✅' : 'OFF ❌';
        const cached = state.cachedStatuses.size;
        await reply(`📱 Anti-Status: ${status}\nCached Statuses: ${cached}`);
    } else {
        await reply('Usage: .antistatus [on/off/status]\nExample: .antistatus on');
    }
};
