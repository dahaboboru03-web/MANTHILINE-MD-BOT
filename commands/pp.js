module.exports = async ({ sock, reply, args, sender }) => {
    if (!args) {
        await reply('❌ Usage: .pp <phone number>\nExample: .pp 254712345678\n\nFetches the profile picture of a WhatsApp user.');
        return;
    }

    const phoneNumber = args.replace(/[^0-9]/g, '');
    const jid = phoneNumber + '@s.whatsapp.net';

    try {
        await reply('⏳ Fetching profile picture...');
        const ppUrl = await sock.profilePictureUrl(jid, 'image');
        if (ppUrl) {
            await sock.sendMessage(sender, {
                image: { url: ppUrl },
                caption: `📱 Profile picture of ${phoneNumber}`
            });
        } else {
            await reply(`❌ No profile picture found for ${phoneNumber}.`);
        }
    } catch (e) {
        console.error('PP error:', e);
        await reply('❌ Error fetching profile picture. They may not have one or privacy is restricted.');
    }
};
