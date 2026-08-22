module.exports = async ({ reply }) => {
    const now = new Date();
    const date = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const uptimeStr = `${days}d ${hours}h ${minutes}m`;

    await reply(`
🤖 MANTHILINE MD BOT - Status
─────────────────────────
📅 Date: ${date}
🕒 Time: ${time}
⏱️ Uptime: ${uptimeStr}
📡 Status: ✅ Online
💾 Memory: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB
🔄 Node.js: ${process.version}
─────────────────────────
`);
};
