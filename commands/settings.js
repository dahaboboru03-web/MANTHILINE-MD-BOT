const state = require('../state');

module.exports = async ({ sock, reply, args, sender }) => {
    const antidelete = state.isAntiDeleteOn() ? 'ON ✅' : 'OFF ❌';
    const antistatus = state.isAntiStatusOn() ? 'ON ✅' : 'OFF ❌';
    const autostatus = state.isAutoStatusOn() ? 'ON ✅' : 'OFF ❌';
    const mode = state.isPublic() ? 'PUBLIC 🌐' : 'PRIVATE 🔒';
    const cached = state.cachedMessages.size;
    const statusCached = state.cachedStatuses.size;
    const viewed = state.viewedStatuses.size;

    const settingsText = `
⚙️ BOT SETTINGS
─────────────────────────
🛡️ Anti-Delete: ${antidelete}
🛡️ Anti-Status: ${antistatus}
📱 Auto-Status: ${autostatus}
🔒 Mode: ${mode}
─────────────────────────
📊 STATISTICS
─────────────────────────
💬 Cached Messages: ${cached}
📱 Cached Statuses: ${statusCached}
👁️ Viewed Statuses: ${viewed}
─────────────────────────

Quick toggles:
.antidelete on/off
.antistatus on/off
.autostatus on/off
.mode public/private`;

    await reply(settingsText);
};
