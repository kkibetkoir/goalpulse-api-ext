const express = require("express");
const router = express.Router();
const service = require("../services/telegram/telegramService");

router.get("/morning", async (req, res, next) => {
  try {
    await service.sendSubriptionPrompt();
    res.status(201).json({ success: true, message: "Morning message sent" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
