module.exports = async ({ reply, react, sender }) => {
    const target = sender.split('@')[0];
    const steps = [
        `🔓 Initializing hack on ${target}...`,
        `📡 Connecting to secure servers...`,
        `🔑 Bypassing firewall...`,
        `💾 Accessing mainframe...`,
        `📊 Downloading data...`,
        `📧 Accessing emails...`,
        `📱 Cloning device...`,
        `🌐 Accessing social media...`,
        `💳 Accessing bank accounts...`,
        `✅ Hack complete! Data secured.`
    ];
    
    await react('💻');
    await reply(`💻 HACK INITIATED\n\nTarget: ${target}\n\nStarting hack sequence...`);
    
    for (let i = 0; i < steps.length; i++) {
        setTimeout(async () => {
            try {
                await reply(steps[i]);
            } catch (e) {}
        }, (i + 1) * 1500);
    }
    
    setTimeout(async () => {
        try {
            await reply(`🎉 HACK COMPLETE!\n\nTarget: ${target}\nStatus: Successfully hacked!\n\nKWISHA WEWE.`);
        } catch (e) {}
    }, steps.length * 1500 + 1000);
};
