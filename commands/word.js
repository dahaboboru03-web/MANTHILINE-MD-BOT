const definitions = [
    { word: "Serendipity", def: "The occurrence of events by chance in a happy way" },
    { word: "Petrichor", def: "The pleasant smell of earth after rain" },
    { word: "Ephemeral", def: "Lasting for a very short time" },
    { word: "Sonorous", def: "Imposingly deep and full" },
    { word: "Limerence", def: "The state of being infatuated with another person" },
    { word: "Sonder", def: "The realization that each passerby has a life as vivid and complex as your own" },
    { word: "Vellichor", def: "The strange wistfulness of used bookstores" },
    { word: "Monachopsis", def: "The subtle but persistent feeling of being out of place" },
    { word: "Anecdoche", def: "A conversation in which everyone is talking but nobody is listening" },
    { word: "Chrysalism", def: "The amniotic tranquility of being indoors during a thunderstorm" },
    { word: "Nodus Tollens", def: "The realization that the plot of your life doesn't make sense anymore" },
    { word: "Occhiolism", def: "The awareness of how small your perspective is" },
    { word: "Jouska", def: "A hypothetical conversation that you compulsively play out in your head" },
    { word: "Kenopsia", def: "The eerie atmosphere of a place that's usually crowded but is now abandoned" },
    { word: "Rubatosis", def: "The unsettling awareness of your own heartbeat" }
];

module.exports = async ({ reply, react }) => {
    const item = definitions[Math.floor(Math.random() * definitions.length)];
    await react('📖');
    await reply(`📖 WORD OF THE DAY\n\n📝 ${item.word}\n\n📖 ${item.def}`);
};
