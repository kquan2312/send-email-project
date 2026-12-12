const gmail = require("../config/mailer");

function encodeBase64(text) {
  return Buffer.from(text, "utf8")
    .toString("base64")
    .replace(/.{1,76}/g, "$&\r\n");
}

function encodeSubject(subject) {
  return `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;
}

async function sendMail({ to, subject, text, html }) {
  if (!to || !subject || (!text && !html)) {
    throw new Error("Thiếu to, subject hoặc nội dung email");
  }

  const boundary = `boundary_${Date.now()}`;

  const headers = [
    `From: Quân <${process.env.EMAIL_USER}>`,
    `To: ${to}`,
    `Subject: ${encodeSubject(subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];

  const parts = [];

  if (text) {
    parts.push(
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      encodeBase64(text)
    );
  }

  if (html) {
    parts.push(
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      encodeBase64(html)
    );
  }

  parts.push(`--${boundary}--`);

  const rawMessage = [...headers, "", ...parts].join("\r\n");
  const raw = Buffer.from(rawMessage).toString("base64url");

  const response = await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });

  return {
    messageId: response.data.id,
    threadId: response.data.threadId,
  };
}

module.exports = { sendMail };