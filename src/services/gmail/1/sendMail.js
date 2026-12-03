const nodemailer = require("nodemailer");
const ejs = require("ejs");
const path = require("path");

// Configure transporter for Spacemail
const transporter = nodemailer.createTransport({
  host: "mail.spacemail.com",
  port: 465,
  secure: true, // Required for port 465 (SSL/TLS)
  auth: {
    user: process.env.EMAIL, // Your full Spacemail address (e.g., info@yourdomain.com)
    pass: process.env.EMAIL_PASSWORD, // Your Spacemail mailbox password
  },
});

const sendMail = async (
  email,
  template_url,
  params /*username, dashboardLink*/,
) => {
  try {
    const emailTemplatePath = path.join(__dirname, template_url); //template url sample "register-welcome.html"
    //const dashboardLink = `${process.env.FRONTEND_URL}/dashboard`;

    // Render the HTML template with EJS using Promises
    const html = await ejs.renderFile(emailTemplatePath, {
      email,
      //username,
      sender: process.env.EMAIL,
      //dashboardLink,
      ...params,
    });

    // Set up email data
    const mailOptions = {
      from: process.env.EMAIL,
      to: email,
      subject: params.subject, //"Welcome to Goal Genius! 🎉",
      html,
    };

    // Send email and await the response
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.response}`);

    return {
      success: true,
      message: "email sent successfully",
      messageId: info.messageId,
    };
  } catch (error) {
    console.error(`Error sending welcome email: ${error.message}`);

    return {
      success: false,
      message: "Failed to send welcome email",
      error: error.message,
    };
  }
};

module.exports = { sendMail };
