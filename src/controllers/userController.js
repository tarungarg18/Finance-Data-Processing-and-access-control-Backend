import User from "../models/User.js";
import {
  asyncHandler,
  escapeRegex,
  httpError,
  normalizeEmail,
  toInteger
} from "../utils/common.js";

function parsePagination(page, limit) {
  const pageNumber = Math.max(toInteger(page, 1), 1);
  const pageSize = Math.min(Math.max(toInteger(limit, 20), 1), 100);

  return { pageNumber, pageSize };
}

function mapUserForResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, isActive } = req.body;
  const normalizedEmail = normalizeEmail(email);

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw httpError(409, "User with this email already exists");
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role,
    isActive
  });

  res.status(201).json({
    message: "User created successfully",
    user: mapUserForResponse(user)
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { role, isActive, search, page, limit } = req.query;

  const filter = {};

  if (role) {
    filter.role = role;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  if (typeof search === "string" && search.trim()) {
    const safeSearch = escapeRegex(search.trim());
    const searchRegex = new RegExp(safeSearch, "i");

    filter.$or = [
      { name: searchRegex },
      { email: searchRegex }
    ];
  }

  const { pageNumber, pageSize } = parsePagination(page, limit);

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize),
    User.countDocuments(filter)
  ]);

  res.json({
    data: users,
    pagination: {
      total,
      page: pageNumber,
      limit: pageSize,
      pages: Math.ceil(total / pageSize)
    }
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");

  if (!user) {
    throw httpError(404, "User not found");
  }

  res.json({ data: user });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("+password");

  if (!user) {
    throw httpError(404, "User not found");
  }

  if (String(req.user._id) === String(user._id) && req.body.isActive === false) {
    throw httpError(400, "You cannot deactivate your own account");
  }

  if (req.body.email !== undefined) {
    const normalizedEmail = normalizeEmail(req.body.email);

    const duplicateUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: user._id }
    });

    if (duplicateUser) {
      throw httpError(409, "Another user already uses this email");
    }

    user.email = normalizedEmail;
  }

  if (req.body.name !== undefined) {
    user.name = req.body.name.trim();
  }

  if (req.body.password !== undefined) {
    user.password = req.body.password;
  }

  if (req.body.role !== undefined) {
    user.role = req.body.role;
  }

  if (req.body.isActive !== undefined) {
    user.isActive = req.body.isActive;
  }

  await user.save();

  res.json({
    message: "User updated successfully",
    user: mapUserForResponse(user)
  });
});
