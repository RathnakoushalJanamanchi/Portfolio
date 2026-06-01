/**
 * Contact backend for Koushal's portfolio.
 * Receives POST /api/contact { name, email, company, message }
 * and emails it to OWNER_EMAIL using SMTP (e.g. Gmail App Password).
 *
 * Quick start:
 *   1. cp .env.example .env   and fill in your values
 *   2. npm install
 *   3. npm start
 *   4. In ../index.html set CONTACT_ENDPOINT to this server's /api/contact URL
 */
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(express.json({ limit: "16kb" }));

// Allow only your site(s). Comma-separate multiple origins in .env, or "*" for any.
const origins = (process.env.ALLOWED_ORIGINS || "*").split(",").map(s => s.trim());
app.use(cors({ origin: origins.includes("*") ? true : origins }));

// Basic anti-spam: 5 messages / 10 min per IP
app.use("/api/contact", rateLimit({ windowMs: 10 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false,
  message: { ok: false, error: "Too many messages — please try again later." } }));

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

const clean = (s = "") => String(s).replace(/[<>]/g, "").slice(0, 4000);
const validEmail = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

app.get("/", (_, res) => res.json({ ok: true, service: "portfolio-contact" }));

app.post("/api/contact", async (req, res) => {
  try {
    const name = clean(req.body.name), email = clean(req.body.email),
          company = clean(req.body.company), message = clean(req.body.message);

    if (!name || !email || !message) return res.status(400).json({ ok: false, error: "Missing required fields." });
    if (!validEmail(email)) return res.status(400).json({ ok: false, error: "Invalid email." });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.OWNER_EMAIL,
      replyTo: email,
      subject: `Portfolio message from ${name}${company ? " (" + company + ")" : ""}`,
      text: `Name: ${name}\nEmail: ${email}\nCompany/Role: ${company || "-"}\n\n${message}`,
      html: `<h2>New portfolio message</h2>
             <p><b>Name:</b> ${name}</p>
             <p><b>Email:</b> ${email}</p>
             <p><b>Company/Role:</b> ${company || "-"}</p>
             <hr><p style="white-space:pre-wrap">${message}</p>`
    });

    res.json({ ok: true });
  } catch (err) {
    console.error("send error:", err.message);
    res.status(500).json({ ok: false, error: "Failed to send. Try again later." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Contact backend running on :${PORT}`));
