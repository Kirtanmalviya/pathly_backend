const express = require("express");
const app = express();

app.get("/health", (req, res) => res.send("health ok"));
app.get("/", (req, res) => res.send("home page"));

module.exports = app;
