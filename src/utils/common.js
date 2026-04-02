import jwt from "jsonwebtoken";

export const ROLES = {
  VIEWER: "viewer",
  ANALYST: "analyst",
  ADMIN: "admin"
};

export const ROLE_VALUES = Object.values(ROLES);
export const RECORD_TYPE_VALUES = ["income", "expense"];

export function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function httpError(statusCode, message, errors) {
  const error = new Error(message);
  error.statusCode = statusCode;

  if (Array.isArray(errors) && errors.length > 0) {
    error.errors = errors;
  }

  return error;
}

export function normalizeEmail(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().toLowerCase();
}

export function toInteger(value, fallbackValue) {
  const parsed = Number.parseInt(value, 10);

  if (Number.isNaN(parsed)) {
    return fallbackValue;
  }

  return parsed;
}

export function toNumber(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return NaN;
  }

  return parsed;
}

export function escapeRegex(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function createToken(user) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing in environment variables");
  }

  return jwt.sign(
    {
      sub: user._id,
      role: user.role
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );
}
