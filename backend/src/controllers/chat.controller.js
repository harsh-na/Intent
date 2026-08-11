const chatService = require('../services/chat.service');
const { HTTP_STATUS } = require('../constants');

const getMessages = async (req, res, next) => {
  try {
    const messages = await chatService.getMessages(req.user.id, req.params.requestId);
    res.status(HTTP_STATUS.OK).json({
      success: true,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    const chatMessage = await chatService.sendMessage(req.user.id, req.params.requestId, message);
    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: chatMessage,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMessages,
  sendMessage,
};
