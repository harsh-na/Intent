const userRepository = require('../repositories/user.repository');
const { hashPassword, comparePassword } = require('../utils/hash');
const { generateToken } = require('../utils/jwt');
const { AppError } = require('../middleware/error.middleware');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../constants');

/**
 * Handle user registration.
 */
const signup = async ({ name, email, password }) => {
  // Check if email already exists
  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    throw new AppError(ERROR_MESSAGES.EMAIL_TAKEN, HTTP_STATUS.CONFLICT);
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const newUser = await userRepository.create({
    name,
    email,
    password_hash: passwordHash,
  });

  // Generate JWT
  const token = generateToken({ id: newUser.id, email: newUser.email });

  return {
    token,
    user: newUser,
  };
};

/**
 * Handle user login.
 */
const login = async ({ email, password }) => {
  // Check if user exists
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new AppError(ERROR_MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
  }

  // Compare passwords
  const isMatch = await comparePassword(password, user.password_hash);
  if (!isMatch) {
    throw new AppError(ERROR_MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
  }

  // Generate JWT
  const token = generateToken({ id: user.id, email: user.email });

  // Exclude password_hash from response user object
  const { password_hash, ...cleanUser } = user;

  return {
    token,
    user: cleanUser,
  };
};

module.exports = {
  signup,
  login,
};
