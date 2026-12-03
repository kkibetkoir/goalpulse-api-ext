const express = require("express");
const router = express.Router();
const fbService = require("../services/facebook/facebookService");

// PATCH /api/facebook/campaigns/:campaignId
router.patch("/campaigns/:campaignId", async (req, res) => {
  try {
    const { campaignId } = req.params;
    const { name, status, dailyBudget } = req.body;
    const result = await fbService.updateCampaign(campaignId, {
      name,
      status,
      dailyBudget,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/facebook/campaigns/:campaignId
router.delete("/campaigns/:campaignId", async (req, res) => {
  try {
    const { campaignId } = req.params;
    const result = await fbService.deleteCampaign(campaignId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/facebook/posts
router.get("/posts", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 5;
    const posts = await fbService.getPagePosts(limit);
    res.json({ success: true, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/facebook/posts
router.post("/posts", async (req, res) => {
  try {
    const { message } = req.body;
    const result = await fbService.createPagePost(message);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/facebook/comments/:commentId/reply
router.post("/comments/:commentId/reply", async (req, res) => {
  try {
    const { commentId } = req.params;
    const { message } = req.body;
    const reply = await fbService.replyToComment(commentId, message);
    res.status(201).json({ success: true, data: reply });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/facebook/chats/send
router.post("/chats/send", async (req, res) => {
  try {
    const { recipientPsid, text } = req.body;
    const result = await fbService.sendChatMessage(recipientPsid, text);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/facebook/stories/photo
router.post("/stories/photo", async (req, res) => {
  try {
    const { imageUrl } = req.body;
    const result = await fbService.publishPhotoStory(imageUrl);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/facebook/stories/video
router.post("/stories/video", async (req, res) => {
  try {
    const { videoUrl } = req.body;
    const result = await fbService.publishVideoStory(videoUrl);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/facebook/stories
router.get("/stories", async (req, res) => {
  try {
    const stories = await fbService.getPageStories();
    res.json({ success: true, data: stories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

/*
 Welcome to BetHive, the future of football forecasting! We're not just another tips site; we're a intelligent platform built for the modern fan.

We combine cutting-edge artificial intelligence with deep football expertise to provide you with data-driven predictions, detailed match analysis, and actionable betting insights.

Join our community of savvy football enthusiasts to: ✅ Get AI-powered predictions for top leagues worldwide. ✅ Access in-depth statistics and performance metrics. ✅ Discover value bets and expert-proven strategies. ✅ Share your own insights and learn from others.

Stop guessing. Start predicting. 🐝

Connect with us: 🔗 [Your Website Link] 📧 [Your Email Address]

#BetHive #Football #Predictions #SportsBetting #AI #PremierLeague #UCL #FootballTips
*/
