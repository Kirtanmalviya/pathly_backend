const crypto = require("crypto");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

// 1. Login/Register button yahin se shuru hota hai
const githubLogin = (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");
  res.cookie("oauth_state", state, {
    ...COOKIE_OPTIONS,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_REDIRECT_URI,
    state,
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
};

// 2. GitHub yahan wapas bhejta hai: existing user ho to login, naya ho to register
const githubCallback = async (req, res) => {
  const { code, state } = req.query;
  const savedState = req.cookies?.oauth_state;
  res.clearCookie("oauth_state", COOKIE_OPTIONS);

  if (!code || !state || state !== savedState) {
    return res.redirect(
      `${process.env.FRONTEND_URL}/login?error=invalid_state`,
    );
  }

  try {
    // code -> access token
    const { data: tokenData } = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_REDIRECT_URI,
      },
      { headers: { Accept: "application/json" } },
    );

    if (!tokenData.access_token) {
      throw new Error(
        tokenData.error_description || "No access token from GitHub",
      );
    }

    const gh = axios.create({
      baseURL: "https://api.github.com",
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    // profile lo
    const { data: profile } = await gh.get("/user");

    // email optional hai: permission na ho to profile wali email use karenge
    let email = profile.email || "";
    try {
      const { data: emails } = await gh.get("/user/emails");
      const primary = emails.find((e) => e.primary && e.verified);
      if (primary) email = primary.email;
    } catch {
      // email permission nahi hai, koi problem nahi
    }

    const githubId = String(profile.id);
    let user = await User.findOne({ githubId });
    const isNewUser = !user;

    const data = {
      username: profile.login,
      name: profile.name || "",
      email,
      avatar: profile.avatar_url || "",
      lastLoginAt: new Date(),
    };

    if (isNewUser) {
      user = await User.create({ githubId, ...data }); // REGISTER
    } else {
      user.set(data);
      await user.save(); // LOGIN
    }

    const appToken = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );
    res.cookie("token", appToken, { ...COOKIE_OPTIONS, maxAge: SEVEN_DAYS });

    res.redirect(
      `${process.env.FRONTEND_URL}/dashboard${isNewUser ? "?welcome=1" : ""}`,
    );
  } catch (err) {
    console.error("GitHub callback error:", err.message);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=github`);
  }
};

// 3. Logged-in user ki info
const me = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.clearCookie("token", COOKIE_OPTIONS);
    return res.status(401).json({ message: "User not found" });
  }

  res.json({
    id: user._id,
    username: user.username,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  });
};

// 4. Logout: cookie hatao
const logout = (req, res) => {
  res.clearCookie("token", COOKIE_OPTIONS);
  res.json({ message: "Logged out" });
};

module.exports = { githubLogin, githubCallback, me, logout };
