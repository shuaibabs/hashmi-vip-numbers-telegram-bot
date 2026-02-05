
import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import { addNumber, sellNumber } from './services/numberService';
import { isAdmin, getUserByTelegramUsername } from './services/authService';

dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN || '';

if (!token) {
  console.error('Telegram bot token not found in environment variables.');
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

// Middleware for authentication and authorization
const authorized = (handler: (msg: TelegramBot.Message, match: RegExpExecArray | null, username: string) => void) => async (msg: TelegramBot.Message, match: RegExpExecArray | null) => {
    const telegramUsername = msg.from?.username;
    if (!telegramUsername) {
        bot.sendMessage(msg.chat.id, "We couldn't get your Telegram username.");
        return;
    }

    const user = await getUserByTelegramUsername(telegramUsername);
    if (!user) {
        bot.sendMessage(msg.chat.id, "You are not authorized to use this bot.");
        return;
    }

    handler(msg, match, user.displayName);
};

const adminOnly = (handler: (msg: TelegramBot.Message, match: RegExpExecArray | null, username: string) => void) => authorized(async (msg, match, username) => {
    const telegramUsername = msg.from?.username;
    if (!telegramUsername || !(await isAdmin(telegramUsername))) {
        bot.sendMessage(msg.chat.id, "This command is for admins only.");
        return;
    }

    handler(msg, match, username);
});


bot.onText(/\/addnumber (.+)/, adminOnly((msg, match, username) => {
    try {
        const numberData = JSON.parse(match![1]);
        addNumber(numberData, username);
        bot.sendMessage(msg.chat.id, "Number added successfully!");
    } catch (error) {
        bot.sendMessage(msg.chat.id, "Error adding number. Please check the data format.");
    }
}));

bot.onText(/\/sellnumber (.+)/, authorized((msg, match, username) => {
    try {
        const [numberId, ...saleData] = match![1].split(' ');
        sellNumber(numberId, JSON.parse(saleData.join(' ')), username);
        bot.sendMessage(msg.chat.id, "Number sold successfully!");
    } catch (error) {
        bot.sendMessage(msg.chat.id, "Error selling number. Please check the data format.");
    }
}));

console.log('Telegram bot is running...');

