module.exports = async ({ reply }) => {
    const now = new Date();
    const timeStr = now.toLocaleString('en-US', {
        timeZoneName: 'short'
    });
    await reply(`🕒 Current Time\n${timeStr}`);
};
