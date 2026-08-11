const notificationRepository = require('../repositories/notification.repository');

const createNotification = async (userId, title, message) => {
  return notificationRepository.create({
    user_id: userId,
    title,
    message,
  });
};

const getUserNotifications = async (userId) => {
  return notificationRepository.findByUserId(userId);
};

const markAsRead = async (id, userId) => {
  return notificationRepository.markAsRead(id, userId);
};

const markAllAsRead = async (userId) => {
  return notificationRepository.markAllAsRead(userId);
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
};
