import FinancialRecord from "../models/FinancialRecord.js";
import {
  asyncHandler,
  escapeRegex,
  httpError,
  toInteger,
  toNumber
} from "../utils/common.js";

const ALLOWED_SORT_FIELDS = ["date", "amount", "category", "createdAt"];

function parsePagination(page, limit) {
  const pageNumber = Math.max(toInteger(page, 1), 1);
  const pageSize = Math.min(Math.max(toInteger(limit, 20), 1), 100);

  return { pageNumber, pageSize };
}

function parseDateQuery(value, fieldName) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    throw httpError(400, `${fieldName} must be a valid date`);
  }

  return parsedDate;
}

function parseAmountQuery(value, fieldName) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsedAmount = toNumber(value);

  if (Number.isNaN(parsedAmount)) {
    throw httpError(400, `${fieldName} must be a valid number`);
  }

  return parsedAmount;
}

function buildRecordsFilter(query) {
  const {
    type,
    category,
    search,
    startDate,
    endDate,
    minAmount,
    maxAmount
  } = query;

  const filter = {};

  if (type) {
    filter.type = type;
  }

  if (category) {
    filter.category = category;
  }

  if (typeof search === "string" && search.trim()) {
    const safeSearch = escapeRegex(search.trim());
    const searchRegex = new RegExp(safeSearch, "i");

    filter.$or = [
      { category: searchRegex },
      { notes: searchRegex }
    ];
  }

  const startDateValue = parseDateQuery(startDate, "startDate");
  const endDateValue = parseDateQuery(endDate, "endDate");

  if (startDateValue && endDateValue && startDateValue > endDateValue) {
    throw httpError(400, "startDate cannot be after endDate");
  }

  if (startDateValue || endDateValue) {
    filter.date = {};

    if (startDateValue) {
      filter.date.$gte = startDateValue;
    }

    if (endDateValue) {
      filter.date.$lte = endDateValue;
    }
  }

  const minAmountValue = parseAmountQuery(minAmount, "minAmount");
  const maxAmountValue = parseAmountQuery(maxAmount, "maxAmount");

  if (
    minAmountValue !== null &&
    maxAmountValue !== null &&
    minAmountValue > maxAmountValue
  ) {
    throw httpError(400, "minAmount cannot be greater than maxAmount");
  }

  if (minAmountValue !== null || maxAmountValue !== null) {
    filter.amount = {};

    if (minAmountValue !== null) {
      filter.amount.$gte = minAmountValue;
    }

    if (maxAmountValue !== null) {
      filter.amount.$lte = maxAmountValue;
    }
  }

  return filter;
}

function parseSort(sortBy, order) {
  const sortField = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : "date";
  const sortOrder = order === "asc" ? 1 : -1;

  return { sortField, sortOrder };
}

export const createRecord = asyncHandler(async (req, res) => {
  const { amount, type, category, date, notes } = req.body;
  const amountValue = toNumber(amount);

  if (Number.isNaN(amountValue) || amountValue <= 0) {
    throw httpError(400, "amount must be a number greater than 0");
  }

  const record = await FinancialRecord.create({
    amount: amountValue,
    type,
    category: category.trim(),
    date: date ? new Date(date) : new Date(),
    notes: typeof notes === "string" ? notes.trim() : "",
    createdBy: req.user._id
  });

  res.status(201).json({
    message: "Financial record created successfully",
    data: record
  });
});

export const listRecords = asyncHandler(async (req, res) => {
  const { sortBy, order, page, limit } = req.query;

  const filter = buildRecordsFilter(req.query);
  const { sortField, sortOrder } = parseSort(sortBy, order);
  const { pageNumber, pageSize } = parsePagination(page, limit);

  const [records, total] = await Promise.all([
    FinancialRecord.find(filter)
      .populate("createdBy", "name email role")
      .sort({ [sortField]: sortOrder })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize),
    FinancialRecord.countDocuments(filter)
  ]);

  res.json({
    data: records,
    pagination: {
      total,
      page: pageNumber,
      limit: pageSize,
      pages: Math.ceil(total / pageSize)
    }
  });
});

export const getRecordById = asyncHandler(async (req, res) => {
  const record = await FinancialRecord.findById(req.params.id).populate(
    "createdBy",
    "name email role"
  );

  if (!record) {
    throw httpError(404, "Financial record not found");
  }

  res.json({ data: record });
});

export const updateRecord = asyncHandler(async (req, res) => {
  const record = await FinancialRecord.findById(req.params.id);

  if (!record) {
    throw httpError(404, "Financial record not found");
  }

  if (req.body.amount !== undefined) {
    const amountValue = toNumber(req.body.amount);

    if (Number.isNaN(amountValue) || amountValue <= 0) {
      throw httpError(400, "amount must be a number greater than 0");
    }

    record.amount = amountValue;
  }

  if (req.body.type !== undefined) {
    record.type = req.body.type;
  }

  if (req.body.category !== undefined) {
    record.category = req.body.category.trim();
  }

  if (req.body.date !== undefined) {
    record.date = new Date(req.body.date);
  }

  if (req.body.notes !== undefined) {
    record.notes = req.body.notes.trim();
  }

  await record.save();

  res.json({
    message: "Financial record updated successfully",
    data: record
  });
});

export const deleteRecord = asyncHandler(async (req, res) => {
  const record = await FinancialRecord.findById(req.params.id);

  if (!record) {
    throw httpError(404, "Financial record not found");
  }

  await record.deleteOne();

  res.json({
    message: "Financial record deleted successfully"
  });
});
