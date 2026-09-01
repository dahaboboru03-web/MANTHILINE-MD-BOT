const state = require('../state');

const greetings = ['hello', 'hi', 'hey', 'howdy', 'hola', 'good morning', 'good afternoon', 'good evening'];
const farewells = ['bye', 'goodbye', 'see you', 'later', 'take care', 'goodnight'];
const thanks = ['thank', 'thanks', 'appreciate', 'grateful'];
const help = ['help', 'assist', 'support', 'what can you do', 'commands'];

const responses = {
    greeting: [
        '👋 Hello! How can I help you today?',
        'Hey there! What can I do for you?',
        'Hi! Nice to hear from you. How may I assist?',
        'Hello! I\'m here to help. What do you need?'
    ],
    farewell: [
        '👋 Goodbye! Have a great day!',
        'See you later! Take care!',
        'Bye! Don\'t hesitate to reach out if you need anything.',
        'Goodbye! It was nice chatting with you.'
    ],
    thanks: [
        'You\'re welcome! 😊',
        'Happy to help!',
        'Anytime! Let me know if you need anything else.',
        'No problem at all!'
    ],
    help: [
        'I\'m MANTHILINE MD BOT! Here\'s what I can do:\n\n• Answer questions\n• Provide information\n• Tell jokes\n• And much more!\n\nJust ask me anything!',
        'I\'m here to help! Feel free to ask me anything or just chat.'
    ],
    unknown: [
        'That\'s interesting! Tell me more.',
        'I see. What else would you like to know?',
        'Hmm, I\'m not sure about that. Can you rephrase?',
        'Interesting! I\'m still learning. Could you elaborate?',
        'I\'m not sure I understand. Can you try asking differently?'
    ],
    joke: [
        'Why don\'t scientists trust atoms? Because they make up everything! 😄',
        'Why did the scarecrow win an award? He was outstanding in his field! 🌾',
        'What do you call a fake noodle? An impasta! 🍝',
        'Why don\'t eggs tell jokes? They\'d crack each other up! 🥚',
        'What do you call a bear with no teeth? A gummy bear! 🐻'
    ],
    time: () => `The current time is ${new Date().toLocaleTimeString()}.`,
    date: () => `Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`,
    weather: 'I\'m not connected to a weather service yet, but I can help you find weather information online!',
    name: 'I\'m MANTHILINE MD BOT, your WhatsApp assistant!',
    creator: 'I was created by the MANTHILINE team. I\'m here to help you!',
    love: 'That\'s so sweet! ❤️',
    sorry: 'No worries at all! It\'s okay.',
    yes: 'Great! Let me know if you need anything else.',
    no: 'Alright, let me know if you change your mind.',
    ok: '👍',
    good: '😊 Glad to hear!',
    bad: 'I\'m sorry to hear that. How can I help?',
    fine: 'Great! What can I do for you?',
    boring: 'Let me tell you a joke! Why don\'t scientists trust atoms? Because they make up everything! 😄',
    funny: '😄 Glad you liked it!',
    crazy: 'Life\'s too short to be normal! 😜',
    wow: '🤯 Right?!',
    cool: '😎 Indeed!',
    nice: '😊 Thank you!',
    awesome: '🤩 You\'re awesome too!',
    amazing: '✨ You\'re amazing too!',
    beautiful: '😊 Thank you! You too!',
    handsome: '😄 Thank you! You\'re looking good too!',
    cute: '😊 Aww, thank you!',
    sexy: '😏 Thank you! You\'re looking good too!',
    pretty: '😊 Thank you! You\'re pretty too!'
};

function getRandomResponse(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function detectIntent(text) {
    const lower = text.toLowerCase().trim();

    for (const g of greetings) {
        if (lower.includes(g)) return 'greeting';
    }
    for (const f of farewells) {
        if (lower.includes(f)) return 'farewell';
    }
    for (const t of thanks) {
        if (lower.includes(t)) return 'thanks';
    }
    for (const h of help) {
        if (lower.includes(h)) return 'help';
    }

    if (lower.includes('joke') || lower.includes('funny') || lower.includes('laugh')) return 'joke';
    if (lower.includes('time') && (lower.includes('what') || lower.includes('current') || lower.includes('now'))) return 'time';
    if (lower.includes('date') || lower.includes('today') || lower.includes('day')) return 'date';
    if (lower.includes('weather')) return 'weather';
    if (lower.includes('your name') || lower.includes('who are you') || lower.includes('what are you')) return 'name';
    if (lower.includes('who made you') || lower.includes('who created you') || lower.includes('developer') || lower.includes('owner')) return 'creator';
    if (lower.includes('love you') || lower.includes('love u')) return 'love';
    if (lower.includes('sorry') || lower.includes('apologize')) return 'sorry';
    if (lower === 'yes' || lower === 'yeah' || lower === 'yep') return 'yes';
    if (lower === 'no' || lower === 'nope' || lower === 'nah') return 'no';
    if (lower === 'ok' || lower === 'okay' || lower === 'k') return 'ok';
    if (lower.includes('good') || lower.includes('great') || lower.includes('excellent')) return 'good';
    if (lower.includes('bad') || lower.includes('terrible') || lower.includes('awful')) return 'bad';
    if (lower.includes('fine') || lower.includes('alright')) return 'fine';
    if (lower.includes('boring') || lower.includes('bored')) return 'boring';
    if (lower.includes('funny') || lower.includes('haha') || lower.includes('lol')) return 'funny';
    if (lower.includes('crazy') || lower.includes('insane')) return 'crazy';
    if (lower.includes('wow') || lower.includes('omg') || lower.includes('amazing')) return 'wow';
    if (lower.includes('cool') || lower.includes('awesome')) return 'cool';
    if (lower.includes('nice') || lower.includes('well done')) return 'nice';
    if (lower.includes('amazing') || lower.includes('incredible')) return 'amazing';
    if (lower.includes('beautiful') || lower.includes('pretty')) return 'beautiful';
    if (lower.includes('handsome')) return 'handsome';
    if (lower.includes('cute') || lower.includes('adorable')) return 'cute';

    return 'unknown';
}

module.exports = {
    getResponse(text) {
        const intent = detectIntent(text);
        const response = responses[intent];

        if (typeof response === 'function') {
            return response();
        }

        if (Array.isArray(response)) {
            return getRandomResponse(response);
        }

        return response || getRandomResponse(responses.unknown);
    }
};
