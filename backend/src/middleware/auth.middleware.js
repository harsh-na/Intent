const { verifyToken } = require('../utils/jwt');
const { AppError } = require('./error.middleware');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../constants');
const userRepository = require('../repositories/user.repository');

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError(ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED));
    }

    // Verify token
    const decoded = verifyToken(token);

    // Check if user still exists in database
    const user = await userRepository.findById(decoded.id);
    if (!user) {
      return next(
        new AppError(
          'The user belonging to this token no longer exists.',
          HTTP_STATUS.UNAUTHORIZED
        )
      );
    }

    // Grant access to protected route
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  protect,
};
