const roasts = [
    "You're like a cloud. When you disappear, it's a beautiful day! ☀️",
    "You bring everyone so much joy when you leave the room! 🚪",
    "I'd agree with you, but then we'd both be wrong! ❌",
    "You're not stupid; you just have bad luck thinking! 🍀",
    "I'd explain it to you, but I left my crayons at home! 🖍️",
    "You're like a software update. I see you and think 'not now!' 🔄",
    "If you were any more inbred, you'd be a sandwich! 🥪",
    "You're proof that evolution can go in reverse! 🧬",
    "I'd call you a tool, but even those are useful! 🔧",
    "You have the right to remain silent because whatever you say will probably be stupid! 🤐",
    "You're like a light switch - always getting turned off! 💡",
    "I'd give you a nasty look but you've already got one! 👀",
    "You're the reason God created the middle finger! 🖕",
    "If I wanted to kill myself, I'd climb your ego and jump to your IQ! 🦠",
    "You're not the dumbest person in the world, but you better hope they don't die! 💀"
];

module.exports = async ({ reply, react }) => {
    const roast = roasts[Math.floor(Math.random() * roasts.length)];
    await react('🔥');
    await reply(`🔥 ROAST\n\n${roast}`);
};
