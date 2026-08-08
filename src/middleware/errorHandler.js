const env = require('../config/env');
const AppError = require('../utils/AppError');

module.exports = (error, req, res, _next) => {
  let normalized = error;

  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    normalized = new AppError('The authentication token is invalid or expired.', 401, 'INVALID_TOKEN');
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    normalized = new AppError('The request body contains invalid JSON.', 400, 'INVALID_JSON');
  }

  const statusCode = normalized.statusCode || 500;
  const response = {
    success: false,
    error: {
      code: normalized.code || 'INTERNAL_ERROR',
      message: statusCode === 500 && !env.isDevelopment ? 'An unexpected error occurred.' : normalized.message,
      ...(normalized.details ? { details: normalized.details } : {})
    },
    requestId: req.id
  };

  if (env.isDevelopment && statusCode === 500) response.error.stack = normalized.stack;
  if (!env.isTest && statusCode >= 500) console.error(normalized);

  res.status(statusCode).json(response);
};
