module.exports = async ({ reply, sock, message, BOT_NAME }) => {
    const user = sock.user;
    const infoText = `
🤖 Bot Information
─────────────────────────
Name: ${BOT_NAME}
JID: ${user.jid}
ID: ${user.id}
Platform: Multi-Device (MD)
Library: @whiskeysockets/baileys
Node.js: ${process.version}
Uptime: ${Math.floor(process.uptime())}s
─────────────────────────
© 2026 MANTHILINE
`;
    await reply(infoText);
};
