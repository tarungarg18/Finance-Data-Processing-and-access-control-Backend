import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { httpError } from "../utils/common.js";

export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(httpError(401, "Authentication required"));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub);

    if (!user || user.isActive === false) {
      return next(httpError(401, "User not found or inactive"));
    }

    req.user = user;

    return next();
  } catch (error) {
    return next(httpError(401, "Invalid or expired token"));
  }
}

export function authorize(...allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req.user) {
      return next(httpError(401, "Authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(httpError(403, "You do not have permission to perform this action"));
    }

    return next();
  };
}
