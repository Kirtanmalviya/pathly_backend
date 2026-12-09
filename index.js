const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const EarlyAccess = require("./models/EarlyAccess");
const authRouter = require("./routes/authRouter");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.get("/health", (req, res) => res.send("health ok"));
app.get("/", (req, res) => res.send("home page"));

app.post("/api/early-access", async (req, res, next) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email" });
    }

    const existing = await EarlyAccess.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    await new EarlyAccess({ email }).save();
    res.status(201).json({ message: "Email added successfully" });
  } catch (err) {
    next(err);
  }
});

app.use("/api/auth", authRouter);
app.use("/api/github", require("./routes/githubRouter"));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
});

module.exports = app;
