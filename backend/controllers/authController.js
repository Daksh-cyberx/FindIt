const User = require("../models/User");
const {
  generateAccessToken,
  generateRefreshToken,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} = require("../utils/tokenUtils");
const jwt = require("jsonwebtoken");

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  campusId: user.campusId,
  createdAt: user.createdAt,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, campusId = "", role, adminSecret } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    }

    let assignedRole = "user";
    if (role === "admin" || adminSecret) {
      const expectedSecret = process.env.ADMIN_REGISTRATION_SECRET;
      if (!expectedSecret || adminSecret !== expectedSecret) {
        return res.status(403).json({
          message: "Invalid security staff registration code",
        });
      }
      assignedRole = "admin";
    }

    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password,
      campusId: campusId.trim(),
      role: assignedRole,
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();

    setRefreshTokenCookie(res, refreshToken);

    return res.status(201).json({
      message: "Account created successfully",
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
      "+password"
    );
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();

    setRefreshTokenCookie(res, refreshToken);

    return res.json({
      message: "Logged in successfully",
      user: sanitizeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

const refreshAccessToken = async (req, res) => {
  try {
    const incomingToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!incomingToken) {
      return res.status(401).json({ message: "Refresh token missing" });
    }

    const decoded = jwt.verify(incomingToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select("+refreshToken");

    if (!user || user.refreshToken !== incomingToken) {
      return res.status(401).json({ message: "Invalid or revoked refresh token" });
    }

    // Rotate refresh token on each refresh for tighter security
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    user.refreshToken = newRefreshToken;
    await user.save();

    setRefreshTokenCookie(res, newRefreshToken);

    return res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: sanitizeUser(user),
    });
  } catch (err) {
    clearRefreshTokenCookie(res);
    return res.status(401).json({ message: "Refresh token expired or invalid" });
  }
};

const logout = async (req, res, next) => {
  try {
    const incomingToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (incomingToken) {
      await User.findOneAndUpdate(
        { refreshToken: incomingToken },
        { refreshToken: null }
      );
    }
    clearRefreshTokenCookie(res);
    return res.json({ message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
};

module.exports = {
  register,
  login,
  refreshAccessToken,
  logout,
  getMe,
};
