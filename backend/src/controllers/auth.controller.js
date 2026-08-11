const authService = require('../services/auth.service');
const { HTTP_STATUS } = require('../constants');

/**
 * Register a user.
 */
const signup = async (req, res, next) => {
  try {
    const { token, user } = await authService.signup(req.body);
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Log in a user.
 */
const login = async (req, res, next) => {
  try {
    const { token, user } = await authService.login(req.body);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Log out a user.
 */
const logout = async (req, res, next) => {
  try {
    // JWT is stateless. Normally, client discards the token.
    // This API returns a success indicator.
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  logout,
};
