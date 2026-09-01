const yts = require('yt-search');
const ytdl = require('ytdl-core');
const fs = require('fs');

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    if (!args || !args.trim()) {
        await reply('❌ Please provide a video name.\nExample: .video Despacito');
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

        const infoMsg = `🎬 *MANTHILINE MD BOT - VIDEO DOWNLOADER*

📀 *Title:* ${video.title}
⏱️ *Duration:* ${video.timestamp}
👁️ *Views:* ${video.views.toLocaleString()}
🔗 *URL:* ${video.url}

⏳ Downloading video...`;

        await sock.sendMessage(sender, {
            image: { url: video.thumbnail },
            caption: infoMsg
        });

        const videoInfo = await ytdl.getInfo(url);
        const format = ytdl.chooseFormat(videoInfo.formats, { quality: '18' });
        const videoStream = ytdl.downloadFromInfo(videoInfo, { format });
        const filename = `video_${Date.now()}.mp4`;
        const fileStream = fs.createWriteStream(filename);

        videoStream.pipe(fileStream);

        fileStream.on('finish', async () => {
            await sock.sendMessage(sender, {
                video: { url: filename },
                caption: `🎬 ${video.title}\n\n--- MANTHILINE MD BOT ---`
            });
            await react('✅');
            fs.unlinkSync(filename);
        });

        fileStream.on('error', async (error) => {
            console.error('Video download error:', error);
            await reply('❌ Failed to download video.');
            await react('❌');
        });

    } catch (error) {
        console.error('Video command error:', error);
        await reply('❌ An error occurred while searching or downloading.');
        await react('❌');
    }
};
