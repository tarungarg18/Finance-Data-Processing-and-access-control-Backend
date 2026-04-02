import User from "../models/User.js";
import {
  ROLES,
  asyncHandler,
  createToken,
  httpError,
  normalizeEmail
} from "../utils/common.js";

function mapUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
  };
}

export const bootstrapAdmin = asyncHandler(async (req, res) => {
  const usersCount = await User.countDocuments();

  if (usersCount > 0) {
    throw httpError(400, "Bootstrap admin is only allowed when no users exist");
  }

  const { name, email, password } = req.body;

  const adminUser = await User.create({
    name: name.trim(),
    email: normalizeEmail(email),
    password,
    role: ROLES.ADMIN,
    isActive: true
  });

  res.status(201).json({
    message: "Admin user created successfully",
    token: createToken(adminUser),
    user: mapUser(adminUser)
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const normalizedEmail = normalizeEmail(email);

  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    throw httpError(401, "Invalid email or password");
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    throw httpError(401, "Invalid email or password");
  }

  if (user.isActive === false) {
    throw httpError(403, "Your account is inactive. Please contact an admin.");
  }

  res.json({
    message: "Login successful",
    token: createToken(user),
    user: mapUser(user)
  });
});

export const validateToken = asyncHandler(async (req, res) => {
  res.json({
    message: "Token is valid",
    user: mapUser(req.user)
  });
});
