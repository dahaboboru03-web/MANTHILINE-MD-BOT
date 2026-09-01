module.exports = async ({ sock, message, reply, BOT_NAME, PREFIX }) => {
    const menuText = `
┌─────────────────────────────────┐
│         ${BOT_NAME}         │
├─────────────────────────────────┤
│ Prefix: ${PREFIX}                    │
├─────────────────────────────────┤
│ 🔗 LINKING                      │
├─────────────────────────────────┤
│ ${PREFIX}pair      - Generate QR to link  │
│ ${PREFIX}unlink    - Disconnect your bot  │
├─────────────────────────────────┤
│ 📋 GENERAL COMMANDS             │
├─────────────────────────────────┤
│ ${PREFIX}menu      - Show this menu        │
│ ${PREFIX}ping     - Check bot latency     │
│ ${PREFIX}alive    - Bot status & uptime   │
│ ${PREFIX}help     - Get help              │
│ ${PREFIX}info     - Bot information       │
│ ${PREFIX}time     - Current server time   │
│ ${PREFIX}owner    - Bot owner info        │
├─────────────────────────────────┤
│ 🛠️ TOOLS                        │
├─────────────────────────────────┤
│ ${PREFIX}say      - Echo a message        │
│ ${PREFIX}calc     - Calculator (2+2)      │
│ ${PREFIX}qr       - Generate QR code     │
│ ${PREFIX}translate - Translate text       │
│ ${PREFIX}weather  - Weather (city)       │
│ ${PREFIX}sticker  - Image to sticker     │
│ ${PREFIX}toimg    - Sticker to image     │
│ ${PREFIX}vv       - View once message    │
│ ${PREFIX}pp       - Get profile picture   │
├─────────────────────────────────┤
│ 📱 STATUS & MEDIA               │
├─────────────────────────────────┤
│ ${PREFIX}autostatus - Auto view status    │
│ ${PREFIX}autodownload - Auto download status  │
│ ${PREFIX}autolike - Auto like status     │
│ ${PREFIX}likestatus - Like user status   │
│ ${PREFIX}status   - View user status      │
│ ${PREFIX}savestatus - Download status     │
├─────────────────────────────────┤
│ 🤖 CHATBOT                      │
├─────────────────────────────────┤
│ ${PREFIX}chatbot on - Enable chatbot here │
│ ${PREFIX}chatbot off - Disable chatbot    │
│ ${PREFIX}chatbot status - View status     │
│ ${PREFIX}chatbot apikey - Set API key     │
│ ${PREFIX}chatbot prompt - Set prompt      │
├─────────────────────────────────┤
│ 🎮 FUN & GAMES                  │
├─────────────────────────────────┤
│ ${PREFIX}truth    - Truth question        │
│ ${PREFIX}dare     - Dare challenge        │
│ ${PREFIX}joke     - Random joke           │
│ ${PREFIX}meme     - Random meme           │
│ ${PREFIX}riddle   - Riddle with answer    │
│ ${PREFIX}quote    - Inspirational quote   │
│ ${PREFIX}fact     - Random fact           │
│ ${PREFIX}word     - Word of the day       │
│ ${PREFIX}rps      - Rock Paper Scissors   │
│ ${PREFIX}flip     - Coin flip             │
│ ${PREFIX}roll     - Dice roll             │
│ ${PREFIX}8ball    - Magic 8-ball          │
│ ${PREFIX}math     - Math challenge        │
│ ${PREFIX}love     - Love calculator       │
│ ${PREFIX}ship     - Ship someone          │
│ ${PREFIX}hack     - Fun hack prank        │
│ ${PREFIX}compliment - Get a compliment    │
│ ${PREFIX}motivate - Motivation quote      │
│ ${PREFIX}wish     - Daily wishes          │
│ ${PREFIX}affirm   - Affirmation           │
│ ${PREFIX}pickup   - Pickup line           │
│ ${PREFIX}roast    - Get roasted           │
├─────────────────────────────────┤
│ 🛡️ PRIVACY & SECURITY          │
├─────────────────────────────────┤
│ ${PREFIX}antidelete - Catch deleted msgs  │
│ ${PREFIX}antistatus - Catch deleted status│
│ ${PREFIX}mode     - Bot mode (pub/priv)  │
│ ${PREFIX}settings - Bot settings         │
├─────────────────────────────────┤
│ 👥 GROUP                       │
├─────────────────────────────────┤
│ ${PREFIX}group info   - Group information     │
│ ${PREFIX}group members- List all members      │
│ ${PREFIX}group admins - List all admins       │
│ ${PREFIX}group promote- Promote to admin      │
│ ${PREFIX}group demote - Demote to member      │
│ ${PREFIX}group kick   - Remove from group     │
│ ${PREFIX}group add    - Add member            │
│ ${PREFIX}group kickall- Remove all (owner)    │
│ ${PREFIX}group mute   - Mute group            │
│ ${PREFIX}group unmute - Unmute group          │
│ ${PREFIX}group link   - Get invite link       │
│ ${PREFIX}group revoke - Revoke invite link    │
│ ${PREFIX}group tagall - Mention everyone      │
│ ${PREFIX}group tag    - Mention admins        │
│ ${PREFIX}group hidetag- Tag silently          │
│ ${PREFIX}group poll   - Create a poll         │
│ ${PREFIX}setname      - Change group name     │
│ ${PREFIX}setdesc      - Change description    │
├─────────────────────────────────┤
│ 🌐 OTHER                       │
├─────────────────────────────────┤
│ ${PREFIX}git      - Project links        │
│ ${PREFIX}news     - Latest news          │
├─────────────────────────────────┤
│ Made with ❤️ by MANTHILINE      │
└─────────────────────────────────┘`;

    await reply(menuText);
};
