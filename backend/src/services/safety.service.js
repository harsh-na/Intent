const safetyRepository = require('../repositories/safety.repository');
const { AppError } = require('../middleware/error.middleware');
const { HTTP_STATUS } = require('../constants');

const reportUser = async (reporterId, reportedUserId, reason) => {
  if (reporterId === reportedUserId) {
    throw new AppError('You cannot report yourself.', HTTP_STATUS.BAD_REQUEST);
  }
  if (!reason || reason.trim().length === 0) {
    throw new AppError('Reason is required.', HTTP_STATUS.BAD_REQUEST);
  }
  return safetyRepository.reportUser({
    reporter_id: reporterId,
    reported_user_id: reportedUserId,
    reason,
  });
};

const blockUser = async (blockerId, blockedUserId) => {
  if (blockerId === blockedUserId) {
    throw new AppError('You cannot block yourself.', HTTP_STATUS.BAD_REQUEST);
  }
  return safetyRepository.blockUser({
    blocker_id: blockerId,
    blocked_user_id: blockedUserId,
  });
};

const getBlockedUserIds = async (userId) => {
  return safetyRepository.getBlockedUserIds(userId);
};

module.exports = {
  reportUser,
  blockUser,
  getBlockedUserIds,
};
