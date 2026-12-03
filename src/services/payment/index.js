import express from "express";
import axios from "axios";
import crypto from "crypto";

const app = express();
app.use(express.json());

// 1. Unified endpoint exposed to your merchants
app.post("/api/v1/collections/stk-push", async (req, res) => {
  const { phone, amount, reference, channel, callbackUrl } = req.body;
  const internalTxnId = crypto.randomUUID();

  try {
    // Save transaction as PENDING in PostgreSQL before calling telco/bank
    // await db.transactions.create({ id: internalTxnId, status: 'PENDING', ... });

    let providerResponse;
    if (channel === "MPESA") {
      providerResponse = await triggerMpesaStk({
        phone,
        amount,
        reference,
        internalTxnId,
      });
    } else if (channel === "AIRTEL") {
      providerResponse = await triggerAirtelUssd({
        phone,
        amount,
        reference,
        internalTxnId,
      });
    } else {
      return res.status(400).json({ error: "Unsupported channel" });
    }

    return res.status(202).json({
      transactionId: internalTxnId,
      status: "PENDING",
      providerReference:
        providerResponse.CheckoutRequestID || providerResponse.transaction?.id,
    });
  } catch (err) {
    return res
      .status(502)
      .json({ error: "Upstream provider error", details: err.message });
  }
});

// 2. Safaricom Daraja M-Pesa Express Adapter
async function triggerMpesaStk({ phone, amount, reference, internalTxnId }) {
  const token = await getCachedDarajaToken(); // GET /oauth/v1/generate?grant_type=client_credentials
  const timestamp = new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 14);
  const password = Buffer.from(
    `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`,
  ).toString("base64");

  const { data } = await axios.post(
    "https://safaricom.co.ke",
    {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(amount),
      PartyA: phone, // Format: 2547XXXXXXXX
      PartyB: process.env.MPESA_SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: `${process.env.BASE_URL}/webhooks/mpesa/${internalTxnId}`,
      AccountReference: reference,
      TransactionDesc: reference,
    },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return data;
}

// 3. Airtel Money USSD Push Adapter
async function triggerAirtelUssd({ phone, amount, reference, internalTxnId }) {
  const token = await getCachedAirtelToken(); // POST /auth/oauth2/token
  const localPhone = phone.replace(/^254/, ""); // Airtel KE expects 7XXXXXXXX

  const { data } = await axios.post(
    "https://airtel.africa",
    {
      reference,
      subscriber: { country: "KE", currency: "KES", msisdn: localPhone },
      transaction: {
        amount: Math.round(amount),
        country: "KE",
        currency: "KES",
        id: internalTxnId,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Country": "KE",
        "X-Currency": "KES",
      },
    },
  );
  return data;
}

app.listen(3000, () => console.log("Payment router running on port 3000"));
