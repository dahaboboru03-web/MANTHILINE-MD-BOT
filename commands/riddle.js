const riddles = [
    {
        question: "I'm tall when I'm young, and I'm short when I'm old. What am I?",
        answer: "A candle"
    },
    {
        question: "What has hands but can't clap?",
        answer: "A clock"
    },
    {
        question: "What has a head and a tail but no body?",
        answer: "A coin"
    },
    {
        question: "What can you catch but not throw?",
        answer: "A cold"
    },
    {
        question: "What has teeth but can't bite?",
        answer: "A comb"
    },
    {
        question: "I have cities, but no houses live there. I have mountains, but no trees grow there. I have water, but no fish swim there. What am I?",
        answer: "A map"
    },
    {
        question: "What gets wetter the more it dries?",
        answer: "A towel"
    },
    {
        question: "What can travel around the world while staying in a corner?",
        answer: "A stamp"
    },
    {
        question: "I'm light as a feather, yet the strongest person can't hold me for long. What am I?",
        answer: "Your breath"
    },
    {
        question: "What has a neck but no head?",
        answer: "A bottle"
    },
    {
        question: "What has an eye but can't see?",
        answer: "A needle"
    },
    {
        question: "What has a thumb and four fingers but is not alive?",
        answer: "A glove"
    },
    {
        question: "What can you break, even if you never pick it up or touch it?",
        answer: "A promise"
    },
    {
        question: "What begins with T, ends with T, and has T in it?",
        answer: "A teapot"
    },
    {
        question: "What is full of holes but still holds water?",
        answer: "A sponge"
    }
];

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    await react('🧩');

    const riddle = riddles[Math.floor(Math.random() * riddles.length)];

    const riddleMsg = `🧩 *MANTHILINE MD BOT - RIDDLE TIME*

❓ *Question:* ${riddle.question}

💡 *Hint:* Reply with your answer!
🔍 *Type .riddle answer to see the answer*

--- MANTHILINE MD BOT ---`;

    await reply(riddleMsg);

    if (args[0] && args[0].toLowerCase() === 'answer') {
        await reply(`💡 *Answer:* ${riddle.answer}`);
    }
};
