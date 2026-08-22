const truths = [
    "What's the biggest lie you've ever told?",
    "What's your biggest fear?",
    "Who was your first crush?",
    "What's the most embarrassing thing you've done?",
    "What's a secret you've never told anyone?",
    "What's your worst habit?",
    "Who do you have a crush on right now?",
    "What's the most childish thing you still do?",
    "What's your biggest regret?",
    "What's the weirdest dream you've had?",
    "What's your guilty pleasure?",
    "What's the most trouble you've been in?",
    "Who would you want to be stranded on an island with?",
    "What's your worst fashion mistake?",
    "What's the most expensive thing you've broken?",
    "What's a skill you wish you had?",
    "What's the last lie you told?",
    "What's your most unpopular opinion?",
    "What's the craziest thing you've done for love?",
    "What's your biggest insecurity?"
];

module.exports = async ({ reply, react }) => {
    const truth = truths[Math.floor(Math.random() * truths.length)];
    await react('🤔');
    await reply(`🤔 TRUTH\n\n${truth}`);
};
