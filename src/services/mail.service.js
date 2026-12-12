
const gmail = require("../config/mailer");

function encodeBase64(content) {
  return Buffer.from(content, "utf8")
    .toString("base64")
    .match(/.{1,76}/g)
    ?.join("\r\n") || "";
}
function encodeHeader(value) {
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function encodeSubject(subject) {
  return `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;
}

async function sendMail({
  to,
  subject,
  text,
  html,
  attachment,
}) {
  if (!to || !subject || (!text && !html)) {
    throw new Error("Missing required email fields");
  }

  const mixedBoundary = `mixed_${Date.now()}`;
  const alternativeBoundary = `alternative_${Date.now()}`;

  const parts = [
    `From: ${encodeHeader(" Lê Đình Khánh Quân")} <${process.env.EMAIL_USER}>`,
    `To: ${to}`,
    `Subject: ${encodeSubject(subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${mixedBoundary}"`,
    "",
    `--${mixedBoundary}`,
    `Content-Type: multipart/alternative; boundary="${alternativeBoundary}"`,
    "",
  ];

  // Nội dung text
  if (text) {
    parts.push(
      `--${alternativeBoundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      encodeBase64(text),
      ""
    );
  }

  // Nội dung HTML
  if (html) {
    parts.push(
      `--${alternativeBoundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      encodeBase64(html),
      ""
    );
  }

  parts.push(
    `--${alternativeBoundary}--`,
    ""
  );

  // File đính kèm
  if (attachment) {
    const filename = attachment.originalname.replace(/["\r\n]/g, "_");

    parts.push(
      `--${mixedBoundary}`,
      `Content-Type: application/pdf; name="${filename}"`,
      "Content-Transfer-Encoding: base64",
      `Content-Disposition: attachment; filename="${filename}"`,
      "",
      attachment.buffer
        .toString("base64")
        .match(/.{1,76}/g)
        ?.join("\r\n") || "",
      ""
    );
  }

  parts.push(`--${mixedBoundary}--`);

  const rawMessage = parts.join("\r\n");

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
