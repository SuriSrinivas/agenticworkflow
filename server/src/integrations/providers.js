const BaseIntegration = require('./baseIntegration');

const providers = {
  gmail: new BaseIntegration('gmail', ['gmail.send', 'gmail.readonly']),
  slack: new BaseIntegration('slack', ['chat:write', 'channels:read']),
  discord: new BaseIntegration('discord', ['bot']),
  'google-sheets': new BaseIntegration('google-sheets', ['spreadsheets'])
};

function getProvider(provider) {
  return providers[provider] || null;
}

function listProviders() {
  return Object.values(providers).map((provider) => ({
    provider: provider.provider,
    scopes: provider.scopes
  }));
}

module.exports = { getProvider, listProviders };
