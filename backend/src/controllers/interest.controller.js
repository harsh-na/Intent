const interestService = require('../services/interest.service');
const { HTTP_STATUS } = require('../constants');

const createRequest = async (req, res, next) => {
  try {
    const request = await interestService.createRequest(req.user.id, req.params.id);
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      request,
    });
  } catch (error) {
    next(error);
  }
};

const getReceivedRequests = async (req, res, next) => {
  try {
    const requests = await interestService.getReceivedRequests(req.user.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

const getSentRequests = async (req, res, next) => {
  try {
    const requests = await interestService.getSentRequests(req.user.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

const acceptRequest = async (req, res, next) => {
  try {
    const request = await interestService.acceptRequest(req.user.id, req.params.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      request,
    });
  } catch (error) {
    next(error);
  }
};

const rejectRequest = async (req, res, next) => {
  try {
    const request = await interestService.rejectRequest(req.user.id, req.params.id);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      request,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getReceivedRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
};
