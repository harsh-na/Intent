const { HTTP_STATUS } = require('../constants');

/**
 * Express middleware to validate request data against a Zod schema.
 * @param {object} schema - Zod schema object
 * @param {string} source - Source of the data ('body', 'query', 'params')
 */
const validate = (schema, source = 'body') => {
  return async (req, res, next) => {
    try {
      const dataToValidate = req[source];
      const validatedData = await schema.parseAsync(dataToValidate);
      
      // Replace data with validated/coerced data
      req[source] = validatedData;
      next();
    } catch (error) {
      if (error.name === 'ZodError') {
        const errorDetails = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: 'Validation failed',
          details: errorDetails,
        });
      }
      next(error);
    }
  };
};

module.exports = {
  validate,
};
