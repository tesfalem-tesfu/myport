const express = require("express");
const router = express.Router();
const db = require("../db");
const multer = require("multer");
const path = require("path");

// Multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    // accept PDFs and docs
    const allowed = [".pdf", ".doc", ".docx"];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  }
});

// POST contact with optional CV upload
router.post("/", upload.single("cv"), (req, res) => {
  const { name, email, message } = req.body;
  const cv_filename = req.file ? req.file.filename : null;

  const sql = "INSERT INTO messages (name, email, message, cv_filename) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, email, message, cv_filename], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: "Database error" });
    }
    res.json({ success: true, message: "Message sent successfully!" });
  });
});

module.exports = router;
