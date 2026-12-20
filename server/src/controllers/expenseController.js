const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function parseDate(value, name) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new ApiError(400, `Invalid date for "${name}"`);
  return d;
}

// Builds a Mongo filter from query params: category, from, to, q (title search)
function buildFilter({ category, from, to, q }) {
  const filter = {};
  if (category) filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = parseDate(from, 'from');
    if (to) filter.date.$lte = parseDate(to, 'to');
  }
  if (q) filter.title = { $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  return filter;
}

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, `Invalid expense id: ${id}`);
}

const pick = ({ title, amount, category, date, note }) => {
  const body = { title, amount, category, date, note };
  Object.keys(body).forEach((k) => body[k] === undefined && delete body[k]);
  return body;
};

exports.getExpenses = asyncHandler(async (req, res) => {
  const expenses = await Expense.find(buildFilter(req.query)).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
});

exports.createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create(pick(req.body));
  res.status(201).json(expense);
});

exports.updateExpense = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const expense = await Expense.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!expense) throw new ApiError(404, 'Expense not found');
  res.json(expense);
});

exports.deleteExpense = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw new ApiError(404, 'Expense not found');
  res.json({ message: 'Expense deleted', id: expense._id });
});

exports.getSummary = asyncHandler(async (req, res) => {
  const match = buildFilter(req.query);
  const byCategory = await Expense.aggregate([
    { $match: match },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const total = byCategory.reduce((s, c) => s + c.total, 0);
  const count = byCategory.reduce((s, c) => s + c.count, 0);
  res.json({
    total: Math.round(total * 100) / 100,
    count,
    byCategory: byCategory.map((c) => ({ category: c._id, total: Math.round(c.total * 100) / 100, count: c.count })),
  });
});
