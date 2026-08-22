module.exports = async ({ reply, react }) => {
    const sides = ['🪙 Heads', '🪙 Tails'];
    const result = sides[Math.floor(Math.random() * sides.length)];
    
    await react('🪙');
    await reply(`🪙 COIN FLIP\n\nFlipping... ${result}!`);
};
