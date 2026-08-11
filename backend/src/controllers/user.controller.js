const userService = require('../services/user.service');
const { HTTP_STATUS } = require('../constants');

/**
 * Get the profile of the currently logged-in user.
 */
const getProfile = async (req, res, next) => {
  try {
    const profile = await userService.getProfile(req.user.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      user: profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update the profile of the currently logged-in user.
 */
const updateProfile = async (req, res, next) => {
  try {
    const updatedProfile = await userService.updateProfile(req.user.id, req.body);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      user: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
