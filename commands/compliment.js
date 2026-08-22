const compliments = [
    "You're amazing just the way you are! ✨",
    "You have a great sense of humor! 😄",
    "You're stronger than you think! 💪",
    "Your smile lights up the room! 😊",
    "You're one of a kind! 🌟",
    "You inspire others without even trying! 🎯",
    "You have a heart of gold! 💛",
    "You're braver than you believe! 🦁",
    "The world is better because you're in it! 🌍",
    "You're a true friend! 🤝",
    "You have incredible potential! 🚀",
    "You're beautiful inside and out! 💐",
    "You make a difference in people's lives! 🌈",
    "You're worthy of all the good things! 🎁",
    "You're a problem-solver! 🧩",
    "You have a unique perspective! 🎨",
    "You're resilient and strong! 🏆",
    "You bring out the best in others! 🌻",
    "You're a natural leader! 👑",
    "You're appreciated more than you know! 💝"
];

module.exports = async ({ reply, react }) => {
    const compliment = compliments[Math.floor(Math.random() * compliments.length)];
    await react('💖');
    await reply(`💖 COMPLIMENT\n\n${compliment}`);
};
