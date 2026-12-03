const express = require("express");
const router = express.Router();
const xService = require("../services/twitter/xService");

// ==========================================
// 1. TWEETS (POSTS)
// ==========================================

// GET /api/x/tweets?limit=5
router.get("/tweets", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 5;
    const tweets = await xService.getUserTweets(limit);
    res.json({ success: true, data: tweets });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: error.data || error.message });
  }
});

// POST /api/x/tweets
router.post("/tweets", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res
        .status(400)
        .json({ success: false, error: "Tweet text is required." });
    }
    const result = await xService.createTweet(text);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: error.data || error.message });
  }
});

// DELETE /api/x/tweets/:tweetId
router.delete("/tweets/:tweetId", async (req, res) => {
  try {
    const { tweetId } = req.params;
    const result = await xService.deleteTweet(tweetId);
    res.json({ success: true, data: result });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: error.data || error.message });
  }
});

// ==========================================
// 2. REPLIES & MODERATION
// ==========================================

// POST /api/x/tweets/:tweetId/reply
router.post("/tweets/:tweetId/reply", async (req, res) => {
  try {
    const { tweetId } = req.params;
    const { text } = req.body;
    if (!text) {
      return res
        .status(400)
        .json({ success: false, error: "Reply text is required." });
    }
    const reply = await xService.replyToTweet(tweetId, text);
    res.status(201).json({ success: true, data: reply });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: error.data || error.message });
  }
});

// PATCH /api/x/tweets/:tweetId/hide
router.patch("/tweets/:tweetId/hide", async (req, res) => {
  try {
    const { tweetId } = req.params;
    const hidden =
      req.body.hidden !== undefined ? Boolean(req.body.hidden) : true;
    const result = await xService.hideReply(tweetId, hidden);
    res.json({ success: true, data: result });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: error.data || error.message });
  }
});

// ==========================================
// 3. DIRECT MESSAGES (CHATS)
// ==========================================

// GET /api/x/dms?limit=10
router.get("/dms", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;
    const dms = await xService.getDirectMessages(limit);
    res.json({ success: true, data: dms });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: error.data || error.message });
  }
});

// POST /api/x/dms/send
router.post("/dms/send", async (req, res) => {
  try {
    const { recipientId, text } = req.body;
    if (!recipientId || !text) {
      return res.status(400).json({
        success: false,
        error: "Both recipientId and text are required.",
      });
    }
    const result = await xService.sendDirectMessage(recipientId, text);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: error.data || error.message });
  }
});

module.exports = router;
