const { sendMail } = require("../services/mail.service");

async function sendMailController(req, res) {
  try {
    const { to, subject, text, html } = req.body;

    const result = await sendMail({
      to,
      subject,
      text,
      html,
      attachment: req.file ,  
    });

    return res.status(200).json({
      success: true,
      message: "Email sent successfully",
      messageId: result.messageId,
      threadId: result.threadId,
    });
  } catch (error) {
    console.error("Send mail error:", error.message);

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

module.exports = { sendMailController };