const mongoose = require('mongoose');

const isNonEmptyString = (value, { min = 1, max = 5000 } = {}) =>
  typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;

const isEmail = (value) =>
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const normalize = (value) => (typeof value === 'string' ? value.trim() : value);

const validate = (checks) => (req, res, next) => {
  for (const check of checks) {
    const { ok, message } = check(req);
    if (!ok) return res.status(400).json({ message });
  }
  next();
};

module.exports = {
  isNonEmptyString,
  isEmail,
  isValidObjectId,
  normalize,
  validate
};
