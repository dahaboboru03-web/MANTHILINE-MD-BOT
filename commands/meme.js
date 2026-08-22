const memes = [
    "When you finally fix a bug but create 3 more 🐛",
    "My code works, I don't know why. My code doesn't work, I don't know why.",
    "There are 10 types of people: those who understand binary and those who don't.",
    "A SQL query walks into a bar, sees two tables, and asks... 'Can I JOIN you?'",
    "Why do programmers prefer dark mode? Because light attracts bugs!",
    "I would tell you a UDP joke, but you might not get it.",
    "Programming is just typing 'why isn't this working' over and over again.",
    "My favorite programming language is sarcasm.",
    "I don't always test my code, but when I do, I do it in production.",
    "It works on my machine™",
    "99 little bugs in the code, 99 little bugs. Take one down, patch it around... 127 little bugs in the code.",
    "A programmer's wife tells him: 'Go to the store and buy a loaf of bread. If they have eggs, buy a dozen.' He comes home with 12 loaves of bread.",
    "I'm not lazy, I'm just on energy-saving mode.",
    "Coffee: The programmer's blood type",
    "I have a joke about programming, but it only works on my machine.",
    "Debugging is like being the detective in a crime movie where you are also the murderer.",
    "The only thing worse than not being able to find a bug is finding a bug in production.",
    "I don't need a therapist, I just need to fix this bug.",
    "My code is self-documenting. If you can't understand it, you're not smart enough.",
    "I'm not anti-social, I'm just pro-code."
];

module.exports = async ({ reply, react }) => {
    const meme = memes[Math.floor(Math.random() * memes.length)];
    await react('🤣');
    await reply(`🤣 MEME\n\n${meme}`);
};
