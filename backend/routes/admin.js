const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";


// Simple admin credentials - CHANGE for production
// You can change DEFAULT_ADMIN and DEFAULT_PASS below or implement admin table.
// For quick start we use a single admin credential defined here.
const DEFAULT_ADMIN = "admin";
const DEFAULT_PASS = "password"; // change this asap

// create hashed password for in-memory check
let adminHash = null;
bcrypt.hash(DEFAULT_PASS, 10).then(h => { adminHash = h; });

// Login endpoint
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ success: false, message: "Missing credentials" });

  if (username !== DEFAULT_ADMIN) return res.status(401).json({ success: false, message: "Invalid credentials" });

  bcrypt.compare(password, adminHash || "", (err, ok) => {
    if (err || !ok) return res.status(401).json({ success: false, message: "Invalid credentials" });

    // set session
    req.session.admin = { username };
    res.json({ success: true, message: "Logged in" });
  });
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true, message: "Logged out" }));
});

// middleware to protect admin routes
function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) return next();
  return res.status(401).json({ success: false, message: "Unauthorized" });
}

// Get messages
router.get("/messages", requireAdmin, (req, res) => {
  const sql = "SELECT id, name, email, message, cv_filename, created_at FROM messages ORDER BY created_at DESC";
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: "DB error" });
    res.json({ success: true, messages: rows });
  });
});

// Delete a message
router.delete("/messages/:id", requireAdmin, (req, res) => {
  const id = req.params.id;
  // delete file if exists
  db.query("SELECT cv_filename FROM messages WHERE id = ?", [id], (err, rows) => {
    if (err) return res.status(500).json({ success: false });
    const cv = rows[0]?.cv_filename;
    if (cv) {
      const fs = require("fs");
      const path = require("path");
      const filePath = path.join(__dirname, "..", "uploads", cv);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    db.query("DELETE FROM messages WHERE id = ?", [id], (err2) => {
      if (err2) return res.status(500).json({ success: false });
      res.json({ success: true, message: "Deleted" });
    });
  });
});

module.exports = router;
