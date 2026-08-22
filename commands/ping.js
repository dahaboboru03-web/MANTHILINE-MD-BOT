module.exports = async ({ reply }) => {
    const start = Date.now();
    await reply('🏓 Pinging...');
    const latency = Date.now() - start;
    await reply(`🏓 Pong!\nLatency: ${latency}ms\n✅ MANTHILINE MD BOT is alive!`);
};
