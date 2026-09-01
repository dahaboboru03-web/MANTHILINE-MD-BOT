const axios = require('axios');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a city name.\nExample: .weather London\nExample: .weather Nairobi');
        return;
    }

    const city = args.trim();
    await react('⏳');
    await reply(`🌤️ Fetching weather for: ${city}...`);

    try {
        const apiKey = '060a6bcfa19809c2cd4d97a212b19273';
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}&language=en`;

        const response = await axios.get(url);
        const data = response.data;

        const weather = `🌡️ *MANTHILINE MD BOT - WEATHER*

📍 *City:* ${data.name}
🗺️ *Country:* ${data.sys.country}

🌡️ *Temperature:* ${data.main.temp}°C
🌡️ *Feels Like:* ${data.main.feels_like}°C
🌡️ *Min:* ${data.main.temp_min}°C
🌡️ *Max:* ${data.main.temp_max}°C

📝 *Description:* ${data.weather[0].description}
💧 *Humidity:* ${data.main.humidity}%
💨 *Wind Speed:* ${data.wind.speed} m/s
🌅 *Sunrise:* ${new Date(data.sys.sunrise * 1000).toLocaleTimeString()}
🌇 *Sunset:* ${new Date(data.sys.sunset * 1000).toLocaleTimeString()}

--- MANTHILINE MD BOT ---`;

        await reply(weather);
        await react('✅');

    } catch (error) {
        console.error('Weather command error:', error);
        if (error.response && error.response.status === 404) {
            await reply('❌ City not found. Please check the spelling and try again.');
        } else {
            await reply('❌ Failed to fetch weather data.');
        }
        await react('❌');
    }
};
