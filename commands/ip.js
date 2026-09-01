const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide an IP address.\nExample: .ip 8.8.8.8');
        return;
    }

    const ip = args.trim();
    await react('🔍');
    await reply('🔍 Looking up IP address...');

    try {
        const response = await axios.get(`http://ip-api.com/json/${ip}`);
        const data = response.data;

        if (data.status === 'success') {
            const ipInfo = `🌐 *MANTHILINE MD BOT - IP LOOKUP*

📍 *IP Address:* ${data.query}
🌍 *Country:* ${data.country} (${data.countryCode})
🏛️ *Region:* ${data.regionName}
🏙️ *City:* ${data.city}
📮 *ZIP:* ${data.zip}
🗺️ *Coordinates:* ${data.lat}, ${data.lon}
⏰ *Timezone:* ${data.timezone}
🏢 *ISP:* ${data.isp}
🏛️ *Organization:* ${data.org}
📱 *Mobile:* ${data.mobile ? 'Yes' : 'No'}
🔌 *Proxy:* ${data.proxy ? 'Yes' : 'No'}

--- MANTHILINE MD BOT ---`;

            await reply(ipInfo);
            await react('✅');
        } else {
            await reply('❌ Invalid IP address or lookup failed.');
            await react('❌');
        }
    } catch (error) {
        console.error('IP lookup error:', error);
        await reply('❌ Failed to lookup IP address.');
        await react('❌');
    }
};
