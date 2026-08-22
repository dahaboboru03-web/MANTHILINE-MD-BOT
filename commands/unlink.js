const sessionManager = require('../session-manager');

module.exports = async ({ sock, reply, sender, react }) => {
    await react('🔓');

    const userPhone = sender.split('@')[0];
    const userSession = sessionManager.userSocketMap.get(userPhone);

    if (!userSession) {
        await reply('❌ No active session found for your number.');
        return;
    }

    try {
        const { sessionId, sock: userSock } = userSession;
        await userSock.logout();
        sessionManager.activeSessions.delete(sessionId);
        sessionManager.userSocketMap.delete(userPhone);
        await reply('✅ Successfully unlinked. Your session has been removed.');
    } catch (e) {
        await reply('❌ Error unlinking: ' + e.message);
    }
};
