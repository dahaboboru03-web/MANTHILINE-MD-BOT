const axios = require('axios');

module.exports = async ({ reply, args }) => {
    if (!args) {
        return reply('❌ Usage: .weather <city name>\nExample: .weather London');
    }

    const city = encodeURIComponent(args);
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
        return reply('🌤️ Weather feature requires an OpenWeatherMap API key.\nSign up at: https://openweathermap.org/api');
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
        const res = await axios.get(url);
        const w = res.data.weather[0];
        const info = `
🌤️ Weather Report
─────────────────────────
📍 City: ${res.data.name}, ${res.data.sys.country}
🌡️ Temp: ${Math.round(res.data.main.temp)}°C
💧 Humidity: ${res.data.main.humidity}%
💨 Wind: ${Math.round(res.data.wind.speed)} m/s
☁️ Condition: ${w.description}
📊 Pressure: ${res.data.main.pressure} hPa
─────────────────────────`;
        await reply(info);
    } catch (e) {
        if (e.response && e.response.status === 404) {
            await reply(`❌ City "${args}" not found. Please check the spelling.`);
        } else {
            await reply('❌ Error fetching weather data. Please try again.');
        }
    }
};
