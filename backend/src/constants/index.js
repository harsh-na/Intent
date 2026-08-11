const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Unauthorized access. Please login.',
  INVALID_TOKEN: 'Invalid or expired authentication token.',
  ROUTE_NOT_FOUND: 'Requested resource not found.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
  EMAIL_TAKEN: 'An account with this email already exists.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  VALIDATION_ERROR: 'Validation failed.',
};

module.exports = {
  HTTP_STATUS,
  ERROR_MESSAGES,
};
