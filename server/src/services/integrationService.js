const crypto = require('crypto');
const Integration = require('../models/Integration');
const { isMemoryMode } = require('../config/db');
const ApiError = require('../utils/ApiError');
const { encryptSecret } = require('./credentialService');
const { integrations } = require('./memoryStore');
const { getProvider, listProviders } = require('../integrations/providers');

function keyFor(ownerId, provider) {
  return `${ownerId}:${provider}`;
}

function shapeIntegration(integration) {
  return {
    id: integration.id || integration._id?.toString(),
    owner: integration.owner?.toString?.() || integration.owner,
    provider: integration.provider,
    status: integration.status,
    scopes: integration.scopes || [],
    tokenExpiresAt: integration.tokenExpiresAt || null,
    providerAccountId: integration.providerAccountId || '',
    lastError: integration.lastError || '',
    config: integration.config || {},
    hasAccessToken: Boolean(integration.encryptedAccessToken),
    hasRefreshToken: Boolean(integration.encryptedRefreshToken),
    createdAt: integration.createdAt,
    updatedAt: integration.updatedAt
  };
}

async function listIntegrations(ownerId) {
  const configured = isMemoryMode()
    ? [...integrations.values()].filter((integration) => integration.owner === ownerId)
    : await Integration.find({ owner: ownerId });

  const byProvider = new Map(configured.map((integration) => [integration.provider, shapeIntegration(integration)]));

  return listProviders().map((provider) => (
    byProvider.get(provider.provider) || {
      provider: provider.provider,
      status: 'disconnected',
      scopes: provider.scopes,
      hasAccessToken: false,
      hasRefreshToken: false
    }
  ));
}

async function status(ownerId) {
  const rows = await listIntegrations(ownerId);
  return rows.map((integration) => ({
    provider: integration.provider,
    status: integration.status,
    connected: integration.status === 'connected',
    tokenExpiresAt: integration.tokenExpiresAt,
    lastError: integration.lastError
  }));
}

function oauthStart(ownerId, provider) {
  const integration = getProvider(provider);
  if (!integration) {
    throw new ApiError(400, 'Unsupported integration provider.', 'UNSUPPORTED_PROVIDER');
  }

  const state = Buffer.from(JSON.stringify({ ownerId, provider, nonce: crypto.randomUUID() })).toString('base64url');
  return {
    provider,
    scopes: integration.scopes,
    authorizationUrl: integration.getAuthorizationUrl(state)
  };
}

async function upsertIntegration(ownerId, payload) {
  const integrationProvider = getProvider(payload.provider);
  if (!integrationProvider) {
    throw new ApiError(400, 'Unsupported integration provider.', 'UNSUPPORTED_PROVIDER');
  }

  const encryptedAccessToken = payload.accessToken ? encryptSecret(payload.accessToken) : undefined;
  const encryptedRefreshToken = payload.refreshToken ? encryptSecret(payload.refreshToken) : undefined;
  const patch = {
    owner: ownerId,
    provider: payload.provider,
    status: payload.status || 'connected',
    scopes: payload.scopes || integrationProvider.scopes,
    tokenExpiresAt: payload.tokenExpiresAt || null,
    providerAccountId: payload.providerAccountId || '',
    lastError: '',
    config: payload.config || {}
  };

  if (encryptedAccessToken) patch.encryptedAccessToken = encryptedAccessToken;
  if (encryptedRefreshToken) patch.encryptedRefreshToken = encryptedRefreshToken;

  if (isMemoryMode()) {
    const id = keyFor(ownerId, payload.provider);
    const existing = integrations.get(id) || { id, createdAt: new Date() };
    const row = { ...existing, ...patch, updatedAt: new Date() };
    integrations.set(id, row);
    return shapeIntegration(row);
  }

  const row = await Integration.findOneAndUpdate(
    { owner: ownerId, provider: payload.provider },
    patch,
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return shapeIntegration(row);
}

module.exports = { listIntegrations, status, oauthStart, upsertIntegration };
