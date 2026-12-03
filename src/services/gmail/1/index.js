const nodemailer = require("nodemailer");

// Set up transporter for email sending
const transporter = nodemailer.createTransport({
  //service: "Gmail",
  service: "gmail", // You can use another SMTP service if preferred
  auth: {
    user: process.env.EMAIL_USER, // Your email address (e.g., admin@example.com)
    pass: process.env.EMAIL_PASS, // Your email password or App password if using Gmail
  },
});

// Function to send email notifications when an IP is blocked
function sendBlockNotification(ip, reason) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: "admin@example.com", // Administrator's email address
    subject: "Suspicious IP Blocked",
    text: `The following IP has been blocked due to suspicious activity:\n\nIP: ${ip}\nReason: ${reason}\n\nThis block will expire in 24 hours.`,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log("Error sending email:", error);
    } else {
      console.log("Email sent:", info.response);
    }
  });
}

const sendVerificationEmail = async (email, token) => {
  const verificationLink = `http://localhost:5000/auth/verify-email?token=${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Verify Your Email",
    html: `<p>Click <a href="${verificationLink}">here</a> to verify your email.</p>`,
  });
};

module.exports = { sendBlockNotification, sendVerificationEmail };
