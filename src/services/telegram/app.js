const TelegramBot = require("node-telegram-bot-api");
const token = "YOUR_BOT_TOKEN_HERE";
const bot = new TelegramBot(token, { polling: true });

bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(
    chatId,
    `Hello ${msg.from.first_name}, you said: ${msg.text}`,
  );
});

//Example: Inline Buttons & Callback Queries

// Handle '/start' command
/*bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  const options = {
    reply_markup: {
      inline_keyboard: [
        [{ text: "Visit Website 🌐", url: "https://example.com" }],
        [{ text: "Click Me", callback_data: "clicked" }],
      ],
    },
  };

  bot.sendMessage(chatId, "Welcome! Choose an option:", options);
});

// Handle button press
bot.on("callback_query", (callbackQuery) => {
  const message = callbackQuery.message;
  const data = callbackQuery.data;

  if (data === "clicked") {
    bot.sendMessage(message.chat.id, "You clicked the button!");
    bot.answerCallbackQuery(callbackQuery.id);
  }
});

//Emulating Widget Embeds
//Telegram doesn’t support "widgets" in the HTML sense, but you can fake it with rich messages, buttons, media previews, or HTML formatting:

bot.sendMessage(chatId, `<b>📦 Product:</b> Widget Pro 3000\nPrice: $49.99`, {
  parse_mode: "HTML",
  reply_markup: {
    inline_keyboard: [
      [{ text: "🛒 Buy Now", url: "https://yourshop.com/buy/widget-pro" }],
    ],
  },
});*/

// /start command
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const firstName = msg.from.first_name;

  const welcomeText = `👋 Hello <b>${firstName}</b>!\n\nWelcome to <b>WidgetBot</b>!\nHere’s a sample product for you:`;

  const productText = `<b>📦 Widget Pro 3000</b>\n🚀 Speed: Ultra-fast\n💵 Price: <i>$49.99</i>\n\nChoose an action:`;

  const options = {
    parse_mode: "HTML",
    reply_markup: {
      inline_keyboard: [
        [{ text: "🛒 Buy Now", url: "https://yourshop.com/widget-pro" }],
        [{ text: "More Info ℹ️", callback_data: "more_info" }],
        [{ text: "Contact Support 💬", callback_data: "support" }],
      ],
    },
  };

  bot.sendMessage(chatId, welcomeText, { parse_mode: "HTML" }).then(() => {
    bot.sendMessage(chatId, productText, options);
  });
});

// Handle button presses (callback queries)
bot.on("callback_query", (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  if (data === "more_info") {
    bot.sendMessage(
      chatId,
      `🔍 The Widget Pro 3000 is our flagship gadget. Features include:\n\n- 🔋 48hr battery\n- 📶 Bluetooth 5.2\n- 🌈 RGB lights`,
    );
  } else if (data === "support") {
    bot.sendMessage(
      chatId,
      `👨‍💻 Please contact our support team at support@yourshop.com or reply here and we’ll assist.`,
    );
  }

  bot.answerCallbackQuery(query.id); // Acknowledge callback
});
