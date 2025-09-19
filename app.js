const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

app.post("/contact", async (req, res) => {
  const { name, email, mobile, subject, message } = req.body;

  if (!name || !email || !message) {
    return res
      .status(400)
      .json({ error: "Name, email, and message are required!" });
  }

  try {
    // 1️⃣ Setup transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // 2️⃣ Send email to YOU
    const mailOptions = {
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_EMAIL,
      subject: "New Contact Form Message",
      text: `
        Name: ${name}
        Email: ${email}
        Mobile: ${mobile}
        Subject: ${subject}
        Message: ${message}
      `,
    };

    await transporter.sendMail(mailOptions);

    // 3️⃣ Send auto-reply email to USER
    const autoReply = {
      from: `"Abhishek" <${process.env.EMAIL_USER}>`,
      to: email, // send to user
      subject: "I received your message",
      html: `
        <p>Hi <strong>${name}</strong>,</p>
        <p>Thank you for contacting me! I have received your message and will get back to you soon.</p>
        <p><em>Your message:</em></p>
        <blockquote>${message}</blockquote>
        <p>Best regards,<br/>Abhishek<br/>Web Developer</p>
      `,
    };

    await transporter.sendMail(autoReply);

    res
      .status(200)
      .json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({ error: "Failed to send message. Try again later." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
