const interestRepository = require('../repositories/interest.repository');
const intentRepository = require('../repositories/intent.repository');
const notificationService = require('./notification.service');
const { generateAlias } = require('../utils/anonymous');
const { AppError } = require('../middleware/error.middleware');
const { HTTP_STATUS } = require('../constants');

const db = require('../db');

/**
 * Express interest in an intent.
 */
const createRequest = async (senderId, intentId) => {
  const intent = await intentRepository.findById(intentId);
  if (!intent) {
    throw new AppError('Intent not found', HTTP_STATUS.NOT_FOUND);
  }

  if (intent.creator_id === senderId) {
    throw new AppError('You cannot express interest in your own intent.', HTTP_STATUS.BAD_REQUEST);
  }

  // Prevent interest on expired intents
  if (intent.status === 'COMPLETED' || (intent.expires_at && new Date(intent.expires_at) < new Date())) {
    throw new AppError('This intent has expired.', HTTP_STATUS.BAD_REQUEST);
  }

  // Prevent duplicate interest requests
  const existingQuery = 'SELECT id FROM interest_requests WHERE intent_id = $1 AND sender_id = $2';
  const existingRes = await db.query(existingQuery, [intentId, senderId]);
  if (existingRes.rows.length > 0) {
    throw new AppError('You have already expressed interest in this intent.', HTTP_STATUS.BAD_REQUEST);
  }

  // Create request
  const request = await interestRepository.create({
    intent_id: intentId,
    sender_id: senderId,
    receiver_id: intent.creator_id,
  });

  // Notify creator
  await notificationService.createNotification(
    intent.creator_id,
    'New Interest Request',
    `Someone is interested in your intent: "${intent.title}".`
  );

  return request;
};

/**
 * Anonymize user details unless accepted.
 */
const formatRequestDetails = (request, isAccepted) => {
  const formatted = { ...request };
  if (!isAccepted) {
    formatted.name = generateAlias(request.user_id);
    formatted.profile_picture = null;
    formatted.bio = 'Bio is hidden until accepted.';
    formatted.age = null;
    formatted.gender = null;
    formatted.interests = [];
  }
  return formatted;
};

/**
 * Get interest requests received by a user.
 */
const getReceivedRequests = async (userId) => {
  const requests = await interestRepository.findReceivedRequests(userId);
  return requests.map((req) => formatRequestDetails(req, req.status === 'ACCEPTED'));
};

/**
 * Get interest requests sent by a user.
 */
const getSentRequests = async (userId) => {
  const requests = await interestRepository.findSentRequests(userId);
  return requests.map((req) => formatRequestDetails(req, req.status === 'ACCEPTED'));
};

/**
 * Accept an interest request.
 */
const acceptRequest = async (userId, requestId) => {
  const request = await interestRepository.findById(requestId);
  if (!request) {
    throw new AppError('Request not found', HTTP_STATUS.NOT_FOUND);
  }

  if (request.receiver_id !== userId) {
    throw new AppError('You are not authorized to accept this request.', HTTP_STATUS.FORBIDDEN);
  }

  // Prevent accepting expired requests
  const intent = await intentRepository.findById(request.intent_id);
  if (intent && (intent.status === 'COMPLETED' || (intent.expires_at && new Date(intent.expires_at) < new Date()))) {
    throw new AppError('Cannot accept request for an expired or completed intent.', HTTP_STATUS.BAD_REQUEST);
  }

  const updatedRequest = await interestRepository.updateStatus(requestId, 'ACCEPTED');

  // Notify sender
  await notificationService.createNotification(
    request.sender_id,
    'Request Accepted',
    `Your request for "${request.intent_title}" has been ACCEPTED! Real name and profile are now visible.`
  );

  return updatedRequest;
};

/**
 * Reject an interest request.
 */
const rejectRequest = async (userId, requestId) => {
  const request = await interestRepository.findById(requestId);
  if (!request) {
    throw new AppError('Request not found', HTTP_STATUS.NOT_FOUND);
  }

  if (request.receiver_id !== userId) {
    throw new AppError('You are not authorized to reject this request.', HTTP_STATUS.FORBIDDEN);
  }

  const updatedRequest = await interestRepository.updateStatus(requestId, 'REJECTED');

  // Notify sender
  await notificationService.createNotification(
    request.sender_id,
    'Request Declined',
    `Your request for "${request.intent_title}" was declined.`
  );

  return updatedRequest;
};

module.exports = {
  createRequest,
  getReceivedRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
};
