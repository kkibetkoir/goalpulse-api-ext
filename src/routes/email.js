const express = require("express");
const { sendMail } = require("../services/gmail/1/sendMail");
const router = express.Router();

router.post("/send-welcome", async (req, res) => {
  const { email, username } = req.body;

  if (!email || !username) {
    return res.status(400).json({
      success: false,
      message: "Both email and username are required",
    });
  }

  const result = await sendMail(email, "register-welcome.html", {
    username,
    subject: "Welcome To GoalGenius",
    dashboardLink: "https://goalgenius.onrender.com",
  });

  if (!result.success) {
    return res.status(500).json(result);
  }

  return res.status(200).json(result);
});

router.post("/send-free-vip", async (req, res) => {
  const { email, username } = req.body;

  if (!email || !username) {
    return res.status(400).json({
      success: false,
      message: "Both email and username are required",
    });
  }

  const result = await sendMail(email, "free-vip-bonus.html", {
    username,
    //subject: "🎁 Free VIP Access Just for You!",
    claimLink: "https://goalgenius.onrender.com",
  });

  if (!result.success) {
    return res.status(500).json(result);
  }

  return res.status(200).json(result);
});

router.post("/send-new-feature", async (req, res) => {
  const { email, username } = req.body;

  if (!email || !username) {
    return res.status(400).json({
      success: false,
      message: "Both email and username are required",
    });
  }

  const result = await sendMail(email, "new-feature.html", {
    username,
    //subject: "🎁 Free VIP Access Just for You!",
    claimLink: "https://goalgenius.onrender.com",
  });

  if (!result.success) {
    return res.status(500).json(result);
  }

  return res.status(200).json(result);
});

router.post("/send-receipt", async (req, res) => {
  const { email, username, data } = req.body;

  if (!email || !username) {
    return res.status(400).json({
      success: false,
      message: "Both email and username are required",
    });
  }

  const result = await sendMail(email, "receipt.html", {
    username,
    //subject: "🎁 Free VIP Access Just for You!",
    dashboardLink: "https://goalgenius.onrender.com",
    ...data,
  });

  if (!result.success) {
    return res.status(500).json(result);
  }

  return res.status(200).json(result);
});

router.post("/send-tips", async (req, res) => {
  const { email, username, data } = req.body;

  if (!email || !username) {
    return res.status(400).json({
      success: false,
      message: "Both email and username are required",
    });
  }

  const result = await sendMail(email, "receipt.html", {
    username,
    //subject: "🎁 Free VIP Access Just for You!",
    dashboardLink: "https://goalgenius.onrender.com",
    ...data,
  });

  if (!result.success) {
    return res.status(500).json(result);
  }

  return res.status(200).json(result);
});

module.exports = router;
