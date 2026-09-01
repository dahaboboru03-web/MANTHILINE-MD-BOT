const wishes = [
    "May your day be filled with sunshine and happiness! ☀️",
    "Wishing you success in everything you do! 🏆",
    "May all your dreams come true! 🌈",
    "Sending you lots of love and positive energy! 💕",
    "Hope your day is as amazing as you are! ✨",
    "May you find joy in the little things today! 🌸",
    "Wishing you health, wealth, and happiness! 🍀",
    "May your path be filled with light and love! 🕯️",
    "Sending you a big hug and warm wishes! 🤗",
    "May today be your best day ever! 🎉"
];

module.exports = async ({ reply, react }) => {
    const wish = wishes[Math.floor(Math.random() * wishes.length)];
    await react('🌟');
    await reply(`🌟 DAILY WISHES\n\n${wish}`);
};
