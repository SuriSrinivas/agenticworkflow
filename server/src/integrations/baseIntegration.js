class BaseIntegration {
  constructor(provider, scopes = []) {
    this.provider = provider;
    this.scopes = scopes;
  }

  getAuthorizationUrl(state) {
    return `/api/integrations/oauth/error?provider=${this.provider}&state=${state}&reason=oauth_not_configured`;
  }

  async exchangeCode() {
    throw new Error(`${this.provider} OAuth exchange is not configured.`);
  }
}

module.exports = BaseIntegration;
