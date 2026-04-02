import mongoose from "mongoose";
import {
  ROLE_VALUES,
  RECORD_TYPE_VALUES,
  httpError,
  toNumber
} from "../utils/common.js";

function isValidEmail(value) {
  if (typeof value !== "string") {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidDate(value) {
  if (!value) {
    return false;
  }

  const date = new Date(value);

  return !Number.isNaN(date.getTime());
}

function sendValidationError(next, errors) {
  return next(httpError(400, "Validation failed", errors));
}

function hasText(value, minLength = 1) {
  return typeof value === "string" && value.trim().length >= minLength;
}

function validateAllowedFields(body, allowedFields, emptyError, errors) {
  const keys = Object.keys(body);

  if (keys.length === 0) {
    errors.push(emptyError);
    return;
  }

  const invalidFields = keys.filter((key) => !allowedFields.includes(key));

  if (invalidFields.length > 0) {
    errors.push(`Invalid fields: ${invalidFields.join(", ")}`);
  }
}

export function validateMongoIdParam(paramName = "id") {
  return (req, res, next) => {
    const value = req.params[paramName];

    if (!mongoose.Types.ObjectId.isValid(value)) {
      return sendValidationError(next, [`${paramName} must be a valid MongoDB ObjectId`]);
    }

    return next();
  };
}

export function validateLogin(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const { email, password } = body;

  if (!isValidEmail(email)) {
    errors.push("email must be a valid email address");
  }

  if (!hasText(password, 6)) {
    errors.push("password must be at least 6 characters long");
  }

  if (errors.length > 0) {
    return sendValidationError(next, errors);
  }

  return next();
}

export function validateBootstrapAdmin(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const { name, email, password } = body;

  if (!hasText(name, 2)) {
    errors.push("name must be at least 2 characters long");
  }

  if (!isValidEmail(email)) {
    errors.push("email must be a valid email address");
  }

  if (!hasText(password, 6)) {
    errors.push("password must be at least 6 characters long");
  }

  if (errors.length > 0) {
    return sendValidationError(next, errors);
  }

  return next();
}

export function validateCreateUser(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const { name, email, password, role, isActive } = body;

  if (!hasText(name, 2)) {
    errors.push("name must be at least 2 characters long");
  }

  if (!isValidEmail(email)) {
    errors.push("email must be a valid email address");
  }

  if (!hasText(password, 6)) {
    errors.push("password must be at least 6 characters long");
  }

  if (role !== undefined && !ROLE_VALUES.includes(role)) {
    errors.push(`role must be one of: ${ROLE_VALUES.join(", ")}`);
  }

  if (isActive !== undefined && typeof isActive !== "boolean") {
    errors.push("isActive must be a boolean value");
  }

  if (errors.length > 0) {
    return sendValidationError(next, errors);
  }

  return next();
}

export function validateUpdateUser(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const allowedFields = ["name", "email", "password", "role", "isActive"];

  validateAllowedFields(
    body,
    allowedFields,
    "At least one field is required to update user",
    errors
  );

  if ("name" in body && !hasText(body.name, 2)) {
    errors.push("name must be at least 2 characters long");
  }

  if ("email" in body && !isValidEmail(body.email)) {
    errors.push("email must be a valid email address");
  }

  if ("password" in body && !hasText(body.password, 6)) {
    errors.push("password must be at least 6 characters long");
  }

  if ("role" in body && !ROLE_VALUES.includes(body.role)) {
    errors.push(`role must be one of: ${ROLE_VALUES.join(", ")}`);
  }

  if ("isActive" in body && typeof body.isActive !== "boolean") {
    errors.push("isActive must be a boolean value");
  }

  if (errors.length > 0) {
    return sendValidationError(next, errors);
  }

  return next();
}

export function validateCreateRecord(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const { amount, type, category, date, notes } = body;
  const parsedAmount = toNumber(amount);

  if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    errors.push("amount must be a number greater than 0");
  }

  if (!RECORD_TYPE_VALUES.includes(type)) {
    errors.push(`type must be one of: ${RECORD_TYPE_VALUES.join(", ")}`);
  }

  if (!hasText(category, 2)) {
    errors.push("category must be at least 2 characters long");
  }

  if (date !== undefined && date !== null && date !== "" && !isValidDate(date)) {
    errors.push("date must be a valid date string");
  }

  if (notes !== undefined && typeof notes !== "string") {
    errors.push("notes must be a string");
  }

  if (errors.length > 0) {
    return sendValidationError(next, errors);
  }

  return next();
}

export function validateUpdateRecord(req, res, next) {
  const body = req.body || {};
  const errors = [];
  const allowedFields = ["amount", "type", "category", "date", "notes"];

  validateAllowedFields(
    body,
    allowedFields,
    "At least one field is required to update record",
    errors
  );

  if ("amount" in body) {
    const parsedAmount = toNumber(body.amount);

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      errors.push("amount must be a number greater than 0");
    }
  }

  if ("type" in body && !RECORD_TYPE_VALUES.includes(body.type)) {
    errors.push(`type must be one of: ${RECORD_TYPE_VALUES.join(", ")}`);
  }

  if ("category" in body && !hasText(body.category, 2)) {
    errors.push("category must be at least 2 characters long");
  }

  if ("date" in body && !isValidDate(body.date)) {
    errors.push("date must be a valid date string");
  }

  if ("notes" in body && typeof body.notes !== "string") {
    errors.push("notes must be a string");
  }

  if (errors.length > 0) {
    return sendValidationError(next, errors);
  }

  return next();
}
