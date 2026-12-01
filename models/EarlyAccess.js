const mongoose = require("mongoose");

const earlyAccessSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("EarlyAccess", earlyAccessSchema);
