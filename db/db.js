require("dotenv").config();
const mongoose = require("mongoose");
const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected Successfully");
  } catch (e) {
    console.log(
      "error occured in db.js in connecting with mongo db : ",
      e.message,
    );
  }
}

module.exports = connectDB;
