module.exports = async ({ reply, react, sender }) => {
    const target = sender.split('@')[0];
    const percentage = Math.floor(Math.random() * 101);
    
    let emoji = '🖤';
    let message = 'Not compatible at all';
    
    if (percentage >= 90) {
        emoji = '❤️';
        message = 'Perfect match! Soulmates!';
    } else if (percentage >= 70) {
        emoji = '💕';
        message = 'Great match! High compatibility!';
    } else if (percentage >= 50) {
        emoji = '💗';
        message = 'Good potential! Worth a try!';
    } else if (percentage >= 30) {
        emoji = '💛';
        message = 'It could work with effort!';
    } else if (percentage >= 10) {
        emoji = '🖤';
        message = 'Not very compatible...';
    }
    
    await react('💘');
    await reply(`💘 LOVE CALCULATOR\n\nTarget: ${target}\n\nCompatibility: ${percentage}%\n${emoji} ${message}`);
};
