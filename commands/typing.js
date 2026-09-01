module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    const state = require('../state');
    
    if (!args || !args.trim()) {
        const status = state.isFakeTypingOn() ? 'ON' : 'OFF';
        const duration = state.getFakeTypingDuration() / 1000;
        await reply(`⌨️ *MANTHILINE MD BOT - TYPING*

📊 *Status:* ${status}
⏱️ *Duration:* ${duration} seconds

Usage:
.typing on - Enable typing indicator
.typing off - Disable typing indicator
.typing set <seconds> - Set duration

Example: .typing on
Example: .typing set 5`);
        return;
    }

    const command = args.trim().toLowerCase().split(/\s+/)[0];
    
    if (command === 'on') {
        state.setFakeTyping(true);
        await reply('✅ *Typing Enabled!*\n\nOther users will see typing indicator when they message you.');
        await react('✅');
    } else if (command === 'off') {
        state.setFakeTyping(false);
        await reply('❌ *Typing Disabled!*\n\nOther users will no longer see typing indicator.');
        await react('❌');
    } else if (command === 'set') {
        const durationStr = args.trim().split(/\s+/)[1];
        const duration = parseInt(durationStr);
        
        if (isNaN(duration) || duration < 1 || duration > 30) {
            await reply('❌ Please provide a valid duration between 1 and 30 seconds.\nExample: .typing set 5');
            await react('❌');
            return;
        }
        
        state.setFakeTypingDuration(duration * 1000);
        await reply(`✅ *Typing Duration Set!*\n\nDuration: ${duration} seconds`);
        await react('✅');
    } else {
        await reply('❌ Invalid option.\n\nUsage:\n.typing on\n.typing off\n.typing set <seconds>');
        await react('❌');
    }
};
