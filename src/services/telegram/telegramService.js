const cron = require("node-cron");
const TelegramBot = require("node-telegram-bot-api");
const { PaymentApiService } = require("../payment/paystackService");
const { listTodayTips } = require("../tipsService");
const token = "9152946023:AAFWOGV32WczINwLLatXw7LQ_-I3XavKe3A";
const bot = new TelegramBot(token, {
  polling: {
    params: {
      allowed_updates: [
        "chat_member",
        "member",
        "channel_post",
        "message",
        "callback_query",
      ],
    },
  },
});

const channelId = -1003768847150; //-1001234567890; // Use the numeric ID (starts with -100) for accurate matching
const userSteps = {}; // Store conversation state
const paymentInfo = {}; // Store temporary user data

const sendMorning = async () => {
  const message =
    "Good morning family, \n GIVE ME REACTIONS IF YOU ARE AWAKE 🔥💪 ⚽️🔔";
  try {
    const results = await bot.sendMessage(channelId, message, {
      parse_mode: "HTML",
    });
    console.log(results);
  } catch (error) {
    console.error("Failed to post message:", error.message);
  }

  //console.log("Registered events:", bot.eventNames());
};

const sendResults = async () => {
  //bot.sendPhoto(msg.chat.id,"https://www.somesite.com/image.jpg",{caption : "Here we go ! \nThis is just a caption "} ); //with caption
};

const sendSubriptionPrompt = (id) => {
  const message =
    "Today's odds are crazy📌 🤪 💯💯\n\nSubscribe now to get opened tickets.  To join click on the link below.\n\n👇👇\n\npowerkingtips.com";

  bot
    .sendMessage(id, message, {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "Open Website",
              url: "https://victorypicks.onrender.com/",
            },
            { text: "Inbox Admin", url: "https://t.me/tpstar_ke" },
          ],
          [
            { text: "Explore Packages", callback_data: "packages" },
            { text: "📚 Get Tips", callback_data: "tips" },
          ],
        ],
      },
    })
    .catch(() => {
      console.log("Could not DM user (they have not started the bot yet).");
    });
};

const sendAfternoon = async () => {
  const message =
    'Stop procrastinating and delve into winning with our premium VIP Odds 📌💯💯💯💵💵💵💵💵💵\n\nAll interested members should <a href="http://www.example.com/">visit our website</a> and subscribe to VIP to unlock exclusive access to premium odds 📌\n\n👇👇 \n\npowerkingtips.com';
  try {
    await bot.sendMessage(channelId, message, {
      parse_mode: "HTML",
    });
    console.log("Message posted successfully!");
  } catch (error) {
    console.error("Failed to post message:", error.message);
  }
};

const sendEvening = () => {};

const sendLateEvening = () => {};

const sendKickoff = () => {};

const getChannelStats = async () => {
  const count = await bot.getChatMemberCount(channelId);
  const admins = await bot.getChatAdministrators(channelId);

  console.log(`Total subscribers: ${count}`);
  console.log(
    "Admins:",
    admins.map((a) => a.user.first_name),
  );
};

// Handle '/start' command
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  sendSubriptionPrompt(chatId);
});

// Example: Save new members as they join
/*bot.on("chat_member", async (update) => {
  if (update.chat.id !== channelId) return;

  const oldStatus = update.old_chat_member.status;
  const newStatus = update.new_chat_member.status;
  const user = update.new_chat_member.user;

  if (["left", "kicked"].includes(oldStatus) && newStatus === "member") {
    // Save user.id, user.first_name, user.username to your database here
    console.log("Saved new member:", user.id, user.first_name);
  }
});
*/

/*bot.on("chat_member", (update) => {
  console.log("chat_member update received:", JSON.stringify(update, null, 2));
});*/

bot.on("polling_error", (err) => {
  console.error("Polling error:", err.message);
});

// Log every message or channel post to confirm polling works
//bot.on("message", (msg) => console.log("Message:", msg));
//bot.on("channel_post", (post) => console.log("Channel post:", post));

