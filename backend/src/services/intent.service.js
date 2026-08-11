const intentRepository = require('../repositories/intent.repository');
const { AppError } = require('../middleware/error.middleware');
const { HTTP_STATUS } = require('../constants');

/**
 * Create an intent.
 */
const createIntent = async (creatorId, intentData) => {
  return intentRepository.create({
    creator_id: creatorId,
    ...intentData,
  });
};

/**
 * Get intents belonging to the authenticated user.
 */
const getMyIntents = async (creatorId) => {
  return intentRepository.findByCreatorId(creatorId);
};

const safetyService = require('./safety.service');
const interestRepository = require('../repositories/interest.repository');
const { generateAlias } = require('../utils/anonymous');

/**
 * Get intents with filters, search, and pagination.
 * Excludes blocked users and anonymizes creators unless matched/creator.
 */
const getNearbyIntents = async (userId, filters) => {
  const page = parseInt(filters.page, 10) || 1;
  const limit = parseInt(filters.limit, 10) || 10;
  
  // Get blocked users list
  const blockedUserIds = await safetyService.getBlockedUserIds(userId);

  const data = await intentRepository.findAll({
    category: filters.category,
    search: filters.search,
    page,
    limit,
    blockedUserIds,
  });

  // Anonymize creator profiles if not creator and not accepted match
  const processedIntents = await Promise.all(
    data.intents.map(async (intent) => {
      const isCreator = intent.creator_id === userId;
      
      let isAcceptedMatch = false;
      if (!isCreator) {
        isAcceptedMatch = await interestRepository.checkMatchExists(
          intent.id,
          userId,
          intent.creator_id
        );
      }

      const processed = { ...intent };
      processed.isUserOwned = isCreator;

      if (!isCreator && !isAcceptedMatch) {
        processed.creator_name = generateAlias(intent.creator_id);
        processed.creator_profile_picture = null;
      }

      return processed;
    })
  );

  return {
    intents: processedIntents,
    pagination: data.pagination,
  };
};

/**
 * Update an intent. Enforces creator ownership.
 */
const updateIntent = async (userId, intentId, updates) => {
  const intent = await intentRepository.findById(intentId);
  if (!intent) {
    throw new AppError('Intent not found', HTTP_STATUS.NOT_FOUND);
  }

  // Authorization check
  if (intent.creator_id !== userId) {
    throw new AppError('You are not authorized to edit this intent', HTTP_STATUS.FORBIDDEN);
  }

  return intentRepository.update(intentId, updates);
};

/**
 * Delete an intent. Enforces creator ownership.
 */
const deleteIntent = async (userId, intentId) => {
  const intent = await intentRepository.findById(intentId);
  if (!intent) {
    throw new AppError('Intent not found', HTTP_STATUS.NOT_FOUND);
  }

  // Authorization check
  if (intent.creator_id !== userId) {
    throw new AppError('You are not authorized to delete this intent', HTTP_STATUS.FORBIDDEN);
  }

  return intentRepository.remove(intentId);
};

/**
 * Mark intent as completed. Enforces creator ownership.
 */
const completeIntent = async (userId, intentId) => {
  const intent = await intentRepository.findById(intentId);
  if (!intent) {
    throw new AppError('Intent not found', HTTP_STATUS.NOT_FOUND);
  }

  // Authorization check
  if (intent.creator_id !== userId) {
    throw new AppError('You are not authorized to update this intent', HTTP_STATUS.FORBIDDEN);
  }

  return intentRepository.update(intentId, { status: 'COMPLETED' });
};

module.exports = {
  createIntent,
  getMyIntents,
  getNearbyIntents,
  updateIntent,
  deleteIntent,
  completeIntent,
};
