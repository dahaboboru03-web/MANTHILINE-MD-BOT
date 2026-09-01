const axios = require('axios');

const rpsChoices = ['rock', 'paper', 'scissors'];

const getRPSResult = (player1, player2) => {
    if (player1 === player2) return 'draw';
    if (
        (player1 === 'rock' && player2 === 'scissors') ||
        (player1 === 'paper' && player2 === 'rock') ||
        (player1 === 'scissors' && player2 === 'paper')
    ) return 'win';
    return 'lose';
};

const rpsGameSessions = new Map();

module.exports = async ({ sock, message, args, sender, reply, react, BOT_NAME, PREFIX }) => {
    const gameType = args[0]?.toLowerCase();

    if (gameType === 'rps' || gameType === 'rockpaperscissors') {
        // Rock Paper Scissors
        const playerChoice = args[1]?.toLowerCase();
        
        if (!playerChoice || !rpsChoices.includes(playerChoice)) {
            await reply(`🎮 *MANTHILINE MD BOT - ROCK PAPER SCISSORS*\n\nChoose one:\n- rock\n- paper\n- scissors\n\nUsage: .game rps <choice>\nExample: .game rps rock`);
            return;
        }

        await react('🎮');
        
        const botChoice = rpsChoices[Math.floor(Math.random() * rpsChoices.length)];
        const result = getRPSResult(playerChoice, botChoice);
        
        let resultMsg;
        if (result === 'draw') {
            resultMsg = "🤝 It's a draw!";
        } else if (result === 'win') {
            resultMsg = "🎉 You win!";
        } else {
            resultMsg = "😔 You lose!";
        }
        
        const gameMsg = `🎮 *MANTHILINE MD BOT - ROCK PAPER SCISSORS*

👤 Your choice: ${playerChoice}
🤖 Bot choice: ${botChoice}

${resultMsg}

--- MANTHILINE MD BOT ---`;
        
        await reply(gameMsg);
        await react('✅');
        
    } else if (gameType === 'quiz' || gameType === 'trivia') {
        // Quiz
        await react('❓');
        await reply('🎯 Loading quiz...');
        
        try {
            const response = await axios.get('https://quizzapi.jomoreschi.fr/api/v1/quiz?limit=1&difficulty=facile');
            const quiz = response.data.quizzes[0];
            
            if (!quiz) {
                await reply('❌ Failed to load quiz. Please try again.');
                await react('❌');
                return;
            }
            
            const options = [quiz.answer, ...quiz.badAnswers].sort(() => Math.random() - 0.5);
            
            const quizMsg = `🎯 *MANTHILINE MD BOT - QUIZ*

📝 *Question:* ${quiz.question}

🔢 *Options:*
${options.map((opt, i) => `${i + 1}. ${opt}`).join('\n')}

⏱️ You have 30 seconds to answer!
Reply with the number (1-4) to answer.

--- MANTHILINE MD BOT ---`;
            
            await reply(quizMsg);
            await react('✅');
            
        } catch (error) {
            console.error('Quiz command error:', error);
            await reply('❌ Failed to load quiz. Please try again.');
            await react('❌');
        }
        
    } else {
        await reply(`🎮 *MANTHILINE MD BOT - GAMES*

Available games:
- .game rps <rock/paper/scissors> - Rock Paper Scissors
- .game quiz - Trivia Quiz

--- MANTHILINE MD BOT ---`);
    }
};
