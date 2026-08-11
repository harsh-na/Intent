const safetyService = require('../services/safety.service');
const { HTTP_STATUS } = require('../constants');

const reportUser = async (req, res, next) => {
  try {
    const { reported_user_id, reason } = req.body;
    const report = await safetyService.reportUser(req.user.id, reported_user_id, reason);
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      report,
    });
  } catch (error) {
    next(error);
  }
};

const blockUser = async (req, res, next) => {
  try {
    const { blocked_user_id } = req.body;
    const block = await safetyService.blockUser(req.user.id, blocked_user_id);
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      block,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  reportUser,
  blockUser,
};
