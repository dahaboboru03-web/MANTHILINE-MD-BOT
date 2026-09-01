const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a message for the AI.\nExample: .ai How are you?\nExample: .ai What is the meaning of life?');
        return;
    }

    const userMessage = args.trim();
    await react('🤖');
    await reply('🤖 AI is thinking...');

    try {
        // Using BrainShop AI API (free)
        const response = await axios.get(`https://api.brainshop.ai/get?bid=176104&key=UnB9WxmVvfh1fzLHShXC&uid=${sender}&msg=${encodeURIComponent(userMessage)}`);
        
        if (response.data && response.data.cnt) {
            await reply(`🤖 *MANTHILINE MD BOT - AI CHAT*\n\n${response.data.cnt}\n\n--- MANTHILINE MD BOT ---`);
            await react('✅');
        } else {
            await reply('❌ AI could not process your request. Please try again.');
            await react('❌');
        }
        
    } catch (error) {
        console.error('AI command error:', error);
        await reply('❌ Failed to connect to AI service. Please try again later.');
        await react('❌');
    }
};
