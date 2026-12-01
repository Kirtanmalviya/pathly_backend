const express = require("express");
const app = express();
const crypto = require("crypto");
const EarlyAccess = require("./models/EarlyAccess");
const cors = require("cors");

app.use(express.json());

app.use(
  cors({
    origin:
      process.env.NODE_ENV === "development"
        ? "http://localhost:5173"
        : process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.get("/health", (req, res) => res.send("health ok"));
app.get("/", (req, res) => res.send("home page"));

app.post("/api/early-access", async (req, res) => {
  console.log("request on post method");
  const { email } = req.body;
  const existingEntry = await EarlyAccess.findOne({ email });

  if (existingEntry) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const newEntry = new EarlyAccess({ email });
  await newEntry.save();
  res.status(201).json({ message: "Email added successfully" });
  console.log("Email added successfully");
});

app.get("/api/auth/github", (req, res) => {});
app.get("/api/auth/github/callback", (req, res) => {});
app.get("/api/auth/me", (req, res) => {});
app.post("/api/auth/logout", (req, res) => {});

module.exports = app;
