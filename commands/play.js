const yts = require('yt-search');
const ytdl = require('ytdl-core');
const fs = require('fs');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a song name.\nExample: .play Despacito');
        return;
    }

    const query = args.trim();
    await react('⏳');
    await reply(`🔍 Searching for: ${query}...`);

    try {
        const search = await yts(query);
        const videos = search.videos;

        if (!videos || videos.length === 0) {
            await reply('❌ No results found.');
            return;
        }

        const video = videos[0];
        const url = video.url;

        const infoMsg = `🎵 *MANTHILINE MD BOT - SONG DOWNLOADER*

📀 *Title:* ${video.title}
⏱️ *Duration:* ${video.timestamp}
👁️ *Views:* ${video.views.toLocaleString()}
🔗 *URL:* ${video.url}

⏳ Downloading audio...`;

        await sock.sendMessage(sender, {
            image: { url: video.thumbnail },
            caption: infoMsg
        });

        const audioStream = ytdl(url, { filter: 'audioonly', quality: 'highestaudio' });
        const filename = `audio_${Date.now()}.mp3`;
        const fileStream = fs.createWriteStream(filename);

        audioStream.pipe(fileStream);

        fileStream.on('finish', async () => {
            await sock.sendMessage(sender, {
                audio: { url: filename },
                mimetype: 'audio/mp4'
            });
            await react('✅');
            fs.unlinkSync(filename);
        });

        fileStream.on('error', async (error) => {
            console.error('Audio download error:', error);
            await reply('❌ Failed to download audio.');
            await react('❌');
        });

    } catch (error) {
        console.error('Play command error:', error);
        await reply('❌ An error occurred while searching or downloading.');
        await react('❌');
    }
};
