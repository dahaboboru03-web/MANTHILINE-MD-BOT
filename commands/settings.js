const state = require('../state');

module.exports = async ({ reply, sender }) => {
    const mode = state.isPublic() ? 'PUBLIC 🌍' : 'PRIVATE 🔒';
    const autoStatus = state.isAutoStatusOn() ? 'ON ✅' : 'OFF ❌';
    const autoDownload = state.isAutoDownloadStatusOn() ? 'ON ✅' : 'OFF ❌';
    const autoLike = state.isAutoLikeStatusOn() ? 'ON ✅' : 'OFF ❌';
    const antiDelete = state.isAntiDeleteOn() ? 'ON ✅' : 'OFF ❌';
    const antiStatus = state.isAntiStatusOn() ? 'ON ✅' : 'OFF ❌';
    const chatbot = state.isChatbotEnabledInChat(sender) ? 'ON ✅' : 'OFF ❌';
    const chatbotGlobal = state.isChatbotEnabled() ? 'ON ✅' : 'OFF ❌';
    const typing = state.isFakeTypingOn() ? 'ON ✅' : 'OFF ❌';
    const recording = state.isFakeRecordingOn() ? 'ON ✅' : 'OFF ❌';
    const typingDuration = state.getFakeTypingDuration() / 1000;
    const recordingDuration = state.getFakeRecordingDuration() / 1000;
    const emojis = state.getLikeEmojis().join(' ');

    await reply(
        `⚙️ BOT SETTINGS\n\n` +
        `── GENERAL ──\n` +
        `Mode: ${mode}\n` +
        `Prefix: .\n\n` +
        `── STATUS FEATURES ──\n` +
        `Auto-View Status: ${autoStatus}\n` +
        `Auto-Download Status: ${autoDownload}\n` +
        `Auto-Like Status: ${autoLike}\n` +
        `Like Emojis: ${emojis}\n\n` +
        `── PRESENCE ──\n` +
        `Typing Indicator: ${typing}\n` +
        `Typing Duration: ${typingDuration}s\n` +
        `Recording Indicator: ${recording}\n` +
        `Recording Duration: ${recordingDuration}s\n\n` +
        `── PRIVACY ──\n` +
        `Anti-Delete: ${antiDelete}\n` +
        `Anti-Status: ${antiStatus}\n\n` +
        `── CHATBOT ──\n` +
        `Chatbot (this chat): ${chatbot}\n` +
        `Chatbot (global): ${chatbotGlobal}\n\n` +
        `── TOGGLE COMMANDS ──\n` +
        `.mode public/private\n` +
        `.autostatus on/off\n` +
        `.autodownload on/off\n` +
        `.autolike on/off\n` +
        `.antidelete on/off\n` +
        `.antistatus on/off\n` +
        `.typing on/off\n` +
        `.recording on/off`
    );
};
