const facts = [
    "Honey never spoils. Archaeologists have found 3000-year-old honey in Egyptian tombs that was still edible!",
    "Octopuses have three hearts and blue blood!",
    "A group of flamingos is called a 'flamboyance'!",
    "The shortest war in history lasted 38 minutes between Britain and Zanzibar!",
    "A day on Venus is longer than a year on Venus!",
    "Bananas are berries, but strawberries aren't!",
    "The human nose can detect over 1 trillion different scents!",
    "Cows have best friends and get stressed when separated!",
    "The inventor of the Pringles can is buried in one!",
    "A jiffy is an actual unit of time: 1/100th of a second!",
    "The unicorn is Scotland's national animal!",
    "A bolt of lightning is five times hotter than the sun!",
    "The average person will spend 6 months of their life waiting for red lights!",
    "The first oranges weren't orange - they were green!",
    "The human brain uses 20% of the body's total energy!",
    "A single cloud can weigh more than 1 million pounds!",
    "The heart of a shrimp is in its head!",
    "The 'M's in M&Ms stand for Mars and Murrie!",
    "The Eiffel Tower can grow 6 inches in summer due to heat expansion!",
    "A group of porcupines is called a 'prickle'!"
];

module.exports = async ({ reply, react }) => {
    const fact = facts[Math.floor(Math.random() * facts.length)];
    await react('📚');
    await reply(`📚 RANDOM FACT\n\n${fact}`);
};
