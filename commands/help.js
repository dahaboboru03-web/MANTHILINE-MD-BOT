module.exports = async ({ reply, BOT_NAME }) => {
    await reply(`
💡 ${BOT_NAME} - Help Guide 💡

Send any command starting with the prefix.
Available commands:
  menu     - Show the full command menu
  ping     - Check if the bot is online
  info     - Display bot information
  say      - Bot will echo your message
  time     - Get the current time
  joke     - Get a random joke
  weather  - Get weather for a city (usage: .weather London)
  sticker  - Reply to an image with this to make a sticker
  purge    - Delete recent messages (admin only)
`);
};
