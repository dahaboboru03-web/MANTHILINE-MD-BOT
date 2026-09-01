const state = require('../state');

module.exports = async ({ sock, reply, args, sender }) => {
    if (!args || args === 'on') {
        state.setAutoDownloadStatus(true);
        await reply('📱 Auto-Download Status is now ON!\n\nThe bot will automatically download and send statuses to you when viewed.');
    } else if (args === 'off') {
        state.setAutoDownloadStatus(false);
        await reply('📴 Auto-Download Status is now OFF.\n\nThe bot will view statuses but not download them.');
    } else if (args === 'status') {
        const status = state.isAutoDownloadStatusOn() ? 'ON ✅' : 'OFF ❌';
        await reply(`📱 Auto-Download Status: ${status}`);
    } else {
        await reply('Usage:\n.autodownload on - Enable auto-download\n.autodownload off - Disable auto-download\n.autodownload status - Check status');
    }
};
