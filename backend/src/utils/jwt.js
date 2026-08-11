const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Generate a JWT token for a user.
 * @param {object} payload - Payloads like { id, email }
 * @returns {string} JWT Token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN,
  });
};

/**
 * Verify a JWT token.
 * @param {string} token 
 * @returns {object} Decoded payload
 */
const verifyToken = (token) => {
  return jwt.verify(token, config.JWT_SECRET);
};

module.exports = {
  generateToken,
  verifyToken,
};
