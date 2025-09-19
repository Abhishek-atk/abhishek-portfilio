const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json()); // No need for body-parser

// ✅ Create transporter once (not inside the route)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Simple email format validator
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.post("/contact", async (req, res) => {
  const { name, email, mobile, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      status: "error",
      message: "Name, email, and message are required",
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid email format",
    });
  }

  try {
    // 1️⃣ Mail to YOU
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_EMAIL,
      subject: "New Contact Form Message",
      text: `
        Name: ${name}
        Email: ${email}
        Mobile: ${mobile || "N/A"}
        Subject: ${subject || "N/A"}
        Message: ${message}
      `,
    });

    // 2️⃣ Auto-reply to USER
    await transporter.sendMail({
      from: `"Abhishek" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "I received your message",
      html: `
    <p>Hi <strong>${name}</strong>,</p>
    <p>Thank you for contacting me! I have received your message and will get back to you soon.</p>

    <p><em>Your details:</em></p>
    <ul>
      <li><strong>Email:</strong> ${email}</li>
      <li><strong>Phone:</strong> ${mobile || "Not provided"}</li>
    </ul>

    <p><em>Your message:</em></p>
    <blockquote>${message}</blockquote>

    <p>Best regards,<br/>Abhishek<br/>Web Developer</p>
  `,
    });

    return res.json({
      status: "success",
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("Email error:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to send message, please try again later",
    });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running`));
