module.exports = async ({ reply, args }) => {
    if (!args) {
        await reply('❌ Usage: .calc <expression>\nExample: .calc 25 * 4 + 10');
        return;
    }

    try {
        const expression = args.replace(/[^0-9+\-*/().%\s]/g, '');
        if (!expression.trim()) {
            return reply('❌ Invalid expression. Only numbers and +, -, *, /, %, (, ) are allowed.');
        }
        const result = Function('"use strict"; return (' + expression + ')')();
        await reply(`🧮 ${args} = ${result}`);
    } catch (e) {
        await reply('❌ Invalid mathematical expression.');
    }
};
