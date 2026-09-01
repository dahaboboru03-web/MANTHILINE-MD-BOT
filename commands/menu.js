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
│ ${PREFIX}paircode  - Pair with code       │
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
│ ${PREFIX}whois    - User profile info     │
│ ${PREFIX}rank     - Your rank & XP        │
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
│ ${PREFIX}fancy    - Fancy text styles    │
│ ${PREFIX}tts      - Text to speech       │
│ ${PREFIX}typing   - Typing indicator      │
│ ${PREFIX}recording - Recording indicator   │
│ ${PREFIX}ip       - IP address lookup    │
├─────────────────────────────────┤
│ 📥 DOWNLOADS                    │
├─────────────────────────────────┤
│ ${PREFIX}play     - Download song (audio)│
│ ${PREFIX}video    - Download video (mp4) │
│ ${PREFIX}tiktok   - Download TikTok      │
│ ${PREFIX}insta    - Download Instagram   │
│ ${PREFIX}fb       - Download Facebook    │
├─────────────────────────────────┤
│ 📱 STATUS & MEDIA               │
├─────────────────────────────────┤
│ ${PREFIX}autostatus - Auto view status    │
│ ${PREFIX}autodownload - Auto download status  │
│ ${PREFIX}autolike - Auto like status     │
│ ${PREFIX}likestatus - Like user status   │
│ ${PREFIX}status   - View user status      │
│ ${PREFIX}save     - Download status       │
├─────────────────────────────────┤
│ 🤖 AI & CHATBOT                 │
├─────────────────────────────────┤
│ ${PREFIX}ai       - Chat with AI         │
│ ${PREFIX}chatbot on - Enable chatbot here │
│ ${PREFIX}chatbot off - Disable chatbot    │
│ ${PREFIX}chatbot status - View status     │
│ ${PREFIX}chatbot apikey - Set API key     │
│ ${PREFIX}chatbot prompt - Set prompt      │
├─────────────────────────────────┤
│ 🖼️ IMAGES & SEARCH              │
├─────────────────────────────────┤
│ ${PREFIX}img      - Search images        │
│ ${PREFIX}wallpaper - Random wallpapers   │
│ ${PREFIX}removebg - Remove background    │
│ ${PREFIX}lyrics   - Search song lyrics   │
│ ${PREFIX}stickersearch - Search stickers │
├─────────────────────────────────┤
│ 🎭 REACTIONS                    │
├─────────────────────────────────┤
│ ${PREFIX}reaction <type> - Send reaction  │
│ Types: hug, kiss, poke, cry, smile, pat, │
│ wink, laugh, bite, slap, wave, blush,     │
│ smug, bonk, bully, kick, punch, dance,    │
│ happy, sad, angry, shocked, bored, etc.   │
├─────────────────────────────────┤
│ 🎮 FUN & GAMES                  │
├─────────────────────────────────┤
│ ${PREFIX}truth    - Truth question        │
│ ${PREFIX}dare     - Dare challenge        │
│ ${PREFIX}joke     - Random joke           │
│ ${PREFIX}meme     - Random meme           │
│ ${PREFIX}riddle   - Riddle with answer    │
│ ${PREFIX}quote    - Anime quote           │
│ ${PREFIX}fact     - Random fact           │
│ ${PREFIX}word     - Word of the day       │
│ ${PREFIX}game rps - Rock Paper Scissors   │
│ ${PREFIX}game quiz - Trivia quiz          │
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
