const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validateRequest(req, _res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return next(new ApiError(400, 'Request validation failed.', 'VALIDATION_ERROR', result.array()));
  }

  return next();
}

module.exports = validateRequest;
