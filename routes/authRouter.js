const express = require("express");
const {
  githubLogin,
  githubCallback,
  me,
  logout,
} = require("../controllers/authController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.get("/github", githubLogin);
router.get("/github/callback", githubCallback);
router.get("/me", requireAuth, me);
router.post("/logout", logout);

module.exports = router;
