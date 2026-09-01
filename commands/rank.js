const userLevels = new Map();

const ranks = [
    { level: 1, name: 'Genin', xp: 0 },
    { level: 2, name: 'Chunin', xp: 100 },
    { level: 3, name: 'Jonin', xp: 300 },
    { level: 4, name: 'ANBU', xp: 600 },
    { level: 5, name: 'Special Jonin', xp: 1000 },
    { level: 6, name: 'Kage', xp: 1500 },
    { level: 7, name: 'Otsusuki', xp: 2100 },
    { level: 8, name: 'Otsusuki Elite', xp: 2800 },
    { level: 9, name: 'Otsusuki God', xp: 3600 },
    { level: 10, name: 'Otsusuki Supreme', xp: 5000 }
];

const getRankFromXP = (xp) => {
    let currentRank = ranks[0];
    for (const rank of ranks) {
        if (xp >= rank.xp) {
            currentRank = rank;
        }
    }
    return currentRank;
};

const getNextRank = (xp) => {
    for (const rank of ranks) {
        if (xp < rank.xp) {
            return rank;
        }
    }
    return ranks[ranks.length - 1];
};

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    await react('📊');
    
    // Add XP for using commands
    if (!userLevels.has(sender)) {
        userLevels.set(sender, { xp: 0, level: 1, messages: 0 });
    }
    
    const userData = userLevels.get(sender);
    userData.messages += 1;
    userData.xp += 10;
    
    const currentRank = getRankFromXP(userData.xp);
    const nextRank = getNextRank(userData.xp);
    const xpNeeded = nextRank.xp - userData.xp;
    
    // Get profile picture
    let ppUrl;
    try {
        ppUrl = await sock.profilePictureUrl(sender, 'image');
    } catch {
        ppUrl = 'https://i.imgur.com/8ZTrHvK.png';
    }
    
    const rankMsg = `📊 *MANTHILINE MD BOT - RANK*

👤 *User:* ${sender.split('@')[0]}
🏆 *Rank:* ${currentRank.name}
📈 *Level:* ${currentRank.level}
⭐ *XP:* ${userData.xp}
💬 *Messages:* ${userData.messages}

🎯 *Next Rank:* ${nextRank.name}
📊 *XP Needed:* ${xpNeeded}

--- MANTHILINE MD BOT ---`;

    await sock.sendMessage(sender, {
        image: { url: ppUrl },
        caption: rankMsg
    });
    
    userLevels.set(sender, userData);
};
