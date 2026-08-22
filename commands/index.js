const fs = require('fs');
const path = require('path');

const commands = {};

const loadCommands = () => {
    const cmdPath = path.join(__dirname);
    fs.readdirSync(cmdPath).forEach(file => {
        if (file === 'index.js' || !file.endsWith('.js')) return;
        const cmdName = path.basename(file, '.js');
        const cmd = require(path.join(cmdPath, file));
        commands[cmdName] = cmd;
    });
};

loadCommands();

module.exports = commands;
