const pickups = [
    "Are you a magician? Because whenever I look at you, everyone else disappears! ✨",
    "Do you have a map? I keep getting lost in your eyes! 🗺️",
    "Are you a parking ticket? Because you've got FINE written all over you! 🎫",
    "Is your name Google? Because you have everything I've been searching for! 🔍",
    "Are you a camera? Because every time I look at you, I smile! 📸",
    "Do you believe in love at first click, or should I scroll again? 💻",
    "Are you a loan from a bank? Because you have my interest! 🏦",
    "Is your name WiFi? Because I'm feeling a strong connection! 📶",
    "Are you a volcano? Because I lava you! 🌋",
    "Do you have a Band-Aid? Because I just scraped my knee falling for you! 🩹",
    "Are you a time traveler? Because I see you in my future! ⏰",
    "Is your name Chapstick? Because you're da balm! 💋",
    "Are you a campfire? Because you're hot and I want s'more! 🔥",
    "Do you have a sunburn, or are you always this hot? ☀️",
    "Are you an angel? Because your beauty is heavenly! 😇"
];

module.exports = async ({ reply, react }) => {
    const pickup = pickups[Math.floor(Math.random() * pickups.length)];
    await react('😏');
    await reply(`😏 PICKUP LINE\n\n${pickup}`);
};