// Listen for member status changes
bot.on("chat_member", (update) => {
  // Ensure the update comes from your specific channel
  console.log(update);
  if (update.chat.id !== channelId) return;

  const oldStatus = update.old_chat_member.status;
  const newStatus = update.new_chat_member.status;
  const user = update.new_chat_member.user;

  // Check if the user transitioned from not being in the channel to joining
  const wasNotMember = ["left", "kicked"].includes(oldStatus);
  const isNowMember = ["member", "administrator", "creator"].includes(
    newStatus,
  );

  if (wasNotMember && isNowMember) {
    console.log(`New subscriber joined: ${user.first_name} (ID: ${user.id})`);

    // Optional: Check if they joined via a specific invite link
    if (update.invite_link) {
      console.log(`Joined via invite link: ${update.invite_link.invite_link}`);
    }

    // Optional: Send them a private DM (Only works if the user has started the bot before)
    bot
      .sendMessage(
        user.id,
        `Welcome ${user.first_name} to ${update.chat.title}!\n Thanks for joining our channel! 🎁 You qualify for our new member special!`,
        {
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "Open Website",
                  url: "https://victorypicks.onrender.com/",
                },
                { text: "Inbox Admin", url: "https://t.me/tpstar_ke" },
              ],
              [
                { text: "Explore Packages", callback_data: "packages" },
                { text: "📚 Get Tips", callback_data: "tips" },
              ],
            ],
          },
        },
      )
      .catch(() => {
        console.log("Could not DM user (they have not started the bot yet).");
      });
  }
});

