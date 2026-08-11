const intentService = require('../services/intent.service');
const { HTTP_STATUS } = require('../constants');

/**
 * Handle intent creation.
 */
const createIntent = async (req, res, next) => {
  try {
    const intent = await intentService.createIntent(req.user.id, req.body);
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      intent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get intents created by the current authenticated user.
 */
const getMyIntents = async (req, res, next) => {
  try {
    const intents = await intentService.getMyIntents(req.user.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      intents,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get nearby intents with search, filter, and pagination.
 */
const getNearbyIntents = async (req, res, next) => {
  try {
    const data = await intentService.getNearbyIntents(req.user.id, req.query);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      intents: data.intents,
      pagination: data.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user's own intent.
 */
const updateIntent = async (req, res, next) => {
  try {
    const updatedIntent = await intentService.updateIntent(
      req.user.id,
      req.params.id,
      req.body
    );
    res.status(HTTP_STATUS.OK).json({
      success: true,
      intent: updatedIntent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user's own intent.
 */
const deleteIntent = async (req, res, next) => {
  try {
    await intentService.deleteIntent(req.user.id, req.params.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Intent deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark intent as completed.
 */
const completeIntent = async (req, res, next) => {
  try {
    const updatedIntent = await intentService.completeIntent(
      req.user.id,
      req.params.id
    );
    res.status(HTTP_STATUS.OK).json({
      success: true,
      intent: updatedIntent,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createIntent,
  getMyIntents,
  getNearbyIntents,
  updateIntent,
  deleteIntent,
  completeIntent,
};
