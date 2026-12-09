const express = require("express");
const { analyzeGithub } = require("../controllers/githubController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.post("/analyze", requireAuth, analyzeGithub);

module.exports = router;
