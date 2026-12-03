const { TwitterApi } = require("twitter-api-v2");
const fs = require("fs");
const path = require("path");

const TOKEN_STORE_PATH = path.join(__dirname, "../x_tokens.json");

// Load latest tokens from local file if available, otherwise fallback to .env
function loadTokens() {
  if (fs.existsSync(TOKEN_STORE_PATH)) {
    return JSON.parse(fs.readFileSync(TOKEN_STORE_PATH, "utf8"));
  }
  return {
    accessToken: process.env.X_ACCESS_TOKEN,
    refreshToken: process.env.X_REFRESH_TOKEN,
  };
}

function saveTokens(accessToken, refreshToken) {
  fs.writeFileSync(
    TOKEN_STORE_PATH,
    JSON.stringify({ accessToken, refreshToken }, null, 2),
  );
}

let currentTokens = loadTokens();
let rwClient = new TwitterApi(currentTokens.accessToken).readWrite;

/**
 * Automatically refreshes the 2-hour OAuth 2.0 token using the 6-month Refresh Token
 */
async function refreshAccessToken() {
  const authClient = new TwitterApi({
    clientId: process.env.X_CLIENT_ID,
    clientSecret: process.env.X_CLIENT_SECRET,
  });

  const {
    client: refreshedClient,
    accessToken,
    refreshToken,
  } = await authClient.refreshOAuth2Token(currentTokens.refreshToken);

  currentTokens = { accessToken, refreshToken };
  saveTokens(accessToken, refreshToken);
  rwClient = refreshedClient.readWrite;

  return rwClient;
}

/**
 * Wrapper that retries any API call once if the 2-hour access token expired (401)
 */
async function withAutoRefresh(apiCallFn) {
  try {
    return await apiCallFn(rwClient);
  } catch (error) {
    if (error.code === 401) {
      const freshClient = await refreshAccessToken();
      return await apiCallFn(freshClient);
    }
    throw error;
  }
}

// ==========================================
// 1. POSTS / TWEETS
// ==========================================

async function createTweet(text) {
  return withAutoRefresh(async (client) => {
    const { data } = await client.v2.tweet(text);
    return { id: data.id, text: data.text };
  });
}

async function getUserTweets(limit = 5) {
  return withAutoRefresh(async (client) => {
    const me = await client.v2.me();
    const timeline = await client.v2.userTimeline(me.data.id, {
      max_results: Math.max(5, Math.min(limit, 100)),
      "tweet.fields": ["created_at", "public_metrics"],
    });

    return (timeline.data?.data || []).map((t) => ({
      id: t.id,
      text: t.text,
      createdAt: t.created_at,
      metrics: t.public_metrics,
    }));
  });
}

async function deleteTweet(tweetId) {
  return withAutoRefresh(async (client) => {
    const { data } = await client.v2.deleteTweet(tweetId);
    return { id: tweetId, deleted: data.deleted };
  });
}

// ==========================================
// 2. REPLIES & MODERATION
// ==========================================

async function replyToTweet(tweetId, text) {
  return withAutoRefresh(async (client) => {
    const { data } = await client.v2.reply(text, tweetId);
    return { id: data.id, text: data.text, inReplyTo: tweetId };
  });
}

async function hideReply(tweetId, hidden = true) {
  return withAutoRefresh(async (client) => {
    const { data } = await client.v2.hideReply(tweetId, hidden);
    return { id: tweetId, hidden: data.hidden };
  });
}

// ==========================================
// 3. DIRECT MESSAGES
// ==========================================

async function getDirectMessages(limit = 10) {
  return withAutoRefresh(async (client) => {
    const events = await client.v2.listDmEvents({
      max_results: Math.max(1, Math.min(limit, 100)),
      "dm_event.fields": [
        "id",
        "text",
        "sender_id",
        "created_at",
        "dm_conversation_id",
      ],
    });

    return (events.data?.data || []).map((dm) => ({
      id: dm.id,
      conversationId: dm.dm_conversation_id,
      senderId: dm.sender_id,
      text: dm.text,
      createdAt: dm.created_at,
    }));
  });
}

async function sendDirectMessage(recipientId, text) {
  return withAutoRefresh(async (client) => {
    const response = await client.v2.sendDmToParticipant(recipientId, { text });
    return {
      dmConversationId: response.dm_conversation_id,
      dmEventId: response.dm_event_id,
    };
  });
}

module.exports = {
  createTweet,
  getUserTweets,
  deleteTweet,
  replyToTweet,
  hideReply,
  getDirectMessages,
  sendDirectMessage,
};
