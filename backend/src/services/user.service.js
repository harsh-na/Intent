const userRepository = require('../repositories/user.repository');
const { AppError } = require('../middleware/error.middleware');
const { HTTP_STATUS } = require('../constants');

/**
 * Get user profile by ID.
 */
const getProfile = async (id) => {
  const user = await userRepository.findById(id);
  if (!user) {
    throw new AppError('User profile not found.', HTTP_STATUS.NOT_FOUND);
  }
  return user;
};

/**
 * Update user profile details.
 */
const updateProfile = async (id, profileData) => {
  const updatedUser = await userRepository.update(id, profileData);
  if (!updatedUser) {
    throw new AppError('Failed to update profile. User not found.', HTTP_STATUS.NOT_FOUND);
  }
  return updatedUser;
};

module.exports = {
  getProfile,
  updateProfile,
};
