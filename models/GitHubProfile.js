const mongoose = require("mongoose");

const repoSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    languages: { type: Map, of: Number, default: {} },
    primaryLanguage: String,
    topics: [String],
    stars: Number,
    isFork: Boolean,
    pushedAt: Date,
  },
  { _id: false },
);

const githubProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    repos: [repoSchema],
    languages: { type: Map, of: Number, default: {} },
    topLanguages: [String],
    frameworks: [String],
    totalRepos: Number,
    totalStars: Number,
    analyzedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model("GithubProfile", githubProfileSchema);
