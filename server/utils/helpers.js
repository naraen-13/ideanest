const jwt = require('jsonwebtoken');
const { jwtSecret, jwtRefreshSecret, jwtExpire, jwtRefreshExpire } = require('../config/constants');

/**
 * Generate a short-lived access token.
 */
const generateAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, jwtSecret, { expiresIn: jwtExpire });

/**
 * Generate a long-lived refresh token.
 */
const generateRefreshToken = (user) =>
  jwt.sign({ id: user._id }, jwtRefreshSecret, { expiresIn: jwtRefreshExpire });

/**
 * Build a paginated query helper.
 */
const paginate = (query, page = 1, limit = 12) => {
  const skip = (Math.max(1, page) - 1) * Math.min(limit, 50);
  return query.skip(skip).limit(Math.min(limit, 50));
};

/**
 * Build pagination metadata.
 */
const paginationMeta = (total, page, limit) => ({
  total,
  page: +page,
  limit: +limit,
  pages: Math.ceil(total / limit),
});

/**
 * Create a Notification helper.
 */
const Notification = require('../models/Notification');

const notify = async ({ recipient, sender, type, title, message, relatedModel, relatedId, link }) => {
  if (String(recipient) === String(sender)) return; // don't self-notify
  return Notification.create({ recipient, sender, type, title, message, relatedModel, relatedId, link });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  paginate,
  paginationMeta,
  notify,
};
