const notificationService = require('../services/notification.service');
const { HTTP_STATUS } = require('../constants');

const getUserNotifications = async (req, res, next) => {
  try {
    const notifications = await notificationService.getUserNotifications(req.user.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(req.params.id, req.user.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    const notifications = await notificationService.markAllAsRead(req.user.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
};