// Handle button press
bot.on("callback_query", async (callbackQuery) => {
  const message = callbackQuery.message;
  const data = callbackQuery.data;

  let text;
  let amount;

  if (data === "packages") {
    text = "I'm here to provide expert tips to help you achieve your goals.";
    //"📊 Subscription Plans \n\nChoose a plan that fits your needs: \n\n<b />Basic Plan - $9.99/month</b>\n✅ Daily tips\n✅ Basic support\n✅ Weekly insights\n\n<b />Pro Plan - $19.99/month</b>\n✅ All Basic features\n✅ Daily expert analysis\n✅ Priority support\n✅ Exclusive content\n\n<b />Premium Plan - $29.99/month</b>\n✅ All Pro features\n✅ 1-on-1 coaching\n✅ Custom strategies\n✅ Early access",
    bot.sendMessage(message.chat.id, text, {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "Daily Plan - KSH 250/week", callback_data: "daily" },
            { text: "Weekly Plan - KSH 850/week", callback_data: "weekly" },
          ],
          [
            {
              text: "Monthly Plan - KSH 2500/month",
              callback_data: "monthly",
            },
            { text: "Yearly Plan - KSH 8000/year", callback_data: "yearly" },
          ],
        ],
      },
    });
    bot.answerCallbackQuery(callbackQuery.id);
  } else if (
    data === "daily" ||
    data === "weekly" ||
    data === "monthly" ||
    data === "yearly"
  ) {
    const chatId = message.chat.id;
    if (data === "daily") {
      //amount = 250;
      amount = 5;
      text =
        "✨ Daily Plan ✨ \n\n💵 Price: KSH 250/day \n\n📝 Complete access to 24-hour picks \n\n<b />✅ Features:</b>\n✅ Daily tips\n✅ Basic support\n✅ Weekly insights\n\n<b />Choose your payment method:</b>";
    } else if (data === "weekly") {
      amount = 850;
      text =
        "✨ Weekly Plan ✨ \n\n💵 Price: KSH 850/day \n\nPremium weekly passes for top insights \n\n<b />✅ Features:</b>\n✅ Daily 10+ oods plus correct score picks\n✅ Unlock 7 full days of premium predictions\n✅ Stay ahead with expert weekly analysis\n\n<b />Choose your payment method:</b>";
    } else if (data === "monthly") {
      amount = 2500;
      text =
        "✨ Monthly Plan ✨ \n\n💵 Price: KSH 2500/day \n\nAll-inclusive predictions for serious punters \n\n<b />✅ Features:</b>\n✅ Maximize returns with full monthly access.\n✅ Get unrestricted VIP status for 30 days\n✅ Launch your month-long profit streak today!\n\n<b />Choose your payment method:</b>";
    } else {
      amount = 8000;
      text =
        "✨ Yearlyly Plan ✨ \n\n💵 Price: KSH 8000/day \n\n All In One for Yearly \n\n<b />✅ Features:</b>\n✅ Includes all features in all other plans.\n✅ Get started today!\n\n<b />Choose your payment method:</b>";
    }

    // ✅ persist it so the later mpesa_pay callback can read it
    paymentInfo[chatId] = { ...(paymentInfo[chatId] || {}), amount };
    bot.sendMessage(message.chat.id, text, {
      reply_markup: {
        inline_keyboard: [
          [
            { text: "💳 Credit/Debit Card", callback_data: "credit" },
            { text: "📱 Mpesa", callback_data: "mpesa" },
            { text: "📱 ₿ Crypto", callback_data: "crypto" },
          ],
        ],
      },
    });
    bot.answerCallbackQuery(callbackQuery.id);
  } else {
    if (data === "credit") {
    } else if (data === "mpesa") {
      const chatId = message.chat.id;

      //userSteps[chatId] = "ASK_NAME";
      //bot.sendMessage(chatId, "👋 Hi! What's your name?");

      userSteps[chatId] = "AWAIT_PHONE";
      bot.sendMessage(
        chatId,
        "📱 Please enter your phone number (e.g., 2547XXXXXXXX):",
      );
    } else if (data === "crypto") {
    } else {
      if (data === "mpesa_pay") {
        try {
          const chatId = message.chat.id;
          const info = paymentInfo[chatId] || {};
          const payAmount = info.amount || 300; // now this is the real plan amount
          const phone = info.phone;

          if (!phone) {
            await bot.sendMessage(
              chatId,
              "❌ No phone number on file. Please start over.",
            );
            return bot.answerCallbackQuery(callbackQuery.id);
          }

          // Shows "typing..." for up to 5 seconds or until a message is sent
          await bot.sendChatAction(chatId, "typing"); // Sending the actual message automatically clears the "typing..." status

          // Perform your slow task (e.g., API call, database query)
          //const result = await someSlowOperation();

          try {
            const data = await PaymentApiService.initialize({
              appId: "kibet",
              email: "coongames8@gmail.com",
              amount: payAmount,
              phone,
              userId: chatId,
              activation_type: "account_activation",
            });

            if (!data.reference) {
              await bot.sendMessage(
                chatId,
                "❌ No reference returned from payment gateway",
              );
              return bot.answerCallbackQuery(callbackQuery.id);
              //throw new Error("No reference returned from payment gateway");
            }
            const pollRef = PaymentApiService.pollTransaction(
              data.reference,
              async () => {
                //if (isCancelledRef.current) return;
                //setProcessing(false);
                //setAwaitingOtp(false);
                //cleanupPolling();
                //await onSuccess();
                await bot.sendMessage(chatId, "Payment successful");
                pollRef.cancel();

                const list = await listTodayTips({
                  premium: true,
                  limit: 5,
                });

                if (list && list.length > 0) {
                  let text = "<b>🔥 Today's VIP Tips</b>\n\n";

                  list.forEach((tip) => {
                    text += `🏠 <strong>${tip.home}</strong> vs <strong>${tip.away}</strong>\n`;
                    text += `📊 Pick: <code>${tip.pick}</code> | Odd: <strong>${tip.odd}</strong>\n`;
                    text += `⏰ Time: <em>${tip.time}</em> | Date: ${tip.date}\n`;
                    text += `━━━━━━━━━━━━━━━\n\n`;
                  });

                  /*<>
                    <b>bold</b>, <strong>bold</strong>
                    <i>italic</i>, <em>italic</em>
                    <a href="http://www.example.com/">inline URL</a>
                    <code>inline fixed-width code</code>
                    <pre>pre-formatted fixed-width code block</pre>
                  </>;*/

                  bot.sendMessage(message.chat.id, text, {
                    parse_mode: "HTML",
                  });
                } else {
                  bot.sendMessage(
                    message.chat.id,
                    "No tips available right now. Please check back later.",
                  );
                }
              },
              async (err) => {
                await bot.sendMessage(
                  chatId,
                  err?.timeout
                    ? "❌ Payment timed out. Please check your transaction status."
                    : err?.message || "❌ Payment failed. Please try again.",
                );
                pollRef.cancel();
              },
              (reference) => {},
            );
          } catch (e) {
            await bot.sendMessage(chatId, e.message);
          }
        } catch (error) {
          console.log(error);
          pollRef.cancel();
        }
      } else if (data === "mpesa_cancel") {
        await bot.sendMessage(chatId, "Payment terminated. Please try again.");
        return bot.answerCallbackQuery(callbackQuery.id);
      } else {
        return;
      }
    }
  }
});

