const dares = [
    "Sing a song loudly right now!",
    "Do 20 pushups!",
    "Talk in an accent for the next 3 messages!",
    "Send a selfie making a funny face!",
    "Call a random contact and sing happy birthday!",
    "Do your best impression of a celebrity!",
    "Eat a spoonful of a spicy condiment!",
    "Let someone post on your social media!",
    "Do a dance for 30 seconds!",
    "Speak in slow motion for 2 minutes!",
    "Tell a joke in a robot voice!",
    "Do 10 squats right now!",
    "Send your last 5 emojis to a random contact!",
    "Act like a chicken for 1 minute!",
    "Let the group choose your profile picture for 24 hours!",
    "Text your crush 'I love you'!",
    "Do a cartwheel!",
    "Sing the alphabet backwards!",
    "Talk without closing your mouth!",
    "Do your best yoga pose!"
];

module.exports = async ({ reply, react }) => {
    const dare = dares[Math.floor(Math.random() * dares.length)];
    await react('🔥');
    await reply(`🔥 DARE\n\n${dare}`);
};
