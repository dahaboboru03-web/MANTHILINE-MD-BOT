const jokes = [
    "Why don't scientists trust atoms? Because they make up everything!",
    "Why did the scarecrow win an award? He was outstanding in his field!",
    "Why don't eggs tell jokes? They'd crack each other up!",
    "What do you call a fake noodle? An impasta!",
    "Why did the bicycle fall over? Because it was two-tired!",
    "What do you call a bear with no teeth? A gummy bear!",
    "Why can't you give Elsa a balloon? Because she will let it go!",
    "What do you call a fish without eyes? A fsh!",
    "Why did the coffee file a police report? It got mugged!",
    "What do you call a dinosaur that crashes their car? Tyrannosaurus Wrecks!",
    "Why don't skeletons fight each other? They don't have the guts!",
    "What did the ocean say to the beach? Nothing, it just waved!",
    "Why did the math book look so sad? Because it had too many problems!",
    "What do you call a sleeping bull? A bulldozer!",
    "Why don't oysters share? Because they're shellfish!",
    "What did one wall say to the other wall? I'll meet you at the corner!",
    "Why did the golfer bring two pairs of pants? In case he got a hole in one!",
    "What do you call a boomerang that doesn't come back? A stick!",
    "Why did the tomato turn red? Because it saw the salad dressing!",
    "What do you call a cow with no legs? Ground beef!"
];

module.exports = async ({ reply, react }) => {
    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    await react('😂');
    await reply(`😂 JOKE TIME\n\n${joke}`);
};
