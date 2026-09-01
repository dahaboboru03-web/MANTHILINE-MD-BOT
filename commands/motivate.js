const motivations = [
    "Believe you can and you're halfway there! 💪",
    "The only way to do great work is to love what you do! ❤️",
    "Success is not final, failure is not fatal: it is the courage to continue that counts! 🏆",
    "Don't watch the clock; do what it does. Keep going! ⏰",
    "The future belongs to those who believe in the beauty of their dreams! 🌈",
    "It always seems impossible until it's done! ✨",
    "You are braver than you believe, stronger than you seem, and smarter than you think! 🦁",
    "The best time to plant a tree was 20 years ago. The second best time is now! 🌳",
    "Your limitation—it's only your imagination! 🚀",
    "Push yourself, because no one else is going to do it for you! 💥",
    "Great things never come from comfort zones! 🎯",
    "Dream it. Wish it. Do it! 🌟",
    "Success doesn't just find you. You have to go out and get it! 🏃",
    "The harder you work for something, the greater you'll feel when you achieve it! 🎉",
    "Dream bigger. Do bigger! 🚀"
];

module.exports = async ({ reply, react }) => {
    const motivation = motivations[Math.floor(Math.random() * motivations.length)];
    await react('💪');
    await reply(`💪 MOTIVATION\n\n${motivation}`);
};
