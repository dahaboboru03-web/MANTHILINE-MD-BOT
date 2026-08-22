module.exports = async ({ reply, react, args }) => {
    let sides = 6;
    if (args && !isNaN(args)) {
        sides = Math.min(Math.max(parseInt(args), 2), 100);
    }
    const result = Math.floor(Math.random() * sides) + 1;
    
    await react('🎲');
    await reply(`🎲 DICE ROLL\n\nRolling a ${sides}-sided dice...\n\nResult: ${result}`);
};
