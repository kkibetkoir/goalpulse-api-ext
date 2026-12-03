const TelegramBot = require("node-telegram-bot-api");
const cron = require("node-cron");

// Your bot token and chat ID
const BOT_TOKEN = "YOUR_BOT_TOKEN";
const CHAT_ID = "YOUR_CHAT_ID"; // Can be a user ID or a group/channel ID

// Initialize the bot
const bot = new TelegramBot(BOT_TOKEN, { polling: false });

// Your array of prompts
const prompts = [
  "Stay positive!",
  "Drink water and stretch.",
  "Write down one thing you're grateful for.",
  "Take a break and breathe.",
  "Review your goals today.",
];

// Helper to get a random prompt
function getRandomPrompt() {
  const index = Math.floor(Math.random() * prompts.length);
  return prompts[index];
}

// Cron job runs every day at 9 AM
cron.schedule("0 9 * * *", () => {
  const message = getRandomPrompt();
  bot
    .sendMessage(CHAT_ID, message)
    .then(() => {
      console.log("Message sent:", message);
    })
    .catch(console.error);
});
