const { validationResult } = require('express-validator');

/**
 * Express middleware that checks for validation errors from express-validator
 * and returns 400 with structured error messages if any exist.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return res.status(400).json({ success: false, errors: messages });
  }
  next();
};

module.exports = validate;
