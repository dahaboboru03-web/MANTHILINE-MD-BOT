const state = require('../state');

module.exports = async ({ sock, reply, args, message, sender, isGroup, groupMetadata }) => {
    const jid = message.key.remoteJid;

    if (!args || args === 'status') {
        const isEnabled = state.isChatbotEnabledInChat(jid);
        const status = isEnabled ? 'ON ✅' : 'OFF ❌';
        const chatName = isGroup ? groupMetadata?.subject || 'Group Chat' : 'Private Chat';

        await reply(
            `🤖 CHATBOT STATUS\n\n` +
            `Chat: ${chatName}\n` +
            `Status: ${status}\n\n` +
            `── COMMANDS ──\n` +
            `.chatbot on - Enable chatbot here\n` +
            `.chatbot off - Disable chatbot here\n` +
            `.chatbot apikey [key] - Set API key\n` +
            `.chatbot status - View status`
        );
        return;
    }

    if (args === 'on') {
        state.addChatbotChat(jid);
        await reply('🤖 Chatbot enabled in this chat!\n\nI will now respond to messages here.');
        return;
    }

    if (args === 'off') {
        state.removeChatbotChat(jid);
        await reply('🤖 Chatbot disabled in this chat.\n\nI will no longer respond to messages here.');
        return;
    }

    if (args.startsWith('apikey ')) {
        const apiKey = args.slice(7).trim();
        if (apiKey) {
            state.setChatbotApiKey(apiKey);
            await reply('✅ API key set successfully!');
        } else {
            await reply('❌ Please provide an API key.\nUsage: .chatbot apikey sk-...');
        }
        return;
    }

    if (args.startsWith('prompt ')) {
        const prompt = args.slice(7).trim();
        if (prompt) {
            state.setChatbotSystemPrompt(prompt);
            await reply('✅ System prompt updated!');
        } else {
            await reply('❌ Please provide a prompt.\nUsage: .chatbot prompt You are a helpful assistant.');
        }
        return;
    }

    await reply(
        `🤖 CHATBOT COMMANDS\n\n` +
        `.chatbot on - Enable chatbot here\n` +
        `.chatbot off - Disable chatbot here\n` +
        `.chatbot apikey [key] - Set API key\n` +
        `.chatbot prompt [text] - Set system prompt\n` +
        `.chatbot status - View status`
    );
};
