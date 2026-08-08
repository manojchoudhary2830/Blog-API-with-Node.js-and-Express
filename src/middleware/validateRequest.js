const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

module.exports = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array().map((issue) => ({
    field: issue.path,
    message: issue.msg,
    value: issue.value
  }));

  return next(new AppError('Request validation failed.', 422, 'VALIDATION_ERROR', details));
};
