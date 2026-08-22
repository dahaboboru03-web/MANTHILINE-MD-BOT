const riddles = [
    { q: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?", a: "An echo" },
    { q: "The more of this there is, the less you see. What is it?", a: "Darkness" },
    { q: "I have cities, but no houses live there. I have mountains, but no trees grow there. I have water, but no fish swim there. What am I?", a: "A map" },
    { q: "What has keys but no locks, space but no room, and you can enter but can't go inside?", a: "A keyboard" },
    { q: "What gets wetter the more it dries?", a: "A towel" },
    { q: "I'm tall when I'm young, and I'm short when I'm old. What am I?", a: "A candle" },
    { q: "What month of the year has 28 days?", a: "All of them" },
    { q: "What can travel around the world while staying in a corner?", a: "A stamp" },
    { q: "What has a head and a tail but no body?", a: "A coin" },
    { q: "What can you break, even if you never pick it up or touch it?", a: "A promise" },
    { q: "What is full of holes but still holds water?", a: "A sponge" },
    { q: "What is always in front of you but can't be seen?", a: "The future" },
    { q: "What can you keep after giving it to someone?", a: "Your word" },
    { q: "What goes up but never comes down?", a: "Your age" },
    { q: "What has hands but can't clap?", a: "A clock" }
];

module.exports = async ({ reply, react }) => {
    const riddle = riddles[Math.floor(Math.random() * riddles.length)];
    await react('🧩');
    await reply(`🧩 RIDDLE TIME\n\n${riddle.q}\n\n💡 Answer: ||${riddle.a}||`);
};
