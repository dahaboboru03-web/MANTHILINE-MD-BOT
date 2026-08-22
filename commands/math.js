module.exports = async ({ reply, react }) => {
    const num1 = Math.floor(Math.random() * 20) + 1;
    const num2 = Math.floor(Math.random() * 20) + 1;
    const operators = ['+', '-', '×'];
    const op = operators[Math.floor(Math.random() * operators.length)];
    
    let answer;
    switch(op) {
        case '+': answer = num1 + num2; break;
        case '-': answer = num1 - num2; break;
        case '×': answer = num1 * num2; break;
    }
    
    await react('🧮');
    await reply(`🧮 MATH CHALLENGE\n\nWhat is ${num1} ${op} ${num2}?\n\nAnswer: ${answer}\n\nWere you right? 🤔`);
};
