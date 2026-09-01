const axios = require('axios');
const fs = require('fs');
const { exec } = require('child_process');

const reactions = {
    hug: 'hug',
    kiss: 'kiss',
    poke: 'poke',
    cry: 'cry',
    smile: 'smile',
    pat: 'pat',
    wink: 'wink',
    laugh: 'laugh',
    bite: 'bite',
    slap: 'slap',
    wave: 'wave',
    blush: 'blush',
    smug: 'smug',
    bonk: 'bonk',
    bully: 'bully',
    kick: 'kick',
    punch: 'punch',
    dance: 'dance',
    happy: 'happy',
    sad: 'sad',
    angry: 'angry',
    confused: 'confused',
    shocked: 'shocked',
    bored: 'bored',
    worried: 'worried',
    facepalm: 'facepalm',
    shrug: 'shrug',
    sleep: 'sleep',
    think: 'think',
    thumbsup: 'thumbsup',
    clap: 'clap',
    highfive: 'highfive',
    cuddle: 'cuddle',
    lick: 'lick',
    yeet: 'yeet',
    glomp: 'glomp'
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    const reactionType = args[0]?.toLowerCase();
    
    if (!reactionType || !reactions[reactionType]) {
        const reactionList = Object.keys(reactions).join(', ');
        await reply(`❌ Invalid reaction type.\n\nAvailable reactions:\n${reactionList}\n\nUsage: .reaction <type>\nExample: .reaction hug`);
        return;
    }

    await react('⏳');
    await reply(`Sending ${reactionType} reaction...`);

    try {
        const response = await axios.get(`https://api.waifu.pics/sfw/${reactions[reactionType]}`, { responseType: 'arraybuffer' });
        const imageBuffer = Buffer.from(response.data, 'binary');
        const filename = `reaction_${Date.now()}.gif`;
        
        fs.writeFileSync(filename, imageBuffer);
        
        // Convert GIF to video for WhatsApp
        const mp4File = filename.replace('.gif', '.mp4');
        await new Promise((resolve, reject) => {
            exec(`ffmpeg -i ${filename} -movflags faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" ${mp4File}`, (error) => {
                if (error) reject(error);
                else resolve();
            });
        });
        
        await sock.sendMessage(sender, {
            video: { url: mp4File },
            caption: `🎭 *${reactionType.toUpperCase()}*\n\n--- MANTHILINE MD BOT ---`,
            gifPlayback: true
        });
        
        await react('✅');
        
        // Cleanup
        fs.unlinkSync(filename);
        fs.unlinkSync(mp4File);
        
    } catch (error) {
        console.error('Reaction command error:', error);
        await reply(`❌ Failed to send ${reactionType} reaction.`);
        await react('❌');
    }
};
