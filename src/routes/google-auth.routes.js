
const express = require("express");
const crypto = require("crypto");
const { google } = require("googleapis");
require("dotenv").config();

const router = express.Router();

const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI;

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/userinfo.email",
  "openid",
];

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  REDIRECT_URI
);

// Lưu state tạm thời để chống CSRF
const pendingStates = new Map();

router.get("/auth/google", (req, res) => {
  const state = crypto.randomBytes(32).toString("hex");

  pendingStates.set(state, Date.now());

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent select_account",
    scope: SCOPES,
    include_granted_scopes: true,
    state,
  });

  res.redirect(authUrl);
});

router.get("/oauth2callback", async (req, res) => {
  try {
    const { code, state, error } = req.query;

    if (error) {
      return res.status(400).send("Google authorization failed.");
    }

    const createdAt = pendingStates.get(state);

    if (!createdAt || Date.now() - createdAt > 10 * 60 * 1000) {
      return res.status(400).send("Invalid or expired OAuth state.");
    }

    pendingStates.delete(state);

    const { tokens } = await oauth2Client.getToken(code);

    oauth2Client.setCredentials(tokens);

    // Kiểm tra tài khoản Google được cấp quyền
    const oauth2 = google.oauth2({
      version: "v2",
      auth: oauth2Client,
    });

    const { data: profile } = await oauth2.userinfo.get();

    if (profile.email?.toLowerCase() !== "kquan6996@gmail.com") {
      return res.status(403).send(
        "Wrong Google account. Please authorize using kquan6996@gmail.com."
      );
    }

    if (!tokens.refresh_token) {
      return res.status(400).send(
        "No refresh token received. Revoke previous app access and authorize again."
      );
    }

    // Không lưu token vào database hay GitHub.
    // Hiển thị một lần để chủ tài khoản copy vào Render.
    res.set("Cache-Control", "no-store");
    res.type("text/plain").send(
      "GOOGLE AUTHORIZATION SUCCESS!\n\n" +
      "Authorized account: " + profile.email + "\n\n" +
      "Copy this value into Render Environment:\n\n" +
      "GOOGLE_REFRESH_TOKEN=" + tokens.refresh_token
    );

  } catch (error) {
    console.error("Google OAuth error:", error.message);

    res.status(500).send("OAuth authorization failed. Check Render logs.");
  }
});

module.exports = router;
