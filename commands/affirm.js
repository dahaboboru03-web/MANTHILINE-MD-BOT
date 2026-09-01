module.exports = async ({ reply, react, args }) => {
    if (!args) {
        await react('❌');
        await reply('❌ Usage: .affirmation @user or reply to a message');
        return;
    }

    const affirmations = [
        `${args} is amazing just the way they are! 💖`,
        `${args} brings out the best in everyone around them! 🌟`,
        `${args} is capable of achieving anything they set their mind to! 🚀`,
        `${args} deserves all the happiness in the world! ☀️`,
        `${args} is stronger than they think! 💪`,
        `${args} makes the world a better place! 🌍`,
        `${args} is loved and appreciated! ❤️`,
        `${args} has a beautiful soul! 🦋`,
        `${args} is going to do great things! 🏆`,
        `${args} is enough, just as they are! 🌸`
    ];

    const affirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    await react('💖');
    await reply(`💖 AFFIRMATION\n\n${affirmation}`);
};
