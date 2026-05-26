function classifyFailure(error) {
  const message = error?.message || String(error);

  if (message.includes('AUTH_EXPIRED')) return { type: 'AUTH_EXPIRED', action: 'escalate' };
  if (message.includes('RATE_LIMIT')) return { type: 'RATE_LIMIT', action: 'retry_with_backoff' };
  if (message.includes('MISSING_FIELDS')) return { type: 'MISSING_FIELDS', action: 'escalate' };
  if (message.includes('INTEGRATION_NOT_CONNECTED')) return { type: 'AUTH_EXPIRED', action: 'escalate' };

  return { type: 'TRANSIENT', action: 'retry_with_backoff' };
}

module.exports = { classifyFailure };
