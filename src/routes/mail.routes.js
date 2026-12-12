
const express = require("express");
const multer = require("multer");
const { sendMailController } = require("../controllers/mail.controller");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Chỉ chấp nhận file PDF"));
    }

    cb(null, true);
  },
});

router.post("/send-mail", upload.single("cv"), sendMailController);

module.exports = router;
