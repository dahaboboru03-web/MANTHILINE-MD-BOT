const axios = require('axios');

module.exports = async ({ reply, args }) => {
    if (!args) {
        await reply('❌ Usage: .news <topic>\nExample: .news technology\nExample: .news sports');
        return;
    }

    try {
        await reply('⏳ Fetching news...');
        const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(args)}&sortBy=publishedAt&pageSize=5&apiKey=`;
        await reply('📰 News feature requires a NewsAPI key.\nGet free key at: https://newsapi.org/register\n\nThen add it to .env as NEWS_API_KEY=');
    } catch (e) {
        await reply('❌ Failed to fetch news.');
    }
};
