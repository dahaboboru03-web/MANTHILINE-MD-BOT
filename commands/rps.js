module.exports = async ({ reply, react }) => {
    const choices = ['🪨 Rock', '📄 Paper', '✂️ Scissors'];
    const botChoice = choices[Math.floor(Math.random() * choices.length)];
    
    await react('🎮');
    await reply(`🎮 ROCK PAPER SCISSORS\n\nChoose one:\n🪨 Rock\n📄 Paper\n✂️ Scissors\n\nI chose: ${botChoice}\n\nReply with your choice!`);
};
