module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    const state = require('../state');
    
    if (!args || !args.trim()) {
        const status = state.isFakeRecordingOn() ? 'ON' : 'OFF';
        const duration = state.getFakeRecordingDuration() / 1000;
        await reply(`🎤 *MANTHILINE MD BOT - RECORDING*

📊 *Status:* ${status}
⏱️ *Duration:* ${duration} seconds

Usage:
.recording on - Enable recording indicator
.recording off - Disable recording indicator
.recording set <seconds> - Set duration

Example: .recording on
Example: .recording set 10`);
        return;
    }

    const command = args.trim().toLowerCase().split(/\s+/)[0];
    
    if (command === 'on') {
        state.setFakeRecording(true);
        await reply('✅ *Recording Enabled!*\n\nOther users will see recording indicator when they message you.');
        await react('✅');
    } else if (command === 'off') {
        state.setFakeRecording(false);
        await reply('❌ *Recording Disabled!*\n\nOther users will no longer see recording indicator.');
        await react('❌');
    } else if (command === 'set') {
        const durationStr = args.trim().split(/\s+/)[1];
        const duration = parseInt(durationStr);
        
        if (isNaN(duration) || duration < 1 || duration > 30) {
            await reply('❌ Please provide a valid duration between 1 and 30 seconds.\nExample: .recording set 10');
            await react('❌');
            return;
        }
        
        state.setFakeRecordingDuration(duration * 1000);
        await reply(`✅ *Recording Duration Set!*\n\nDuration: ${duration} seconds`);
        await react('✅');
    } else {
        await reply('❌ Invalid option.\n\nUsage:\n.recording on\n.recording off\n.recording set <seconds>');
        await react('❌');
    }
};