// Handle messages step by step
/*bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!userSteps[chatId]) return; // Ignore if not in flow

  const step = userSteps[chatId];

  if (step === "ASK_NAME") {
    userSteps[chatId] = "ASK_EMAIL";
    bot.sendMessage(chatId, `Nice to meet you, ${text}! What's your email?`);
  } else if (step === "ASK_EMAIL") {
    userSteps[chatId] = "DONE";
    bot.sendMessage(chatId, `✅ Thanks! Here's your payment link:`, {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "💳 Pay Now",
              url: "https://nowpayments.io/embeds/payment-widget?iid=5909362443",
            },
          ],
        ],
      },
    });
  }
});*/

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const step = userSteps[chatId];

  /*if (step === "AWAIT_PHONE") {
    const phone = msg.text;
    paymentInfo[chatId] = { phone };
    userSteps[chatId] = "AWAIT_AMOUNT";

    bot.sendMessage(chatId, "💵 Enter the amount to pay:");
  } else if (step === "AWAIT_AMOUNT") {
    const amount = msg.text;
    const { phone } = paymentInfo[chatId];

    bot.sendMessage(chatId, "🕐 Processing your payment...");

    try {
      // Call payWithMpesa
      const res = await payWithMpesa(
        phone,
        amount,
        "YOUR_SHORTCODE",
        "https://yourdomain.com/callback",
        "YOUR_CONSUMER_KEY",
        "YOUR_CONSUMER_SECRET",
        "sandbox", // or 'production'
      );

      bot.sendMessage(
        chatId,
        "✅ Payment request sent! Complete it on your phone.",
      );
    } catch (err) {
      bot.sendMessage(chatId, `❌ Error: ${err.message}`);
    }

    userSteps[chatId] = null;
  }*/

  if (step === "AWAIT_PHONE") {
    const phone = msg.text;
    //paymentInfo[chatId] = { phone };
    paymentInfo[chatId] = { ...(paymentInfo[chatId] || {}), phone }; // merge, don't replace
    //userSteps[chatId] = "AWAIT_AMOUNT";
    userSteps[chatId] = null;

    bot.sendMessage(chatId, "Confirm Payment", {
      reply_markup: {
        inline_keyboard: [
          [{ text: "Confirm Payment ✔️", callback_data: "mpesa_pay" }],
          [{ text: "Cancel Payment ❌", callback_data: "mpesa_cancel" }],
        ],
      },
    });
  }
});

/*bot.onText(/\/sendpic/, (msg) => {
  bot.sendPhoto(msg.chat.id, "https://www.somesite.com/image.jpg");
  //bot.sendPhoto(msg.chat.id,"https://www.somesite.com/image.jpg",{caption : "Here we go ! \nThis is just a caption "} ); //with caption
});*/

//console.log("Bot is listening for new channel subscribers...");

// Example 2: Schedule a post every day at 9:00 AM
/*cron.schedule("0 9 * * *", () => {
  sendMorning();
});*/

module.exports = {
  sendMorning,
  sendResults,
  sendSubriptionPrompt,
  sendAfternoon,
  sendEvening,
  sendLateEvening,
  sendKickoff,
  getChannelStats,
};
