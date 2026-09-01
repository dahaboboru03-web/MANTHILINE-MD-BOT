const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    const argsArray = args ? args.trim().split(/\s+/) : [];
    
    if (!argsArray[0]) {
        await reply('❌ Usage: .fancy <style_number> <text>\nExample: .fancy 1 Hello\n\nType .fancy list to see all styles');
        return;
    }

    if (argsArray[0].toLowerCase() === 'list') {
        let styleList = '🎨 *MANTHILINE MD BOT - FANCY STYLES*\n\n';
        
        for (let i = 1; i <= 30; i++) {
            styleList += `${i}. Style ${i}\n`;
        }
        styleList += '\nUsage: .fancy <number> <text>';
        await reply(styleList);
        return;
    }

    const styleNum = argsArray[0];
    const text = argsArray.slice(1).join(' ');

    if (!text) {
        await reply('❌ Please provide text to style.\nExample: .fancy 1 Hello World');
        return;
    }

    await react('⏳');

    try {
        const response = await axios.get('https://www.api-ibrahim.com/api/fancy?style=' + styleNum + '&text=' + encodeURIComponent(text));
        
        if (response.data && response.data.result) {
            await reply(response.data.result);
            await react('✅');
        } else {
            await reply('❌ Style not found. Use .fancy list to see available styles.');
            await react('❌');
        }
    } catch (error) {
        console.error('Fancy command error:', error);
        await reply('❌ Failed to generate fancy text. Please try again.');
        await react('❌');
    }
};
