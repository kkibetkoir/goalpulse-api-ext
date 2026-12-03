const TelegramBot = require("node-telegram-bot-api");
const cron = require("node-cron");

// Replace with your BotFather token
const token = "YOUR_BOT_TOKEN_HERE";

// Replace with '@yourchannel' or numeric ID like '-1001234567890'
const channelId = "@yourchannel";

// Initialize the bot (polling is false since you are only sending to a channel)
const bot = new TelegramBot(token, { polling: false });

// Function to post a message
async function postToChannel(message) {
  try {
    await bot.sendMessage(channelId, message, { parse_mode: "HTML" });
    console.log("Message posted successfully!");
  } catch (error) {
    console.error("Failed to post message:", error.message);
  }
}

// Example 1: Post immediately when the script runs
postToChannel("<b>Hello Channel!</b> This is an automated update.");

// Example 2: Schedule a post every day at 9:00 AM
cron.schedule("0 9 * * *", () => {
  postToChannel("Good morning! Here is your daily scheduled update.");
});
