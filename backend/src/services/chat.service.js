const chatRepository = require('../repositories/chat.repository');
const interestRepository = require('../repositories/interest.repository');
const { AppError } = require('../middleware/error.middleware');
const { HTTP_STATUS } = require('../constants');

/**
 * Validate chat room membership and status.
 */
const validateChatMembership = async (userId, requestId) => {
  const request = await interestRepository.findById(requestId);
  if (!request) {
    throw new AppError('Match room not found.', HTTP_STATUS.NOT_FOUND);
  }

  // Enforce match acceptance before chatting
  if (request.status !== 'ACCEPTED') {
    throw new AppError('You can only chat after the request is ACCEPTED.', HTTP_STATUS.FORBIDDEN);
  }

  // Enforce caller membership
  if (request.sender_id !== userId && request.receiver_id !== userId) {
    throw new AppError('You are not authorized to access this chat.', HTTP_STATUS.FORBIDDEN);
  }

  return request;
};

/**
 * Get messages in chat room.
 */
const getMessages = async (userId, requestId) => {
  await validateChatMembership(userId, requestId);
  return chatRepository.findByRequestId(requestId);
};

/**
 * Send message in chat room.
 */
const sendMessage = async (userId, requestId, message) => {
  if (!message || message.trim().length === 0) {
    throw new AppError('Message text cannot be empty.', HTTP_STATUS.BAD_REQUEST);
  }
  await validateChatMembership(userId, requestId);
  return chatRepository.create({
    interest_request_id: requestId,
    sender_id: userId,
    message,
  });
};

module.exports = {
  getMessages,
  sendMessage,
};
