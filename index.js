const express = require("express");
const app = express();
const crypto = require("crypto");
const EarlyAccess = require("./models/EarlyAccess");

app.get("/health", (req, res) => res.send("health ok"));
app.get("/", (req, res) => res.send("home page"));

app.post("/api/early-access", async (req, res) => {
  const { email } = req.body;
  const existingEntry = await EarlyAccess.findOne({ email });

  if (existingEntry) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const newEntry = new EarlyAccess({ email });
  await newEntry.save();
  res.status(201).json({ message: "Email added successfully" });
});

app.get("/api/auth/github", (req, res) => {});
app.get("/api/auth/github/callback", (req, res) => {});
app.get("/api/auth/me", (req, res) => {});
app.post("/api/auth/logout", (req, res) => {});

module.exports = app;
