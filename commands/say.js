module.exports = async ({ reply, args }) => {
    if (!args) {
        return reply('❌ Usage: .say <message>');
    }
    await reply(args);
};
