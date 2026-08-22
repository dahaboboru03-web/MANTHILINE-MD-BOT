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
├─────────────────────────────────┤
│ 📱 STATUS & MEDIA               │
├─────────────────────────────────┤
│ ${PREFIX}autostatus - Auto view status    │
│ ${PREFIX}status   - View user status      │
│ ${PREFIX}savestatus - Download status     │
│ ${PREFIX}sticker  - Image to sticker     │
│ ${PREFIX}vv       - View once message    │
│ ${PREFIX}pp       - Get profile picture   │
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
│ ${PREFIX}rps      - Rock Paper Scissors   │
│ ${PREFIX}flip     - Coin flip             │
│ ${PREFIX}roll     - Dice roll             │
│ ${PREFIX}8ball    - Magic 8-ball          │
│ ${PREFIX}math     - Math challenge        │
│ ${PREFIX}love     - Love calculator       │
│ ${PREFIX}hack     - Fun hack prank        │
│ ${PREFIX}compliment - Get a compliment    │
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
│ ${PREFIX}news     - News (needs API key) │
├─────────────────────────────────┤
│ Made with ❤️ by MANTHILINE      │
└─────────────────────────────────┘`;

    await reply(menuText);
};
