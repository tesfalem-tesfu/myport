const express = require("express");
const cors = require("cors");
const session = require("express-session");
const path = require("path");
const bodyParser = require("body-parser");
const contactRoute = require("./routes/contact");
const adminRoute = require("./routes/admin");
const db = require("./db");

const app = express();

// Allow frontend to send cookies (for sessions). Adjust origin if needed.
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
  secret: "change_this_secret_in_production",
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// serve uploaded CV files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// api routes
app.use("/api/contact", contactRoute);
app.use("/api/admin", adminRoute);

// quick root
app.get("/", (req, res) => res.send("Portfolio backend running"));

// create uploads directory if missing
const fs = require("fs");
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
