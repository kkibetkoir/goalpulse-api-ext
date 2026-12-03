const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const customersRouter = require("./routes/customers");
const tipsRouter = require("./routes/tips");
const paymentsRouter = require("./routes/payments");
const telegramRouter = require("./routes/telegram");
const facebookRouter = require("./routes/facebook");
const xRouter = require("./routes/x");
const emailRouter = require("./routes/email");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
//app.use(express.json());

app.use("/api/images", express.static(__dirname + "/images"));
app.use("/api/files", express.static(__dirname + "/files"));
app.set("view engine", "ejs");

// Webhook FIRST — needs raw body, and takes its own express.raw()
app.use("/api/payments", paymentsRouter);

// Then the JSON parser for everything else
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/customers", customersRouter);

// ...after customers route
app.use("/api/tips", tipsRouter);

//facebook
app.use("/api/facebook", facebookRouter);

//telegram
app.use("/api/telegram", telegramRouter);

//x(twiiter)
app.use("/api/x", xRouter);

//email
app.use("/api/email", emailRouter);

// 404
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

module.exports = app;
