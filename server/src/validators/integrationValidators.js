const { body, param } = require('express-validator');

const providerParam = [
  param('provider').isIn(['gmail', 'slack', 'discord', 'google-sheets']).withMessage('Unsupported provider.')
];

const upsertIntegrationValidators = [
  body('provider').isIn(['gmail', 'slack', 'discord', 'google-sheets']).withMessage('Unsupported provider.'),
  body('accessToken').optional().isString(),
  body('refreshToken').optional().isString(),
  body('status').optional().isIn(['connected', 'disconnected', 'expired', 'error']),
  body('scopes').optional().isArray(),
  body('config').optional().isObject()
];

module.exports = { providerParam, upsertIntegrationValidators };
