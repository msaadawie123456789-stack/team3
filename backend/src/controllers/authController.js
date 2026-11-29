const jwt = require("jsonwebtoken");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { serializeUser } = require("../utils/formatters");

const getJwtSecret = () => process.env.JWT_SECRET || "platform_backend_jwt_secret_key_2026_local_dev";

const signToken = (userId, role) =>
  jwt.sign({ id: String(userId), role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").toLowerCase().trim();
  const password = String(req.body.password || "");
  const phone = String(req.body.phone || "").trim();

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: "customer",
  });

  const token = signToken(user._id, user.role);
  const serialized = serializeUser(user);

  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    token,
    user: serialized,
    data: { token, user: serialized },
  });
});

const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").toLowerCase().trim();
  const password = String(req.body.password || "");

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = signToken(user._id, user.role);
  const serialized = serializeUser(user);

  res.status(200).json({
    success: true,
    message: "Logged in successfully.",
    token,
    user: serialized,
    data: { token, user: serialized },
  });
});

const getMe = asyncHandler(async (req, res) => {
  const serialized = serializeUser(req.user);
  res.status(200).json({
    success: true,
    user: serialized,
    data: serialized,
  });
});

module.exports = { register, login, getMe };
