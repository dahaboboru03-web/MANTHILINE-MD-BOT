const state = require('../state');
const fs = require('fs');
const path = require('path');

const WATCH_FILE = path.join(__dirname, '..', '.status-watch.json');

const loadWatchList = () => {
    try {
        if (fs.existsSync(WATCH_FILE)) {
            return JSON.parse(fs.readFileSync(WATCH_FILE, 'utf8'));
        }
    } catch (e) {}
    return [];
};

const saveWatchList = (list) => {
    try {
        fs.writeFileSync(WATCH_FILE, JSON.stringify(list, null, 2));
    } catch (e) {}
};

module.exports = async ({ sock, reply, args, sender }) => {
    if (!args || args === 'on') {
        state.setAutoStatus(true);
        await reply('✅ Auto Status View is now ON!\n\nThe bot will automatically detect and view status updates from your contacts.\n\nCommands:\n.autostatus off - Turn off\n.autostatus add 254712345678 - Add contact to watch\n.autostatus list - View watch list\n.autostatus status - Check status');
    } else if (args === 'off') {
        state.setAutoStatus(false);
        await reply('❌ Auto Status View is now OFF.\n\nThe bot will no longer automatically detect status updates.');
    } else if (args.startsWith('add ')) {
        const phone = args.replace('add ', '').replace(/[^0-9]/g, '');
        if (!phone || phone.length < 10) {
            await reply('❌ Invalid phone number. Usage: .autostatus add 254712345678');
            return;
        }
        const list = loadWatchList();
        if (!list.includes(phone)) {
            list.push(phone);
            saveWatchList(list);
        }
        await reply(`✅ Added ${phone} to auto-status watch list.\n\nTotal: ${list.length} contacts`);
    } else if (args === 'list') {
        const list = loadWatchList();
        if (list.length === 0) {
            await reply('📋 Watch list is empty.\n\nAdd contacts with: .autostatus add 254712345678');
        } else {
            await reply(`📋 Auto-Status Watch List (${list.length}):\n\n${list.map((p, i) => `${i + 1}. ${p}`).join('\n')}`);
        }
    } else if (args === 'status') {
        const status = state.isAutoStatusOn() ? 'ON ✅' : 'OFF ❌';
        const list = loadWatchList();
        await reply(`📱 Auto Status View: ${status}\nWatching: ${list.length} contacts\nViewed: ${state.viewedStatuses.size} statuses`);
    } else {
        await reply('Usage:\n.autostatus on - Turn on\n.autostatus off - Turn off\n.autostatus add 254712345678 - Add contact\n.autostatus list - View list\n.autostatus status - Check status');
    }
};
