"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_telegram_bot_api_1 = __importDefault(require("node-telegram-bot-api"));
const dotenv_1 = __importDefault(require("dotenv"));
const numberService_1 = require("./services/numberService");
const authService_1 = require("./services/authService");
dotenv_1.default.config();
const token = process.env.TELEGRAM_BOT_TOKEN || '';
if (!token) {
    console.error('Telegram bot token not found in environment variables.');
    process.exit(1);
}
const bot = new node_telegram_bot_api_1.default(token, { polling: true });
// Middleware for authentication and authorization
const authorized = (handler) => (msg, match) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const telegramUsername = (_a = msg.from) === null || _a === void 0 ? void 0 : _a.username;
    if (!telegramUsername) {
        bot.sendMessage(msg.chat.id, "We couldn't get your Telegram username.");
        return;
    }
    const user = yield (0, authService_1.getUserByTelegramUsername)(telegramUsername);
    if (!user) {
        bot.sendMessage(msg.chat.id, "You are not authorized to use this bot.");
        return;
    }
    handler(msg, match, user.displayName);
});
const adminOnly = (handler) => authorized((msg, match, username) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    const telegramUsername = (_b = msg.from) === null || _b === void 0 ? void 0 : _b.username;
    if (!telegramUsername || !(yield (0, authService_1.isAdmin)(telegramUsername))) {
        bot.sendMessage(msg.chat.id, "This command is for admins only.");
        return;
    }
    handler(msg, match, username);
}));
bot.onText(/\/addnumber (.+)/, adminOnly((msg, match, username) => {
    try {
        const numberData = JSON.parse(match[1]);
        (0, numberService_1.addNumber)(numberData, username);
        bot.sendMessage(msg.chat.id, "Number added successfully!");
    }
    catch (error) {
        bot.sendMessage(msg.chat.id, "Error adding number. Please check the data format.");
    }
}));
bot.onText(/\/sellnumber (.+)/, authorized((msg, match, username) => {
    try {
        const [numberId, ...saleData] = match[1].split(' ');
        (0, numberService_1.sellNumber)(numberId, JSON.parse(saleData.join(' ')), username);
        bot.sendMessage(msg.chat.id, "Number sold successfully!");
    }
    catch (error) {
        bot.sendMessage(msg.chat.id, "Error selling number. Please check the data format.");
    }
}));
console.log('Telegram bot is running...');
