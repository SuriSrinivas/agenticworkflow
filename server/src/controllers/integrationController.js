const integrationService = require('../services/integrationService');

async function list(req, res) {
  const integrations = await integrationService.listIntegrations(req.user.id);
  res.json({ integrations });
}

async function status(req, res) {
  const providers = await integrationService.status(req.user.id);
  res.json({ providers });
}

async function oauthStart(req, res) {
  const result = integrationService.oauthStart(req.user.id, req.params.provider);
  res.json(result);
}

async function oauthCallback(req, res) {
  res.json({
    provider: req.params.provider,
    status: 'error',
    code: 'OAUTH_NOT_CONFIGURED',
    message: 'Provider OAuth credentials are not configured yet.'
  });
}

async function oauthError(req, res) {
  res.status(400).json({
    error: {
      code: 'OAUTH_ERROR',
      message: 'OAuth flow could not be completed.',
      details: req.query
    }
  });
}

async function upsert(req, res) {
  const integration = await integrationService.upsertIntegration(req.user.id, req.body);
  res.json({ integration });
}

module.exports = { list, status, oauthStart, oauthCallback, oauthError, upsert };
